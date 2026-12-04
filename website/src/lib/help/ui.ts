/**
 * Labels for the help centre and the wallet "Help" button. Kept apart from
 * `faq.ts` so the wallet bundle does not pull in the docs and sale copy.
 */

import type { Language } from "../preferences";

export type HelpLang = "en" | "ru" | "es" | "zh" | "pt" | "fr" | "de" | "it" | "tr" | "vi" | "id" | "ar";

const HELP_LANGS: readonly HelpLang[] = [
  "en", "ru", "es", "zh", "pt", "fr", "de", "it", "tr", "vi", "id", "ar",
];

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
      network: "Mainnet Beta",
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
      network: "PEOPLE Mainnet Beta",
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
      network: "Mainnet Beta 网络",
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
      network: "PEOPLE Mainnet Beta",
      safety: "Безопасность и поддержка",
    },
  },
  pt: {
    eyebrow: "AJUDA / PEOPLE",
    title: "Ajuda",
    lead: "Respostas curtas às perguntas mais comuns. Cada resposta vem de uma página deste site e liga a ela.",
    search: "Procurar perguntas",
    empty: "Nada encontrado. Tente «carteira», «taxas» ou «staking».",
    source: "Fonte",
    verified: "Verificado",
    walletButton: "Ajuda",
    more: "Não encontrou resposta? Veja a documentação.",
    topics: {
      ppl: "PPL",
      participation: "Participação",
      wallet: "Carteira e transferências",
      staking: "Staking",
      buy: "Comprar PPL",
      network: "PEOPLE Mainnet Beta",
      safety: "Segurança e apoio",
    },
  },
  fr: {
    eyebrow: "AIDE / PEOPLE",
    title: "Aide",
    lead: "Réponses courtes aux questions les plus fréquentes. Chaque réponse provient d’une page de ce site et y renvoie.",
    search: "Rechercher des questions",
    empty: "Aucun résultat. Essayez « portefeuille », « frais » ou « staking ».",
    source: "Source",
    verified: "Vérifié",
    walletButton: "Aide",
    more: "Pas de réponse ? Consultez la documentation.",
    topics: {
      ppl: "PPL",
      participation: "Participation",
      wallet: "Portefeuille et virements",
      staking: "Staking",
      buy: "Acheter du PPL",
      network: "PEOPLE Mainnet Beta",
      safety: "Sécurité et assistance",
    },
  },
  de: {
    eyebrow: "HILFE / PEOPLE",
    title: "Hilfe",
    lead: "Kurze Antworten auf die häufigsten Fragen. Jede Antwort stammt von einer Seite dieser Website und verlinkt dorthin.",
    search: "Fragen suchen",
    empty: "Nichts gefunden. Versuchen Sie „Wallet“, „Gebühren“ oder „Staking“.",
    source: "Quelle",
    verified: "Geprüft",
    walletButton: "Hilfe",
    more: "Keine Antwort gefunden? Siehe Dokumentation.",
    topics: {
      ppl: "PPL",
      participation: "Teilnahme",
      wallet: "Wallet und Überweisungen",
      staking: "Staking",
      buy: "PPL kaufen",
      network: "Mainnet Beta",
      safety: "Sicherheit und Support",
    },
  },
  it: {
    eyebrow: "AIUTO / PEOPLE",
    title: "Aiuto",
    lead: "Risposte brevi alle domande più comuni. Ogni risposta proviene da una pagina di questo sito e rimanda a essa.",
    search: "Cerca domande",
    empty: "Nessun risultato. Prova «portafoglio», «commissioni» o «staking».",
    source: "Fonte",
    verified: "Verificato",
    walletButton: "Aiuto",
    more: "Non hai trovato risposta? Vedi la documentazione.",
    topics: {
      ppl: "PPL",
      participation: "Partecipazione",
      wallet: "Portafoglio e trasferimenti",
      staking: "Staking",
      buy: "Acquistare PPL",
      network: "PEOPLE Mainnet Beta",
      safety: "Sicurezza e assistenza",
    },
  },
  tr: {
    eyebrow: "YARDIM / PEOPLE",
    title: "Yardım",
    lead: "En sık sorulara kısa yanıtlar. Her yanıt bu sitedeki bir sayfadan gelir ve oraya bağlanır.",
    search: "Soru ara",
    empty: "Sonuç yok. «cüzdan», «ücret» veya «staking» deneyin.",
    source: "Kaynak",
    verified: "Kontrol edildi",
    walletButton: "Yardım",
    more: "Yanıt bulamadınız mı? Belgelere bakın.",
    topics: {
      ppl: "PPL",
      participation: "Katılım",
      wallet: "Cüzdan ve transferler",
      staking: "Staking",
      buy: "PPL satın alma",
      network: "Mainnet Beta",
      safety: "Güvenlik ve destek",
    },
  },
  vi: {
    eyebrow: "TRỢ GIÚP / PEOPLE",
    title: "Trợ giúp",
    lead: "Câu trả lời ngắn cho các câu hỏi thường gặp. Mỗi câu trả lời đến từ một trang trên site và liên kết tới trang đó.",
    search: "Tìm câu hỏi",
    empty: "Không có kết quả. Thử «ví», «phí» hoặc «staking».",
    source: "Nguồn",
    verified: "Đã kiểm tra",
    walletButton: "Trợ giúp",
    more: "Chưa có câu trả lời? Xem tài liệu.",
    topics: {
      ppl: "PPL",
      participation: "Tham gia",
      wallet: "Ví và chuyển khoản",
      staking: "Staking",
      buy: "Mua PPL",
      network: "PEOPLE Mainnet Beta",
      safety: "An toàn và hỗ trợ",
    },
  },
  id: {
    eyebrow: "BANTUAN / PEOPLE",
    title: "Bantuan",
    lead: "Jawaban singkat untuk pertanyaan paling umum. Setiap jawaban berasal dari halaman di situs ini dan menaut ke sana.",
    search: "Cari pertanyaan",
    empty: "Tidak ada hasil. Coba «dompet», «biaya», atau «staking».",
    source: "Sumber",
    verified: "Diperiksa",
    walletButton: "Bantuan",
    more: "Tidak menemukan jawaban? Lihat dokumentasi.",
    topics: {
      ppl: "PPL",
      participation: "Partisipasi",
      wallet: "Dompet dan transfer",
      staking: "Staking",
      buy: "Membeli PPL",
      network: "PEOPLE Mainnet Beta",
      safety: "Keamanan dan dukungan",
    },
  },
  ar: {
    eyebrow: "مساعدة / PEOPLE",
    title: "مساعدة",
    lead: "إجابات قصيرة على الأسئلة الأكثر شيوعاً. كل إجابة من صفحة على هذا الموقع وتربط بها.",
    search: "بحث في الأسئلة",
    empty: "لا نتائج. جرّب «محفظة» أو «رسوم» أو «ستيكينغ».",
    source: "المصدر",
    verified: "تم التحقق",
    walletButton: "مساعدة",
    more: "لم تجد إجابة؟ راجع الوثائق.",
    topics: {
      ppl: "PPL",
      participation: "المشاركة",
      wallet: "المحفظة والتحويلات",
      staking: "الستيكينغ",
      buy: "شراء PPL",
      network: "Mainnet Beta",
      safety: "الأمان والدعم",
    },
  },
};

export function helpLang(lang: Language | string): HelpLang {
  if ((HELP_LANGS as readonly string[]).includes(lang)) return lang as HelpLang;
  return "en";
}

