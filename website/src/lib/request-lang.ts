import { cookies, headers } from "next/headers";
import { languageFromRequest } from "@/lib/locale-detect";
import { languageCookieFromStore, type Language } from "@/lib/preferences";

/** Locale for SSR metadata and markdown, matching the root layout. */
export async function resolveRequestLang(): Promise<Language> {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  return languageFromRequest(
    languageCookieFromStore(cookieStore),
    headerStore.get("accept-language"),
  );
}