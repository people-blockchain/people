import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { LANGS } from "./surface-i18n-audit.mjs";
import { signInAgreementPlainText } from "../src/lib/partner/sign-in-agreement.ts";

const surfaces = join(dirname(fileURLToPath(import.meta.url)), "..", "src/lib/locales/surfaces");

function loadPartner(lang) {
  return JSON.parse(readFileSync(join(surfaces, `partner-${lang}.json`), "utf8"));
}

test("sign-in agreement: spaced plain text matches UI join", () => {
  for (const lang of LANGS) {
    const t = loadPartner(lang);
    const line = signInAgreementPlainText(t);
    const glued = `${t.signInAgreementBefore}${t.signInTermsLink}${t.signInAgreementAnd}${t.signInPrivacyLink}${t.signInAgreementAfter}`;
    assert.notEqual(line, glued, `${lang}: expected spaces between agreement fragments`);
    assert.ok(line.includes(`${t.signInAgreementBefore} `), `${lang}: missing space after before`);
    assert.ok(line.includes(` ${t.signInTermsLink} `), `${lang}: missing spaces around terms`);
    assert.ok(line.includes(` ${t.signInAgreementAnd} `), `${lang}: missing spaces around and`);
  }
});

test("pt sign-in agreement: no osTermos / Política glue regression", () => {
  const t = loadPartner("pt");
  const line = signInAgreementPlainText(t);
  assert.match(line, /os Termos/);
  assert.match(line, /e a Política/);
  assert.doesNotMatch(line, /osTermos/);
  assert.doesNotMatch(line, /Termose a/);
});