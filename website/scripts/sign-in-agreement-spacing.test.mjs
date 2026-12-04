import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { LANGS } from "./surface-i18n-audit.mjs";
import { signInAgreementPlainText } from "../src/lib/partner/sign-in-agreement.ts";

const surfaces = join(dirname(fileURLToPath(import.meta.url)), "..", "src/lib/locales/surfaces");

/** Expected plain-text agreement (must match signInAgreementPlainText + partner-*.json). */
const SIGN_IN_AGREEMENT_GOLDEN = {
  en: "By signing in, you agree to the Terms and Privacy Policy.",
  es: "Al iniciar sesión, acepta los Términos y la Política de privacidad.",
  pt: "Ao entrar, você concorda com os Termos e a Política de Privacidade.",
  fr: "En vous connectant, vous acceptez les Conditions et la Politique de confidentialité.",
  de: "Mit der Anmeldung stimmen Sie den Nutzungsbedingungen und der Datenschutzerklärung zu.",
  it: "Accedendo, accetti i Termini e l'Informativa sulla privacy.",
  tr: "Giriş yaparak Hizmet Şartları ve Gizlilik Politikası'nı kabul edersiniz.",
  vi: "Khi đăng nhập, bạn đồng ý với Điều khoản và Chính sách quyền riêng tư.",
  id: "Dengan masuk, Anda menyetujui Ketentuan dan Kebijakan Privasi.",
  zh: "登录即表示您同意 服务条款 和 隐私政策。",
  ar: "بتسجيل الدخول، فإنك توافق على الشروط و سياسة الخصوصية.",
  ru: "Входя в аккаунт, вы соглашаетесь с Условиями и Политикой конфиденциальности.",
};

function loadPartner(lang) {
  return JSON.parse(readFileSync(join(surfaces, `partner-${lang}.json`), "utf8"));
}

test("sign-in agreement: exact plain-text sentence per locale", () => {
  for (const lang of LANGS) {
    const expected = SIGN_IN_AGREEMENT_GOLDEN[lang];
    assert.ok(expected, `missing golden string for ${lang}`);
    const line = signInAgreementPlainText(loadPartner(lang));
    assert.equal(line, expected, lang);
  }
});

test("sign-in agreement: spacing regressions (de zu / it elision / tr suffix)", () => {
  const de = signInAgreementPlainText(loadPartner("de"));
  assert.match(de, /Datenschutzerklärung zu\./);
  assert.doesNotMatch(de, /Datenschutzerklärungzu\./);

  const it = signInAgreementPlainText(loadPartner("it"));
  assert.match(it, /e l'Informativa/);
  assert.doesNotMatch(it, /e l' Informativa/);

  const tr = signInAgreementPlainText(loadPartner("tr"));
  assert.match(tr, /Politikası'nı/);
  assert.doesNotMatch(tr, /Politikası 'nı/);
});