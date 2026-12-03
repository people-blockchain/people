import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/lib/locales/en.ts";
import { isIdenticalAllowed, STRICT_GATE_LANGS } from "./surface-i18n-audit.mjs";

function flattenStrings(value, prefix = "", out = new Map()) {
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

for (const lang of STRICT_GATE_LANGS) {
  test(`locales/${lang}.ts key parity vs en.ts`, async () => {
    const table = (await import(`../src/lib/locales/${lang}.ts`))[lang];
    assert.deepEqual(keysOf(table), keysOf(en), `${lang}.ts structure`);
    const enMap = flattenStrings(en);
    const problems = [];
    for (const [path, value] of flattenStrings(table)) {
      const enValue = enMap.get(path);
      if (typeof enValue !== "string") continue;
      if (isIdenticalAllowed(path, value, enValue)) continue;
      if (value.trim() === enValue.trim()) {
        problems.push(`${path}: identical to English`);
      }
    }
    assert.deepEqual(problems, [], problems.slice(0, 25).join("\n"));
  });
}