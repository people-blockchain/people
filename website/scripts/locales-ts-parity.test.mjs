import { test } from "node:test";
import assert from "node:assert/strict";
import { en } from "../src/lib/locales/en.ts";
import { ru } from "../src/lib/locales/ru.ts";
import { es } from "../src/lib/locales/es.ts";
import { zh } from "../src/lib/locales/zh.ts";
import { isIdenticalAllowed } from "./surface-i18n-audit.mjs";

const STRICT = ["ru", "es", "zh"];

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

const tables = { ru, es, zh };

for (const lang of STRICT) {
  test(`locales/${lang}.ts key parity vs en.ts`, () => {
    assert.deepEqual(keysOf(tables[lang]), keysOf(en), `${lang}.ts structure`);
    const enMap = flattenStrings(en);
    const problems = [];
    for (const [path, value] of flattenStrings(tables[lang])) {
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