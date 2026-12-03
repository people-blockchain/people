#!/usr/bin/env node
/**
 * CLI: remaining mixed strings per locale across COMPLETE_SURFACES.
 */
import { COMPLETE_SURFACES, NON_EN, findMixedStrings } from "./surface-i18n-audit.mjs";

const byLang = Object.fromEntries(NON_EN.map((l) => [l, 0]));
const detail = {};

for (const surface of COMPLETE_SURFACES) {
  for (const lang of NON_EN) {
    const { mixed, missing } = findMixedStrings(surface, lang);
    if (missing) {
      detail[`${surface}-${lang}`] = ["(missing file)"];
      byLang[lang] += 1;
      continue;
    }
    if (mixed.length) {
      detail[`${surface}-${lang}`] = mixed.map((m) => `${m.path}: ${m.reason}`);
      byLang[lang] += mixed.length;
    }
  }
}

console.log(JSON.stringify({ remainingMixedByLocale: byLang, detail }, null, 2));