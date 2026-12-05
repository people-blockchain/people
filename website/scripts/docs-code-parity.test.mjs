/**
 * Docs surface: technical code blocks, hints, and chain ids must match English.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGS, loadSurface, flattenStrings } from "./surface-i18n-audit.mjs";

export const CANON_CHAIN = "people-public-testnet-v2-2026-09-30";
/** Any suffix after people-public- (catches translated Testnetz, accents, etc.). */
const PEOPLE_PUBLIC_SLUG = /people-public-\S+/gi;
const TRAILING_SLUG_PUNCT = /[.,;:!?"')\]}>。、；：！？""'』」】）]+$/g;

function cleanPeoplePublicSlug(raw) {
  let s = raw.replace(TRAILING_SLUG_PUNCT, "");
  const strict = s.match(/^people-public-[a-z0-9-]+/i);
  return strict ? strict[0] : s;
}

function isTechnicalDocsPath(path) {
  if (path.endsWith(".code") || path.includes(".code")) return true;
  if (path.endsWith(".hint") || path === "hint") return false;
  return path.includes("code");
}

function isHintPath(path) {
  return path.endsWith(".hint") || path === "hint";
}

/** Literal fragments that must match EN in hints and code (commands, URLs, ids). */
export function extractDocsTechnicalTokens(value) {
  const tokens = [];
  if (typeof value !== "string" || !value) return tokens;
  for (const m of value.matchAll(/`[^`]+`/g)) tokens.push(m[0]);
  for (const m of value.matchAll(/https?:\/\/[^\s)]+/g)) tokens.push(m[0]);
  for (const m of value.matchAll(/people-public-\S+/gi)) {
    const slug = cleanPeoplePublicSlug(m[0]);
    if (slug) tokens.push(slug);
  }
  const shellBits = [
    /curl\s+http:\/\/127\.0\.0\.1:4001\/\S+/g,
    /ok:true/g,
    /docker\s+(?:logs|stop|start|rm)\s+people-node/g,
    /docker\s+stop\s+people-node\s+&&\s+docker\s+rm\s+people-node/g,
    /people-node-data/g,
    /chainId/g,
  ];
  for (const re of shellBits) {
    for (const m of value.matchAll(re)) tokens.push(m[0]);
  }
  return [...new Set(tokens)].sort();
}

function normalizedSlugs(value) {
  const out = [];
  for (const m of value.matchAll(PEOPLE_PUBLIC_SLUG)) {
    out.push(cleanPeoplePublicSlug(m[0]));
  }
  return out;
}

test("docs-*.json code fields match docs-en.json", () => {
  const en = loadSurface("docs", "en");
  assert.ok(en, "docs-en.json");
  const enMap = flattenStrings(en);
  const problems = [];
  for (const lang of LANGS) {
    if (lang === "en") continue;
    const data = loadSurface("docs", lang);
    if (!data) {
      problems.push(`docs-${lang}.json missing`);
      continue;
    }
    for (const [path, value] of flattenStrings(data)) {
      if (typeof value !== "string") continue;
      if (!isTechnicalDocsPath(path)) continue;
      const enValue = enMap.get(path);
      if (enValue === undefined) continue;
      if (value !== enValue) problems.push(`docs-${lang}.json ${path}`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("docs-*.json hint technical tokens match docs-en.json", () => {
  const en = loadSurface("docs", "en");
  const enMap = flattenStrings(en);
  const problems = [];
  for (const lang of LANGS) {
    if (lang === "en") continue;
    const data = loadSurface("docs", lang);
    if (!data) continue;
    for (const [path, value] of flattenStrings(data)) {
      if (typeof value !== "string" || !isHintPath(path)) continue;
      const enValue = enMap.get(path);
      if (enValue === undefined) continue;
      const enTokens = extractDocsTechnicalTokens(enValue);
      const locTokens = extractDocsTechnicalTokens(value);
      if (locTokens.join("\0") !== enTokens.join("\0")) {
        problems.push(`docs-${lang}.json ${path} tokens mismatch`);
      }
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("docs-*.json hint copy is localized (not identical to EN)", () => {
  const en = loadSurface("docs", "en");
  const enMap = flattenStrings(en);
  const problems = [];
  for (const lang of LANGS) {
    if (lang === "en") continue;
    const data = loadSurface("docs", lang);
    if (!data) continue;
    for (const [path, value] of flattenStrings(data)) {
      if (typeof value !== "string" || !isHintPath(path)) continue;
      const enValue = enMap.get(path);
      if (enValue === undefined) continue;
      if (value === enValue) problems.push(`docs-${lang}.json ${path} identical to EN`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("docs-*.json people-public slugs are canonical in every string", () => {
  const problems = [];
  for (const lang of LANGS) {
    const data = loadSurface("docs", lang);
    if (!data) continue;
    for (const [path, value] of flattenStrings(data)) {
      if (typeof value !== "string") continue;
      for (const slug of normalizedSlugs(value)) {
        const canon = cleanPeoplePublicSlug(slug);
        if (canon.toLowerCase() !== CANON_CHAIN) {
          problems.push(`docs-${lang}.json ${path}: ${slug}`);
        }
      }
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});