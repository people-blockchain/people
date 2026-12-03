#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const surface = process.argv[2];
const lang = process.argv[3];
if (!surface || !lang) {
  console.error("usage: align-locale-json-to-en.mjs <surface> <lang>");
  process.exit(1);
}

const base = join("src/lib/locales/surfaces");
const en = JSON.parse(readFileSync(join(base, `${surface}-en.json`), "utf8"));
const loc = JSON.parse(readFileSync(join(base, `${surface}-${lang}.json`), "utf8"));

function pick(enVal, locVal) {
  if (typeof enVal === "string") {
    return typeof locVal === "string" && locVal.length > 0 ? locVal : enVal;
  }
  if (Array.isArray(enVal)) {
    if (!Array.isArray(locVal)) return enVal.map((item) => pick(item, undefined));
    return enVal.map((item, i) => pick(item, locVal[i]));
  }
  if (enVal && typeof enVal === "object") {
    const out = {};
    for (const key of Object.keys(enVal)) {
      out[key] = pick(enVal[key], locVal?.[key]);
    }
    return out;
  }
  return locVal ?? enVal;
}

const aligned = pick(en, loc);
writeFileSync(join(base, `${surface}-${lang}.json`), `${JSON.stringify(aligned, null, 2)}\n`, "utf8");
console.log(`aligned ${surface}-${lang}.json`);