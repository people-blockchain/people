import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  COMPLETE_SURFACES,
  LANGS,
  NON_EN,
  STRICT_GATE_LANGS,
  findMixedStrings,
  mixedCountByLang,
  surfacesDir,
} from "./surface-i18n-audit.mjs";

const dir = surfacesDir();

test("complete surfaces: every locale JSON exists", () => {
  for (const surface of COMPLETE_SURFACES) {
    for (const lang of LANGS) {
      const file = join(dir, `${surface}-${lang}.json`);
      assert.ok(existsSync(file), `missing ${surface}-${lang}.json`);
    }
  }
});

for (const surface of COMPLETE_SURFACES) {
  test(`${surface}: structure and no mixed strings (ru/zh/es gate)`, () => {
    const problems = [];
    for (const lang of STRICT_GATE_LANGS) {
      const { missing, mixed, structureErrors } = findMixedStrings(surface, lang);
      if (missing) {
        problems.push(`${lang}: file missing`);
        continue;
      }
      for (const err of structureErrors) problems.push(`${lang}: ${err}`);
      for (const item of mixed) {
        problems.push(`${lang} ${item.path}: ${item.reason}`);
      }
    }
    assert.deepEqual(problems, [], problems.slice(0, 25).join("\n"));
  });
}

test("audit summary: report mixed counts (informational header)", () => {
  const summary = {};
  for (const surface of COMPLETE_SURFACES) {
    summary[surface] = mixedCountByLang(surface);
  }
  assert.ok(Object.keys(summary).length === COMPLETE_SURFACES.length);
});