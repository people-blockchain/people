#!/usr/bin/env node
import { readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { findMixedStrings, surfacesDir } from "./surface-i18n-audit.mjs";

const dir = surfacesDir();
const surfaces = [
  ...new Set(
    readdirSync(dir)
      .filter((f) => f.endsWith("-en.json"))
      .map((f) => f.replace(/-en\.json$/, "")),
  ),
].sort();

const langs = ["ru", "zh", "es", "en"];
const total = Object.fromEntries(langs.map((l) => [l, 0]));
const detail = {};

for (const surface of surfaces) {
  for (const lang of langs) {
    if (lang === "en") continue;
    const { missing, mixed, structureErrors } = findMixedStrings(surface, lang);
    if (missing) {
      detail[`${surface}-${lang}`] = ["(missing file)"];
      total[lang] += 1;
      continue;
    }
    const problems = [
      ...structureErrors.map((e) => `structure: ${e}`),
      ...mixed.map((m) => `${m.path}: ${m.reason}`),
    ];
    if (problems.length) {
      detail[`${surface}-${lang}`] = problems;
      total[lang] += problems.length;
    }
  }
}

console.log(
  JSON.stringify({ surfaceCount: surfaces.length, remainingMixedByLocale: total, detail }, null, 2),
);