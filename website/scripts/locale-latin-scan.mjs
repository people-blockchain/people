/** Shared gate-locale Latin / English leak scanner. */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const surfaces = join(root, "src/lib/locales/surfaces");
const litepaper = join(root, "src/content/litepaper");
export const GATE = ["ru", "zh", "es", "pt", "fr", "de", "it", "tr", "vi", "id", "ar"];

const REGEX_ONLY_LATIN_GATE = new Set(["es", "pt", "fr", "de", "it"]);

/** Brand tickers allowed as bare Latin tokens (case-insensitive). */
export const BRAND_WORDS = new Set(["people", "ppl", "usdc", "usdt", "telegram", "blockchain"]);

const LATIN = /\b[A-Za-z]{3,}\b/g;

/** Phrases stripped before scan (multi-word brands, providers, code names). */
const ALLOWED_PHRASES = [
  "PEOPLE Blockchain",
  "PEOPLE Mainnet Beta",
  "PEOPLE-Mainnet-Beta",
  "PEOPLE-Blockchain-Mainnet-Beta",
  "Mainnet Beta",
  "people_partner_ref",
  "CommunityAgentWallet",
  "StableFeeGateway",
  "PplCurveHub",
  "OpenZeppelin",
  "WalletConnect",
  "MetaMask",
  "Neon Postgres",
  "Auth.js / NextAuth",
  "Base mainnet",
  "Human Passport",
  "Proof of Humanity",
  "Terms of Service",
  "Privacy Policy",
  "Continue with Google",
  "Community Pool",
  "Growth Pool",
  "PEOPLE Wallet",
  "Trust Wallet",
  "Cookie",
  "airdrops",
  "CoinDesk",
  "YouTube",
  "Argon",
  "Labs",
  "Claude",
  "Gemini",
  "Fable",
  "Opus",
  "GPT",
  "Astra",
  "Founding 1,000",
  "Founding 1,000 Vault",
  "Founding 1,000 PPL",
  "Founding 1,000 Bounty",
  "Bounty Draw",
  "(bonding curve)",
  "bonding curve",
  "Token Factory",
  "FeeSplitter",
  "Community Pool",
  "Growth Pool",
  "Human Passport",
  "Litepaper",
  "Whitepaper",
  "Proof-of-Stake",
  "Proof-of-Work",
  "(Bonding Curve)",
  "(Creator Vesting)",
  "(Governance)",
  "(Litepaper)",
];

/** English UI/crypto roots — grep gate for all locales. */
const EN_DENY =
  /\b(?:testnets?|mainnets?|chain\s*id|cliff|tickers?|bonding|magic\s*links?|founding|bount(?:y|ies)|million\s+founders?|changelogs?|(?:un)?bonding|whitelists?|blacklists?|memecoins?|leaderboards?|whitepapers?|litepapers?|airdrops?|timelocks?|off[\s-]chains?|on[\s-]chains?|magic|dashboards?|referrals?|invites?|governances?|swaps?|stakings?|stake|vestings?|multisigs?|explorers?|factories?|human\s+passports?|onboardings?|finaliz(?:e|es|ed|ing)|verified|claims?)\b/gi;

const EN_WORD_DENY = new Set(
  [
    "testnet",
    "mainnet",
    "cliff",
    "ticker",
    "bonding",
    "founding",
    "bounty",
    "changelog",
    "pending",
    "unbonding",
    "whitelist",
    "blacklist",
    "memecoin",
    "leaderboard",
    "whitepaper",
    "litepaper",
    "airdrop",
    "timelock",
    "dashboard",
    "referral",
    "invite",
    "governance",
    "swap",
    "staking",
    "stake",
    "vesting",
    "multisig",
    "explorer",
    "factory",
    "magic",
    "link",
    "million",
    "founders",
    "holder",
    "cookie",
    "mint",
    "burn",
    "yield",
    "fees",
    "hold",
    "signup",
    "login",
    "email",
    "wallet",
    "token",
    "tokens",
    "pool",
    "curve",
    "human",
    "passport",
    "onboarding",
    "claim",
    "claims",
    "finalize",
    "verified",
    "seed",
    "vest",
    "email",
    "wallet",
  ].map((w) => w.toLowerCase()),
);

/** Calques and mixed-language phrases in gate locales (all langs). */
const CALQUE_PATTERNS = [
  { re: /绑定曲线/g, tag: "绑定曲线" },
  { re: /curva de vinculación/gi, tag: "curva de vinculación" },
  { re: /крив(?:ая|ой)\s+привязки/gi, tag: "кривая привязки" },
  { re: /вестируется/gi, tag: "вестируется" },
  { re: /email o email/gi, tag: "email o email" },
  { re: /\bgraduation\b/gi, tag: "graduation" },
  { re: /\bthe fee split\b/gi, tag: "the fee split" },
  { re: /\bverified-/gi, tag: "verified-" },
  { re: /\bGrowth claim\b/gi, tag: "Growth claim" },
  { re: /\bGrowth claims\b/gi, tag: "Growth claims" },
];

export function flattenStrings(value, prefix = "", out = new Map()) {
  if (typeof value === "string") out.set(prefix, value);
  else if (Array.isArray(value)) value.forEach((item, i) => flattenStrings(item, `${prefix}[${i}]`, out));
  else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      flattenStrings(item, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

export function stripForScan(s) {
  let out = s;
  for (const phrase of ALLOWED_PHRASES) out = out.split(phrase).join(" ");
  return out
    .replace(/https?:\/\/[^\s)\]"']+/gi, " ")
    .replace(/\/[a-z][a-z0-9]*(?:\/[a-z0-9._-]*)*/gi, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/\{[a-zA-Z_][a-zA-Z0-9_]*\}/g, " ")
    .replace(/<\/?code>/gi, " ")
    .replace(/people_[a-z0-9-]+/gi, " ")
    .replace(/0x[a-fA-F0-9]+/g, " ")
    .replace(/[a-z0-9]+\.(network|io|com|org)/gi, " ")
    .replace(/\bPEOPLE\s+Mainnet\s+Beta\b/gi, " ")
    .replace(/\bPEOPLE-Mainnet-Beta\b/gi, " ")
    .replace(/\bPEOPLE-Blockchain-Mainnet-Beta\b/gi, " ")
    .replace(/\bMainnet\s+Beta\b/gi, " ")
    .replace(/\bchainId\b/g, " ")
    .replace(/\bgenesisHash\b/g, " ");
}

function denyListHits(stripped) {
  const hits = [];
  for (const m of stripped.matchAll(EN_DENY)) hits.push(m[0].toLowerCase().replace(/\s+/g, " ").trim());
  return [...new Set(hits)];
}

function calqueHits(value, lang) {
  const stripped = stripForScan(value);
  const hits = [];
  for (const { re, tag } of CALQUE_PATTERNS) {
    if (re.test(stripped)) hits.push(tag);
    re.lastIndex = 0;
  }
  if (lang === "ru" && /\bemail\b/i.test(stripped)) hits.push("email");
  return [...new Set(hits)];
}

/** Gate TS copy modules: calques and regex deny (no ru/zh Latin token sweep). */
export function latinViolationsInExtendedCopy(value, lang) {
  const stripped = stripForScan(value);
  if (!stripped.trim()) return [];
  return [...new Set([...calqueHits(value, lang), ...denyListHits(stripped)])];
}

/** ru/zh/es: banned English roots (grep) plus en-deny Latin tokens in ru/zh. */
export function latinViolationsInValue(value, lang) {
  const stripped = stripForScan(value);
  if (!stripped.trim()) return [];

  const hits = [...calqueHits(value, lang), ...denyListHits(stripped)];
  if (REGEX_ONLY_LATIN_GATE.has(lang)) return [...new Set(hits)];

  const words = stripped.match(LATIN) ?? [];
  for (const w of words) {
    const low = w.toLowerCase();
    if (BRAND_WORDS.has(low)) continue;
    if (EN_WORD_DENY.has(low)) hits.push(low);
  }
  return [...new Set(hits)];
}

/** Strict: Latin 3+ outside brand allowlist (diagnostics). */
export function strictLatinViolationsInValue(value, lang) {
  if (lang === "es") return [];
  const stripped = stripForScan(value);
  const words = stripped.match(LATIN) ?? [];
  return [...new Set(words.filter((w) => !BRAND_WORDS.has(w.toLowerCase())))];
}

/** Paths whose string values are not user-facing copy (routes, ids, shell snippets). */
export function skipValuePath(path) {
  return (
    /\.id$/.test(path) ||
    /\.id\[\d+\]$/.test(path) ||
    path.endsWith(".code") ||
    path.endsWith(".hint") ||
    path.endsWith(".href") ||
    path.endsWith("Href") ||
    path.includes(".href") ||
    /\.stations\[\d+\]$/.test(path) ||
    /\.hello\[\d+\]$/.test(path)
  );
}

function litepaperBody(mdPath) {
  const raw = readFileSync(mdPath, "utf8");
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
}

export function scanFlattenedObject(rel, lang, data, { extended = false } = {}) {
  const problems = [];
  for (const [path, value] of flattenStrings(data)) {
    if (skipValuePath(path)) continue;
    for (const w of (extended ? latinViolationsInExtendedCopy(value, lang) : latinViolationsInValue(value, lang))) {
      problems.push({ rel, path, word: w, sample: value.slice(0, 72) });
    }
  }
  return problems;
}

export function scanAll() {
  const problems = [];
  for (const f of readdirSync(surfaces)) {
    for (const lg of GATE) {
      if (!f.endsWith(`-${lg}.json`)) continue;
      const rel = `src/lib/locales/surfaces/${f}`;
      const data = JSON.parse(readFileSync(join(surfaces, f), "utf8"));
      for (const [path, value] of flattenStrings(data)) {
        if (skipValuePath(path)) continue;
        for (const w of latinViolationsInValue(value, lg)) {
          problems.push({ rel, path, word: w, sample: value.slice(0, 72) });
        }
      }
    }
  }
  for (const lg of GATE) {
    const md = join(litepaper, `${lg}.md`);
    if (!existsSync(md)) continue;
    const rel = `src/content/litepaper/${lg}.md`;
    const lines = litepaperBody(md).split("\n");
    lines.forEach((line, i) => {
      for (const w of latinViolationsInValue(line, lg)) {
        problems.push({ rel, path: `L${i + 1}`, word: w, sample: line.slice(0, 72) });
      }
    });
  }
  return problems;
}

/** Surfaces JSON + litepaper + gate copy objects in TS (ru/zh/es only). */
export async function scanAllExtended() {
  const problems = [...scanAll()];
  const { marketPanelCopy } = await import("../src/lib/market-panel-copy.ts");
  const { ARCHITECTURE_NODES_DATA } = await import("../src/lib/nodes.ts");
  const { FOUNDING_COPY } = await import("../src/lib/founding/copy.ts");
  const localeRoots = {};
  for (const lang of GATE) {
    localeRoots[lang] = (await import(`../src/lib/locales/${lang}.ts`))[lang];
  }
  for (const lang of GATE) {
    problems.push(
      ...scanFlattenedObject(`src/lib/locales/${lang}.ts`, lang, localeRoots[lang], { extended: true }),
    );
    problems.push(
      ...scanFlattenedObject(`src/lib/market-panel-copy.ts`, lang, marketPanelCopy[lang], { extended: true }),
    );
    problems.push(
      ...scanFlattenedObject(`src/lib/nodes.ts`, lang, ARCHITECTURE_NODES_DATA[lang], { extended: true }),
    );
    problems.push(
      ...scanFlattenedObject(`src/lib/founding/copy.ts`, lang, FOUNDING_COPY[lang], { extended: true }),
    );
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const p = await scanAllExtended();
  const byFile = new Map();
  for (const item of p) {
    if (!byFile.has(item.rel)) byFile.set(item.rel, []);
    byFile.get(item.rel).push(item);
  }
  console.log("violations", p.length, "files", byFile.size);
  for (const [rel, items] of [...byFile.entries()].sort().slice(0, 40)) {
    console.log(`\n${rel} (${items.length})`, [...new Set(items.map((i) => i.word))].join(", "));
  }
}