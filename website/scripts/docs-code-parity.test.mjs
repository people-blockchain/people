/**
 * Docs surface: technical code blocks, hints, and chain ids must match English.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGS, loadSurface, flattenStrings } from "./surface-i18n-audit.mjs";

export const CANON_CHAIN = "people-public-testnet-v2-2026-09-30";
/** ASCII chain id slug only (stops before quotes/punctuation in docker snippets). */
const PEOPLE_PUBLIC_SLUG = /people-public-[a-z0-9-]+/g;

function isTechnicalDocsPath(path) {
  return path.includes("code") || path.endsWith(".hint") || path === "hint";
}

test("docs-*.json technical strings match docs-en.json", () => {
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

test("docs-*.json people-public slugs are canonical in every string", () => {
  const problems = [];
  for (const lang of LANGS) {
    const data = loadSurface("docs", lang);
    if (!data) continue;
    for (const [path, value] of flattenStrings(data)) {
      if (typeof value !== "string") continue;
      for (const slug of value.match(PEOPLE_PUBLIC_SLUG) ?? []) {
        if (slug !== CANON_CHAIN) {
          problems.push(`docs-${lang}.json ${path}: ${slug}`);
        }
      }
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});