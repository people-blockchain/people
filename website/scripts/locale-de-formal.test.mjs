/**
 * German user-facing copy uses formal Sie/Ihr/Ihnen — no informal du/dich/dir/dein*.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const surfaces = join(root, "src/lib/locales/surfaces");
const litepaperDe = join(root, "src/content/litepaper/de.md");
const ogMeta = join(root, "src/lib/og-meta.ts");
const srcDir = join(root, "src");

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

function findInformalInText(text, label) {
  const hits = [];
  const re = new RegExp(INFORMAL.source, INFORMAL.flags + "g");
  let m;
  while ((m = re.exec(text)) !== null) {
    hits.push({
      label,
      word: m[0],
      snippet: text.slice(Math.max(0, m.index - 24), m.index + 48),
    });
  }
  return hits;
}

/** Slice `de: { ... }` object literals from TS/TSX (nested braces). */
export function extractDeLocaleBlocks(source) {
  const blocks = [];
  let from = 0;
  while (from < source.length) {
    const start = source.indexOf("de: {", from);
    if (start === -1) break;
    let i = start + "de: ".length;
    let depth = 0;
    let began = false;
    for (; i < source.length; i++) {
      const c = source[i];
      if (c === "{") {
        depth++;
        began = true;
      } else if (c === "}") {
        depth--;
        if (began && depth === 0) {
          blocks.push(source.slice(start, i + 1));
          from = i + 1;
          break;
        }
      }
    }
    if (i >= source.length) break;
  }
  return blocks;
}

function walkTsFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      if (name === "node_modules") continue;
      walkTsFiles(path, out);
    } else if (/\.(ts|tsx)$/.test(name)) out.push(path);
  }
  return out;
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
    const strings = [];
    collectJsonStrings(
      JSON.parse(readFileSync(join(surfaces, file), "utf8")),
      strings,
    );
    for (const s of strings) {
      for (const hit of findInformalInText(s, file)) {
        problems.push(`${hit.label}: “${hit.word}” …${hit.snippet}…`);
      }
    }
  }

  assert.ok(existsSync(litepaperDe), "litepaper de.md missing");
  for (const hit of findInformalInText(readFileSync(litepaperDe, "utf8"), "de.md")) {
    problems.push(`${hit.label}: “${hit.word}” at …${hit.snippet}…`);
  }

  assert.ok(existsSync(ogMeta), "og-meta.ts missing");
  for (const s of extractDeStringsFromOgMeta(readFileSync(ogMeta, "utf8"))) {
    for (const hit of findInformalInText(s, "og-meta.ts de:")) {
      problems.push(`${hit.label}: “${hit.word}” in ${s}`);
    }
  }

  for (const abs of walkTsFiles(srcDir)) {
    const text = readFileSync(abs, "utf8");
    const rel = relative(root, abs);
    for (const block of extractDeLocaleBlocks(text)) {
      for (const hit of findInformalInText(block, rel)) {
        problems.push(`${hit.label}: “${hit.word}” …${hit.snippet}…`);
      }
    }
  }

  assert.deepEqual(problems, [], problems.slice(0, 40).join("\n"));
});