/**
 * Help centre (`/help`) and the wallet "Help" button.
 *
 * One registry of participant questions. Answers are not written here: each
 * published entry points at copy that already ships on the site (`/docs`,
 * `/staking`, `/buy`) and is rendered from that source, so the two can never
 * drift. This module only owns the question wording and the topic grouping.
 *
 * Entries marked `needs-confirmation` cover sale, transfer, unbonding, token
 * and Season 0 facts the owner has not confirmed yet. They are never rendered
 * on the public page; `resolveHelpFaq(lang, { includePending: true })` exists
 * so tests can prove their sources and placeholders already resolve.
 *
 * No React, no network, no env reads — tested in `scripts/help-faq.test.mjs`.
 */

import type { Language } from "../preferences";
import { docsContent } from "../docs-content";
import { buyCopy } from "../buy-content";
import { buyCopyVars } from "../sale/buy-page";
import { fillCopy } from "../sale/format";
import { stakingCopy } from "../staking-content";
import { helpLang, helpUi, type HelpLang, type HelpTopicId } from "./ui";

export { helpLang, helpUi, type HelpLang, type HelpTopicId };

/** Date every published answer below was last checked against `main`. */
export const HELP_VERIFIED_AT = "2026-11-01";

export type HelpSource =
  /** An item of a `/docs` section; `title` is the EN item title, pinned so a reorder fails the tests. */
  | { kind: "docs"; section: string; item: number; title: string }
  /** An item of the `/buy` FAQ, filled with the live sale config. */
  | { kind: "buy"; item: number }
  /** Keys of the `/staking` copy joined in order. */
  | { kind: "staking"; keys: readonly string[] }
  /** No published source yet. */
  | { kind: "none" };

export type HelpEntryStatus = "published" | "needs-confirmation";

export type HelpEntry = {
  id: string;
  topic: HelpTopicId;
  q: Record<HelpLang, string>;
  source: HelpSource;
  /** Site routes the answer points to; each must exist under `src/app`. */
  links: readonly string[];
  status: HelpEntryStatus;
  /** For `needs-confirmation`: what the owner must confirm before publishing. */
  blocker?: string;
};

export const HELP_TOPICS: readonly HelpTopicId[] = ["ppl", "participation", "wallet", "staking", "buy", "network", "safety"];

export const HELP_ENTRIES: readonly HelpEntry[] = [
  {
    id: "what-is-ppl",
    topic: "ppl",
    q: {
      en: "What is PPL?",
      ru: "Что такое PPL?",
      es: "¿Qué es PPL?",
      zh: "什么是 PPL？",
      pt: "O que é PPL?",
      fr: "Qu'est-ce que le PPL ?",
      de: "Was ist PPL?",
      it: "Cos'è il PPL?",
      tr: "PPL nedir?",
      vi: "PPL là gì?",
      id: "Apa itu PPL?",
      ar: "ما هو PPL؟",
    },
    source: { kind: "docs", section: "basics", item: 0, title: "PPL is the network coin" },
    links: ["/docs", "/tokenomics"],
    status: "published",
  },
  {
    id: "ppl-fees",
    topic: "ppl",
    q: {
      en: "What do I pay fees in?",
      ru: "В чём платятся комиссии?",
      es: "¿En qué pago las comisiones?",
      zh: "我用什么支付手续费？",
      pt: "Em que pago as taxas?",
      fr: "Dans quoi paie-t-on les frais ?",
      de: "Wobei zahle ich Gebühren?",
      it: "In cosa pago le commissioni?",
      tr: "Ücretleri neyle öderim?",
      vi: "Tôi trả phí bằng gì?",
      id: "Dengan apa saya membayar biaya?",
      ar: "بماذا أدفع الرسوم؟",
    },
    source: { kind: "docs", section: "ppl-native", item: 1, title: "Fees only in PPL" },
    links: ["/fees"],
    status: "published",
  },
  {
    id: "fee-split",
    topic: "ppl",
    q: {
      en: "Where do network fees go?",
      ru: "Куда идут комиссии сети?",
      es: "¿A dónde van las comisiones de la red?",
      zh: "网络手续费去向哪里？",
      pt: "Para onde vão as taxas de rede?",
      fr: "Où vont les frais de réseau ?",
      de: "Wohin gehen die Netzwerkgebühren?",
      it: "Dove vanno le commissioni di rete?",
      tr: "Ağ ücretleri nereye gider?",
      vi: "Phí mạng đi đâu?",
      id: "Ke mana biaya jaringan pergi?",
      ar: "إلى أين تذهب رسوم الشبكة؟",
    },
    source: { kind: "docs", section: "fees", item: 0, title: "How protocol fees are split" },
    links: ["/fees"],
    status: "published",
  },
  {
    id: "ppl-supply",
    topic: "ppl",
    q: {
      en: "How much PPL exists and how is it allocated?",
      ru: "Сколько всего PPL и как он распределён?",
      es: "¿Cuánto PPL existe y cómo se asigna?",
      zh: "共有多少 PPL，如何分配？",
      pt: "Quantos PPL existem e como são distribuídos?",
      fr: "Combien de PPL existe-t-il et comment est-il réparti ?",
      de: "Wie viel PPL gibt es und wie wird es verteilt?",
      it: "Quanto PPL esiste e come è ripartito?",
      tr: "Ne kadar PPL var ve nasıl dağıtılıyor?",
      vi: "Có bao nhiêu PPL và phân bổ thế nào?",
      id: "Berapa banyak PPL yang ada dan bagaimana alokasinya?",
      ar: "كم يوجد من PPL وكيف يُوزَّع؟",
    },
    source: { kind: "none" },
    links: ["/tokenomics"],
    status: "needs-confirmation",
    blocker: "Canonical tokenomics source: docs/TOKEN-ECONOMY.md, docs/ECONOMIC-MODEL-v0.1.md or /tokenomics.",
  },
  {
    id: "roles",
    topic: "participation",
    q: {
      en: "Participant, node, validator — what is the difference?",
      ru: "Участник, нода, валидатор — в чём разница?",
      es: "Participante, nodo, validador: ¿cuál es la diferencia?",
      zh: "参与者、节点、验证者——有什么区别？",
      pt: "Participante, nó, validador — qual é a diferença?",
      fr: "Participant, nœud, validateur — quelle est la différence ?",
      de: "Teilnehmer, Node, Validator — was ist der Unterschied?",
      it: "Partecipante, nodo, validatore — qual è la differenza?",
      tr: "Katılımcı, düğüm, doğrulayıcı — fark nedir?",
      vi: "Người tham gia, nút, trình xác thực — khác nhau thế nào?",
      id: "Peserta, node, validator — apa bedanya?",
      ar: "ما الفرق بين المشارك والعقدة والمدقق؟",
    },
    source: { kind: "docs", section: "basics", item: 1, title: "Participant, node, validator" },
    links: ["/docs"],
    status: "published",
  },
  {
    id: "proof-of-humanity",
    topic: "participation",
    q: {
      en: "How does PEOPLE check that I am a real person?",
      ru: "Как PEOPLE проверяет, что я реальный человек?",
      es: "¿Cómo comprueba PEOPLE que soy una persona real?",
      zh: "PEOPLE 如何验证我是真人？",
      pt: "Como é que o PEOPLE verifica que sou uma pessoa real?",
      fr: "Comment PEOPLE vérifie-t-il que je suis une vraie personne ?",
      de: "Wie prüft PEOPLE, dass ich eine echte Person bin?",
      it: "Come verifica PEOPLE che sono una persona reale?",
      tr: "PEOPLE gerçek bir insan olduğumu nasıl doğrular?",
      vi: "PEOPLE kiểm tra tôi là người thật như thế nào?",
      id: "Bagaimana PEOPLE memverifikasi bahwa saya manusia asli?",
      ar: "كيف يتحقق PEOPLE من أنني شخص حقيقي؟",
    },
    source: { kind: "docs", section: "earn", item: 4, title: "Proof of humanity" },
    links: ["/docs"],
    status: "published",
  },
  {
    id: "participation-power",
    topic: "participation",
    q: {
      en: "What are participation points?",
      ru: "Что такое очки участия?",
      es: "¿Qué son los puntos de participación?",
      zh: "什么是参与积分？",
      pt: "O que são os pontos de participação?",
      fr: "Que sont les points de participation ?",
      de: "Was sind Teilnahmepunkte?",
      it: "Cosa sono i punti di partecipazione?",
      tr: "Katılım puanları nedir?",
      vi: "Điểm tham gia là gì?",
      id: "Apa itu poin partisipasi?",
      ar: "ما هي نقاط المشاركة؟",
    },
    source: { kind: "docs", section: "participation-depth", item: 0, title: "Participation Power" },
    links: ["/how-it-works"],
    status: "published",
  },
  {
    id: "growth-referrals",
    topic: "participation",
    q: {
      en: "How do Growth referrals work?",
      ru: "Как работают рефералы Growth?",
      es: "¿Cómo funcionan las referencias de Growth?",
      zh: "Growth 推荐如何运作？",
      pt: "Como funcionam as referências Growth?",
      fr: "Comment fonctionnent les parrainages Growth ?",
      de: "Wie funktionieren Growth-Empfehlungen?",
      it: "Come funzionano i referral Growth?",
      tr: "Growth yönlendirmeleri nasıl çalışır?",
      vi: "Giới thiệu Growth hoạt động thế nào?",
      id: "Bagaimana referral Growth bekerja?",
      ar: "كيف تعمل إحالات Growth؟",
    },
    source: { kind: "docs", section: "earn", item: 2, title: "Growth referrals" },
    links: ["/docs"],
    status: "published",
  },
  {
    id: "season-0",
    topic: "participation",
    q: {
      en: "What are Season 0 points and how do they convert to PPL?",
      ru: "Что такое очки Season 0 и как они превратятся в PPL?",
      es: "¿Qué son los puntos de la Temporada 0 y cómo se convierten en PPL?",
      zh: "什么是 Season 0 积分，如何兑换为 PPL？",
      pt: "O que são os pontos da Temporada 0 e como se convertem em PPL?",
      fr: "Que sont les points de la Saison 0 et comment se convertissent-ils en PPL ?",
      de: "Was sind Season-0-Punkte und wie werden sie in PPL umgewandelt?",
      it: "Cosa sono i punti della Stagione 0 e come si convertono in PPL?",
      tr: "Sezon 0 puanları nedir ve PPL'ye nasıl dönüşür?",
      vi: "Điểm Mùa 0 là gì và chuyển thành PPL thế nào?",
      id: "Apa poin Musim 0 dan bagaimana dikonversi ke PPL?",
      ar: "ما نقاط الموسم 0 وكيف تُحوَّل إلى PPL؟",
    },
    source: { kind: "none" },
    links: [],
    status: "needs-confirmation",
    blocker: "Season 0 accrual and mainnet conversion rules are not published anywhere on the site.",
  },
  {
    id: "create-wallet",
    topic: "wallet",
    q: {
      en: "How do I create or restore a wallet?",
      ru: "Как создать или восстановить кошелёк?",
      es: "¿Cómo creo o restauro una billetera?",
      zh: "如何创建或恢复钱包？",
      pt: "Como crio ou restauro uma carteira?",
      fr: "Comment créer ou restaurer un portefeuille ?",
      de: "Wie erstelle oder stelle ich eine Wallet wieder her?",
      it: "Come creo o ripristino un portafoglio?",
      tr: "Cüzdanı nasıl oluşturur veya geri yüklerim?",
      vi: "Làm sao tạo hoặc khôi phục ví?",
      id: "Bagaimana membuat atau memulihkan dompet?",
      ar: "كيف أنشئ محفظة أو أستعيدها؟",
    },
    source: { kind: "docs", section: "start", item: 0, title: "01 · Create or restore a wallet" },
    links: ["/wallet"],
    status: "published",
  },
  {
    id: "test-ppl",
    topic: "wallet",
    q: {
      en: "How do I get test PPL?",
      ru: "Как получить тестовые PPL?",
      es: "¿Cómo obtengo PPL de prueba?",
      zh: "如何获取测试 PPL？",
      pt: "Como obtenho PPL de teste?",
      fr: "Comment obtenir des PPL de test ?",
      de: "Wie bekomme ich Test-PPL?",
      it: "Come ottengo PPL di prova?",
      tr: "Test PPL'yi nasıl alırım?",
      vi: "Làm sao lấy PPL thử nghiệm?",
      id: "Bagaimana mendapat PPL uji coba?",
      ar: "كيف أحصل على PPL للاختبار؟",
    },
    source: { kind: "docs", section: "start", item: 2, title: "03 · Get test PPL" },
    links: ["/wallet"],
    status: "published",
  },
  {
    id: "transfer-missing",
    topic: "wallet",
    q: {
      en: "I sent a transfer but the balance did not change",
      ru: "Я отправил перевод, а баланс не изменился",
      es: "Envié una transferencia pero el saldo no cambió",
      zh: "我发起了转账，但余额没有变化",
      pt: "Enviei uma transferência mas o saldo não mudou",
      fr: "J'ai envoyé un virement mais le solde n'a pas changé",
      de: "Ich habe eine Überweisung gesendet, aber der Saldo hat sich nicht geändert",
      it: "Ho inviato un trasferimento ma il saldo non è cambiato",
      tr: "Transfer gönderdim ama bakiye değişmedi",
      vi: "Tôi đã chuyển nhưng số dư không đổi",
      id: "Saya mengirim transfer tetapi saldo tidak berubah",
      ar: "أرسلت تحويلاً لكن الرصيد لم يتغير",
    },
    source: { kind: "docs", section: "help", item: 1, title: "I sent a transfer but the balance did not change" },
    links: ["/explorer"],
    status: "published",
  },
  {
    id: "transfers-open",
    topic: "wallet",
    q: {
      en: "When can I send purchased PPL to other people?",
      ru: "Когда купленные PPL можно отправлять другим людям?",
      es: "¿Cuándo puedo enviar el PPL comprado a otras personas?",
      zh: "何时可以把购买的 PPL 转给他人？",
      pt: "Quando posso enviar o PPL comprado a outras pessoas?",
      fr: "Quand puis-je envoyer le PPL acheté à d'autres personnes ?",
      de: "Wann kann ich gekaufte PPL an andere senden?",
      it: "Quando posso inviare il PPL acquistato ad altre persone?",
      tr: "Satın aldığım PPL'yi ne zaman başkalarına gönderebilirim?",
      vi: "Khi nào tôi có thể gửi PPL đã mua cho người khác?",
      id: "Kapan saya bisa mengirim PPL yang dibeli ke orang lain?",
      ar: "متى يمكنني إرسال PPL المشترى إلى أشخاص آخرين؟",
    },
    source: { kind: "buy", item: 1 },
    links: ["/buy"],
    status: "needs-confirmation",
    blocker: "Transfers open at ~1,000 verified participants — confirm the threshold.",
  },
  {
    id: "how-to-stake",
    topic: "staking",
    q: {
      en: "How do I stake PPL?",
      ru: "Как стейкать PPL?",
      es: "¿Cómo hago staking de PPL?",
      zh: "如何质押 PPL？",
      pt: "Como faço staking de PPL?",
      fr: "Comment staker du PPL ?",
      de: "Wie stake ich PPL?",
      it: "Come faccio staking di PPL?",
      tr: "PPL'yi nasıl stake ederim?",
      vi: "Làm sao stake PPL?",
      id: "Bagaimana staking PPL?",
      ar: "كيف أقوم بستيك PPL؟",
    },
    source: { kind: "staking", keys: ["lead", "aprDisclaimer"] },
    links: ["/staking"],
    status: "published",
  },
  {
    id: "unbonding",
    topic: "staking",
    q: {
      en: "How long does it take to unstake?",
      ru: "Сколько ждать вывода из стейкинга?",
      es: "¿Cuánto tarda en retirar el staking?",
      zh: "解除质押需要多长时间？",
      pt: "Quanto tempo demora a sair do staking?",
      fr: "Combien de temps pour retirer du staking ?",
      de: "Wie lange dauert das Unstaken?",
      it: "Quanto tempo serve per uscire dallo staking?",
      tr: "Staking'den çıkmak ne kadar sürer?",
      vi: "Mất bao lâu để hủy stake?",
      id: "Berapa lama untuk unstake?",
      ar: "كم يستغرق إلغاء الستيك؟",
    },
    source: { kind: "none" },
    links: ["/staking"],
    status: "needs-confirmation",
    blocker: "21 days is the SDK default hard-coded in StakingApp; confirm staking.params.unbonding_time on the live network.",
  },
  {
    id: "how-to-buy",
    topic: "buy",
    q: {
      en: "How do I buy PPL?",
      ru: "Как купить PPL?",
      es: "¿Cómo compro PPL?",
      zh: "如何购买 PPL？",
      pt: "Como compro PPL?",
      fr: "Comment acheter du PPL ?",
      de: "Wie kaufe ich PPL?",
      it: "Come compro PPL?",
      tr: "PPL'yi nasıl satın alırım?",
      vi: "Làm sao mua PPL?",
      id: "Bagaimana membeli PPL?",
      ar: "كيف أشتري PPL؟",
    },
    source: { kind: "none" },
    links: ["/buy"],
    status: "needs-confirmation",
    blocker: "Confirm /buy is live in production and that /help may link to it.",
  },
  {
    id: "buy-verification",
    topic: "buy",
    q: {
      en: "Why do I need verification to buy?",
      ru: "Зачем нужна верификация для покупки?",
      es: "¿Por qué necesito verificación para comprar?",
      zh: "为什么购买需要验证？",
      pt: "Por que preciso de verificação para comprar?",
      fr: "Pourquoi faut-il une vérification pour acheter ?",
      de: "Warum brauche ich eine Verifizierung zum Kaufen?",
      it: "Perché serve la verifica per acquistare?",
      tr: "Satın almak için neden doğrulama gerekli?",
      vi: "Tại sao cần xác minh để mua?",
      id: "Mengapa perlu verifikasi untuk membeli?",
      ar: "لماذا أحتاج تحققاً للشراء؟",
    },
    source: { kind: "buy", item: 0 },
    links: ["/buy"],
    status: "needs-confirmation",
    blocker: "Copy checked against PplCurveHubV2 on 2026-11-01: verification is required for the whole sale, not only the first 7 days. Owner OK needed to publish.",
  },
  {
    id: "payment-networks",
    topic: "buy",
    q: {
      en: "Which networks can I pay from?",
      ru: "Из каких сетей можно платить?",
      es: "¿Desde qué redes puedo pagar?",
      zh: "可以从哪些网络付款？",
      pt: "De quais redes posso pagar?",
      fr: "Depuis quels réseaux puis-je payer ?",
      de: "Aus welchen Netzwerken kann ich zahlen?",
      it: "Da quali reti posso pagare?",
      tr: "Hangi ağlardan ödeme yapabilirim?",
      vi: "Tôi có thể thanh toán từ mạng nào?",
      id: "Dari jaringan mana saya bisa membayar?",
      ar: "من أي شبكات يمكنني الدفع؟",
    },
    source: { kind: "buy", item: 2 },
    links: ["/buy"],
    status: "needs-confirmation",
    blocker: "Confirm the payment networks, USDT→USDC swap and its fee.",
  },
  {
    id: "sell-back",
    topic: "buy",
    q: {
      en: "Can I sell PPL back, and what are the limits?",
      ru: "Можно ли продать PPL обратно и какие лимиты?",
      es: "¿Puedo vender PPL de vuelta y cuáles son los límites?",
      zh: "可以卖回 PPL 吗，有什么限制？",
      pt: "Posso vender PPL de volta e quais são os limites?",
      fr: "Puis-je revendre du PPL et quelles sont les limites ?",
      de: "Kann ich PPL zurückverkaufen und welche Limits gelten?",
      it: "Posso rivendere PPL e quali sono i limiti?",
      tr: "PPL'yi geri satabilir miyim, limitler neler?",
      vi: "Tôi có thể bán lại PPL không và giới hạn là gì?",
      id: "Bisakah saya menjual kembali PPL dan apa batasnya?",
      ar: "هل يمكنني بيع PPL مرة أخرى وما الحدود؟",
    },
    source: { kind: "buy", item: 3 },
    links: ["/buy"],
    status: "needs-confirmation",
    blocker: "Numbers checked against PplCurveHubV2 on 2026-11-01 (30-day hold, 2% of the reserve and $2,000 per address per rolling 24 hours, 1.5% / 3% fee). Owner OK needed to publish.",
  },
  {
    id: "refund",
    topic: "buy",
    q: {
      en: "Can I get a refund?",
      ru: "Можно ли вернуть деньги?",
      es: "¿Puedo obtener un reembolso?",
      zh: "可以退款吗？",
      pt: "Posso obter reembolso?",
      fr: "Puis-je obtenir un remboursement ?",
      de: "Kann ich eine Rückerstattung bekommen?",
      it: "Posso ottenere un rimborso?",
      tr: "İade alabilir miyim?",
      vi: "Tôi có được hoàn tiền không?",
      id: "Bisakah saya mendapat pengembalian dana?",
      ar: "هل يمكنني استرداد المبلغ؟",
    },
    source: { kind: "buy", item: 4 },
    links: ["/buy"],
    status: "needs-confirmation",
    blocker: "Legal wording for final sales and the risk notice.",
  },
  {
    id: "testnet",
    topic: "network",
    q: {
      en: "Are test PPL worth money?",
      ru: "Тестовые PPL чего-то стоят?",
      es: "¿Los PPL de prueba valen dinero?",
      zh: "测试 PPL 有钱价值吗？",
      pt: "Os PPL de teste valem dinheiro?",
      fr: "Les PPL de test ont-ils une valeur ?",
      de: "Sind Test-PPL etwas wert?",
      it: "I PPL di prova valgono denaro?",
      tr: "Test PPL'nin paraya değeri var mı?",
      vi: "PPL thử nghiệm có giá trị tiền không?",
      id: "Apakah PPL uji coba berharga uang?",
      ar: "هل PPL الاختبار له قيمة مالية؟",
    },
    source: { kind: "docs", section: "ppl-native", item: 0, title: "Test coins" },
    links: ["/docs"],
    status: "published",
  },
  {
    id: "available-now",
    topic: "network",
    q: {
      en: "What can I use on the Mainnet Beta today?",
      ru: "Что уже работает в PEOPLE Mainnet Beta?",
      es: "¿Qué puedo usar hoy en la PEOPLE Mainnet Beta?",
      zh: "Mainnet Beta 上现在可以使用什么？",
      pt: "O que posso usar hoje na PEOPLE Mainnet Beta?",
      fr: "Que puis-je utiliser aujourd'hui sur le Mainnet Beta ?",
      de: "Was kann ich heute in PEOPLE Mainnet Beta nutzen?",
      it: "Cosa posso usare oggi sulla PEOPLE Mainnet Beta?",
      tr: "Mainnet Beta'da bugün ne kullanabilirim?",
      vi: "Hôm nay tôi có thể dùng gì trên PEOPLE Mainnet Beta?",
      id: "Apa yang bisa saya gunakan di Mainnet Beta hari ini?",
      ar: "ماذا يمكنني استخدامه اليوم على Mainnet Beta؟",
    },
    source: { kind: "docs", section: "product-phases", item: 0, title: "Available now · Mainnet Beta" },
    links: ["/wallet", "/swap", "/create"],
    status: "published",
  },
  {
    id: "recovery-phrase",
    topic: "safety",
    q: {
      en: "Who can I share my recovery phrase with?",
      ru: "Кому можно сообщать фразу восстановления?",
      es: "¿Con quién puedo compartir mi frase de recuperación?",
      zh: "可以把恢复短语告诉谁？",
      pt: "Com quem posso compartilhar a frase de recuperação?",
      fr: "À qui puis-je partager ma phrase de récupération ?",
      de: "Mit wem darf ich meine Wiederherstellungsphrase teilen?",
      it: "Con chi posso condividere la frase di recupero?",
      tr: "Kurtarma ifademi kimlerle paylaşabilirim?",
      vi: "Tôi có thể chia sẻ cụm khôi phục với ai?",
      id: "Dengan siapa saya boleh membagikan frasa pemulihan?",
      ar: "مع من يمكنني مشاركة عبارة الاسترداد؟",
    },
    source: { kind: "docs", section: "safety", item: 0, title: "Your recovery phrase is yours alone" },
    links: [],
    status: "published",
  },
  {
    id: "before-signing",
    topic: "safety",
    q: {
      en: "What should I check before signing?",
      ru: "Что проверить перед подписью?",
      es: "¿Qué debo comprobar antes de firmar?",
      zh: "签名前应该检查什么？",
      pt: "O que devo verificar antes de assinar?",
      fr: "Que dois-je vérifier avant de signer ?",
      de: "Was soll ich vor dem Signieren prüfen?",
      it: "Cosa devo controllare prima di firmare?",
      tr: "İmzalamadan önce neyi kontrol etmeliyim?",
      vi: "Tôi nên kiểm tra gì trước khi ký?",
      id: "Apa yang harus saya periksa sebelum menandatangani?",
      ar: "ماذا أتحقق قبل التوقيع؟",
    },
    source: { kind: "docs", section: "safety", item: 1, title: "Before signing" },
    links: [],
    status: "published",
  },
  {
    id: "support-report",
    topic: "safety",
    q: {
      en: "What should I include in a support request?",
      ru: "Что написать в поддержку?",
      es: "¿Qué debo incluir en una solicitud de soporte?",
      zh: "支持请求应包含哪些内容？",
      pt: "O que devo incluir num pedido de apoio?",
      fr: "Que dois-je inclure dans une demande d'assistance ?",
      de: "Was gehört in eine Support-Anfrage?",
      it: "Cosa devo includere in una richiesta di supporto?",
      tr: "Destek talebinde neler olmalı?",
      vi: "Tôi nên ghi gì trong yêu cầu hỗ trợ?",
      id: "Apa yang harus saya sertakan dalam permintaan dukungan?",
      ar: "ماذا أضمّن في طلب الدعم؟",
    },
    source: { kind: "docs", section: "help", item: 3, title: "What to include in a support report" },
    links: [],
    status: "published",
  },
];

function contentLang(lang: Language | string): Language {
  return lang in docsContent ? (lang as Language) : "en";
}

/** The answer text for one source, or null when the source has none. */
export function answerFor(source: HelpSource, lang: Language | string): string | null {
  const l = contentLang(lang);
  switch (source.kind) {
    case "docs": {
      const section = docsContent[l].sections.find((s) => s.id === source.section);
      return section?.items[source.item]?.text ?? null;
    }
    case "buy": {
      const item = buyCopy[l].faq.items[source.item];
      return item ? fillCopy(item.a, buyCopyVars(l)) : null;
    }
    case "staking": {
      const copy = stakingCopy[l] as Record<string, unknown>;
      const parts = source.keys.map((key) => copy[key]);
      return parts.every((part) => typeof part === "string" && part) ? parts.join(" ") : null;
    }
    case "none":
      return null;
  }
}

export type ResolvedHelpEntry = {
  id: string;
  topic: HelpTopicId;
  q: string;
  a: string;
  links: readonly string[];
  status: HelpEntryStatus;
  verifiedAt: string;
};

export type ResolvedHelpTopic = { id: HelpTopicId; title: string; entries: ResolvedHelpEntry[] };

/**
 * Topics with their answerable entries, in display order. Pending entries are
 * left out unless `includePending` is set; entries without an answer and
 * empty topics are always left out.
 */
export function resolveHelpFaq(lang: Language | string, options: { includePending?: boolean } = {}): ResolvedHelpTopic[] {
  const l = helpLang(lang);
  return HELP_TOPICS.map((topic) => ({
    id: topic,
    title: helpUi[l].topics[topic],
    entries: HELP_ENTRIES.filter((e) => e.topic === topic && (options.includePending || e.status === "published")).flatMap((e) => {
      const a = answerFor(e.source, lang);
      return a
        ? [
            {
              id: e.id,
              topic,
              q: e.q[l] ?? e.q.en,
              a,
              links: e.links,
              status: e.status,
              verifiedAt: HELP_VERIFIED_AT,
            },
          ]
        : [];
    }),
  })).filter((t) => t.entries.length > 0);
}

/** Topics whose question or answer contains every word of the query. */
export function searchHelpFaq(topics: ResolvedHelpTopic[], query: string): ResolvedHelpTopic[] {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return topics;
  return topics
    .map((t) => ({
      ...t,
      entries: t.entries.filter((e) => {
        const text = `${t.title} ${e.q} ${e.a}`.toLocaleLowerCase();
        return words.every((w) => text.includes(w));
      }),
    }))
    .filter((t) => t.entries.length > 0);
}

/** Questions held back from `/help` until the owner confirms them. */
export function pendingHelpEntries(): HelpEntry[] {
  return HELP_ENTRIES.filter((e) => e.status === "needs-confirmation");
}
