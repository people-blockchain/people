/**
 * Docs surface: technical code blocks and setup hints must match English verbatim.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGS, loadSurface, flattenStrings } from "./surface-i18n-audit.mjs";

const CANON_CHAIN = "people-public-testnet-v2-2026-09-30";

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
      if (!path.includes("code") && path !== "hint") continue;
      const enValue = enMap.get(path);
      if (enValue === undefined) continue;
      if (value !== enValue) problems.push(`docs-${lang}.json ${path}`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("docs chain id stays the canonical testnet slug", () => {
  const problems = [];
  for (const lang of LANGS) {
    const data = loadSurface("docs", lang);
    if (!data) continue;
    const blob = JSON.stringify(data);
    if (blob.includes("people-public-") && !blob.includes(CANON_CHAIN)) {
      problems.push(`docs-${lang}.json has non-canonical people-public- id`);
    }
    if (blob.includes(CANON_CHAIN) === false && lang === "en") {
      problems.push("docs-en.json missing canonical chain id");
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});