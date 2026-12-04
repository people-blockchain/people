import type { Language } from "./preferences";
import transparencyAr from "./locales/surfaces/transparency-ar.json" with { type: "json" };
import transparencyDe from "./locales/surfaces/transparency-de.json" with { type: "json" };
import transparencyEs from "./locales/surfaces/transparency-es.json" with { type: "json" };
import transparencyFr from "./locales/surfaces/transparency-fr.json" with { type: "json" };
import transparencyId from "./locales/surfaces/transparency-id.json" with { type: "json" };
import transparencyIt from "./locales/surfaces/transparency-it.json" with { type: "json" };
import transparencyPt from "./locales/surfaces/transparency-pt.json" with { type: "json" };
import transparencyTr from "./locales/surfaces/transparency-tr.json" with { type: "json" };
import transparencyVi from "./locales/surfaces/transparency-vi.json" with { type: "json" };
import transparencyZh from "./locales/surfaces/transparency-zh.json" with { type: "json" };
import { resolveLocaleCopy } from "./locale-strict";

/**
 * Public copy for /transparency ("Team & transparency").
 *
 * Deliberately contains no team names, faces or invented partners: the page is
 * built on facts a visitor can verify (fixed supply, genesis split, onboarding
 * sequence). Only EN and RU are authored; every other locale falls back to EN
 * through the proxy below. Spanish and Chinese are fully authored in locale JSON.
 */
export type TransparencyCopy = {
  meta: { title: string; description: string };
  hero: { eyebrow: string; title: string; lead: string; secondaryCta: string };
  investors: { eyebrow: string; title: string; body: string; points: string[] };
  team: { eyebrow: string; title: string; body: string; points: string[] };
  tokenomics: {
    eyebrow: string;
    title: string;
    lead: string;
    supplyLabel: string;
    supplyValue: string;
    splitTitle: string;
    splitLead: string;
    bucketNote: string;
    vestTitle: string;
    vestBody: string;
    vestSplit: { genesis: string; genesisPct: string; remainder: string; remainderPct: string };
    linkCta: string;
  };
  treasury: { eyebrow: string; title: string; body: string; points: string[] };
  audit: {
    eyebrow: string;
    title: string;
    body: string;
    placeholderTitle: string;
    placeholderBody: string;
  };
  launch: {
    eyebrow: string;
    title: string;
    lead: string;
    steps: { title: string; body: string }[];
  };
  community: {
    eyebrow: string;
    title: string;
    lead: string;
    verified: string;
    countries: string;
    tokens: string;
    nfts: string;
    hidden: string;
  };
  ambassadors: {
    eyebrow: string;
    title: string;
    lead: string;
    empty: string;
    rank: string;
    founder: string;
    wallet: string;
    invites: string;
    ambassadorBadge: string;
  };
  search: {
    eyebrow: string;
    title: string;
    lead: string;
    placeholder: string;
    button: string;
    notFound: string;
    error: string;
    founderLabel: string;
    walletLabel: string;
    countryLabel: string;
    registeredLabel: string;
    privateNote: string;
  };
  report: {
    eyebrow: string;
    title: string;
    lead: string;
    monthLabel: string;
    growthLabel: string;
    countriesLabel: string;
    launchedLabel: string;
    newPeople: string;
    launches: string;
    nothing: string;
    error: string;
  };
};

const en: TransparencyCopy = {
  meta: {
    title: "Team & transparency | PEOPLE Blockchain",
    description:
      "How PEOPLE Blockchain is funded: no venture capital, a small core team, a fixed 1B PPL supply, a 2-of-3 treasury multisig, AI-assisted security reviews (Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon) no external audit has been done yet.",
  },
  hero: {
    eyebrow: "TRANSPARENCY",
    title: "Team & transparency",
    lead: "Who is behind PEOPLE, how the project is funded and what anyone can verify on-chain. No team names and no faces — verifiable facts instead.",
    secondaryCta: "Check the explorer",
  },
  investors: {
    eyebrow: "FUNDING",
    title: "No investors",
    body: "PEOPLE Blockchain has no venture capital and no private investors. Development is self-funded, and there are no early investor allocations: nobody holds tokens for money that was invested before launch.",
    points: [
      "No VC round and no private sale to funds.",
      "Development paid for by the team itself.",
      "No early investor allocation in the genesis split.",
    ],
  },
  team: {
    eyebrow: "TEAM",
    title: "A small core team",
    body: "A small core team works under the project name, not under personal names. That protects the people doing the work, and it keeps the project judged by what it ships rather than by who is on a photo.",
    points: [
      "Team members stay private for their own security.",
      "Trust here does not rest on knowing faces.",
      "Every claim on this page points at data you can check yourself.",
    ],
  },
  tokenomics: {
    eyebrow: "TOKENOMICS",
    title: "Fixed supply, fixed split",
    lead: "Total supply is fixed at one billion PPL. The genesis split into six buckets is the same one published on the tokenomics page:",
    supplyLabel: "Total supply",
    supplyValue: "1,000,000,000 PPL",
    splitTitle: "Genesis split",
    splitLead: "Shares of the fixed one-billion supply at mainnet genesis.",
    bucketNote: "Bucket names are taken from the tokenomics page — no separate numbers are introduced here.",
    vestTitle: "Team vesting",
    vestBody:
      "The team share vests 0% at launch: a 6-month cliff, then 18 months of linear unlocks (24 months in total).",
    vestSplit: {
      genesis: "At launch",
      genesisPct: "0%",
      remainder: "6-month cliff, then linear over 18 months",
      remainderPct: "100%",
    },
    linkCta: "Full tokenomics",
  },
  treasury: {
    eyebrow: "TREASURY",
    title: "Treasury and spending",
    body: "The network-fee treasury is a 2-of-3 multisig on the PEOPLE network; every spend is visible in the explorer. Sale proceeds go to the project multisig on Base, published before the sale opens.",
    points: [
      "Signer addresses of the multisigs are published before the sale opens.",
      "Every outgoing treasury transaction is a public explorer entry.",
      "Nothing is moved quietly: treasury spending is readable by anyone.",
    ],
  },
  audit: {
    eyebrow: "SECURITY REVIEWS",
    title: "Security reviews",
    body:
      "Reviewed by AI models: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (run by the project team). This is not a security audit. No external audit has been done yet. Bug bounty: report a vulnerability from the bug button on any page.",
    placeholderTitle: "Third-party audit report",
    placeholderBody:
      "A third-party security audit report will be published in this slot as soon as it is available. Until then, no external firm audit result is claimed anywhere on this site.",
  },
  launch: {
    eyebrow: "LAUNCH PLAN",
    title: "Million Founders, Mainnet Beta, PEOPLE Mainnet Beta",
    lead: "The order is fixed, and each step opens only after the previous one is done.",
    steps: [
      {
        title: "PEOPLE Mainnet Beta with points",
        body: "The network is open to everyone today. Founders get their number, invite people and earn points for real actions on PEOPLE Mainnet Beta.",
      },
      {
        title: "1,000 verified people",
        body: "Transfers between people on PEOPLE Mainnet Beta open after about 1,000 verified participants.",
      },
      {
        title: "Treasury multisig",
        body: "The network-fee treasury is a 2-of-3 multisig, so spending is visible in the explorer.",
      },
      {
        title: "PEOPLE Mainnet Beta and the PPL sale",
        body: "The PPL sale opens on 10 December 2026 as PEOPLE Mainnet Beta: you pay in USDC or USDT on Base (PplCurveHub), and PPL are credited immediately on PEOPLE Mainnet Beta. Transfers between people open after about 1,000 verified participants.",
      },
    ],
  },
  community: {
    eyebrow: "COMMUNITY",
    title: "Community counters",
    lead: "Live numbers read from the network and the founders database. A counter is hidden while its source is unavailable — nothing on this page is mocked.",
    verified: "Verified people",
    countries: "Countries",
    tokens: "Tokens created",
    nfts: "NFTs created",
    hidden: "Not available right now",
  },
  ambassadors: {
    eyebrow: "AMBASSADORS",
    title: "Top ambassadors",
    lead: "Founders ranked by the number of verified people they invited. Names and avatars appear only for founders who chose to show them.",
    empty: "No verified invites recorded yet — the list appears with the first data.",
    rank: "Rank",
    founder: "Founder",
    wallet: "Wallet",
    invites: "Verified invites",
    ambassadorBadge: "Ambassador",
  },
  search: {
    eyebrow: "FOUNDER LOOKUP",
    title: "Find a founder",
    lead: "Look up a founder by number or by wallet address.",
    placeholder: "Founder number or 0x wallet address",
    button: "Search",
    notFound: "No founder matches that number or wallet address.",
    error: "Lookup is unavailable right now.",
    founderLabel: "Founder number",
    walletLabel: "Wallet",
    countryLabel: "Country",
    registeredLabel: "Registered",
    privateNote: "This founder has not opted in to showing a name or avatar.",
  },
  report: {
    eyebrow: "MONTHLY REPORT",
    title: "Monthly community report",
    lead: "Generated from the network's own data for the month you pick.",
    monthLabel: "Month",
    growthLabel: "Growth",
    countriesLabel: "Top countries",
    launchedLabel: "What launched",
    newPeople: "new verified people",
    launches: "launches recorded",
    nothing: "Nothing recorded for this month yet.",
    error: "The report is unavailable right now.",
  },
};

const ru: TransparencyCopy = {
  meta: {
    title: "Команда и прозрачность | PEOPLE Blockchain",
    description:
      "Как финансируется PEOPLE Blockchain: без венчурного капитала, небольшая команда, фиксированный выпуск 1 млрд PPL, мультисиг казны 2-из-3, AI-проверки (Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon) внешнего аудита пока не было.",
  },
  hero: {
    eyebrow: "ПРОЗРАЧНОСТЬ",
    title: "Команда и прозрачность",
    lead: "Кто стоит за PEOPLE, как проект финансируется и что каждый может проверить on-chain. Ни имён команды, ни лиц — только проверяемые факты.",
    secondaryCta: "Проверить в explorer",
  },
  investors: {
    eyebrow: "ФИНАНСИРОВАНИЕ",
    title: "Инвесторов нет",
    body: "У PEOPLE Blockchain нет венчурного капитала и частных инвесторов. Разработка финансируется самостоятельно, и никаких аллокаций ранним инвесторам нет: никто не держит токены за деньги, вложенные до запуска.",
    points: [
      "Ни венчурного раунда, ни частной продажи фондам.",
      "Разработку оплачивает сама команда.",
      "Никаких аллокаций ранним инвесторам в genesis.",
    ],
  },
  team: {
    eyebrow: "КОМАНДА",
    title: "Небольшая основная команда",
    body: "Небольшая команда работает под именем проекта, а не под личными именами. Это защищает людей, которые делают работу, и оставляет проект судить по результату, а не по фотографии.",
    points: [
      "Участники команды остаются приватными ради своей безопасности.",
      "Доверие здесь не держится на знании лиц.",
      "Каждое утверждение на этой странице ведёт к данным, которые можно проверить.",
    ],
  },
  tokenomics: {
    eyebrow: "ТОКЕНОМИКА",
    title: "Фиксированный выпуск и фиксированное деление",
    lead: "Общий выпуск фиксирован: один миллиард PPL. Деление genesis на шесть корзин — то же, что опубликовано на странице токеномики:",
    supplyLabel: "Общий выпуск",
    supplyValue: "1 000 000 000 PPL",
    splitTitle: "Деление genesis",
    splitLead: "Доли фиксированного выпуска в один миллиард при genesis mainnet.",
    bucketNote: "Названия корзин взяты со страницы токеномики — здесь не вводятся отдельные числа.",
    vestTitle: "Vesting команды",
    vestBody:
      "Доля команды разблокируется на 0% при запуске: клифф 6 месяцев, затем линейно 18 месяцев (всего 24 месяца).",
    vestSplit: {
      genesis: "При запуске",
      genesisPct: "0%",
      remainder: "Клифф 6 месяцев, затем линейно 18 месяцев",
      remainderPct: "100%",
    },
    linkCta: "Вся токеномика",
  },
  treasury: {
    eyebrow: "КАЗНА",
    title: "Казна и расходы",
    body: "Казна комиссий сети — мультисиг 2 из 3 в сети PEOPLE; каждый расход виден в обозревателе. Средства продажи идут в мультисиг проекта в сети Base; его адрес публикуется до открытия продажи.",
    points: [
      "Адреса подписантов мультисигов публикуются до открытия продажи.",
      "Каждая исходящая транзакция казны — публичная запись в explorer.",
      "Тихо ничего не происходит: расходы казны сможет прочитать любой.",
    ],
  },
  audit: {
    eyebrow: "ПРОВЕРКИ БЕЗОПАСНОСТИ",
    title: "Проверки безопасности",
    body:
      "Проверено ИИ-моделями: Claude Opus 5.5, GPT Astra, Fable 5.1, Gemini Argon (запускала команда проекта). Это не аудит безопасности. Внешнего аудита пока не было. Баг-баунти: сообщите об уязвимости кнопкой на любой странице.",
    placeholderTitle: "Отчёт внешнего аудита",
    placeholderBody:
      "Отчёт аудита сторонней фирмы будет опубликован на этом месте, как только появится. До этого нигде на сайте не заявлен результат внешнего аудита.",
  },
  launch: {
    eyebrow: "ПЛАН ЗАПУСКА",
    title: "Миллион основателей, PEOPLE Mainnet Beta, PEOPLE Mainnet Beta",
    lead: "Порядок фиксирован, и каждый шаг открывается только после предыдущего.",
    steps: [
      {
        title: "Публичный Mainnet Beta с баллами",
        body: "Сеть уже открыта для всех. Основатели получают номер, приглашают людей и зарабатывают баллы за реальные действия в PEOPLE Mainnet Beta.",
      },
      {
        title: "1 000 подтверждённых участников",
        body: "Переводы между людьми в PEOPLE Mainnet Beta открываются после примерно 1 000 подтверждённых участников.",
      },
      {
        title: "Мультисиг казны",
        body: "Казна комиссий сети — мультисиг 2-из-3, чтобы расходы были видны в explorer.",
      },
      {
        title: "PEOPLE Mainnet Beta и продажа PPL",
        body: "Продажа PPL открывается 10 декабря 2026 года как PEOPLE Mainnet Beta: вы платите USDC или USDT в сети Base (PplCurveHub), а PPL сразу зачисляются в PEOPLE Mainnet Beta. Переводы между людьми открываются после примерно 1 000 подтверждённых участников.",
      },
    ],
  },
  community: {
    eyebrow: "СООБЩЕСТВО",
    title: "Счётчики сообщества",
    lead: "Живые числа, прочитанные из сети и базы основателей. Счётчик скрывается, пока его источник недоступен — на этой странице нет заглушек.",
    verified: "Подтверждённые участники",
    countries: "Стран",
    tokens: "Создано токенов",
    nfts: "Создано NFT",
    hidden: "Сейчас недоступно",
  },
  ambassadors: {
    eyebrow: "АМБАССАДОРЫ",
    title: "Топ амбассадоров",
    lead: "Основатели по числу приглашённых подтверждённых участников. Имя и аватар показываются только тем, кто сам это включил.",
    empty: "Подтверждённых приглашений пока нет — список появится с первыми данными.",
    rank: "Место",
    founder: "Основатель",
    wallet: "Кошелёк",
    invites: "Приглашено подтверждённых",
    ambassadorBadge: "Амбассадор",
  },
  search: {
    eyebrow: "ПОИСК ОСНОВАТЕЛЯ",
    title: "Найти основателя",
    lead: "Найдите основателя по номеру или адресу кошелька.",
    placeholder: "Номер основателя или адрес 0x",
    button: "Найти",
    notFound: "По этому номеру или адресу кошелька основатель не найден.",
    error: "Поиск сейчас недоступен.",
    founderLabel: "Номер основателя",
    walletLabel: "Кошелёк",
    countryLabel: "Страна",
    registeredLabel: "Регистрация",
    privateNote: "Этот основатель не включал показ имени и аватара.",
  },
  report: {
    eyebrow: "МЕСЯЧНЫЙ ОТЧЁТ",
    title: "Месячный отчёт сообщества",
    lead: "Собирается из данных самой сети за выбранный месяц.",
    monthLabel: "Месяц",
    growthLabel: "Рост",
    countriesLabel: "Топ стран",
    launchedLabel: "Что запустилось",
    newPeople: "новых подтверждённых участников",
    launches: "запусков за месяц",
    nothing: "За этот месяц записей пока нет.",
    error: "Отчёт сейчас недоступен.",
  },
};

const base: Record<string, TransparencyCopy> = {
  en,
  ru,
  es: transparencyEs as TransparencyCopy,
  zh: transparencyZh as TransparencyCopy,
  pt: transparencyPt as TransparencyCopy,
  fr: transparencyFr as TransparencyCopy,
  de: transparencyDe as TransparencyCopy,
  it: transparencyIt as TransparencyCopy,
  tr: transparencyTr as TransparencyCopy,
  vi: transparencyVi as TransparencyCopy,
  id: transparencyId as TransparencyCopy,
  ar: transparencyAr as TransparencyCopy,
};

/** Other locales read the English page rather than a half-translated one. */
export const transparencyCopy: Record<Language, TransparencyCopy> = new Proxy(
  base as unknown as Record<Language, TransparencyCopy>,
  {
    get: (_target, prop: string) =>
      resolveLocaleCopy("transparency", prop as Language, base as Record<Language, TransparencyCopy>),
  }
);
