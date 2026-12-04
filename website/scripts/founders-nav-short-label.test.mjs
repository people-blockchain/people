/**
 * Header pill below xl must use the native /founders-page word in every locale
 * (never leftover English "Founders" outside en).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const website = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const navbar = readFileSync(join(website, "src/components/Navbar.tsx"), "utf8");

const LANGS = ["en", "es", "pt", "fr", "de", "it", "tr", "vi", "id", "zh", "ar", "ru"];

function record(name) {
  const m = navbar.match(new RegExp(`const ${name}: Record<Language, string> = \\{([\\s\\S]*?)\\n\\};`));
  assert.ok(m, `${name} map missing`);
  const out = {};
  for (const [, lang, value] of m[1].matchAll(/^\s*(\w+):\s*"([^"]+)"/gm)) {
    out[lang] = value;
  }
  return out;
}

test("FOUNDERS_NAV_SHORT_LABEL is the native /founders word in all 12 languages", () => {
  const short = record("FOUNDERS_NAV_SHORT_LABEL");
  const long = record("FOUNDERS_VERIFY_NAV_LABEL");
  assert.deepEqual(Object.keys(short).sort(), [...LANGS].sort());
  for (const lang of LANGS) {
    assert.equal(short[lang], long[lang].split(" / ")[0], lang);
    if (lang !== "en") {
      assert.notEqual(short[lang], "Founders", lang);
    }
  }
  assert.match(navbar, /\{foundersShortLabel\}/);
  assert.doesNotMatch(navbar, />Founders<\/span>/);
});
