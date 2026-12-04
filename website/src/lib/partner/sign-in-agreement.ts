import type { PartnerStrings } from "@/lib/partner/copy";

type AgreementFields = Pick<
  PartnerStrings,
  | "signInAgreementBefore"
  | "signInTermsLink"
  | "signInAgreementAnd"
  | "signInPrivacyLink"
  | "signInAgreementAfter"
>;

/** No space between «e l'» and the privacy link label (it). */
export function signInAgreementAndGap(and: string): "" | " " {
  return /[''\u2019]$/.test(and.trimEnd()) ? "" : " ";
}

/** Space before `after` when it is a separate word (de «zu.»), not a suffix (tr «'nı…»). */
export function signInAgreementAfterPrefix(after: string): "" | " " {
  if (!after) return "";
  if (/^[''\u2019]/.test(after)) return "";
  if (/^[A-Za-zÀ-ÿ]/.test(after)) return " ";
  return "";
}

function joinPrivacyAndAfter(privacy: string, after: string): string {
  return `${privacy}${signInAgreementAfterPrefix(after)}${after}`;
}

/** Plain-text agreement line as rendered in wallet / login panels (links as words). */
export function signInAgreementPlainText(t: AgreementFields): string {
  const andGap = signInAgreementAndGap(t.signInAgreementAnd);
  const tail = joinPrivacyAndAfter(t.signInPrivacyLink, t.signInAgreementAfter);
  return `${t.signInAgreementBefore} ${t.signInTermsLink} ${t.signInAgreementAnd}${andGap}${tail}`;
}