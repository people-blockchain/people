/**
 * German user-facing copy uses formal Sie/Ihr/Ihnen — no informal du/dich/dir/dein*.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const surfaces = join(root, "src/lib/locales/surfaces");
const litepaperDe = join(root, "src/content/litepaper/de.md");
const ogMeta = join(root, "src/lib/og-meta.ts");

const INFORMAL = /\b(du|dich|dir|dein\w*)\b/i;

function collectJsonStrings(value, out) {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectJsonStrings(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const v of Object.values(value)) collectJsonStrings(v, out);
  }
}

function findInformal(text, label) {
  const hits = [];
  const re = new RegExp(INFORMAL.source, INFORMAL.flags + "g");
  let m;
  while ((m = re.exec(text)) !== null) {
    hits.push({ label, word: m[0], index: m.index });
  }
  return hits;
}

function extractDeStringsFromOgMeta(text) {
  const chunks = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*de:\s*"([^"]*)"/);
    if (m) chunks.push(m[1]);
  }
  return chunks;
}

test("German surfaces and litepaper: no informal du/dich/dir/dein*", () => {
  const problems = [];

  const deJsonFiles = readdirSync(surfaces)
    .filter((f) => f.endsWith("-de.json"))
    .sort();

  assert.ok(deJsonFiles.length > 0, "expected *-de.json files in surfaces");

  for (const file of deJsonFiles) {
    const path = join(surfaces, file);
    const strings = [];
    collectJsonStrings(JSON.parse(readFileSync(path, "utf8")), strings);
    for (const s of strings) {
      for (const hit of findInformal(s, `${file}`)) {
        problems.push(`${hit.label}: “${hit.word}” in …${s.slice(Math.max(0, hit.index - 20), hit.index + 40)}…`);
      }
    }
  }

  assert.ok(existsSync(litepaperDe), "litepaper de.md missing");
  const md = readFileSync(litepaperDe, "utf8");
  for (const hit of findInformal(md, "de.md")) {
    problems.push(`${hit.label}: “${hit.word}” at index ${hit.index}`);
  }

  assert.ok(existsSync(ogMeta), "og-meta.ts missing");
  const deOgStrings = extractDeStringsFromOgMeta(readFileSync(ogMeta, "utf8"));
  assert.ok(deOgStrings.length > 0, "expected de: string literals in og-meta.ts");
  for (const s of deOgStrings) {
    for (const hit of findInformal(s, "og-meta.ts de:")) {
      problems.push(`${hit.label}: “${hit.word}” in ${s}`);
    }
  }

  assert.deepEqual(problems, [], problems.slice(0, 30).join("\n"));
});