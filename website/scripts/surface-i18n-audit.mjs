/**
 * Audit helpers for "complete" locale surfaces (every language file present,
 * structure matches EN, no Cyrillic leaks, no English fallbacks except allowlist).
 * Replaces the one-off audit.mjs used by cloud agents.
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { englishWordHits } from "./legal-untranslated.mjs";

export const LANGS = ["en", "ru", "es", "pt", "fr", "de", "it", "tr", "vi", "id", "zh", "ar"];
export const NON_EN = LANGS.filter((l) => l !== "en");

/** Non-English site locales — full localization gate (surfaces, TS, litepaper). */
export const STRICT_GATE_LANGS = NON_EN;

/** Every surface with an `*-en.json` file under locales/surfaces. */
export function listSurfaceIds() {
  const dir = surfacesDir();
  return [
    ...new Set(
      readdirSync(dir)
        .filter((f) => f.endsWith("-en.json"))
        .map((f) => f.replace(/-en\.json$/, "")),
    ),
  ].sort();
}

export const COMPLETE_SURFACES = listSurfaceIds();

const CYRILLIC = /[Ѐ-ӿ]/;

/** Path suffixes (dot paths) that may stay identical to EN — brands, placeholders, loanwords. */
export const IDENTICAL_PATH_SUFFIXES = new Set([
  "networkBadge",
  "testnet",
  "colId",
  "faqEyebrow",
  "nftEyebrow",
  "gpplEyebrow",
  "fairEyebrow",
  "shareWhatsApp",
  "shareTelegram",
  "shareX",
  "pointsL1",
  "pointsL2",
  "pointsBonus",
  "pointsTotal",
  "tickWallet",
  "tickAction",
  "vestingTitle",
  "tag",
  "title",
  "colMoniker",
  "colStatus",
  "colCommission",
  "statusUnbonding",
  "jailed",
  "amountMax",
  "vetoLabel",
  "quorumLabel",
  "noLabel",
  "unit",
  "totalValue",
  "eyebrow",
  "href",
  "id",
  "code",
  "ctaHref",
  "EmailPlaceholder",
  "Placeholder",
  "dailyCapValue",
  "swapMinPpl",
  "stakeMinPpl",
]);

const LATIN_WORD = /\b[A-Za-z]{3,}\b/g;
const LATIN_ALLOW =
  /^(?:PEOPLE|PPL|USDC|USDT|NFT|DAO|APR|Base|Telegram|WhatsApp|MetaMask|WalletConnect|Trust|Human|Passport|genesis|timelock|AMM|DEX|hex|Nonce|Email|Docker|Solidity|OpenZeppelin|Lavka|TON|Solana|Ethereum|Polygon|Tron)$/i;

const LATIN_LEAK_LANGS = new Set(["ru", "zh", "ar", "pt", "fr", "de", "it", "tr", "vi", "id"]);

/** Obvious English spill: Latin tokens not on the brand allowlist. */
export function latinLeaks(value, lang) {
  if (!LATIN_LEAK_LANGS.has(lang)) return [];
  const stripped = value.replace(/\{[^{}]+\}/g, " ").replace(/\{\{[^{}]+\}\}/g, " ");
  const words = stripped.match(LATIN_WORD) ?? [];
  return words.filter((w) => !LATIN_ALLOW.test(w) && englishWordHits(w).hits > 0);
}

const BRAND_ONLY = /^(?:[A-Z0-9#./·\s{}'’,\-–—:+]|PPL|PEOPLE|NFT|APR|DAO|USDC|Telegram|WhatsApp)+$/u;

export function surfacesDir() {
  return join(dirname(fileURLToPath(import.meta.url)), "../src/lib/locales/surfaces");
}

export function loadSurface(surface, lang) {
  const path = join(surfacesDir(), `${surface}-${lang}.json`);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8"));
}

export function flattenStrings(value, prefix = "", out = new Map()) {
  if (typeof value === "string") {
    out.set(prefix, value);
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => flattenStrings(item, `${prefix}[${i}]`, out));
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      flattenStrings(item, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

function keysOf(obj) {
  if (Array.isArray(obj)) return obj.map(keysOf);
  if (obj && typeof obj === "object") {
    return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, keysOf(obj[k])]));
  }
  return typeof obj;
}

function lengthsOf(obj) {
  if (Array.isArray(obj)) return { len: obj.length, items: obj.map(lengthsOf) };
  if (obj && typeof obj === "object") {
    return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, lengthsOf(obj[k])]));
  }
  return null;
}

function pathSuffix(path) {
  const leaf = path.replace(/\[\d+\]/g, "").split(".").pop() ?? path;
  if (leaf.endsWith("Placeholder") || leaf.endsWith("Href")) return leaf;
  return leaf;
}

export function isIdenticalAllowed(path, value, enValue) {
  if (/\.hello\[\d+\]$/.test(path) || /^hello\[\d+\]$/.test(path)) return true;
  if (path.endsWith("Formula") || path.endsWith("specsSub")) return true;
  if (path.includes(".hints.")) return true;
  if (path.endsWith(".hint")) return true;
  if (path.includes(".code") || path.endsWith(".code")) return true;
  if (/\.stations\[\d+\]$/.test(path) && /^[a-z][a-z0-9-]*$/.test(value.trim())) return true;
  if (value.trim() !== enValue.trim()) return false;
  const suffix = pathSuffix(path);
  if (IDENTICAL_PATH_SUFFIXES.has(suffix)) return true;
  if (BRAND_ONLY.test(value.trim())) return true;
  if (enValue.length <= 12) return true;
  return false;
}

/**
 * Returns mixed / untranslated paths for one locale file.
 * `mixed` = identical to EN where not allowlisted, or English stopword spill on long strings.
 */
export function findMixedStrings(surface, lang) {
  const en = loadSurface(surface, "en");
  const loc = loadSurface(surface, lang);
  if (!en || !loc) return { missing: true, mixed: [], structureErrors: [] };
  const structureErrors = [];
  const enKeys = keysOf(en);
  const locKeys = keysOf(loc);
  if (JSON.stringify(enKeys) !== JSON.stringify(locKeys)) {
    structureErrors.push("key structure mismatch vs en");
  }
  if (JSON.stringify(lengthsOf(en)) !== JSON.stringify(lengthsOf(loc))) {
    structureErrors.push("array length mismatch vs en");
  }
  const enMap = flattenStrings(en);
  const mixed = [];
  for (const [path, value] of flattenStrings(loc)) {
    const enValue = enMap.get(path);
    if (enValue === undefined || typeof value !== "string") continue;
    if (lang !== "ru" && CYRILLIC.test(value)) {
      mixed.push({ path, reason: "cyrillic in non-ru locale" });
      continue;
    }
    if (value.trim().length === 0) {
      if (enValue.trim().length === 0) continue;
      mixed.push({ path, reason: "empty string" });
      continue;
    }
    if (lang === "en") continue;
    if (isIdenticalAllowed(path, value, enValue)) continue;
    if (value.trim() === enValue.trim()) {
      mixed.push({ path, reason: "identical to English" });
      continue;
    }
    const latin = latinLeaks(value, lang);
    if (latin.length > 0) {
      mixed.push({ path, reason: `Latin in ${lang}: ${latin.slice(0, 5).join(", ")}` });
      continue;
    }
    const { hits, sample } = englishWordHits(value);
    if (hits >= 3 && value.length > 40 && hits >= englishWordHits(enValue).hits - 1) {
      mixed.push({ path, reason: `English spill: ${sample.join(", ")}` });
    }
  }
  return { missing: false, mixed, structureErrors };
}

/** Count mixed strings per language for one surface. */
export function mixedCountByLang(surface) {
  const counts = {};
  for (const lang of NON_EN) {
    const { mixed, missing, structureErrors } = findMixedStrings(surface, lang);
    if (missing) {
      counts[lang] = -1;
      continue;
    }
    counts[lang] = mixed.length + structureErrors.length;
  }
  return counts;
}