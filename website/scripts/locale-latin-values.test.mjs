/**
 * Gate locales (ru/zh/es): scan JSON string values and litepaper body (not frontmatter).
 * - All langs: banned English UI/crypto roots (grep list + regex).
 * - ru/zh: standalone Latin tokens from the same deny list (brands: PEOPLE, PPL, USDC, USDT, Telegram, Blockchain).
 * - es: regex deny only (Spanish body uses Latin script).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { flattenStrings, latinViolationsInValue } from "./locale-latin-scan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const surfaces = join(root, "src/lib/locales/surfaces");
const litepaper = join(root, "src/content/litepaper");
const GATE = ["ru", "zh", "es"];

function collectSurfaceFiles() {
  const out = [];
  for (const f of readdirSync(surfaces)) {
    for (const lang of GATE) {
      if (f.endsWith(`-${lang}.json`)) out.push(join(surfaces, f));
    }
  }
  return out.sort();
}

/** Internal routing ids — not shown as UI copy. */
function skipValuePath(path) {
  return (
    /\.id$/.test(path) ||
    /\.id\[\d+\]$/.test(path) ||
    path.endsWith(".code") ||
    /\.stations\[\d+\]$/.test(path) ||
    /\.hello\[\d+\]$/.test(path)
  );
}

function scanFile(relPath, lang, getValues) {
  const problems = [];
  for (const { path, value } of getValues()) {
    if (skipValuePath(path)) continue;
    const leaks = latinViolationsInValue(value, lang);
    for (const w of leaks) {
      problems.push(`${relPath} ${path}: ${w}`);
    }
  }
  return problems;
}

test("ru/zh/es surface values and litepaper: no Latin/English leaks", () => {
  const problems = [];
  for (const file of collectSurfaceFiles()) {
    const rel = file.slice(root.length + 1);
    const lang = rel.match(/-([a-z]{2})\.json$/)[1];
    const data = JSON.parse(readFileSync(file, "utf8"));
    problems.push(
      ...scanFile(rel, lang, () =>
        [...flattenStrings(data)].map(([path, value]) => ({ path, value })),
      ),
    );
  }

  for (const lang of GATE) {
    const md = join(litepaper, `${lang}.md`);
    if (!existsSync(md)) continue;
    const rel = md.slice(root.length + 1);
    const raw = readFileSync(md, "utf8");
    const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "");
    const lines = body.split("\n");
    problems.push(
      ...scanFile(rel, lang, () =>
        lines.map((value, i) => ({ path: `L${i + 1}`, value })),
      ),
    );
  }

  assert.deepEqual(problems, [], problems.slice(0, 40).join("\n") + (problems.length > 40 ? `\n…+${problems.length - 40} more` : ""));
});