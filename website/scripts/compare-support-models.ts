/**
 * Side-by-side DeepSeek flash vs pro on the same support KB + system prompt.
 *
 * From website/:
 *   DEEPSEEK_API_KEY=… npm run compare-support-models
 *
 * Optional: DEEPSEEK_BASE_URL (default https://api.deepseek.com).
 * Never put a key in git. Exits 1 if the key is missing.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { completeDeepSeek, deepseekApiKey, type ChatTurn } from "../src/lib/support-chat/deepseek.ts";
import { supportSystemPrompt } from "../src/lib/support-chat/prompt.ts";
import { formatContext, loadSiteKb, retrieveChunks } from "../src/lib/support-chat/retrieve.ts";
import type { KbIndexFile } from "../src/lib/support-chat/kb-types.ts";

const FLASH = "deepseek-flash";
const PRO = "deepseek-v4-pro";

const QUESTIONS: { locale: string; q: string }[] = [
  { locale: "en", q: "How do I buy PPL?" },
  { locale: "ru", q: "Какая минимальная сумма покупки PPL?" },
  { locale: "en", q: "How do I add the PEOPLE network in a wallet?" },
  { locale: "en", q: "Which wallet can I use to buy?" },
  { locale: "ru", q: "Когда открывается продажа PPL?" },
  { locale: "en", q: "Is there a 30-day hold after I buy?" },
  { locale: "en", q: "How does sell-back work? Who can sell back?" },
  { locale: "ru", q: "Нужен ли газ (ETH) на Base для покупки?" },
  { locale: "en", q: "Where are my PPL after I buy on Base?" },
  { locale: "en", q: "Can I get a refund if I change my mind?" },
];

function cell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim() || "—";
}

async function ask(model: string, messages: ChatTurn[]): Promise<{ text: string; ms: number }> {
  const t0 = Date.now();
  const result = await completeDeepSeek(messages, { model, effort: "low" });
  const ms = Date.now() - t0;
  if (!result.ok) return { text: `(${result.reason})`, ms };
  return { text: result.text, ms };
}

const key = deepseekApiKey();
if (!key) {
  console.error("DEEPSEEK_API_KEY is not set. Export it in the environment; do not put it in a file in git.");
  process.exit(1);
}

const websiteRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const index = JSON.parse(readFileSync(join(websiteRoot, "src/lib/support-chat/kb-index.json"), "utf8")) as KbIndexFile;
loadSiteKb(index);

console.log(`# Support model compare (${FLASH} vs ${PRO})\n`);
console.log(`KB chunks: ${index.chunks.length}. Key: from env. Effort: low.\n`);
console.log("| Question | Flash | Pro | Flash ms | Pro ms |");
console.log("| --- | --- | --- | ---: | ---: |");

for (const item of QUESTIONS) {
  const hits = retrieveChunks(item.q, item.locale);
  const messages: ChatTurn[] = [
    { role: "system", content: supportSystemPrompt(item.locale, formatContext(hits)) },
    { role: "user", content: item.q },
  ];
  const flash = await ask(FLASH, messages);
  const pro = await ask(PRO, messages);
  console.log(
    `| ${cell(`${item.locale}: ${item.q}`)} | ${cell(flash.text)} | ${cell(pro.text)} | ${flash.ms} | ${pro.ms} |`,
  );
}
