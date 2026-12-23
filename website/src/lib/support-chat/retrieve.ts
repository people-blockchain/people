import type { KbChunk, KbIndexFile, SupportKbEntryRow } from "./kb-types";
import { termFreq, tokenize } from "./tokenize";

const K1 = 1.5;
const B = 0.75;
const TOP_K = 8;
/** Passage must beat this after locale/source boost or the query is treated as off-topic. */
export const SUPPORT_RELEVANCE_MIN = 0.35;

const STOP = new Set([
  "the", "and", "for", "how", "do", "in", "is", "a", "to", "of", "i", "we", "you",
  "what", "with", "on", "it", "this", "that", "or", "be", "an", "at", "as",
  "как", "что", "это", "для", "при",
]);

/** Cross-lingual hints so inflected Russian/Ukrainian queries still hit English sale facts. */
const GLOSSARY: { re: RegExp; en: string }[] = [
  { re: /минимальн/u, en: "minimum min buy" },
  { re: /сумм/u, en: "amount usd" },
  { re: /покупк|купить|купит/u, en: "buy purchase" },
  { re: /кошел/u, en: "wallet metamask" },
  { re: /сет/u, en: "network chain" },
  { re: /возврат|вернуть|передумал/u, en: "refund sell-back no refunds purchases final" },
  { re: /refund|reembolso|rembours|erstatt|rimbors|reembol/iu, en: "refund sell-back no refunds purchases final" },
  { re: /change my mind|money back/iu, en: "refund sell-back no refunds" },
  { re: /газ|комисси/u, en: "gas fee eth" },
  { re: /холд|держа/u, en: "hold 30 days" },
  { re: /продаж/u, en: "sale sell" },
  { re: /открыв|старт/u, en: "open opening date" },
];

type Prepared = {
  chunk: KbChunk;
  tf: Map<string, number>;
  len: number;
};

function prepare(chunks: KbChunk[]): { prepared: Prepared[]; avgdl: number; idf: Map<string, number> } {
  const prepared: Prepared[] = [];
  const df = new Map<string, number>();
  let totalLen = 0;
  for (const chunk of chunks) {
    const tokens = tokenize(`${chunk.title} ${chunk.text}`);
    const tf = termFreq(tokens);
    const len = Math.max(tokens.length, 1);
    totalLen += len;
    prepared.push({ chunk, tf, len });
    for (const term of tf.keys()) df.set(term, (df.get(term) ?? 0) + 1);
  }
  const N = Math.max(prepared.length, 1);
  const idf = new Map<string, number>();
  for (const [term, n] of df) {
    idf.set(term, Math.log(1 + (N - n + 0.5) / (n + 0.5)));
  }
  return { prepared, avgdl: totalLen / N, idf };
}

function bm25(queryTf: Map<string, number>, doc: Prepared, avgdl: number, idf: Map<string, number>): number {
  let score = 0;
  for (const [term, qf] of queryTf) {
    const f = doc.tf.get(term);
    if (!f) continue;
    const idfTerm = idf.get(term) ?? 0;
    const denom = f + K1 * (1 - B + B * (doc.len / avgdl));
    score += idfTerm * ((f * (K1 + 1)) / denom) * (1 + Math.log(1 + qf));
  }
  return score;
}

let siteIndex: ReturnType<typeof prepare> | null = null;
let siteChunks: KbChunk[] = [];

export function loadSiteKb(index: KbIndexFile): void {
  siteChunks = index.chunks;
  siteIndex = prepare(siteChunks);
}

function ensureSiteIndex(): ReturnType<typeof prepare> {
  if (siteIndex) return siteIndex;
  throw new Error("support KB index is not loaded");
}

export function siteKbStats(): { chunks: number } {
  return { chunks: siteChunks.length };
}

function localeBoost(chunkLocale: string, queryLocale: string): number {
  if (chunkLocale === queryLocale) return 1.35;
  if (chunkLocale === "en" || chunkLocale === "all") return 1.05;
  return 0.85;
}

export type RetrievedChunk = { chunk: KbChunk; score: number };

function kbRowsToChunks(rows: SupportKbEntryRow[]): KbChunk[] {
  return rows.map((row) => ({
    id: `db:${row.id}`,
    locale: row.locale?.trim() || "all",
    title: row.question,
    source: "manual",
    text: `${row.question}\n${row.answer}`,
  }));
}

export function glossaryEnglishTerms(question: string): string[] {
  const q = question.toLowerCase();
  const extra: string[] = [];
  for (const row of GLOSSARY) {
    if (row.re.test(q)) extra.push(...row.en.split(" "));
  }
  return extra;
}

function queryTfFrom(question: string): Map<string, number> {
  const tokens = tokenize(question)
    .concat(glossaryEnglishTerms(question))
    .filter((t) => t.length > 2 && !STOP.has(t));
  return termFreq(tokens);
}

function scoreDocs(
  queryTf: Map<string, number>,
  prepared: ReturnType<typeof prepare>,
  locale: string,
  topK: number,
): RetrievedChunk[] {
  if (queryTf.size === 0) return [];
  const scored: RetrievedChunk[] = [];
  for (const doc of prepared.prepared) {
    let score = bm25(queryTf, doc, prepared.avgdl, prepared.idf);
    if (score <= 0) continue;
    score *= localeBoost(doc.chunk.locale, locale);
    if (doc.chunk.source === "wallet-setup" || doc.chunk.source === "sale-config") score *= 2.6;
    if (score >= SUPPORT_RELEVANCE_MIN) scored.push({ chunk: doc.chunk, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

function mergeHits(a: RetrievedChunk[], b: RetrievedChunk[], topK: number): RetrievedChunk[] {
  const byId = new Map<string, RetrievedChunk>();
  for (const hit of [...a, ...b]) {
    const prev = byId.get(hit.chunk.id);
    if (!prev || hit.score > prev.score) byId.set(hit.chunk.id, hit);
  }
  return [...byId.values()].sort((x, y) => y.score - x.score).slice(0, topK);
}

/** Rank generated site chunks plus optional manual DB entries for one question. */
export function retrieveChunks(
  question: string,
  locale: string,
  manual: SupportKbEntryRow[] = [],
  topK: number = TOP_K,
): RetrievedChunk[] {
  const site = ensureSiteIndex();
  const extra = kbRowsToChunks(manual);
  const prepared = extra.length ? prepare([...siteChunks, ...extra]) : site;
  let hits = scoreDocs(queryTfFrom(question), prepared, locale, topK);
  const gloss = glossaryEnglishTerms(question);
  const hasCanonical = hits.some(
    (h) => h.chunk.source === "sale-config" || h.chunk.source === "wallet-setup" || h.chunk.source === "manual",
  );
  if (gloss.length && (locale !== "en" || !hasCanonical)) {
    const enHits = scoreDocs(termFreq(gloss.filter((t) => t.length > 2)), prepared, "en", topK).map((h) =>
      h.chunk.source === "sale-config" || h.chunk.source === "wallet-setup" ? { ...h, score: h.score * 1.4 } : h,
    );
    hits = mergeHits(hits, enHits, topK);
  }
  return hits;
}

const DOMAIN_RE =
  /ppl|people|usdc|usdt|wallet|metamask|sale|buy|network|chain|base|gas|refund|reembolso|hold|sell-?back|кошел|покуп|продаж|сет|газ|минималь|сумм|возврат|вернуть|холд|комисси|97400|8453/i;

export function queryLooksLikePeopleTopic(question: string): boolean {
  return DOMAIN_RE.test(question) || glossaryEnglishTerms(question).length > 0;
}

export function isOnTopicHits(hits: RetrievedChunk[]): boolean {
  return (hits[0]?.score ?? 0) >= SUPPORT_RELEVANCE_MIN;
}

/** Grounded PEOPLE question: BM25 above threshold and either domain terms or a sale/wallet hit. */
export function shouldAnswerFromKb(question: string, hits: RetrievedChunk[]): boolean {
  if (!isOnTopicHits(hits)) return false;
  if (queryLooksLikePeopleTopic(question)) return true;
  const src = hits[0]?.chunk.source;
  return src === "sale-config" || src === "wallet-setup" || src === "manual";
}

export function formatContext(hits: RetrievedChunk[]): string {
  if (!hits.length) return "";
  return hits
    .map(
      (h, i) =>
        `[#${i + 1} ${h.chunk.source} ${h.chunk.locale} — ${h.chunk.title}]\n${h.chunk.text}`,
    )
    .join("\n\n");
}
