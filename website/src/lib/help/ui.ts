/**
 * Labels for the help centre and the wallet "Help" button. Kept apart from
 * `faq.ts` so the wallet bundle does not pull in the docs and sale copy.
 */

import type { Language } from "../preferences";

export type HelpLang = "en" | "ru" | "es" | "zh";

export type HelpTopicId = "ppl" | "participation" | "wallet" | "buy" | "staking" | "network" | "safety";

export const helpUi: Record<HelpLang, {
  eyebrow: string;
  title: string;
  lead: string;
  search: string;
  empty: string;
  source: string;
  verified: string;
  walletButton: string;
  more: string;
  topics: Record<HelpTopicId, string>;
}> = {
  en: {
    eyebrow: "HELP / PEOPLE",
    title: "Help",
    lead: "Short answers to the most common questions. Every answer comes from a page on this site and links to it.",
    search: "Search questions",
    empty: "Nothing found. Try “wallet”, “fees” or “staking”.",
    source: "Source",
    verified: "Checked",
    walletButton: "Help",
    more: "Didn’t find an answer? See the documentation.",
    topics: {
      ppl: "PPL",
      participation: "Taking part",
      wallet: "Wallet and transfers",
      staking: "Staking",
      buy: "Buying PPL",
      network: "Test network",
      safety: "Safety and support",
    },
  },
  es: {
    eyebrow: "AYUDA / PEOPLE",
    title: "Ayuda",
    lead: "Respuestas breves a las preguntas más frecuentes. Cada respuesta proviene de una página de este sitio y enlaza a ella.",
    search: "Buscar preguntas",
    empty: "Sin resultados. Prueba «cartera», «comisiones» o «staking».",
    source: "Fuente",
    verified: "Comprobado",
    walletButton: "Ayuda",
    more: "¿No encontraste respuesta? Consulta la documentación.",
    topics: {
      ppl: "PPL",
      participation: "Participación",
      wallet: "Cartera y transferencias",
      staking: "Staking",
      buy: "Comprar PPL",
      network: "Red de prueba",
      safety: "Seguridad y soporte",
    },
  },
  zh: {
    eyebrow: "帮助 / PEOPLE",
    title: "帮助",
    lead: "常见问题的简短解答。每个答案都来自本站页面并链接到该页。",
    search: "搜索问题",
    empty: "未找到结果。试试“钱包”、“手续费”或“质押”。",
    source: "来源",
    verified: "已核对",
    walletButton: "帮助",
    more: "没找到答案？请查看文档。",
    topics: {
      ppl: "PPL",
      participation: "参与",
      wallet: "钱包与转账",
      staking: "质押",
      buy: "购买 PPL",
      network: "测试网络",
      safety: "安全与支持",
    },
  },
  ru: {
    eyebrow: "ПОМОЩЬ / PEOPLE",
    title: "Помощь",
    lead: "Короткие ответы на частые вопросы. Каждый ответ взят со страницы этого сайта и ведёт на неё.",
    search: "Найти вопрос",
    empty: "Ничего не найдено. Попробуйте «кошелёк», «комиссии» или «стейкинг».",
    source: "Источник",
    verified: "Проверено",
    walletButton: "Помощь",
    more: "Не нашли ответ? Загляните в документацию.",
    topics: {
      ppl: "PPL",
      participation: "Участие",
      wallet: "Кошелёк и переводы",
      staking: "Стейкинг",
      buy: "Покупка PPL",
      network: "Тестовая сеть",
      safety: "Безопасность и поддержка",
    },
  },
};

export function helpLang(lang: Language | string): HelpLang {
  if (lang === "ru" || lang === "es" || lang === "zh") return lang;
  return "en";
}

