import type { Metadata } from "next";
import {
  DOCUMENT_TITLES,
  type DocumentTitlesLocale,
  SITE_NAME,
  SITE_OG_DESCRIPTION,
  SITE_OG_DESCRIPTION_RU,
} from "@/lib/site";
import { absoluteUrl, OG_IMAGE_BY_LANG, OG_LOCALE } from "@/lib/og-meta";
import type { Language } from "@/lib/preferences";
import { content } from "@/lib/content";

export type DocumentTitleKey = keyof DocumentTitlesLocale;

function defaultDescription(lang: Language): string {
  if (lang === "ru") return SITE_OG_DESCRIPTION_RU;
  if (lang === "es" || lang === "zh") return content[lang].hero.lead;
  return SITE_OG_DESCRIPTION;
}

/**
 * Cookie-aware page metadata for routes whose tab title is keyed in DOCUMENT_TITLES.
 * Use from generateMetadata on public marketing/app pages.
 */
export function buildDocumentTitleMetadata(
  lang: Language,
  titleKey: DocumentTitleKey,
  canonical: string,
  description?: string,
): Metadata {
  const titles = DOCUMENT_TITLES[lang];
  const title = titles[titleKey];
  const desc = description ?? defaultDescription(lang);
  const image = absoluteUrl(OG_IMAGE_BY_LANG[lang] ?? OG_IMAGE_BY_LANG.en!);
  const alt = `${SITE_NAME} — ${title.split(" | ").pop() ?? SITE_NAME}`;
  return {
    title,
    description: desc,
    alternates: { canonical },
    openGraph: {
      title,
      description: desc,
      type: "website",
      siteName: SITE_NAME,
      url: absoluteUrl(canonical),
      locale: OG_LOCALE[lang],
      images: [{ url: image, width: 1200, height: 630, alt, type: "image/jpeg" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [{ url: image, alt }],
    },
  };
}