/**
 * Build a lexical knowledge-base index for the site support assistant.
 * Dependency-light: reads files, no sale/viem imports.
 * website/: node --experimental-strip-types scripts/build-support-kb.ts
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { KbChunk, KbIndexFile } from "../src/lib/support-chat/kb-types.ts";

const websiteRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(websiteRoot, "..");
const outFile = join(websiteRoot, "src/lib/support-chat/kb-index.json");

const LANGS = ["en", "es", "pt", "fr", "de", "it", "tr", "vi", "id", "zh", "ar", "ru"] as const;
const CHUNK_CHARS = 1100;

function flattenStrings(value: unknown, prefix = "", out: { path: string; text: string }[] = []) {
  if (typeof value === "string") {
    const text = value.replace(/\s+/g, " ").trim();
    if (text.length >= 12) out.push({ path: prefix, text });
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => flattenStrings(item, `${prefix}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      flattenStrings(item, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

function pack(idPrefix: string, locale: string, source: string, title: string, pieces: string[]): KbChunk[] {
  const chunks: KbChunk[] = [];
  let buf = "";
  let n = 0;
  const flush = () => {
    const text = buf.trim();
    if (text.length < 24) {
      buf = "";
      return;
    }
    n += 1;
    chunks.push({
      id: `${idPrefix}:${n}`,
      locale,
      title: n === 1 ? title : `${title} (${n})`,
      source,
      text: text.slice(0, 4000),
    });
    buf = "";
  };
  for (const piece of pieces) {
    const p = piece.replace(/\s+/g, " ").trim();
    if (!p) continue;
    if (buf.length + p.length + 1 > CHUNK_CHARS && buf.length > 0) flush();
    buf = buf ? `${buf}\n${p}` : p;
  }
  flush();
  return chunks;
}

function walkFiles(dir: string, acc: string[] = [], exts = new Set([".md", ".json", ".ts"])): string[] {
  let entries: string[] = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return acc;
  }
  for (const name of entries) {
    if (name === "node_modules" || name === ".git" || name === "audit-final" || name === "screenshots") continue;
    const full = join(dir, name);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) walkFiles(full, acc, exts);
    else if (exts.has(extname(name))) acc.push(full);
  }
  return acc;
}

function localeFromName(file: string): string {
  const m = /-([a-z]{2})\.(json|md|ts)$/.exec(file.replace(/\\/g, "/"));
  return m ? m[1] : "en";
}

/** Pull JSON-like string values from a TS locale module without executing it. */
function stringsFromTsModule(src: string): string[] {
  const out: string[] = [];
  const re = /"((?:\\.|[^"\\])*)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const text = m[1].replace(/\\n/g, " ").replace(/\\"/g, '"').replace(/\s+/g, " ").trim();
    if (text.length >= 12 && /[ \p{L}]/u.test(text)) out.push(text);
  }
  return out;
}

function markdownChunks(file: string, source: string): KbChunk[] {
  const raw = readFileSync(file, "utf8").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
  const locale = localeFromName(file);
  const rel = relative(repoRoot, file);
  const sections = raw.split(/\n(?=#{1,3} )/);
  const chunks: KbChunk[] = [];
  sections.forEach((section, i) => {
    const lines = section.trim();
    if (lines.length < 40) return;
    const titleLine = lines.split("\n")[0].replace(/^#+\s*/, "").trim() || rel;
    chunks.push(...pack(`md:${rel}:${i}`, locale, source, titleLine, [lines.slice(0, 6000)]));
  });
  return chunks;
}

function parseSolidityFacts(sol: string): string[] {
  const lines: string[] = [];
  const constRe = /uint256 public constant ([A-Z0-9_]+)\s*=\s*([^;]+);/g;
  let m: RegExpExecArray | null;
  while ((m = constRe.exec(sol))) {
    lines.push(`${m[1]} = ${m[2].trim()}`);
  }
  const stateRe = /(uint\d+|bool) public (\w+)\s*=\s*([^;]+);/g;
  while ((m = stateRe.exec(sol))) {
    lines.push(`${m[2]} = ${m[3].trim()}`);
  }
  return lines;
}

function usd6(label: string, raw: string): string | null {
  const n = (raw ?? "").replace(/_/g, "").replace(/\s+/g, "");
  const m = /^(\d+)e6$/.exec(n);
  if (m) return `${label}: ${m[1]} USDC (6 decimals, ${m[1]}e6)`;
  return null;
}

function readNamedExportObject(file: string, exportName: string): Record<string, string> {
  const src = readFileSync(file, "utf8");
  const start = src.indexOf(`export const ${exportName}`);
  if (start < 0) return {};
  const brace = src.indexOf("{", start);
  let depth = 0;
  let end = brace;
  for (let i = brace; i < src.length; i += 1) {
    if (src[i] === "{") depth += 1;
    else if (src[i] === "}") {
      depth -= 1;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  const body = src.slice(brace, end + 1);
  const out: Record<string, string> = {};
  const re = /(\w+)\s*:\s*([^,\n]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    out[m[1]] = m[2].trim().replace(/,$/, "");
  }
  return out;
}

function saleRuleChunks(): KbChunk[] {
  const hubPath = join(repoRoot, "contracts/src/sale/PplCurveHubV2.sol");
  const sol = readFileSync(hubPath, "utf8");
  const facts = parseSolidityFacts(sol);
  const decoded: string[] = [];
  for (const line of facts) {
    const [name, value] = line.split(" = ");
    const pretty = usd6(name, value ?? "");
    decoded.push(pretty ?? line);
  }
  const sale = readNamedExportObject(join(websiteRoot, "src/lib/sale/config.ts"), "SALE");
  const sell = readNamedExportObject(join(websiteRoot, "src/lib/sale/config.ts"), "SELL_BACK");
  const curve = readNamedExportObject(join(websiteRoot, "src/lib/sale/config.ts"), "CURVE");
  const v2 = readNamedExportObject(join(websiteRoot, "src/lib/sale/v2/constants.ts"), "V2_SALE");
  const chainNames = readFileSync(join(websiteRoot, "src/lib/people-chain-names.ts"), "utf8");
  const chainId = /PEOPLE_MAINNET_BETA_CHAIN_ID = (\d+)/.exec(chainNames)?.[1] ?? "97400";
  const baseId = /BASE_MAINNET_CHAIN_ID = (\d+)/.exec(chainNames)?.[1] ?? "8453";
  const rpc = /PEOPLE_MAINNET_RPC_URL = "([^"]+)"/.exec(chainNames)?.[1] ?? "https://rpc.peopleblockchain.network";
  const opening = /SALE_OPENING_DATE_UTC[^=]*=\s*"([^"]+)"/.exec(
    readFileSync(join(websiteRoot, "src/lib/sale/config.ts"), "utf8"),
  )?.[1];

  const narrative = [
    "PPL public sale (PplCurveHubV2 on Base).",
    `Sale chain for the hub: Base, chain id ${baseId}.`,
    `PPL is credited on the PEOPLE network, chain id ${chainId}. Wallet network name is "PEOPLE".`,
    `Native coin on PEOPLE: PPL, 18 decimals. RPC: ${rpc}.`,
    `On-chain default minBuyUsd6 = MIN_BUY_USD6 = 10e6 = 10 USDC. Do not invent another minimum.`,
    `maxPerBuy: MAX_BUY_USD6 = 500e6 = 500 USDC per purchase. Site SALE.maxPerBuyUsd matches (500).`,
    `The hub on Base mainnet accepts Circle USDC only (BASE_MAINNET_USDC). It does not take USDT.`,
    `The /buy page may swap other tokens (including USDT) to USDC on Base via LI.FI; the hub buy is still USDC.`,
    `TON and Tonkeeper are not supported pay-from chains (PAY_FROM_OTHER_CHAINS.ton = false).`,
    `Per person per rolling 24 hours buy cap: BUY_CAP_DAY_USD6 = 2000e6 = 2000 USDC.`,
    `Buy cooldown: BUY_COOLDOWN = 60 seconds.`,
    `Default window: maxBuysPer24h = 20, maxSellsPer24h = 10, minSellUsd6 = 1e6 (1 USDC).`,
    `Hold before sell-back: HOLD = 30 days per lot.`,
    `Sell-back is verified-only: the hub pays USDC on Base only against a PEOPLE-network return attestation (sell-back verified only).`,
    `Sell-back daily person cap: SELL_CAP_DAY_USD6 = 2000e6 = 2000 USDC; global cap SELL_GLOBAL_CAP_BPS = 200 (2% of reserve).`,
    `Sell-back fees: FEE_LOW_BPS = 150 (1.5%), FEE_HIGH_BPS = 300 (3%) above FEE_HIGH_THRESHOLD_BPS = 100.`,
    `Whitelist period constant WHITELIST_PERIOD = 7 days; verification is required for the whole sale.`,
    `Curve supply from hub SUPPLY_PPL = 100_000_000e18. Raise cap RAISE_CAP_USD6 = 4_000_000e6 = 4,000,000 USDC.`,
    `Site SALE.minPerBuyUsd = ${sale.minPerBuyUsd ?? 10}, maxPerBuyUsd = ${sale.maxPerBuyUsd}, maxPerDayUsd = ${sale.maxPerDayUsd}, cooldownSeconds = ${sale.cooldownSeconds}.`,
    `V2_SALE.minPerBuyUsd = ${v2.minPerBuyUsd ?? 10}, holdDays = ${v2.holdDays ?? 30}.`,
    `Curve startPriceUsd = ${curve.startPriceUsd}, ceilingPriceUsd = ${curve.ceilingPriceUsd}, supplyPpl = ${curve.supplyPpl}.`,
    `SELL_BACK.verifiedOnly = ${sell.verifiedOnly}, holdDays = ${sell.holdDays}, perPersonPerDayUsd = ${sell.perPersonPerDayUsd}.`,
    `Sale opening date UTC: ${opening ?? "2026-12-10"}.`,
    `Reserve share at buy: 50% (RESERVE_BPS = 5000). Liquidity release delay: 30 days.`,
    "Never give price predictions or financial advice. Quote only these numbers.",
  ];
  return [
    ...pack("sale:rules", "all", "sale-config", "PPL sale rules (site config + PplCurveHubV2)", [
      ...narrative,
      "Raw hub constants:",
      ...decoded.slice(0, 80),
    ]),
    ...pack("sale:refunds", "all", "sale-config", "Refunds and sell-back (PplCurveHubV2)", [
      "Refunds: none. Purchases are final. SALE.refunds = false. There is no money-back, reembolso, возврат денег, or change-my-mind refund.",
      "If the buyer changes their mind they cannot get a refund of the USDC paid into the hub.",
      `The only way to exit PPL back to USDC is sell-back (verified people only), after a ${sell.holdDays ?? 30}-day hold per lot (HOLD = 30 days).`,
      "Sell-back pays USDC on Base (chain 8453), not USDT.",
      "Sell-back fees: 1.5% (FEE_LOW_BPS = 150), and 3% (FEE_HIGH_BPS = 300) only on the part of rolling-24h sell-backs above 1% of the reserve.",
      "Sell-back caps: 2000 USDC per person per rolling 24 hours; global 2% of reserve (SELL_GLOBAL_CAP_BPS = 200). Closes at graduation.",
    ]),
    ...pack("wallet:network", "all", "wallet-setup", "Which wallet and how to add PEOPLE", [
      `In wallets the network name is "PEOPLE" (not "PEOPLE Mainnet").`,
      `EVM chain id: ${chainId}.`,
      `RPC URL: ${rpc}.`,
      `Block explorer: https://www.peopleblockchain.network/explorer`,
      `Native currency: People / PPL, 18 decimals.`,
      `The PPL sale hub is on Base, chain id ${baseId}. You pay Circle USDC on Base (USDT only after a LI.FI swap to USDC); PPL is credited on PEOPLE ${chainId}.`,
      "Wallets on the current /buy page: PEOPLE Wallet (sign in with Google or email), MetaMask, Trust Wallet, WalletConnect.",
      "Phantom is not listed on /buy. Tonkeeper and TON are not supported (PAY_FROM_OTHER_CHAINS.ton = false).",
      "Paying from Solana or Tron is a LI.FI swap to USDC on Base, then the hub buy in USDC.",
      `Add PEOPLE in MetaMask, Trust Wallet or WalletConnect via wallet_addEthereumChain: chainName PEOPLE, chainId ${chainId}.`,
      "Never ask for a seed phrase or private key. Recovery phrases stay on the user's device.",
    ]),
  ];
}

function collect(): KbChunk[] {
  const chunks: KbChunk[] = [];
  const localesDir = join(websiteRoot, "src/lib/locales");
  for (const lang of LANGS) {
    const file = join(localesDir, `${lang}.ts`);
    const pieces = stringsFromTsModule(readFileSync(file, "utf8"));
    chunks.push(...pack(`locales:${lang}`, lang, "i18n", `Site copy (${lang})`, pieces));
  }

  const surfacesDir = join(websiteRoot, "src/lib/locales/surfaces");
  for (const file of readdirSync(surfacesDir).filter((f) => f.endsWith(".json"))) {
    const lang = localeFromName(file);
    const data = JSON.parse(readFileSync(join(surfacesDir, file), "utf8")) as unknown;
    const pieces = flattenStrings(data, file.replace(/\.json$/, "")).map((s) => s.text);
    chunks.push(...pack(`surface:${file}`, lang, "i18n-surface", file, pieces));
  }

  for (const md of walkFiles(join(websiteRoot, "src/content"), [], new Set([".md"]))) {
    chunks.push(...markdownChunks(md, "litepaper"));
  }
  for (const md of walkFiles(join(websiteRoot, "docs"), [], new Set([".md"]))) {
    if (md.includes("/design/") || md.includes("FIX-RU") || md.includes("i18n-status")) continue;
    if (/ppl-sale-page/i.test(md)) continue;
    chunks.push(...markdownChunks(md, "website-docs"));
  }
  for (const md of walkFiles(join(repoRoot, "docs"), [], new Set([".md"]))) {
    const rel = relative(repoRoot, md);
    if (rel.startsWith("docs/audit") || rel.includes("screenshots") || rel.includes("ops/")) continue;
    chunks.push(...markdownChunks(md, "repo-docs"));
  }

  chunks.push(...saleRuleChunks());
  return chunks;
}

const chunks = collect();
const index: KbIndexFile = {
  version: 1,
  generatedAt: new Date().toISOString(),
  chunks,
};
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(index)}\n`);
console.log(`Wrote ${chunks.length} chunks to ${relative(websiteRoot, outFile)}`);
