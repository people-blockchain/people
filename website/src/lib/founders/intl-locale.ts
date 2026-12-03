import type { Language } from "@/lib/preferences";

/** BCP 47 tag for `Intl.DisplayNames` (Simplified Chinese for zh). */
export function foundersIntlLocale(lang: Language): string {
  if (lang === "zh") return "zh-Hans";
  return lang;
}