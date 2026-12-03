import type { Metadata } from "next";
import { DOCUMENT_TITLES, NETWORK_NAME_BY_LANG, SITE_NAME, SITE_OG_DESCRIPTION, SITE_OG_DESCRIPTION_RU, SITE_URL } from "@/lib/site";
import { bountyCopy } from "./bounty-content";
import { content } from "./content";
import type { Language } from "./preferences";

export const OG_LOCALE: Record<Language, string> = {
  en: "en_US", ru: "ru_RU", es: "es_ES", pt: "pt_BR", fr: "fr_FR", de: "de_DE",
  it: "it_IT", tr: "tr_TR", vi: "vi_VN", id: "id_ID", zh: "zh_CN", ar: "ar_AR",
};

/** 1200x630 JPEGs under 300 KB in /public. Only EN and RU artwork exist; other locales use EN. */
export const OG_IMAGE_BY_LANG: Partial<Record<Language, string>> = {
  en: "/og-image.jpg",
  ru: "/og-image-ru.jpg",
};

const FOUNDERS_DESCRIPTION: Partial<Record<Language, string>> = {
  en: "Join the Founding 1,000 Vault. Seats are open now; roster and order stay sealed until 1,000 verified wallets lock in.",
  ru: "Станьте одним из первых миллиона людей, строящих блокчейн для всех. Получите номер основателя, приглашайте друзей и зарабатывайте баллы в тестовой сети PEOPLE.",
  es: "Únete al programa de fundadores: número de fundador, invitaciones y puntos en la red de prueba PEOPLE.",
  zh: "加入创始人计划：获得创始人编号、邀请好友并在 PEOPLE 测试网上赚取积分。",
};

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

const TRANSPARENCY_DESCRIPTION: Partial<Record<Language, string>> = {
  en: "How PEOPLE Blockchain is funded: no venture capital, a small core team, a fixed 1B PPL supply, a treasury multisig and a security audit before mainnet.",
  ru: "Как финансируется PEOPLE Blockchain: без венчурного капитала, небольшая команда, фиксированный выпуск 1 млрд PPL, мультисиг казны и аудит безопасности до mainnet.",
  es: "Cómo se financia PEOPLE Blockchain: sin capital riesgo, equipo pequeño, suministro fijo de 1.000 millones de PPL, multisig de tesorería y auditoría antes del mainnet.",
  zh: "PEOPLE Blockchain 的资金来源：无风投、小团队、固定 10 亿 PPL 供应、国库多签与主网上线前的安全审计。",
};

const LITEPAPER_DESCRIPTION: Partial<Record<Language, string>> = {
  en: "The PEOPLE litepaper: a blockchain where every user is a verified human, owned by its community and not by VCs. Product, tokenomics, roadmap and risks.",
  ru: "Litepaper PEOPLE: блокчейн, где каждый пользователь — верифицированный человек, принадлежащий сообществу, а не венчурным фондам. Продукт, токеномика, роадмап и риски.",
  es: "Litepaper PEOPLE: una blockchain donde cada usuario es un humano verificado, perteneciente a la comunidad y no a fondos de riesgo. Producto, tokenomía, hoja de ruta y riesgos.",
  zh: "PEOPLE 精简白皮书：每个用户都是经核实的人类、由社区而非风投拥有的区块链。产品、代币经济、路线图与风险。",
};

type PageKey = "home" | "founders" | "bounty" | "transparency" | "litepaper";

/**
 * Open Graph + Twitter metadata for a public page, localized where copy exists
 * (en/ru full copy; other locales get a localized title and the English description).
 * `og:url` is the canonical path and never carries `?ref=`, so every referral link
 * renders the identical preview.
 */
export function buildPageMetadata(page: PageKey, lang: Language): Metadata {
  const metaLang: Language = lang;
  const titles = DOCUMENT_TITLES[metaLang];
  const bounty = page === "bounty" ? bountyCopy(lang) : null;
  const title =
    bounty
      ? `${bounty.hero.title} | ${SITE_NAME}`
      : page === "home"
        ? titles.home
        : page === "founders"
          ? titles.founders
          : page === "litepaper"
            ? titles.litepaper
            : titles.transparency;
  const description =
    bounty
      ? bounty.hero.lead
      : page === "home"
        ? lang === "ru"
          ? SITE_OG_DESCRIPTION_RU
          : lang === "es" || lang === "zh"
            ? content[lang].hero.lead
            : SITE_OG_DESCRIPTION
        : page === "founders"
          ? FOUNDERS_DESCRIPTION[metaLang] ?? FOUNDERS_DESCRIPTION.en!
          : page === "litepaper"
            ? LITEPAPER_DESCRIPTION[lang] ?? LITEPAPER_DESCRIPTION.en!
            : TRANSPARENCY_DESCRIPTION[lang] ?? TRANSPARENCY_DESCRIPTION.en!;
  const path =
    page === "home" ? "/" : page === "founders" ? "/founders" : page === "bounty" ? "/bounty" : page === "litepaper" ? "/litepaper" : "/transparency";
  const image = absoluteUrl(OG_IMAGE_BY_LANG[metaLang] ?? OG_IMAGE_BY_LANG.en!);
  const alt = `${SITE_NAME} — ${NETWORK_NAME_BY_LANG[metaLang]}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: SITE_NAME,
      url: absoluteUrl(path),
      locale: OG_LOCALE[metaLang],
      images: [{ url: image, width: 1200, height: 630, alt, type: "image/jpeg" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: image, alt }],
    },
  };
}
