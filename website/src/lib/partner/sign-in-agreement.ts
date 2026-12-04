import type { PartnerStrings } from "@/lib/partner/copy";

/** Plain-text agreement line as rendered in wallet / login panels (links as words). */
export function signInAgreementPlainText(
  t: Pick<
    PartnerStrings,
    | "signInAgreementBefore"
    | "signInTermsLink"
    | "signInAgreementAnd"
    | "signInPrivacyLink"
    | "signInAgreementAfter"
  >,
): string {
  return `${t.signInAgreementBefore} ${t.signInTermsLink} ${t.signInAgreementAnd} ${t.signInPrivacyLink}${t.signInAgreementAfter}`;
}