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

### Step B — Site rebuild on the production host (Hetzner)

| | |
| --- | --- |
| **Who** | Server operator |
| **When** | As soon as env is agreed; **before** marketing “sale is live”; ideally ≥2h before open |
| **Action** | On the host that serves `www.peopleblockchain.network` (Caddy → Next): pull `main` (or merged launch commit), set **build-time** public env, rebuild, restart. Exact process depends on the host layout; minimum env: |
| | `NEXT_PUBLIC_PPL_V2_BUY_ENABLED=1` |
| | `NEXT_PUBLIC_PPL_V2_HUB_ADDRESS=0x5D145A4Ebf689466ACAfd2e536669659E46524f8` |
| | `NEXT_PUBLIC_PPL_V2_CHAIN_ID=8453` |
| | `NEXT_PUBLIC_PPL_V2_OPEN_DATE=2026-12-10T00:00:00.000Z` (optional; default matches) |
| | Also point wallet/EVM RPC at **97400** when the public mainnet RPC exists (`PEOPLE_MAINNET_RPC_URL` / `EVM_RPC_URL` — see Step C). Do **not** flip 97401 users by rewriting `node.peopleblockchain.network` until a separate mainnet hostname is live. |
| **Verify** | `curl -sS https://www.peopleblockchain.network/api/sale/config` — once hub env is baked and after `open()`, `hub.enabled` becomes true when on-chain `openedAt≠0`. Before `open()`, page may leave “soon” once the address is configured but purchases still fail closed (`sale_not_open`). Confirm JSON-LD / home no longer say “Public testnet”. |
| **Rollback** | Redeploy previous build artifact / unset V2 flags and rebuild |

### Step C — Public RPC for chain 97400

| | |
| --- | --- |
| **Who** | Chain / infra owner |
| **When** | **Hard dependency** for delivery + sell-back cosigner; needed before Step E/F |
| **What exists** | `node.peopleblockchain.network` currently reports `eth_chainId` **97401** (testnet). Runbook proposal in `docs/MAINNET-LAUNCH.md`: keep testnet on that host; publish mainnet on a **new** hostname (e.g. `rpc.peopleblockchain.network`) via `configure-node.sh rpc` + TLS reverse proxy. |
| **Action** | Stand up at least one non-validator RPC node on `people_97400-1`, expose `eth,net,web3` only, TLS + rate limits. Set relayer/site `PEOPLE_RPC_URL` / `PEOPLE_MAINNET_RPC_URL` to that URL. |
| **Verify** | `eth_chainId` → `0x17c78` (97400); tip advancing |
| **Rollback** | Leave DNS unpublished; keep site on 97401 until ready |
| **Fallback** | If 97400 RPC is late: **do not `open()`** (or accept undelivered PPL). Do not point delivery at 97401 for the real sale |

### Step D — PeopleMultisig on 97400 (EVM owner)

| | |
| --- | --- |
| **Who** | Owner / deployer (explicit go-ahead) |
| **When** | Before delivery deploy |
| **Action** | Deploy `contracts/src/governance/PeopleMultisig.sol` with owners `[0x510B2e28e936d36eF1EDDA7C9ea592e359aB5D48, 0x685Ef7cE99a7C8bBC7BdE0B12594376163DDd4B2, 0xCFFF2577D01b2494E0699Ac5E0D1EFA6485fF8D0]`, threshold 2. Fund each EOA with gas via Cosmos treasury 2-of-3 (`docs/MAINNET-LAUNCH.md`). |
| **Verify** | `owners()`, `threshold()==2`, bytecode match |
| **Rollback** | Abandon address; never reuse a bad owner |

**Repo check:** no live 97400 `PeopleMultisig` / `PplSaleDistributor` address is recorded in deployments JSON today. Do not invent duplicates — record after owner deploy.

### Step E — Deploy + fund `PplSaleDistributor` on 97400

| | |
| --- | --- |
| **Who** | Owner-approved deployer |
| **Script** | `contracts/script/DeployPplSaleDelivery.s.sol` |
| **Env (placeholders only in templates)** | `OWNER`=PeopleMultisig, `RELAYER`=relayer address, `BASE_HUB`=`0x5D145…`, `BASE_CHAIN_ID=8453`, `COMMUNITY_POOL`, `REPORTER_CREDIT_LIMIT` (wei), optional `REPORTER_CREDIT_PERIOD` |
| **Action** | `forge script … --rpc-url $PEOPLE_MAINNET_RPC --broadcast --slow` from a **fresh** deployer key (nonce+1 prediction). Then fund distributor with sale-bucket PPL from the **Cosmos** treasury multisig (bech32 of distributor `0x`), small test tranche first. |
| **Verify** | Checklist in `MAINNET-LAUNCH.md` + `dist.available() > 0`; `dist.baseHub()==hub`; `dist.baseChainId()==8453`; `burn.purchaseReporter()==dist` |
| **Rollback** | Do not open the sale; do not re-point an orphaned `PplReturnBurn` reporter |
| **How much** | Tranches; size to expected first-day volume (cap sizing notes in `DeployPplSaleDelivery.s.sol` header). Sale bucket is 100M PPL at genesis allocation — do **not** send the whole bucket in one go unless owner decides |

### Step F — Relayer service

| | |
| --- | --- |
| **Who** | Server operator |
| **When** | After Step E verifies; **before** `open()` |
| **Templates** | `contracts/scripts/sale-delivery-relayer.env.example`, `.service`, `.compose.yml` |
| **Action** | Start `contracts/scripts/sale-delivery-relayer.mjs` with placeholders filled on the host only. Set `START_BLOCK=65153417`, `SKIP_FAILED_DELIVERIES=1`, `PEOPLE_MAINNET_CHAIN_ID=97400`, `HUB_ADDRESS`/`DISTRIBUTOR_ADDRESS`/`BASE_RPC_URL`/`PEOPLE_RPC_URL`/`RELAYER_PRIVATE_KEY` (host secret store — never commit). |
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
| **As soon as possible (8 Dec)** | Confirm 97400 RPC plan; deploy PeopleMultisig; deploy+fund distributor; start relayer; site rebuild with V2 env; verifier KMS live |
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
| `contracts/deployments/ppl-sale-mainnet.json` | V1 hub + V2 address record |
| `contracts/deployments/97401.json` `demoTokenDistributor` | **Testnet only** — not the sale distributor |
| No checked-in systemd/compose for the sale relayer before this prep | Added as templates under `contracts/scripts/` |
| No recorded 97400 distributor address in repo history | Owner records after deploy |
