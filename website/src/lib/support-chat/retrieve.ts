import type { KbChunk, KbIndexFile, SupportKbEntryRow } from "./kb-types";
import { termFreq, tokenize } from "./tokenize";

const K1 = 1.5;
const B = 0.75;
const TOP_K = 8;
const MIN_SCORE = 0.35;
const STOP = new Set([
  "the", "and", "for", "how", "do", "in", "is", "a", "to", "of", "i", "we", "you",
  "what", "with", "on", "it", "this", "that", "or", "be", "an", "at", "as",
]);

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

/** Rank generated site chunks plus optional manual DB entries for one question. */
export function retrieveChunks(
  question: string,
  locale: string,
  manual: SupportKbEntryRow[] = [],
  topK: number = TOP_K,
): RetrievedChunk[] {
  const site = ensureSiteIndex();
  const extra = kbRowsToChunks(manual);
  const preparedExtra = extra.length ? prepare([...siteChunks, ...extra]) : site;
  const queryTf = termFreq(tokenize(question).filter((t) => t.length > 2 && !STOP.has(t)));
  if (queryTf.size === 0) return [];
  const scored: RetrievedChunk[] = [];
  for (const doc of preparedExtra.prepared) {
    let score = bm25(queryTf, doc, preparedExtra.avgdl, preparedExtra.idf);
    if (score <= 0) continue;
    score *= localeBoost(doc.chunk.locale, locale);
    if (doc.chunk.source === "wallet-setup" || doc.chunk.source === "sale-config") score *= 1.8;
    if (score >= MIN_SCORE) scored.push({ chunk: doc.chunk, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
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
