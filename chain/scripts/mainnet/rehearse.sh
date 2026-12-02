#!/usr/bin/env bash
# Full mainnet ceremony rehearsal on one machine with THROWAWAY validator keys (test keyring,
# temp dir) and the committed allocation-mainnet.json (real multisig PUBLIC keys only).
# Proves: the ceremony scripts produce a genesis that passes every mainnet check, the binary
# runs it as EVM chain 97400, and a binary without the mainnet treasury multisig refuses
# to produce block 1.
#
#   bash rehearse.sh                     # default: the chain must run and report eth_chainId
#       0x17c78 (97400)
#   REHEARSAL_UNSET=1 bash rehearse.sh   # builds a throwaway binary with
#       MainnetTreasuryMultisigAddress = "" and expects the fail-closed halt
#
# Nothing here is usable on the real mainnet: all keys live in a temp dir that is deleted.
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"
need curl

EXPECT_BLOCKS=1
N="${VALIDATORS:-3}"
REH="${REHEARSAL_DIR:-$(mktemp -d)}"
PIDS=()
cleanup() {
  for p in "${PIDS[@]}"; do kill "$p" 2>/dev/null || true; done
  for p in "${PIDS[@]}"; do wait "$p" 2>/dev/null || true; done
  # Halted validators can still hold/write config during SIGTERM; leftover /tmp
  # must not flip a PASS into a CI failure (rm: Directory not empty).
  [[ -n "${KEEP:-}" ]] || rm -rf "$REH" || true
}
trap cleanup EXIT

if [[ "${REHEARSAL_UNSET:-0}" == "1" ]]; then
  # Throwaway binary built WITHOUT the mainnet multisig: the node must halt at block 1.
  # Needs the cosmos/evm cache from build-peopled.sh.
  echo "== rehearsal binary without the mainnet treasury multisig =="
  CACHE="$CHAIN_ROOT/.cache/cosmos-evm"
  FS="$CACHE/evmd/peoplefees/feesplit.go"
  [[ -f "$FS" ]] || { echo "run chain/scripts/build-peopled.sh first" >&2; exit 1; }
  cp "$FS" "$REH/feesplit.go.orig"
  sed -i 's/^const MainnetTreasuryMultisigAddress = ".*"/const MainnetTreasuryMultisigAddress = ""/' "$FS"
  grep -q '^const MainnetTreasuryMultisigAddress = ""' "$FS" || { echo "could not patch rehearsal binary" >&2; exit 1; }
  (cd "$CACHE" && LEDGER_ENABLED=false make build >/dev/null 2>&1) || { cp "$REH/feesplit.go.orig" "$FS"; echo "rehearsal build failed" >&2; exit 1; }
  cp "$REH/feesplit.go.orig" "$FS"
  cp "$CACHE/build/evmd" "$REH/peopled-rehearsal"
  PEOPLED="$REH/peopled-rehearsal"
  EXPECT_BLOCKS=0
fi

echo "== step 1: validator-init x$N =="
OPS=()
for i in $(seq 1 "$N"); do
  out="$(MONIKER="rehearsal-$i" NODE_HOME="$REH/val$i" KEYRING_BACKEND=test ALLOW_TEST_KEYRING=1 bash "$MAINNET_DIR/validator-init.sh" 2>/dev/null)"
  OPS+=("$(awk '/^operator:/{print $2}' <<<"$out")")
done

echo "== step 2: pre-genesis =="
GT="$(date -u -d '+20 seconds' +%Y-%m-%dT%H:%M:%SZ)"
OPERATORS="$(IFS=,; echo "${OPS[*]}")" GENESIS_TIME="$GT" OUT="$REH/pre-genesis.json" bash "$MAINNET_DIR/build-pregenesis.sh"
SHA="$(sha256_of "$REH/pre-genesis.json")"

echo "== step 3: gentx x$N =="
mkdir -p "$REH/gentx"
for i in $(seq 1 "$N"); do
  PREGENESIS="$REH/pre-genesis.json" PREGENESIS_SHA256="$SHA" MONIKER="rehearsal-$i" NODE_HOME="$REH/val$i" KEYRING_BACKEND=test \
    bash "$MAINNET_DIR/make-gentx.sh" >/dev/null
  cp "$REH/val$i/config/gentx-rehearsal-$i.json" "$REH/gentx/"
done

echo "== step 4: finalize =="
PREGENESIS="$REH/pre-genesis.json" GENTX_DIR="$REH/gentx" OUT="$REH/genesis.json" bash "$MAINNET_DIR/finalize-genesis.sh"

echo "== step 5: start $N validators on this host =="
PEERS=()
for i in $(seq 1 "$N"); do
  PEERS+=("$("$PEOPLED" comet show-node-id --home "$REH/val$i")@127.0.0.1:$((26656 + i * 100))")
done
for i in $(seq 1 "$N"); do
  cp "$REH/genesis.json" "$REH/val$i/config/genesis.json"
  off=$((i * 100))
  args=(start --home "$REH/val$i" --chain-id "$CHAIN_ID"
    --p2p.laddr "tcp://127.0.0.1:$((26656 + off))" --rpc.laddr "tcp://127.0.0.1:$((26657 + off))"
    --grpc.address "127.0.0.1:$((9090 + off))" --p2p.persistent_peers "$(IFS=,; echo "${PEERS[*]}")"
    --json-rpc.ws-address "127.0.0.1:$((18546 + off))")
  # All rehearsal validators share 127.0.0.1, which the mainnet config forbids for real peers.
  sed -i -e 's/^allow_duplicate_ip = .*/allow_duplicate_ip = true/' -e 's/^addr_book_strict = .*/addr_book_strict = false/' \
    -e 's/^prometheus = .*/prometheus = false/' -e "s#^pprof_laddr = .*#pprof_laddr = \"\"#" "$REH/val$i/config/config.toml"
  if [[ $i == 1 ]]; then
    args+=(--json-rpc.enable --json-rpc.address "127.0.0.1:18545" --json-rpc.api eth,net,web3)
  fi
  "$PEOPLED" "${args[@]}" >"$REH/val$i.log" 2>&1 &
  PIDS+=($!)
done

height=0
for _ in $(seq 1 60); do
  sleep 2
  height=$(curl -sf "http://127.0.0.1:26757/status" | jq -r '.result.sync_info.latest_block_height' 2>/dev/null || echo 0)
  [[ "$height" =~ ^[0-9]+$ ]] || height=0
  (( height >= 3 )) && break
  grep -q "mainnet treasury multisig address is not set" "$REH/val1.log" && break
done

if [[ "$EXPECT_BLOCKS" == "1" ]]; then
  (( height >= 3 )) || { echo "FAIL: rehearsal chain produced no blocks"; tail -30 "$REH/val1.log"; exit 1; }
  cid=$(curl -sf -X POST http://127.0.0.1:18545 -H 'Content-Type: application/json' \
    -d '{"jsonrpc":"2.0","method":"eth_chainId","params":[],"id":1}' | jq -r .result)
  [[ "$cid" == "0x17c78" ]] || { echo "FAIL: eth_chainId $cid, want 0x17c78 (97400)"; exit 1; }
  echo "PASS: rehearsal mainnet at height $height, eth_chainId $cid"
else
  if grep -q "mainnet treasury multisig address is not set" "$REH/val1.log" && (( height < 2 )); then
    echo "PASS: genesis is valid and a binary without the mainnet treasury multisig refuses to run it (height $height)"
  else
    echo "FAIL: expected the fail-closed halt, got height $height"; tail -30 "$REH/val1.log"; exit 1
  fi
fi
