import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  turnkeyStartFailureMessage,
  turnkeyStartWithoutSession,
} from "../src/lib/turnkey-sign-in-gate.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("automatic People Wallet start on /login stays silent for a guest", () => {
  assert.equal(turnkeyStartWithoutSession("auto"), "none");
  assert.equal(turnkeyStartFailureMessage("unauthorized", "auto"), "none");
});

test("a guest who taps the People Wallet button is asked to sign in, not told creation failed", () => {
  assert.equal(turnkeyStartWithoutSession("manual"), "sign_in_required");
  assert.equal(turnkeyStartFailureMessage("unauthorized", "manual"), "sign_in_required");
});

test("signed-in failures keep their messages", () => {
  for (const trigger of ["auto", "manual"]) {
    assert.equal(turnkeyStartFailureMessage("create_failed", trigger), "create_failed");
    assert.equal(turnkeyStartFailureMessage("unknown", trigger), "upgrade_failed");
  }
});

test("WalletTurnkeySignIn routes autoConnect and missing sessions through the gate", () => {
  const src = readFileSync(join(root, "src/components/wallet/WalletTurnkeySignIn.tsx"), "utf8");
  assert.match(src, /if \(autoConnect\) void start\("auto"\)/);
  assert.match(src, /onClick=\{\(\) => void start\("manual"\)\}/);
  const noSession = src.slice(src.indexOf("if (!user?.id) {"), src.indexOf("const status = await fetchTurnkeyStatus()"));
  assert.match(noSession, /turnkeyStartWithoutSession\(trigger\)/);
  assert.doesNotMatch(noSession, /turnkeyCreateFailed/);
});
