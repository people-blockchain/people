"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Address, Hex } from "viem";
import { useLanguage, type Language } from "@/context/LanguageContext";
import {
  createBrowserPublicClient,
  createInjectedWalletClient,
  ensurePeopleChain,
  discoverWallets,
  type DiscoveredWallet,
} from "@/lib/evm/client";
import { isMobileBrowser } from "@/lib/mobile-env";

const MULTISIG: Address = "0xbE38DD4bEA1406878FF40AE1D5cE7c7e6Dc7ddaB";
const GATEWAY: Address = "0x78e9F226de7078ec9D03F96bA3e62B6995ecc5d9";
const ACCEPT_OWNERSHIP: Hex = "0x79ba5097";
const METAMASK_DEEPLINK =
  "https://metamask.app.link/dapp/www.peopleblockchain.network/multisig";
const MULTISIG_FROM_BLOCK = BigInt(291000);

const submittedEvent = {
  type: "event",
  name: "Submitted",
  inputs: [
    { name: "txId", type: "uint256", indexed: true },
    { name: "proposer", type: "address", indexed: true },
    { name: "to", type: "address", indexed: false },
    { name: "value", type: "uint256", indexed: false },
  ],
} as const;

const executedEvent = {
  type: "event",
  name: "Executed",
  inputs: [
    { name: "txId", type: "uint256", indexed: true },
    { name: "executor", type: "address", indexed: true },
  ],
} as const;

const abi = [
  submittedEvent,
  executedEvent,
  {
    type: "function",
    name: "owners",
    stateMutability: "view",
    inputs: [{ type: "uint256" }],
    outputs: [{ type: "address" }],
  },
  {
    type: "function",
    name: "threshold",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "transactionCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "getTransaction",
    stateMutability: "view",
    inputs: [{ type: "uint256" }],
    outputs: [
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "data", type: "bytes" },
      { name: "executed", type: "bool" },
      { name: "confirmations", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "submit",
    stateMutability: "nonpayable",
    inputs: [{ type: "address" }, { type: "uint256" }, { type: "bytes" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "confirm",
    stateMutability: "nonpayable",
    inputs: [{ type: "uint256" }],
    outputs: [],
  },
  {
    type: "function",
    name: "execute",
    stateMutability: "nonpayable",
    inputs: [{ type: "uint256" }],
    outputs: [],
  },
  { type: "error", name: "NotOwner", inputs: [] },
  { type: "error", name: "NotSelf", inputs: [] },
  { type: "error", name: "DuplicateOwner", inputs: [] },
  { type: "error", name: "UnknownTransaction", inputs: [] },
  { type: "error", name: "AlreadyConfirmed", inputs: [] },
  { type: "error", name: "NotConfirmed", inputs: [] },
  { type: "error", name: "AlreadyExecuted", inputs: [] },
  { type: "error", name: "NotEnoughConfirmations", inputs: [] },
  { type: "error", name: "CallFailed", inputs: [] },
  { type: "error", name: "InvalidOwner", inputs: [] },
  { type: "error", name: "InvalidThreshold", inputs: [] },
  { type: "error", name: "StaleConfirmations", inputs: [] },
  {
    type: "function",
    name: "confirmedBy",
    stateMutability: "view",
    inputs: [{ type: "uint256" }, { type: "address" }],
    outputs: [{ type: "bool" }],
  },
] as const;

const REVERT_HINTS: Record<string, string> = {
  AlreadyConfirmed: "you already confirmed this transaction. Next step: Execute.",
  NotEnoughConfirmations: "not enough confirmations yet. Another owner must Confirm first.",
  AlreadyExecuted: "this transaction was already executed.",
  NotOwner: "the connected wallet is not a multisig owner.",
  StaleConfirmations: "the owner set changed after submission; submit a new transaction.",
  CallFailed: "the target call reverted (e.g. the gateway's pendingOwner is not this multisig).",
  UnknownTransaction: "unknown transaction id.",
};

function decodeRevert(e: unknown): string {
  const err = e as { walk?: (fn: (x: unknown) => boolean) => unknown; shortMessage?: string; message?: string };
  const reverted = err?.walk?.((x) => (x as { name?: string })?.name === "ContractFunctionRevertedError") as
    | { data?: { errorName?: string } }
    | undefined;
  const name = reverted?.data?.errorName;
  if (name) return `Reverted: ${name}${REVERT_HINTS[name] ? ` — ${REVERT_HINTS[name]}` : ""}`;
  return err?.shortMessage ?? err?.message ?? String(e);
}

const BTN_PRIMARY =
  "cursor-pointer rounded-xl bg-brand px-3 py-1.5 text-sm font-medium text-brand-ink shadow-sm transition hover:bg-brand/85 hover:shadow-md active:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:bg-brand";

const COPY = {
  en: {
    pick: "Choose a wallet",
    switchWallet: "Switch wallet",
    expected: "Expected owner addresses:",
    searching: "Looking for wallets…",
    title: "Testnet multisig",
    lead: "PEOPLE's own 2-of-3 multisig contract on the PEOPLE testnet. Owners can submit, confirm and execute transactions here.",
    connect: "Connect wallet",
    openInApp: "Open in the MetaMask app",
    connected: "Connected",
    noWallet:
      "No browser wallet was found. Install MetaMask (or another wallet extension) and reload.",
    owners: "Owners",
    threshold: "Confirmations needed",
    txs: "Transactions",
    none: "No transactions yet.",
    to: "To",
    data: "Data",
    confirmations: "Confirmations",
    executed: "Executed",
    executedAt: "Executed at",
    created: "Created",
    pending: "Pending",
    submitAccept: "Submit: accept fee gateway ownership",
    confirm: "Confirm",
    execute: "Execute",
    notOwner: "This address is not a multisig owner, so actions are hidden.",
    sent: "Transaction sent",
    loading: "Loading…",
    step1Heading: "Step 1 · Connect wallet",
    step2Heading: "Step 2 · Pending transactions",
    connectToSign: "Connect a wallet (Step 1) to sign.",
    historyHeading: "History",
    showNewOpen: "+ New transaction",
    showNewClose: "− New transaction",
  },
  ru: {
    pick: "Выберите кошелёк",
    switchWallet: "Сменить кошелёк",
    expected: "Ожидаемые адреса владельцев:",
    searching: "Ищем кошельки…",
    title: "Мультисиг тестовой сети",
    lead: "Собственный мультисиг-контракт PEOPLE 2-из-3 в тестнете PEOPLE. Владельцы могут здесь создавать, подтверждать и исполнять транзакции.",
    connect: "Подключить кошелёк",
    openInApp: "Открыть в приложении MetaMask",
    connected: "Подключено",
    noWallet:
      "Кошелёк в браузере не найден. Установите MetaMask (или другое расширение) и перезагрузите страницу.",
    owners: "Владельцы",
    threshold: "Нужно подтверждений",
    txs: "Транзакции",
    none: "Транзакций пока нет.",
    to: "Кому",
    data: "Данные",
    confirmations: "Подтверждения",
    executed: "Исполнена",
    executedAt: "Исполнена в",
    created: "Создана",
    pending: "Ожидает",
    submitAccept: "Создать: принять владение fee gateway",
    confirm: "Подтвердить",
    execute: "Исполнить",
    notOwner: "Этот адрес не владелец мультисига, поэтому действия скрыты.",
    sent: "Транзакция отправлена",
    loading: "Загрузка…",
    step1Heading: "Шаг 1 · Подключить кошелёк",
    step2Heading: "Шаг 2 · Ожидающие транзакции",
    connectToSign: "Подключите кошелёк (шаг 1), чтобы подписать.",
    historyHeading: "История",
    showNewOpen: "+ Новая транзакция",
    showNewClose: "− Новая транзакция",
  },
  es: {
    pick: "Elegir cartera",
    switchWallet: "Cambiar cartera",
    expected: "Direcciones de propietarios esperadas:",
    searching: "Buscando carteras…",
    title: "Multisig de red de prueba",
    lead: "Multisig 2-de-3 de PEOPLE en la testnet. Los propietarios pueden enviar, confirmar y ejecutar transacciones aquí.",
    connect: "Conectar cartera",
    openInApp: "Abrir en la app MetaMask",
    connected: "Conectada",
    noWallet: "No se encontró cartera en el navegador. Instala MetaMask (u otra extensión) y recarga.",
    owners: "Propietarios",
    threshold: "Confirmaciones necesarias",
    txs: "Transacciones",
    none: "Aún no hay transacciones.",
    to: "Para",
    data: "Datos",
    confirmations: "Confirmaciones",
    executed: "Ejecutada",
    executedAt: "Ejecutada a las",
    created: "Creada",
    pending: "Pendiente",
    submitAccept: "Enviar: aceptar propiedad del fee gateway",
    confirm: "Confirmar",
    execute: "Ejecutar",
    notOwner: "Esta dirección no es propietaria del multisig; las acciones están ocultas.",
    sent: "Transacción enviada",
    loading: "Cargando…",
    step1Heading: "Paso 1 · Conectar cartera",
    step2Heading: "Paso 2 · Transacciones pendientes",
    connectToSign: "Conecta una cartera (paso 1) para firmar.",
    historyHeading: "Historial",
    showNewOpen: "+ Nueva transacción",
    showNewClose: "− Nueva transacción",
  },
  zh: {
    pick: "选择钱包",
    switchWallet: "切换钱包",
    expected: "预期的所有者地址：",
    searching: "正在查找钱包…",
    title: "测试网多签",
    lead: "PEOPLE 测试网上的 2/3 多签合约。所有者可在此提交、确认并执行交易。",
    connect: "连接钱包",
    openInApp: "在 MetaMask 应用中打开",
    connected: "已连接",
    noWallet: "未找到浏览器钱包。请安装 MetaMask（或其他扩展）并刷新页面。",
    owners: "所有者",
    threshold: "所需确认数",
    txs: "交易",
    none: "尚无交易。",
    to: "转至",
    data: "数据",
    confirmations: "确认",
    executed: "已执行",
    executedAt: "执行时间",
    created: "已创建",
    pending: "待处理",
    submitAccept: "提交：接受 fee gateway 所有权",
    confirm: "确认",
    execute: "执行",
    notOwner: "此地址不是多签所有者，操作已隐藏。",
    sent: "交易已发送",
    loading: "加载中…",
    step1Heading: "第 1 步 · 连接钱包",
    step2Heading: "第 2 步 · 待处理交易",
    connectToSign: "请先连接钱包（第 1 步）再签名。",
    historyHeading: "历史",
    showNewOpen: "+ 新交易",
    showNewClose: "− 新交易",
  },
  pt: {
    pick: "Escolher carteira",
    switchWallet: "Mudar de carteira",
    expected: "Endereços de proprietário esperados:",
    searching: "A procurar carteiras…",
    title: "Multisig da rede de testes",
    lead: "Multisig 2-de-3 da PEOPLE na rede de testes. Os proprietários podem enviar, confirmar e executar transações aqui.",
    connect: "Ligar carteira",
    openInApp: "Abrir na app MetaMask",
    connected: "Ligada",
    noWallet: "Não foi encontrada carteira no browser. Instale a MetaMask (ou outra extensão) e recarregue.",
    owners: "Proprietários",
    threshold: "Confirmações necessárias",
    txs: "Transações",
    none: "Ainda não há transações.",
    to: "Para",
    data: "Dados",
    confirmations: "Confirmações",
    executed: "Executada",
    executedAt: "Executada às",
    created: "Criada",
    pending: "Pendente",
    submitAccept: "Enviar: aceitar propriedade do fee gateway",
    confirm: "Confirmar",
    execute: "Executar",
    notOwner: "Este endereço não é proprietário do multisig; as ações estão ocultas.",
    sent: "Transação enviada",
    loading: "A carregar…",
    step1Heading: "Passo 1 · Ligar carteira",
    step2Heading: "Passo 2 · Transações pendentes",
    connectToSign: "Ligue uma carteira (passo 1) para assinar.",
    historyHeading: "Histórico",
    showNewOpen: "+ Nova transação",
    showNewClose: "− Nova transação",
  },
  fr: {
    pick: "Choisir un portefeuille",
    switchWallet: "Changer de portefeuille",
    expected: "Adresses de propriétaires attendues :",
    searching: "Recherche de portefeuilles…",
    title: "Multisig du réseau de test",
    lead: "Multisig 2-sur-3 PEOPLE sur le réseau de test. Les propriétaires peuvent soumettre, confirmer et exécuter des transactions ici.",
    connect: "Connecter le portefeuille",
    openInApp: "Ouvrir dans l'app MetaMask",
    connected: "Connecté",
    noWallet:
      "Aucun portefeuille navigateur trouvé. Installez MetaMask (ou une autre extension) et rechargez.",
    owners: "Propriétaires",
    threshold: "Confirmations requises",
    txs: "Transactions",
    none: "Aucune transaction pour l'instant.",
    to: "Vers",
    data: "Données",
    confirmations: "Confirmations",
    executed: "Exécutée",
    executedAt: "Exécutée à",
    created: "Créée",
    pending: "En attente",
    submitAccept: "Soumettre : accepter la propriété du fee gateway",
    confirm: "Confirmer",
    execute: "Exécuter",
    notOwner: "Cette adresse n'est pas propriétaire du multisig ; les actions sont masquées.",
    sent: "Transaction envoyée",
    loading: "Chargement…",
    step1Heading: "Étape 1 · Connecter le portefeuille",
    step2Heading: "Étape 2 · Transactions en attente",
    connectToSign: "Connectez un portefeuille (étape 1) pour signer.",
    historyHeading: "Historique",
    showNewOpen: "+ Nouvelle transaction",
    showNewClose: "− Nouvelle transaction",
  },
  de: {
    pick: "Wallet wählen",
    switchWallet: "Wallet wechseln",
    expected: "Erwartete Eigentümeradressen:",
    searching: "Suche Wallets…",
    title: "Testnetz-Multisig",
    lead: "PEOPLE-eigenes 2-von-3-Multisig im PEOPLE-Testnetz. Eigentümer können hier Transaktionen einreichen, bestätigen und ausführen.",
    connect: "Wallet verbinden",
    openInApp: "In der MetaMask-App öffnen",
    connected: "Verbunden",
    noWallet:
      "Kein Browser-Wallet gefunden. Installieren Sie MetaMask (oder eine andere Erweiterung) und laden Sie neu.",
    owners: "Eigentümer",
    threshold: "Benötigte Bestätigungen",
    txs: "Transaktionen",
    none: "Noch keine Transaktionen.",
    to: "An",
    data: "Daten",
    confirmations: "Bestätigungen",
    executed: "Ausgeführt",
    executedAt: "Ausgeführt um",
    created: "Erstellt",
    pending: "Ausstehend",
    submitAccept: "Einreichen: Fee-Gateway-Eigentum übernehmen",
    confirm: "Bestätigen",
    execute: "Ausführen",
    notOwner: "Diese Adresse ist kein Multisig-Eigentümer; Aktionen sind ausgeblendet.",
    sent: "Transaktion gesendet",
    loading: "Lädt…",
    step1Heading: "Schritt 1 · Wallet verbinden",
    step2Heading: "Schritt 2 · Ausstehende Transaktionen",
    connectToSign: "Verbinden Sie ein Wallet (Schritt 1) zum Signieren.",
    historyHeading: "Verlauf",
    showNewOpen: "+ Neue Transaktion",
    showNewClose: "− Neue Transaktion",
  },
  it: {
    pick: "Scegli portafoglio",
    switchWallet: "Cambia portafoglio",
    expected: "Indirizzi proprietario attesi:",
    searching: "Ricerca portafogli…",
    title: "Multisig della rete di prova",
    lead: "Multisig 2-su-3 PEOPLE sulla rete di prova. I proprietari possono inviare, confermare ed eseguire transazioni qui.",
    connect: "Collega portafoglio",
    openInApp: "Apri nell'app MetaMask",
    connected: "Connesso",
    noWallet:
      "Nessun portafoglio nel browser. Installa MetaMask (o un'altra estensione) e ricarica.",
    owners: "Proprietari",
    threshold: "Conferme necessarie",
    txs: "Transazioni",
    none: "Nessuna transazione ancora.",
    to: "A",
    data: "Dati",
    confirmations: "Conferme",
    executed: "Eseguita",
    executedAt: "Eseguita alle",
    created: "Creata",
    pending: "In sospeso",
    submitAccept: "Invia: accetta proprietà del fee gateway",
    confirm: "Conferma",
    execute: "Esegui",
    notOwner: "Questo indirizzo non è proprietario del multisig; le azioni sono nascoste.",
    sent: "Transazione inviata",
    loading: "Caricamento…",
    step1Heading: "Passo 1 · Collega portafoglio",
    step2Heading: "Passo 2 · Transazioni in sospeso",
    connectToSign: "Collega un portafoglio (passo 1) per firmare.",
    historyHeading: "Cronologia",
    showNewOpen: "+ Nuova transazione",
    showNewClose: "− Nuova transazione",
  },
  tr: {
    pick: "Cüzdan seç",
    switchWallet: "Cüzdan değiştir",
    expected: "Beklenen sahip adresleri:",
    searching: "Cüzdanlar aranıyor…",
    title: "Test ağı multisig",
    lead: "PEOPLE test ağındaki 2/3 multisig. Sahipler burada işlem gönderebilir, onaylayabilir ve yürütebilir.",
    connect: "Cüzdan bağla",
    openInApp: "MetaMask uygulamasında aç",
    connected: "Bağlandı",
    noWallet: "Tarayıcıda cüzdan bulunamadı. MetaMask (veya başka bir eklenti) kurun ve yenileyin.",
    owners: "Sahipler",
    threshold: "Gerekli onaylar",
    txs: "İşlemler",
    none: "Henüz işlem yok.",
    to: "Alıcı",
    data: "Veri",
    confirmations: "Onaylar",
    executed: "Yürütüldü",
    executedAt: "Yürütülme",
    created: "Oluşturuldu",
    pending: "Beklemede",
    submitAccept: "Gönder: fee gateway sahipliğini kabul et",
    confirm: "Onayla",
    execute: "Yürüt",
    notOwner: "Bu adres multisig sahibi değil; işlemler gizli.",
    sent: "İşlem gönderildi",
    loading: "Yükleniyor…",
    step1Heading: "Adım 1 · Cüzdan bağla",
    step2Heading: "Adım 2 · Bekleyen işlemler",
    connectToSign: "İmzalamak için cüzdan bağlayın (adım 1).",
    historyHeading: "Geçmiş",
    showNewOpen: "+ Yeni işlem",
    showNewClose: "− Yeni işlem",
  },
  vi: {
    pick: "Chọn ví",
    switchWallet: "Đổi ví",
    expected: "Địa chỉ chủ sở hữu dự kiến:",
    searching: "Đang tìm ví…",
    title: "Multisig mạng thử",
    lead: "Multisig 2/3 PEOPLE trên mạng thử. Chủ sở hữu có thể gửi, xác nhận và thực thi giao dịch tại đây.",
    connect: "Kết nối ví",
    openInApp: "Mở trong ứng dụng MetaMask",
    connected: "Đã kết nối",
    noWallet: "Không tìm thấy ví trên trình duyệt. Cài MetaMask (hoặc tiện ích khác) và tải lại.",
    owners: "Chủ sở hữu",
    threshold: "Số xác nhận cần",
    txs: "Giao dịch",
    none: "Chưa có giao dịch.",
    to: "Đến",
    data: "Dữ liệu",
    confirmations: "Xác nhận",
    executed: "Đã thực thi",
    executedAt: "Thực thi lúc",
    created: "Đã tạo",
    pending: "Đang chờ",
    submitAccept: "Gửi: chấp nhận quyền sở hữu fee gateway",
    confirm: "Xác nhận",
    execute: "Thực thi",
    notOwner: "Địa chỉ này không phải chủ multisig; thao tác bị ẩn.",
    sent: "Đã gửi giao dịch",
    loading: "Đang tải…",
    step1Heading: "Bước 1 · Kết nối ví",
    step2Heading: "Bước 2 · Giao dịch đang chờ",
    connectToSign: "Kết nối ví (bước 1) để ký.",
    historyHeading: "Lịch sử",
    showNewOpen: "+ Giao dịch mới",
    showNewClose: "− Giao dịch mới",
  },
  id: {
    pick: "Pilih dompet",
    switchWallet: "Ganti dompet",
    expected: "Alamat pemilik yang diharapkan:",
    searching: "Mencari dompet…",
    title: "Multisig jaringan uji",
    lead: "Multisig 2-dari-3 PEOPLE di jaringan uji. Pemilik dapat mengirim, mengonfirmasi, dan mengeksekusi transaksi di sini.",
    connect: "Hubungkan dompet",
    openInApp: "Buka di aplikasi MetaMask",
    connected: "Terhubung",
    noWallet: "Dompet browser tidak ditemukan. Pasang MetaMask (atau ekstensi lain) dan muat ulang.",
    owners: "Pemilik",
    threshold: "Konfirmasi diperlukan",
    txs: "Transaksi",
    none: "Belum ada transaksi.",
    to: "Ke",
    data: "Data",
    confirmations: "Konfirmasi",
    executed: "Dieksekusi",
    executedAt: "Dieksekusi pada",
    created: "Dibuat",
    pending: "Tertunda",
    submitAccept: "Kirim: terima kepemilikan fee gateway",
    confirm: "Konfirmasi",
    execute: "Eksekusi",
    notOwner: "Alamat ini bukan pemilik multisig; tindakan disembunyikan.",
    sent: "Transaksi terkirim",
    loading: "Memuat…",
    step1Heading: "Langkah 1 · Hubungkan dompet",
    step2Heading: "Langkah 2 · Transaksi tertunda",
    connectToSign: "Hubungkan dompet (langkah 1) untuk menandatangani.",
    historyHeading: "Riwayat",
    showNewOpen: "+ Transaksi baru",
    showNewClose: "− Transaksi baru",
  },
  ar: {
    pick: "اختر المحفظة",
    switchWallet: "تبديل المحفظة",
    expected: "عناوين المالك المتوقعة:",
    searching: "جارٍ البحث عن المحافظ…",
    title: "محفظة متعددة التوقيع على شبكة الاختبار",
    lead: "عقد متعدد التوقيع 2 من 3 لـ PEOPLE على شبكة الاختبار. يمكن للمالكين الإرسال والتأكيد والتنفيذ هنا.",
    connect: "ربط المحفظة",
    openInApp: "فتح في تطبيق MetaMask",
    connected: "متصل",
    noWallet: "لم يُعثر على محفظة في المتصفح. ثبّت MetaMask (أو إضافة أخرى) وأعد التحميل.",
    owners: "المالكون",
    threshold: "التأكيدات المطلوبة",
    txs: "المعاملات",
    none: "لا معاملات بعد.",
    to: "إلى",
    data: "البيانات",
    confirmations: "التأكيدات",
    executed: "نُفذت",
    executedAt: "نُفذت في",
    created: "أُنشئت",
    pending: "قيد الانتظار",
    submitAccept: "إرسال: قبول ملكية fee gateway",
    confirm: "تأكيد",
    execute: "تنفيذ",
    notOwner: "هذا العنوان ليس مالكًا للمحفظة متعددة التوقيع؛ الإجراءات مخفية.",
    sent: "تم إرسال المعاملة",
    loading: "جارٍ التحميل…",
    step1Heading: "الخطوة 1 · ربط المحفظة",
    step2Heading: "الخطوة 2 · المعاملات المعلقة",
    connectToSign: "اربط محفظة (الخطوة 1) للتوقيع.",
    historyHeading: "السجل",
    showNewOpen: "+ معاملة جديدة",
    showNewClose: "− معاملة جديدة",
  },
} as const;

type Tx = {
  id: number;
  to: Address;
  data: Hex;
  executed: boolean;
  confirmations: bigint;
  mine?: boolean;
  createdAt?: number;
  executedAt?: number;
};

type TxTimes = { created?: number; executed?: number };

function formatTime(sec: number): string {
  const date = new Date(sec * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const offset = -date.getTimezoneOffset();
  const abs = Math.abs(offset);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  const zone =
    offset === 0
      ? "UTC"
      : `UTC${offset > 0 ? "+" : "-"}${hours}${minutes ? `:${pad(minutes)}` : ""}`;
  const stamp = `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `${stamp} (${zone})`;
}

async function loadTimes(
  client: ReturnType<typeof createBrowserPublicClient>,
): Promise<Map<number, TxTimes>> {
  const latest = await client.getBlockNumber();
  const ranges: Array<{ fromBlock: bigint; toBlock: bigint }> = [];
  for (let from = MULTISIG_FROM_BLOCK; from <= latest; from += BigInt(9999)) {
    const to = from + BigInt(9998);
    ranges.push({ fromBlock: from, toBlock: to > latest ? latest : to });
  }

  const logs: Array<{
    eventName?: string;
    args: { txId?: bigint };
    blockNumber: bigint | null;
  }> = [];
  for (let i = 0; i < ranges.length; i += 6) {
    const batch = ranges.slice(i, i + 6);
    const got = await Promise.all(
      batch.map((range) =>
        client.getLogs({
          address: MULTISIG,
          events: [submittedEvent, executedEvent],
          fromBlock: range.fromBlock,
          toBlock: range.toBlock,
        }),
      ),
    );
    for (const group of got) {
      for (const log of group) logs.push(log);
    }
  }

  const createdBlocks = new Map<number, bigint>();
  const executedBlocks = new Map<number, bigint>();
  for (const log of logs) {
    const id = log.args.txId;
    if (id === undefined || id === null || log.blockNumber === null) continue;
    const txId = Number(id);
    if (log.eventName === "Submitted") createdBlocks.set(txId, log.blockNumber);
    else if (log.eventName === "Executed") executedBlocks.set(txId, log.blockNumber);
  }

  const blockNumbers = [
    ...new Set([...createdBlocks.values(), ...executedBlocks.values()]),
  ];
  const timestamps = new Map<bigint, number>();
  for (let i = 0; i < blockNumbers.length; i += 6) {
    const batch = blockNumbers.slice(i, i + 6);
    const blocks = await Promise.all(
      batch.map((blockNumber) => client.getBlock({ blockNumber })),
    );
    blocks.forEach((block, index) => {
      timestamps.set(batch[index], Number(block.timestamp));
    });
  }

  const times = new Map<number, TxTimes>();
  for (const [txId, block] of createdBlocks) {
    const created = timestamps.get(block);
    if (created !== undefined) times.set(txId, { ...times.get(txId), created });
  }
  for (const [txId, block] of executedBlocks) {
    const executed = timestamps.get(block);
    if (executed !== undefined) times.set(txId, { ...times.get(txId), executed });
  }
  return times;
}

export function MultisigPanel({ lang: langProp }: { lang?: Language }) {
  const { lang: ctxLang } = useLanguage();
  const lang = langProp ?? ctxLang;
  const t = COPY[lang as keyof typeof COPY] ?? COPY.en;
  const [owners, setOwners] = useState<Address[]>([]);
  const [threshold, setThreshold] = useState<bigint | null>(null);
  const [txs, setTxs] = useState<Tx[]>([]);
  const [account, setAccount] = useState<Address | null>(null);
  const [status, setStatus] = useState<string>("");
  const [sending, setSending] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const accountRef = useRef<Address | null>(null);

  const load = useCallback(async () => {
    const client = createBrowserPublicClient();
    const o = await Promise.all(
      [0, 1, 2].map(BigInt).map((i) =>
        client.readContract({
          address: MULTISIG,
          abi,
          functionName: "owners",
          args: [i],
        }),
      ),
    );
    setOwners(o as Address[]);
    setThreshold(
      (await client.readContract({
        address: MULTISIG,
        abi,
        functionName: "threshold",
      })) as bigint,
    );
    const n = Number(
      await client.readContract({
        address: MULTISIG,
        abi,
        functionName: "transactionCount",
      }),
    );
    const list: Tx[] = [];
    for (let i = 0; i < n; i++) {
      const [to, , data, executed, confirmations] = (await client.readContract({
        address: MULTISIG,
        abi,
        functionName: "getTransaction",
        args: [BigInt(i)],
      })) as readonly [Address, bigint, Hex, boolean, bigint];
      const mine = accountRef.current
        ? ((await client.readContract({
            address: MULTISIG,
            abi,
            functionName: "confirmedBy",
            args: [BigInt(i), accountRef.current],
          })) as boolean)
        : undefined;
      list.push({ id: i, to, data, executed, confirmations, mine });
    }
    setTxs(list);
    try {
      const times = await loadTimes(client);
      setTxs((prev) =>
        prev.map((tx) => {
          const time = times.get(tx.id);
          return time
            ? { ...tx, createdAt: time.created, executedAt: time.executed }
            : tx;
        }),
      );
    } catch {
      /* timestamps are optional; keep the page working without them */
    }
  }, []);

  useEffect(() => {
    accountRef.current = account;
    load().catch((e) => setStatus(String((e as Error).message ?? e)));
  }, [load, account]);

  const providerRef = useRef<DiscoveredWallet["provider"] | null>(null);
  const [wallets, setWallets] = useState<DiscoveredWallet[] | null>(null);
  const [mobileNoWallet, setMobileNoWallet] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    discoverWallets(600).then((list) => {
      if (alive) setMobileNoWallet(list.length === 0 && isMobileBrowser());
    });
    return () => {
      alive = false;
    };
  }, []);

  async function pickWallet(w: DiscoveredWallet) {
    setBusy(true);
    try {
      try {
        // Let the wallet show its account picker again (e.g. on "Switch wallet").
        await w.provider.request({
          method: "wallet_requestPermissions",
          params: [{ eth_accounts: {} }],
        });
      } catch {
        /* optional; not every wallet supports it */
      }
      const accs = (await w.provider.request({
        method: "eth_requestAccounts",
      })) as Address[];
      await ensurePeopleChain(w.provider);
      providerRef.current = w.provider;
      setAccount(accs[0] ?? null);
      setWallets(null);
      setStatus("");
    } catch (e) {
      setStatus(String((e as Error).message ?? e));
    } finally {
      setBusy(false);
    }
  }

  async function connect() {
    setBusy(true);
    setStatus(t.searching);
    const list = await discoverWallets(400);
    setBusy(false);
    setStatus("");
    if (list.length === 0) {
      if (isMobileBrowser()) {
        window.location.assign(METAMASK_DEEPLINK);
        return;
      }
      setStatus(t.noWallet);
      return;
    }
    if (list.length === 1) return pickWallet(list[0]);
    setWallets(list);
  }

  function switchWallet() {
    providerRef.current = null;
    setAccount(null);
    void connect();
  }

  async function send(
    functionName: "submit" | "confirm" | "execute",
    args: readonly unknown[],
  ) {
    const provider = providerRef.current;
    if (!provider || !account) return;
    setSending(true);
    try {
      await ensurePeopleChain(provider);
      const wallet = createInjectedWalletClient(provider);
      await createBrowserPublicClient().simulateContract({ address: MULTISIG, abi, functionName, args: args as never, account });
      const hash = await wallet.writeContract({
        gas: functionName === "submit" ? undefined : BigInt(300000),
        address: MULTISIG,
        abi,
        functionName,
        args: args as never,
        account,
        chain: wallet.chain,
      });
      setStatus(`${t.sent}: ${hash}`);
      const receipt = await createBrowserPublicClient().waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        try {
          await createBrowserPublicClient().simulateContract({ address: MULTISIG, abi, functionName, args: args as never, account });
          setStatus(`Transaction ${hash} failed on-chain.`);
        } catch (se) {
          setStatus(decodeRevert(se));
        }
      } else {
        setStatus(`${t.sent}: ${hash}`);
      }
      await load();
    } catch (e) {
      setStatus(decodeRevert(e));
    } finally {
      setSending(false);
    }
  }

  function actions(tx: Tx) {
    const enough = threshold !== null && tx.confirmations >= threshold;
    if (enough)
      return (
        <div className="mt-2" data-testid="multisig-actions">
          
          <button type="button" disabled={sending} onClick={() => send("execute", [BigInt(tx.id)])} className={BTN_PRIMARY}>
            {sending ? "Waiting for wallet…" : t.execute}
          </button>
        </div>
      );
    if (!tx.mine)
      return (
        <div className="mt-2" data-testid="multisig-actions">
          
          <button type="button" disabled={sending} onClick={() => send("confirm", [BigInt(tx.id)])} className={BTN_PRIMARY}>
            {sending ? "Waiting for wallet…" : "Confirm (sign)"}
          </button>
        </div>
      );
    return (
      <p className="mt-2 rounded-xl bg-surface px-3 py-2 text-sm font-medium text-ink-2 ring-1 ring-line" data-testid="multisig-actions">
        Waiting for 2nd signature ({tx.confirmations.toString()}/{threshold?.toString() ?? "…"})
      </p>
    );
  }


  const isOwner =
    account !== null &&
    owners.some((o) => o.toLowerCase() === account.toLowerCase());

  const card = (tx: Tx) => (
    <li key={tx.id} className="rounded-2xl border border-line bg-surface-2 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-semibold">#{tx.id} · {tx.executed ? t.executed : t.pending}</p>
        {tx.mine ? (
          <span className="rounded-full bg-green-600/15 px-3 py-1 text-sm font-semibold text-green-700" data-testid="signed-badge">
            Signed by you ✓
          </span>
        ) : null}
      </div>
      <p className="text-xs text-muted" data-testid="tx-created">
        {t.created}: {tx.createdAt !== undefined ? formatTime(tx.createdAt) : "…"}
      </p>
      {tx.executed && tx.executedAt !== undefined ? (
        <p className="text-xs text-muted" data-testid="tx-executed-at">
          {t.executedAt}: {formatTime(tx.executedAt)}
        </p>
      ) : null}
      <p className="break-all font-mono text-xs">{t.to}: {tx.to}</p>
      <p className="break-all font-mono text-xs">{t.data}: {tx.data}</p>
      <p>{t.confirmations}: {tx.confirmations.toString()} / {threshold?.toString() ?? "…"}</p>
      {isOwner && !tx.executed ? actions(tx) : null}
    </li>
  );
  const pending = txs.filter((tx) => !tx.executed).sort((a, b) => b.id - a.id);
  const history = txs.filter((tx) => tx.executed).sort((a, b) => b.id - a.id);
  return (
    <section className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-12">
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <h2 className="mt-6 font-semibold">{t.step1Heading}</h2>
      <div className="mt-4" data-testid="multisig-actions">
        <div>
          {account ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm" data-testid="multisig-account">
                {t.connected}:{" "}
                <span className="break-all font-mono">{account}</span>
              </p>
              <button
                type="button"
                onClick={switchWallet}
                disabled={busy}
                data-testid="multisig-switch"
                className="cursor-pointer rounded-xl bg-surface px-3 py-1.5 text-sm ring-1 ring-line transition hover:bg-surface-2 hover:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t.switchWallet}
              </button>
            </div>
          ) : mobileNoWallet ? (
            <a
              href={METAMASK_DEEPLINK}
              data-testid="multisig-open-metamask"
              className="cursor-pointer rounded-xl bg-brand px-4 py-2 text-sm font-medium text-brand-ink shadow-sm transition hover:bg-brand/85 hover:shadow-md active:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:bg-brand inline-block"
            >
              {t.openInApp}
            </a>
          ) : (
            <button
              type="button"
              onClick={connect}
              disabled={busy}
              data-testid="multisig-connect"
              className="cursor-pointer rounded-xl bg-brand px-4 py-2 text-sm font-medium text-brand-ink shadow-sm transition hover:bg-brand/85 hover:shadow-md active:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:bg-brand"
            >
              {t.connect}
            </button>
          )}
          {wallets && !account ? (
            <div
              className="mt-3 rounded-2xl border border-line bg-surface-2 p-3"
              data-testid="multisig-wallets"
            >
              <p className="text-sm font-semibold">{t.pick}</p>
              <ul className="mt-2 space-y-2">
                {wallets.map((w) => (
                  <li key={w.id}>
                    <button
                      type="button"
                      onClick={() => pickWallet(w)}
                      disabled={busy}
                      data-testid="multisig-wallet-option"
                      data-rdns={w.rdns}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-surface px-3 py-2 text-left text-sm ring-1 ring-line transition hover:bg-canvas hover:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {w.icon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={w.icon} alt="" className="h-6 w-6" />
                      ) : null}
                      <span>{w.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {account && !isOwner && owners.length ? (
            <div
              className="mt-2 text-sm text-ink-3"
              data-testid="multisig-not-owner"
            >
              <p>{t.notOwner}</p>
              <p className="mt-1">{t.expected}</p>
              <ul className="mt-1 space-y-0.5 break-all font-mono text-xs">
                {owners.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {isOwner ? (
          <div className="mt-3">
            <button type="button" onClick={() => setShowNew((v) => !v)} className="text-xs text-ink-3 underline hover:text-ink">
              {showNew ? t.showNewClose : t.showNewOpen}
            </button>
            {showNew ? (
          <button
            type="button"
            onClick={() =>
              send("submit", [GATEWAY, BigInt(0), ACCEPT_OWNERSHIP])
            }
            disabled={sending}
            className={`mt-3 ${BTN_PRIMARY}`}
          >
            {t.submitAccept}
          </button>
            ) : null}
          </div>
        ) : null}
        {status ? (
          <p className="mt-3 break-all text-xs text-ink-3">{status}</p>
        ) : null}
      </div>

      <p className="mt-2 text-sm text-ink-2">{t.lead}</p>
      <p className="mt-2 break-all font-mono text-xs text-ink-3">{MULTISIG}</p>

      <h2 className="mt-8 font-semibold">{t.step2Heading}</h2>
      {!account ? <p className="mt-2 text-sm text-ink-3">{t.connectToSign}</p> : null}
      {pending.length === 0 ? (
        <p className="mt-3 text-sm text-ink-3">{t.none}</p>
      ) : (
        <ul className="mt-3 space-y-3" data-testid="multisig-pending">{pending.map(card)}</ul>
      )}

      <details className="mt-6">
        <summary className="cursor-pointer font-semibold">
          {t.historyHeading} ({history.length})
        </summary>
        <ul className="mt-3 space-y-3">{history.map(card)}</ul>
      </details>

      <details className="mt-4">
        <summary className="cursor-pointer font-semibold">{t.owners} · {t.threshold}: {threshold === null ? "…" : threshold.toString()}</summary>
        <ul className="mt-2 space-y-1 font-mono text-xs" data-testid="multisig-owners">
          {owners.map((o) => (<li key={o}>{o}</li>))}
        </ul>
      </details>
    </section>
  );
}
