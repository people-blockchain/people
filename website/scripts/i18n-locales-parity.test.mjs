import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const localesDir = join(root, "src/lib/locales");

function keysOf(obj) {
  if (Array.isArray(obj)) return obj.map(keysOf);
  if (obj && typeof obj === "object") {
    return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, keysOf(obj[k])]));
  }
  return typeof obj;
}

async function loadLocaleExport(code) {
  const mod = await import(pathToFileURL(join(localesDir, `${code}.ts`)).href);
  const key = code === "en" ? "en" : code;
  const data = mod[key] ?? mod.default;
  assert.ok(data && typeof data === "object", `expected export in ${code}.ts`);
  return data;
}

const localeFiles = readdirSync(localesDir)
  .filter((f) => f.endsWith(".ts") && f !== "types.ts")
  .map((f) => f.replace(/\.ts$/, ""));

test("src/lib/locales/*.ts key parity vs en.ts", async () => {
  const en = await loadLocaleExport("en");
  const enKeys = keysOf(en);
  for (const code of localeFiles) {
    if (code === "en") continue;
    const loc = await loadLocaleExport(code);
    const locKeys = keysOf(loc);
    assert.deepEqual(
      locKeys,
      enKeys,
      `${code}.ts structure must match en.ts (missing or extra keys)`,
    );
  }
});

test("src/lib/locales/*.ts files exist for gate languages", () => {
  for (const code of ["ru", "zh", "es"]) {
    const path = join(localesDir, `${code}.ts`);
    assert.ok(readFileSync(path, "utf8").length > 10, `${code}.ts missing or empty`);
  }
});