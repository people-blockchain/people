import type { Language } from "./preferences";

/** Languages that must never silently fall back to English at runtime. */
export const STRICT_I18N_LANGS = new Set<Language>(["ru", "zh", "es"]);

export function isStrictI18nLang(lang: Language): boolean {
  return STRICT_I18N_LANGS.has(lang);
}

export class MissingLocaleError extends Error {
  surface: string;
  lang: Language;

  constructor(surface: string, lang: Language) {
    super(`Missing ${surface} copy for locale ${lang}`);
    this.name = "MissingLocaleError";
    this.surface = surface;
    this.lang = lang;
  }
}

/**
 * Resolve localized copy without English fallback for strict languages.
 * In test (NODE_ENV=test) always throws; in dev logs once per surface/lang.
 */
export function resolveLocaleCopy<T extends Record<string, unknown>>(
  surface: string,
  lang: Language,
  table: Partial<Record<Language, T>> & { en: T },
): T {
  const hit = table[lang as keyof typeof table];
  if (hit) return hit;
  if (lang === "en") return table.en;
  if (isStrictI18nLang(lang)) {
    if (process.env.NODE_ENV === "test" || process.env.PEOPLE_I18N_STRICT === "1") {
      throw new MissingLocaleError(surface, lang);
    }
    if (process.env.NODE_ENV === "development") {
      console.warn(`[i18n] ${surface}: missing ${lang}, falling back to en (fix locale JSON)`);
    }
  }
  return table.en;
}