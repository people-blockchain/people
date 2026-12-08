import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ADMIN_TIMELOCK_SECONDS,
  EXPECTED_START_BLOCK,
  HUB_V2,
  SAFE_OWNER,
  assertLaunchSnapshot,
  minimalSafeActionsForOpenAndBuy,
  openCalldata,
  timelockFitsBeforeDeadline,
} from "./sale-launch-hub-checks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const saleLaunchDir = join(root, "docs/sale-launch");

test("minimal plan: open is required; return/router are optional 48h", () => {
  const plan = minimalSafeActionsForOpenAndBuy({
    openedAt: 0n,
    verifier: "0x8a00541043E3B1F5F8103e0d02fdb6D2c97dF9b1",
    returnVerifier: "0x0000000000000000000000000000000000000000",
    returnCosigner: "0x0000000000000000000000000000000000000000",
  });
  assert.equal(plan.required.length, 1);
  assert.equal(plan.required[0].method, "open");
  assert.equal(plan.required[0].timelockHours, 0);
  assert.ok(plan.optionalTimelocked.every((x) => x.timelockHours === 48));
  assert.ok(plan.optionalTimelocked.some((x) => x.method === "queueSetReturnVerifier"));
  assert.ok(plan.optionalTimelocked.some((x) => x.method === "queueSetTrustedRouter"));
});

test("minimal plan: no Safe action when already open and verifier set", () => {
  const plan = minimalSafeActionsForOpenAndBuy({
    openedAt: 1n,
    verifier: "0x8a00541043E3B1F5F8103e0d02fdb6D2c97dF9b1",
    returnVerifier: "0x1111111111111111111111111111111111111111",
    returnCosigner: "0x2222222222222222222222222222222222222222",
  });
  assert.equal(plan.required.length, 0);
});

test("48h timelock does not fit in a 31h window before open", () => {
  const open = Date.parse("2026-12-10T00:00:00.000Z") / 1000;
  const now = Date.parse("2026-12-08T17:00:00.000Z") / 1000;
  assert.equal(timelockFitsBeforeDeadline(now, open, Number(ADMIN_TIMELOCK_SECONDS)), false);
  assert.equal(timelockFitsBeforeDeadline(open - 48 * 3600, open), true);
});

test("open calldata selector", () => {
  assert.equal(openCalldata(), "0xfcfff16f");
});

test("snapshot asserts known Safe + verifier + 97400", () => {
  assert.deepEqual(
    assertLaunchSnapshot({
      owner: SAFE_OWNER,
      peopleChainId: 97400n,
      verifier: "0x8a00541043E3B1F5F8103e0d02fdb6D2c97dF9b1",
      paused: false,
    }),
    [],
  );
  assert.ok(assertLaunchSnapshot({
    owner: SAFE_OWNER,
    peopleChainId: 97401n,
    verifier: "0x8a00541043E3B1F5F8103e0d02fdb6D2c97dF9b1",
    paused: false,
  }).length > 0);
});

test("Safe Builder JSON batches target the V2 hub and Safe", () => {
  const files = readdirSync(saleLaunchDir).filter((f) => f.startsWith("safe-tx-") && f.endsWith(".json"));
  assert.ok(files.length >= 5, `expected Safe JSON files, got ${files.join(",")}`);
  for (const name of files) {
    const json = JSON.parse(readFileSync(join(saleLaunchDir, name), "utf8"));
    assert.equal(json.chainId, "8453");
    assert.equal(json.meta.createdFromSafeAddress.toLowerCase(), SAFE_OWNER.toLowerCase());
    assert.equal(json.transactions[0].to.toLowerCase(), HUB_V2.toLowerCase());
    assert.equal(json.transactions[0].value, "0");
  }
  const open = JSON.parse(readFileSync(join(saleLaunchDir, "safe-tx-01-open.json"), "utf8"));
  assert.equal(open.transactions[0].data, openCalldata());
  assert.equal(open.transactions[0].contractMethod.name, "open");
});

test("relayer env example pins START_BLOCK and SKIP_FAILED_DELIVERIES", () => {
  const envEx = readFileSync(join(root, "contracts/scripts/sale-delivery-relayer.env.example"), "utf8");
  assert.match(envEx, new RegExp(`START_BLOCK=${EXPECTED_START_BLOCK}`));
  assert.match(envEx, /SKIP_FAILED_DELIVERIES=1/);
  assert.match(envEx, /PEOPLE_MAINNET_CHAIN_ID=97400/);
  assert.match(envEx, new RegExp(HUB_V2, "i"));
  assert.doesNotMatch(envEx, /0x[0-9a-fA-F]{64}/);
});

test("launch runbook states timelock is not required for open/buy", () => {
  const md = readFileSync(join(root, "docs/SALE-LAUNCH-10DEC.md"), "utf8");
  assert.match(md, /Is any 48h-timelocked call required for `open\(\)` or for buying\?/i);
  assert.match(md, /\*\*No\.\*\*/);
  assert.match(md, /safe-tx-01-open\.json/);
  assert.match(md, /65153417/);
});
