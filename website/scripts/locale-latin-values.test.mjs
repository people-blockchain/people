/**
 * Gate locales (ru/zh/es): scan JSON string values, litepaper body (not frontmatter),
 * and gate copy in src/lib locales/nodes/market-panel/founding TS modules.
 * - All langs: banned English UI/crypto roots (grep list + regex).
 * - ru/zh: standalone Latin tokens from the same deny list (brands: PEOPLE, PPL, USDC, USDT, Telegram, Blockchain).
 * - es: regex deny only (Spanish body uses Latin script).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { scanAllExtended } from "./locale-latin-scan.mjs";

test("ru/zh/es surface values, litepaper, and gate TS copy: no Latin/English leaks", async () => {
  const raw = await scanAllExtended();
  const problems = raw.map((item) => `${item.rel} ${item.path}: ${item.word}`);
  assert.deepEqual(
    problems,
    [],
    problems.slice(0, 40).join("\n") + (problems.length > 40 ? `\n…+${problems.length - 40} more` : ""),
  );
});