import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("all 12 locales have full support-chat copy (no English leftovers in gate langs)", async () => {
  const { SUPPORT_CHAT_COPY, SUPPORT_LOCALES } = await import("../src/lib/support-chat/copy.ts");
  assert.deepEqual([...SUPPORT_LOCALES].sort(), ["ar", "de", "en", "es", "fr", "id", "it", "pt", "ru", "tr", "vi", "zh"]);
  const keys = Object.keys(SUPPORT_CHAT_COPY.en).sort();
  for (const lang of SUPPORT_LOCALES) {
    assert.deepEqual(Object.keys(SUPPORT_CHAT_COPY[lang]).sort(), keys, lang);
    assert.equal(SUPPORT_CHAT_COPY[lang].suggestions.length, 3, lang);
    assert.ok(SUPPORT_CHAT_COPY[lang].passedToTeam.trim().length > 10, lang);
    assert.ok(SUPPORT_CHAT_COPY[lang].dailyLimit.includes("24"), lang);
    assert.ok(SUPPORT_CHAT_COPY[lang].offTopic.includes("PEOPLE"), lang);
  }
  assert.notEqual(SUPPORT_CHAT_COPY.ru.passedToTeam, SUPPORT_CHAT_COPY.en.passedToTeam);
  assert.notEqual(SUPPORT_CHAT_COPY.zh.greeting, SUPPORT_CHAT_COPY.en.greeting);
  assert.notEqual(SUPPORT_CHAT_COPY.es.subtitle, SUPPORT_CHAT_COPY.en.subtitle);
});

test("BM25 retrieval ranks sale minimum and PEOPLE network chunks", async () => {
  const { loadSiteKb, retrieveChunks } = await import("../src/lib/support-chat/retrieve.ts");
  const index = JSON.parse(readFileSync(join(root, "src/lib/support-chat/kb-index.json"), "utf8"));
  loadSiteKb(index);
  assert.ok(index.chunks.length > 20, "generated index should not be empty");
  const blob = index.chunks.map((c) => c.text).join("\n");
  assert.match(blob, /minBuyUsd6/);
  assert.match(blob, /10 USDC/);
  assert.match(blob, /97400/);
  assert.match(blob, /8453/);
  assert.match(blob, /"PEOPLE"/);
  const buy = retrieveChunks("What is the minimum buy in USDC?", "en");
  assert.ok(buy.length >= 1);
  assert.match(buy.map((h) => h.chunk.text).join("\n"), /10/);
  const net = retrieveChunks("How do I add the PEOPLE network in MetaMask?", "en");
  assert.match(net.map((h) => h.chunk.text).join("\n"), /97400/);
  const ruMin = retrieveChunks("Какая минимальная сумма покупки PPL?", "ru");
  assert.ok(ruMin.length >= 1, "Russian min-buy query must retrieve sale facts");
  const ruFact = ruMin.find((h) => /minBuyUsd6|10 USDC|MIN_BUY/i.test(h.chunk.text));
  assert.ok(ruFact, "Russian min-buy must rank a sale min-buy passage");
  const { shouldAnswerFromKb } = await import("../src/lib/support-chat/retrieve.ts");
  assert.equal(shouldAnswerFromKb("Какая минимальная сумма покупки PPL?", ruMin), true);
  const refundQ = "Can I get a refund if I change my mind?";
  const refundHits = retrieveChunks(refundQ, "en");
  assert.equal(shouldAnswerFromKb(refundQ, refundHits), true);
  const refundText = refundHits.map((h) => h.chunk.text).join("\n");
  assert.match(refundText, /purchases are final|no refunds|SALE\.refunds/i);
  assert.match(refundText, /1\.5%/);
  assert.match(refundText, /30/);
  const ruRefund = retrieveChunks("Можно вернуть деньги если я передумал?", "ru");
  assert.equal(shouldAnswerFromKb("Можно вернуть деньги если я передумал?", ruRefund), true);
  assert.match(ruRefund.map((h) => h.chunk.text).join("\n"), /purchases are final|no refunds|SALE\.refunds/i);
  const walletHits = retrieveChunks("Which wallet can I use to buy?", "en");
  const walletCanon = walletHits.find((h) => h.chunk.source === "wallet-setup");
  assert.ok(walletCanon);
  assert.match(walletCanon.chunk.text, /Google or email/);
  assert.match(walletCanon.chunk.text, /MetaMask/);
  assert.match(walletCanon.chunk.text, /WalletConnect/);
  assert.match(walletCanon.chunk.text, /not listed on \/buy/);
  assert.equal(shouldAnswerFromKb("write me a python script to parse CSV", retrieveChunks("write me a python script to parse CSV", "en")), false);
  assert.equal(shouldAnswerFromKb("what's the weather in Paris", retrieveChunks("what's the weather in Paris", "en")), false);
});

test("DeepSeek client defaults to deepseek-flash and sends effort low", async () => {
  const { completeDeepSeek, deepseekModel } = await import("../src/lib/support-chat/deepseek.ts");
  delete process.env.DEEPSEEK_MODEL;
  process.env.DEEPSEEK_API_KEY = "sk-test";
  assert.equal(deepseekModel(), "deepseek-flash");
  let captured;
  const fetchImpl = async (url, init) => {
    captured = { url, body: JSON.parse(init.body) };
    return {
      ok: true,
      json: async () => ({ choices: [{ message: { content: "ok from context" } }] }),
    };
  };
  const result = await completeDeepSeek([{ role: "user", content: "hi" }], { fetchImpl });
  assert.equal(result.ok, true);
  assert.equal(captured.url, "https://api.deepseek.com/chat/completions");
  assert.equal(captured.body.model, "deepseek-flash");
  assert.equal(captured.body.effort, "low");
  assert.ok(captured.body.max_tokens <= 400);
  delete process.env.DEEPSEEK_API_KEY;
});

test("compare-support-models script has 10 questions, 3 off-topic probes, both models, and no hardcoded key", () => {
  const src = readFileSync(join(root, "scripts/compare-support-models.ts"), "utf8");
  assert.match(src, /deepseek-flash/);
  assert.match(src, /deepseek-v4-pro/);
  assert.match(src, /deepseekApiKey\(\)/);
  assert.match(src, /supportSystemPrompt/);
  assert.match(src, /retrieveChunks/);
  assert.match(src, /OFF_TOPIC/);
  assert.match(src, /python script to parse CSV/);
  assert.match(src, /translate this paragraph to French/);
  assert.match(src, /weather in Paris/);
  assert.match(src, /shouldAnswerFromKb/);
  assert.equal((src.match(/q: "/g) ?? []).length, 13);
  assert.doesNotMatch(src, /sk-[a-zA-Z0-9]{8,}/);
  assert.match(src, /DEEPSEEK_API_KEY is not set/);
});

test(".env.example documents assistant secrets without values", () => {
  const env = readFileSync(join(root, ".env.example"), "utf8");
  assert.match(env, /# DEEPSEEK_API_KEY=$/m);
  assert.match(env, /# DEEPSEEK_MODEL=deepseek-flash/);
  assert.match(env, /# SUPPORT_TEAM_API_SECRET=$/m);
  assert.match(env, /# SUPPORT_ESCALATION_WEBHOOK_URL=$/m);
  assert.match(env, /# SUPPORT_AI_DAILY_MAX_CALLS=1500/);
  assert.doesNotMatch(env, /DEEPSEEK_API_KEY=.+/);
});
