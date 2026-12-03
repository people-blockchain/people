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
  pt: "Junte-se ao programa de fundadores: número de fundador, convites e pontos na rede de testes PEOPLE.",
  fr: "Rejoignez le programme fondateurs : numéro, invitations et points sur le testnet PEOPLE.",
  de: "Mach beim Gründerprogramm mit: Gründernummer, Einladungen und Punkte im PEOPLE-Testnetz.",
  it: "Unisciti al programma fondatori: numero, inviti e punti sulla rete di prova PEOPLE.",
  tr: "Kurucu programına katılın: kurucu numarası, davetler ve PEOPLE test ağında puanlar.",
  vi: "Tham gia chương trình người sáng lập: số thành viên, lời mời và điểm trên mạng thử nghiệm PEOPLE.",
  id: "Ikuti program pendiri: nomor pendiri, undangan, dan poin di testnet PEOPLE.",
  zh: "加入创始人计划：获得创始人编号、邀请好友并在 PEOPLE 测试网上赚取积分。",
  ar: "انضم إلى برنامج المؤسسين: رقم المؤسس والدعوات والنقاط على شبكة اختبار PEOPLE.",
};

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

const TRANSPARENCY_DESCRIPTION: Partial<Record<Language, string>> = {
  en: "How PEOPLE Blockchain is funded: no venture capital, a small core team, a fixed 1B PPL supply, a treasury multisig and a security audit before mainnet.",
  ru: "Как финансируется PEOPLE Blockchain: без венчурного капитала, небольшая команда, фиксированный выпуск 1 млрд PPL, мультисиг казны и аудит безопасности до mainnet.",
  es: "Cómo se financia PEOPLE Blockchain: sin capital riesgo, equipo pequeño, suministro fijo de 1.000 millones de PPL, multisig de tesorería y auditoría antes del mainnet.",
  pt: "Como o PEOPLE Blockchain se financia: sem capital de risco, equipa núcleo pequena, oferta fixa de 1 mil milhões de PPL, multisig da tesouraria e auditoria antes do mainnet.",
  fr: "Comment PEOPLE Blockchain est financé : sans capital-risque, petite équipe cœur, offre fixe d’un milliard de PPL, multisig de trésorerie et audit avant le mainnet.",
  de: "Wie PEOPLE Blockchain finanziert wird: kein Risikokapital, kleines Kernteam, festes Angebot von 1 Mrd. PPL, Treasury-Multisig und Sicherheitsaudit vor Mainnet.",
  it: "Come è finanziato PEOPLE Blockchain: niente venture capital, piccolo team core, offerta fissa di 1 miliardo di PPL, multisig del tesoro e audit prima del mainnet.",
  tr: "PEOPLE Blockchain nasıl finanse ediliyor: risk sermayesi yok, küçük çekirdek ekip, sabit 1 milyar PPL arzı, hazine multisig’i ve mainnet öncesi güvenlik denetimi.",
  vi: "PEOPLE Blockchain được tài trợ thế nào: không vốn mạo hiểm, nhóm lõi nhỏ, cung cố định 1 tỷ PPL, multisig kho bạc và kiểm toán bảo mật trước mainnet.",
  id: "Cara pendanaan PEOPLE Blockchain: tanpa modal ventura, tim inti kecil, pasokan tetap 1 miliar PPL, multisig perbendaharaan, dan audit keamanan sebelum mainnet.",
  zh: "PEOPLE Blockchain 的资金来源：无风投、小团队、固定 10 亿 PPL 供应、国库多签与主网上线前的安全审计。",
  ar: "كيف يُمَوَّل PEOPLE Blockchain: بلا رأس مال مخاطر، فريق أساسي صغير، عرض ثابت من مليار PPL، خزينة متعددة التوقيع وتدقيق أمني قبل الشبكة الرئيسية.",
};

const LITEPAPER_DESCRIPTION: Partial<Record<Language, string>> = {
  en: "The PEOPLE litepaper: a blockchain where every user is a verified human, owned by its community and not by VCs. Product, tokenomics, roadmap and risks.",
  ru: "Litepaper PEOPLE: блокчейн, где каждый пользователь — верифицированный человек, принадлежащий сообществу, а не венчурным фондам. Продукт, токеномика, роадмап и риски.",
  es: "Litepaper PEOPLE: una blockchain donde cada usuario es un humano verificado, perteneciente a la comunidad y no a fondos de riesgo. Producto, tokenomía, hoja de ruta y riesgos.",
  pt: "Litepaper PEOPLE: uma blockchain em que cada utilizador é um humano verificado, pertencente à comunidade e não a fundos de risco. Produto, tokenomics, roteiro e riscos.",
  fr: "Litepaper PEOPLE : une blockchain où chaque utilisateur est un humain vérifié, détenue par la communauté et non par des fonds VC. Produit, tokenomics, feuille de route et risques.",
  de: "PEOPLE-Litepaper: eine Blockchain, in der jeder Nutzer ein verifizierter Mensch ist — im Besitz der Community, nicht von VCs. Produkt, Tokenomics, Roadmap und Risiken.",
  it: "Litepaper PEOPLE: una blockchain in cui ogni utente è un umano verificato, di proprietà della community e non dei VC. Prodotto, tokenomics, roadmap e rischi.",
  tr: "PEOPLE litepaper: her kullanıcının doğrulanmış bir insan olduğu, topluluğa ait bir blockchain. Ürün, tokenomics, yol haritası ve riskler.",
  vi: "Litepaper PEOPLE: blockchain mà mỗi người dùng là con người đã xác minh, thuộc cộng đồng chứ không thuộc quỹ VC. Sản phẩm, tokenomics, lộ trình và rủi ro.",
  id: "Litepaper PEOPLE: blockchain di mana setiap pengguna manusia terverifikasi, dimiliki komunitas bukan VC. Produk, tokenomics, peta jalan, dan risiko.",
  zh: "PEOPLE 精简白皮书：每个用户都是经核实的人类、由社区而非风投拥有的区块链。产品、代币经济、路线图与风险。",
  ar: "ورقة PEOPLE المختصرة: سلسلة يكون فيها كل مستخدم إنساناً موثقاً، مملوكة للمجتمع لا لصناديق المخاطر. المنتج والتوكنوميكس والخارطة والمخاطر.",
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
  const foundersOg = page === "founders";
  const title =
    bounty
      ? `${bounty.hero.title} | ${SITE_NAME}`
      : foundersOg
        ? DOCUMENT_TITLES.en.founders
        : page === "home"
          ? titles.home
          : page === "litepaper"
            ? titles.litepaper
            : titles.transparency;
  const description =
    bounty
      ? bounty.hero.lead
      : foundersOg
        ? FOUNDERS_DESCRIPTION.en!
        : page === "home"
          ? lang === "ru"
            ? SITE_OG_DESCRIPTION_RU
            : lang === "en"
              ? SITE_OG_DESCRIPTION
              : content[lang].hero.lead
          : page === "litepaper"
            ? LITEPAPER_DESCRIPTION[lang] ?? LITEPAPER_DESCRIPTION.en!
            : TRANSPARENCY_DESCRIPTION[lang] ?? TRANSPARENCY_DESCRIPTION.en!;
  const path =
    page === "home" ? "/" : page === "founders" ? "/founders" : page === "bounty" ? "/bounty" : page === "litepaper" ? "/litepaper" : "/transparency";
  const image = absoluteUrl(foundersOg ? OG_IMAGE_BY_LANG.en! : (OG_IMAGE_BY_LANG[metaLang] ?? OG_IMAGE_BY_LANG.en!));
  const altLang = foundersOg ? "en" : metaLang;
  const alt = `${SITE_NAME} — ${NETWORK_NAME_BY_LANG[altLang]}`;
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
