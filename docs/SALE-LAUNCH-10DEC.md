# PPL sale launch preparation — 10 December 2026 00:00 UTC

**Status:** prepare-only. This document does **not** authorize broadcasting, Safe signing, deploys, DNS, or production env changes. Each step is a single owner-approved action with a verification read and a rollback note.

**Hub (Base 8453):** `0x5D145A4Ebf689466ACAfd2e536669659E46524f8` (PplCurveHubV2)  
**Safe owner:** `0x60E8F06E8E7db0C6f8c5B388c00485DF08790AB6`  
**Hub deploy block (Base, approx):** `65153417` — use as relayer `START_BLOCK`  
**Delivery target:** PEOPLE EVM chain id **97400** (not public testnet 97401)

---

## 0. Timelock answer (read first)

### Is any 48h-timelocked call required for `open()` or for buying?

**No.**

| Action | Timelock? | Required for `open()`? | Required for direct buy? | Required for LI.FI (current UI)? | Required for sell-back? |
| --- | --- | --- | --- | --- | --- |
| `open()` | none | — | yes (sets `openedAt`) | yes | yes |
| `verifier` | set at deploy; changes via 48h queue | no (already `0x8a00…9b1`) | yes (for `verify()`) | yes | yes |
| `queueSetTrustedRouter` | **48h** to allow | no | no (`buy` uses `recipient = msg.sender`) | **no** for bridge-then-buy UI; **yes** only for atomic one-sig router `buy(recipient ≠ msg.sender)` | no |
| `queueSetReturnVerifier` / `queueSetReturnCosigner` | **48h** | no | no | no | **yes** (and Base mainnet needs cosigner) |
| Fund `PplSaleDistributor` + start relayer | off-hub | no for `open()` tx | no for Base `buy` event | no for Base `buy` | needed so PPL arrives on 97400 |

On-chain (2026-12-08): `openedAt=0`, `paused=false`, `verifier` set, `returnVerifier=0`, `returnCosigner=0`, `ADMIN_TIMELOCK=172800`, `soldPpl=0`.

Current `/buy` V2 path calls `verify` then `buy(..., account, address(0))` with `recipient = connected wallet` (`website/src/lib/sale/v2/useV2Buy.ts`). LI.FI lands USDC on Base; the user then buys — **no `trustedRouter`**.

Sell-back also needs **30-day HOLD** per lot after purchase. First sell-backs for day-one buyers are ~2027-01-09, so return signers can be queued **after** `open()` if needed. Queuing them ASAP is still recommended ops hygiene; with ~31h to open they **cannot** finish a 48h wait before 10 Dec 00:00 UTC.

**Optional now (not blocking open/buy):** queue return verifier/cosigner and/or LI.FI Diamond as `trustedRouter` (Safe JSON under `docs/sale-launch/`). Earliest execute ≈ queue_time + 48h.

---

## 1. Ordered steps

Clock times assume target **`open()` at 2026-12-10 00:00 UTC**. Do earlier when ready; never `open()` before delivery preflight is green unless accepting “Base buy succeeds, PEOPLE credit delayed”.

### Step A — Record / confirm hub (docs only)

| | |
| --- | --- |
| **Who** | Maintainer (already on draft PR) |
| **Action** | Keep `contracts/deployments/ppl-sale-mainnet.json` `chains.8453.v2.saleContract` = hub above; `startBlock` = `65153417` |
| **Verify** | `cast call <hub> "PEOPLE_CHAIN_ID()(uint256)" --rpc-url https://mainnet.base.org` → `97400`; `openedAt()` → `0` |
| **Rollback** | Revert JSON on a follow-up PR |

### Step B — Site rebuild on the production host (Hetzner / Caddy)

#### How prod is deployed today (verified 2026-12-08 / 09)

| Fact | Evidence |
| --- | --- |
| Public edge | Cloudflare (`server: cloudflare`, CF anycast A for `www`) |
| Origin | **Caddy** → **Next.js** (`via: 1.1 Caddy`, `x-powered-by: Next.js`) |
| Origin IP | `77.216.178.227` — same host answers `rpc.peopleblockchain.network` (`eth_chainId` → `0x17c78` = **97400**) and, with `Host: www.peopleblockchain.network`, Caddy 308s to https www |
| Not Vercel | Live responses have **no** `x-vercel-*`. Vercel previews are blocked; team Vercel only shows `people-partners`. `website/vercel.json` is historical / unused for live www |
| Separate node | `node.peopleblockchain.network` → `147.45.227.204` still serves **97401** — leave it alone for factory/devnet |

This PR does **not** SSH or deploy. Operator rebuilds on the origin host after merge.

#### Exact deploy steps (operator)

1. **SSH to the origin** that owns `77.216.178.227` (ops host / Hetzner box behind Cloudflare for www + Caddy for RPC).
2. **Find the Next app + process** (paths vary by host; discover once, then reuse):
   ```bash
   sudo caddy reverse-proxy --help >/dev/null 2>&1; sudo grep -R "peopleblockchain\|reverse_proxy\|:3000\|next" /etc/caddy /etc/Caddyfile ~/Caddyfile 2>/dev/null | head
   ps auxww | grep -E '[n]ext-server|[n]ode.*website' | head
   systemctl list-units --type=service --all | grep -iE 'people|website|next' || true
   ```
   Note the working directory of the Next process and any `EnvironmentFile=` on its unit.
3. **Pull the approved `main` SHA** (after this PR merges — do not deploy unreviewed drafts):
   ```bash
   cd /PATH/TO/people   # repo root discovered above
   git fetch origin main && git checkout main && git pull --ff-only origin main
   cd website
   ```
4. **Set build-time + runtime env** in the same file the unit/`next start` already loads (e.g. `website/.env.production` or `/etc/people-website.env`). Add or update:
   ```bash
   NEXT_PUBLIC_PPL_V2_BUY_ENABLED=1
   NEXT_PUBLIC_PPL_V2_HUB_ADDRESS=0x5D145A4Ebf689466ACAfd2e536669659E46524f8
   NEXT_PUBLIC_PPL_V2_CHAIN_ID=8453
   NEXT_PUBLIC_PPL_V2_OPEN_DATE=2026-12-10T00:00:00.000Z
   NEXT_PUBLIC_PPL_RETURN_BURN_ADDRESS=0x90c84372B6e0779CF6dC34F7ee375e9430925400
   PEOPLE_MAINNET_RPC_URL=https://rpc.peopleblockchain.network
   ```
   Keep existing secrets (`DATABASE_URL`, Auth, KMS, etc.) unchanged. Do **not** point `EVM_RPC_URL` / `NEXT_PUBLIC_EVM_RPC_URL` at 97400 until a deliberate factory cutover — factory still uses 97401 via `node.peopleblockchain.network`.
5. **Install, build, restart** (Node 22 per `website/package.json`):
   ```bash
   npm ci
   npm run build
   # then restart the existing process manager, e.g. one of:
   sudo systemctl restart people-website    # if a unit exists
   # or: pm2 restart people-website
   # or: kill + `npm run start` under the same user Caddy proxies to
   ```
6. **Verify (before `open()`)** — hub closed must show opening time, not a hard error:
   ```bash
   curl -sS https://www.peopleblockchain.network/api/sale/config | jq '.hub'
   # expect saleContract eventually visible via V2 UI; legacy hub.enabled stays false until on-chain open
   curl -sS https://www.peopleblockchain.network/ | grep -o 'Public testnet' || echo 'no Public testnet in HTML'
   curl -sS -X POST https://rpc.peopleblockchain.network -H 'content-type: application/json' \
     -d '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}'
   # expect "0x17c78"
   ```
   Open `/buy` in a browser: countdown to 10 Dec 00:00 UTC; phase banner “not open” with the date; no verify/RPC error card while `openedAt=0`.

| | |
| --- | --- |
| **Who** | Server operator |
| **When** | As soon as env is agreed; **before** marketing “sale is live”; ideally ≥2h before open |
| **Rollback** | Restore previous `website/.next` (or prior git SHA), unset V2 buy flags, `npm run build`, restart the same unit |
### Step C — Public RPC for chain 97400 — **DONE (2026-12-09)**

| | |
| --- | --- |
| **Status** | Live: `https://rpc.peopleblockchain.network` → `eth_chainId` **`0x17c78` (97400)**. Caddy on origin `77.216.178.227`. |
| **Keep** | `node.peopleblockchain.network` on **97401** for factory/devnet |
| **Site/relayer env** | `PEOPLE_MAINNET_RPC_URL` / `PEOPLE_RPC_URL=https://rpc.peopleblockchain.network` |

### Step D — PeopleMultisig on 97400 — **DONE (recorded)**

| | |
| --- | --- |
| **Address** | `0x62Fe3154fEF59b5c4f6c0d6caD2b3e88c0B1C1a3` |
| **Record** | `contracts/deployments/ppl-sale-mainnet.json` → `peopleMainnet.contracts.peopleMultisig` |

### Step E — `PplSaleDistributor` + `PplReturnBurn` on 97400 — **DONE (funded)**

| | |
| --- | --- |
| **PplReturnBurn** | `0x90c84372B6e0779CF6dC34F7ee375e9430925400` |
| **PplSaleDistributor** | `0x515F1C8674542891524f930eC11FDb13531021b9` |
| **Verify (live)** | `available()=1000e18` (1000 PPL); `baseHub()=0x5D145…24f8` |
| **Record** | `ppl-sale-mainnet.json` → `peopleMainnet.contracts.*` |
| **Next** | Top up more PPL tranches before open if day-one volume may exceed 1000 PPL |

### Step F — Relayer service — **RUNNING (owner)**

| | |
| --- | --- |
| **Who** | Server operator (already started; keep healthy through open) |
| **Templates** | `contracts/scripts/sale-delivery-relayer.env.example` (addresses filled), `.service`, `.compose.yml` |
| **Env** | `PEOPLE_RPC_URL=https://rpc.peopleblockchain.network`, `DISTRIBUTOR_ADDRESS=0x515F1C86…21b9`, `HUB_ADDRESS=0x5D145…`, `START_BLOCK=65153417`, `SKIP_FAILED_DELIVERIES=1`, `PEOPLE_MAINNET_CHAIN_ID=97400`, `RELAYER_PRIVATE_KEY` on host only |
| **Verify** | Log line `preflight ok`; optional `ONCE=1` dry pass |
| **Rollback** | `systemctl stop` / `compose down`; pause distributor if needed |
### Step G — Verifier signer API

| | |
| --- | --- |
| **Who** | Website / KMS operator |
| **When** | Before first buyer `verify()` (i.e. before or at open) |
| **Action** | Production: `SALE_VERIFIER_MODE=kms` + `SALE_VERIFIER_KMS_KEY_ID` whose address equals on-chain `verifier` (`0x8a00541043E3B1F5F8103e0d02fdb6D2c97dF9b1`). Confirm `/api/sale/verify-signature` signs for V2 hub. |
| **Verify** | Staging dry-run against Sepolia or a read-only check that KMS address matches `cast call … verifier()` |
| **Rollback** | Leave sale closed; do not rotate verifier unless 48h queue is acceptable |

### Step H — Safe transactions (unsigned JSON in repo)

Import into Safe Transaction Builder (**Base**). Files in `docs/sale-launch/`:

| File | Purpose | When to execute |
| --- | --- | --- |
| `safe-tx-01-open.json` | `open()` | **2026-12-10 00:00 UTC** (or later if delivery not ready) |
| `safe-tx-02-queue-return-verifier.json` | `queueSetReturnVerifier` | Optional ASAP; fill real address first |
| `safe-tx-03-queue-return-cosigner.json` | `queueSetReturnCosigner` | Optional ASAP; fill real address first |
| `safe-tx-04-queue-trusted-router-lifi.json` | `queueSetTrustedRouter(LI.FI Diamond, true)` | Optional; only for atomic one-sig path |
| `safe-tx-05-execute-template.json` | `executeSet*` after eta | ≥48h after matching queue |

**Minimal Safe call for launch:** only `safe-tx-01-open.json`, after Steps E–G are green.

### Step I — Final smoke (owner only, small real buy)

| | |
| --- | --- |
| **Who** | Owner |
| **When** | Immediately after `open()` |
| **Action** | On Base: verify person → buy with small USDC ( ≥ `minBuyUsd6` = 10 USDC ) to self. Confirm `Bought` on Base; wait for relayer; confirm PPL balance on **97400** recipient. Optionally bridge via LI.FI then buy. |
| **Verify** | Hub `soldPpl` increased; `dist.delivered(purchaseId)`; PEOPLE balance |
| **Rollback** | `pause()` on hub (Safe); pause distributor; stop relayer |

---

## 2. Deadline table (to hit 10 Dec 00:00 UTC)

| Deadline (UTC) | Must be done |
| --- | --- |
| **As soon as possible (9 Dec)** | Site rebuild with V2 env on Hetzner/Caddy origin; verifier KMS live; top up distributor if needed |
| **Optional ASAP** | Queue return verifier/cosigner / trustedRouter (execute only after +48h ≈ 10 Dec evening — **after** open) |
| **≥1h before open** | Relayer `preflight ok`; `dist.available()>0`; site shows hub; Safe `open` tx prepared (not signed until go) |
| **2026-12-10 00:00** | Safe executes **`open()` only** |
| **After open** | Owner smoke buy; watch relayer alerts |
| **Before ~2027-01-09** | Execute return verifier/cosigner (if not done) so sell-back can work after HOLD |

---

## 3. What cannot be ready “in time” and fallback

| Risk | Fallback |
| --- | --- |
| No public 97400 RPC / no distributor funded | **Delay `open()`** past 00:00; keep countdown copy; do not sell without delivery |
| Return signers not queued 48h before open | **OK for buys**; queue when addresses ready; sell-back still 30d away |
| Atomic LI.FI one-sig not allowlisted | **OK**: use bridge-then-buy (current UI). Queue `trustedRouter` later |
| Same hex `0x5D145…` is also `governor` on 97401 JSON | Different chain; Base bytecode is the sale hub. Do not use 97401 governor as `BASE_HUB` |

---

## 4. Existing artifacts (do not duplicate)

| Artifact | Role |
| --- | --- |
| `contracts/script/DeployPplSaleDelivery.s.sol` | Deploys `PplReturnBurn` + `PplSaleDistributor` |
| `contracts/scripts/sale-delivery-relayer.mjs` | Production relayer |
| `docs/MAINNET-LAUNCH.md` | Full ceremony + delivery checklist |
| `contracts/deployments/ppl-sale-mainnet.json` | V1 hub + V2 hub + **97400** Multisig / Burn / Distributor + RPC |
| `contracts/deployments/97401.json` `demoTokenDistributor` | **Devnet only** — not the sale distributor |
| Relayer templates under `contracts/scripts/` | env.example addresses filled for 97400; secrets stay on host |
