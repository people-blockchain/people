#!/usr/bin/env node
/**
 * Read-only launch checks for PplCurveHubV2 (no keys, no txs).
 * Pure helpers are unit-tested; live RPC mode is opt-in via SALE_LAUNCH_LIVE=1.
 *
 * Usage:
 *   node scripts/sale-launch-hub-checks.mjs              # self-check fixtures
 *   SALE_LAUNCH_LIVE=1 BASE_RPC_URL=https://mainnet.base.org node scripts/sale-launch-hub-checks.mjs
 */

export const HUB_V2 = "0x5D145A4Ebf689466ACAfd2e536669659E46524f8";
export const SAFE_OWNER = "0x60E8F06E8E7db0C6f8c5B388c00485DF08790AB6";
export const EXPECTED_VERIFIER = "0x8a00541043E3B1F5F8103e0d02fdb6D2c97dF9b1";
export const EXPECTED_PEOPLE_CHAIN_ID = 97400n;
export const EXPECTED_START_BLOCK = 65153417n;
export const ADMIN_TIMELOCK_SECONDS = 172800n;

/**
 * What Safe must do before buyers can purchase with the current UI.
 * Timelocked return/router ops are optional for open/buy.
 */
export function minimalSafeActionsForOpenAndBuy(state) {
  const required = [];
  const optionalTimelocked = [];
  if (state.openedAt === 0n || state.openedAt === 0) {
    required.push({ method: "open", timelockHours: 0, reason: "sets openedAt; onlyOwner; no other deps" });
  }
  if (!state.verifier || state.verifier === "0x0000000000000000000000000000000000000000") {
    required.push({
      method: "queueSetVerifier+executeSetVerifier",
      timelockHours: 48,
      reason: "verify() needs a non-zero verifier (already set at deploy on mainnet hub)",
    });
  }
  if (!state.returnVerifier || state.returnVerifier === "0x0000000000000000000000000000000000000000") {
    optionalTimelocked.push({
      method: "queueSetReturnVerifier",
      timelockHours: 48,
      reason: "sell-back only; not required for open/buy",
    });
  }
  if (!state.returnCosigner || state.returnCosigner === "0x0000000000000000000000000000000000000000") {
    optionalTimelocked.push({
      method: "queueSetReturnCosigner",
      timelockHours: 48,
      reason: "Base mainnet sellBack needs cosigner; not required for open/buy",
    });
  }
  optionalTimelocked.push({
    method: "queueSetTrustedRouter",
    timelockHours: 48,
    reason: "only for atomic LI.FI buy(recipient≠msg.sender); current UI uses recipient=msg.sender",
  });
  return { required, optionalTimelocked };
}

/** True if a 48h queue started at `nowSec` can execute before `openDeadlineSec`. */
export function timelockFitsBeforeDeadline(nowSec, openDeadlineSec, timelockSec = Number(ADMIN_TIMELOCK_SECONDS)) {
  return nowSec + timelockSec <= openDeadlineSec;
}

export function assertLaunchSnapshot(state) {
  const errors = [];
  if (state.owner?.toLowerCase() !== SAFE_OWNER.toLowerCase()) {
    errors.push(`owner ${state.owner} != Safe ${SAFE_OWNER}`);
  }
  if (BigInt(state.peopleChainId) !== EXPECTED_PEOPLE_CHAIN_ID) {
    errors.push(`PEOPLE_CHAIN_ID ${state.peopleChainId} != ${EXPECTED_PEOPLE_CHAIN_ID}`);
  }
  if (state.verifier?.toLowerCase() !== EXPECTED_VERIFIER.toLowerCase()) {
    errors.push(`verifier ${state.verifier} != ${EXPECTED_VERIFIER}`);
  }
  if (state.paused) errors.push("hub is paused");
  return errors;
}

export function openCalldata() {
  return "0xfcfff16f";
}

async function liveMain() {
  const { createPublicClient, http, getAddress, parseAbi } = await import("viem");
  const { base } = await import("viem/chains");
  const rpc = process.env.BASE_RPC_URL || "https://mainnet.base.org";
  const client = createPublicClient({ chain: base, transport: http(rpc) });
  const hub = getAddress(HUB_V2);
  const abi = parseAbi([
    "function owner() view returns (address)",
    "function openedAt() view returns (uint256)",
    "function paused() view returns (bool)",
    "function verifier() view returns (address)",
    "function returnVerifier() view returns (address)",
    "function returnCosigner() view returns (address)",
    "function PEOPLE_CHAIN_ID() view returns (uint256)",
    "function ADMIN_TIMELOCK() view returns (uint256)",
  ]);
  const read = (functionName) => client.readContract({ address: hub, abi, functionName });
  const state = {
    owner: await read("owner"),
    openedAt: await read("openedAt"),
    paused: await read("paused"),
    verifier: await read("verifier"),
    returnVerifier: await read("returnVerifier"),
    returnCosigner: await read("returnCosigner"),
    peopleChainId: await read("PEOPLE_CHAIN_ID"),
    adminTimelock: await read("ADMIN_TIMELOCK"),
  };
  const errors = assertLaunchSnapshot(state);
  const plan = minimalSafeActionsForOpenAndBuy(state);
  const openDeadline = Date.parse("2026-12-10T00:00:00.000Z") / 1000;
  const now = Math.floor(Date.now() / 1000);
  console.log(JSON.stringify({
    hub,
    state: {
      ...state,
      openedAt: state.openedAt.toString(),
      peopleChainId: state.peopleChainId.toString(),
      adminTimelock: state.adminTimelock.toString(),
    },
    snapshotErrors: errors,
    plan,
    timelockFitsBeforeOpen: timelockFitsBeforeDeadline(now, openDeadline),
    openCalldata: openCalldata(),
    startBlockHint: EXPECTED_START_BLOCK.toString(),
  }, null, 2));
  if (errors.length) process.exitCode = 2;
}

const isMain = process.argv[1] && process.argv[1].endsWith("sale-launch-hub-checks.mjs");
if (isMain && process.env.SALE_LAUNCH_LIVE === "1") {
  liveMain().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
