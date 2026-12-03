/**
 * One-shot value-level replacements for ru/zh/es gate locales.
 * Run: node scripts/gate-locale-sanitize.mjs
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const surfaces = join(root, "src/lib/locales/surfaces");
const litepaper = join(root, "src/content/litepaper");
const GATE = ["ru", "zh", "es"];

function flattenMutate(obj, fn) {
  if (typeof obj === "string") return fn(obj);
  if (Array.isArray(obj)) return obj.map((x) => flattenMutate(x, fn));
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = flattenMutate(v, fn);
    return out;
  }
  return obj;
}

const RULES = {
  ru: [
    [/кривой привязки/gi, "ценовой кривой"],
    [/кривая привязки/gi, "ценовая кривая"],
    [/кривой привязки/gi, "ценовой кривой"],
    [/bonding curve/gi, "ценовая кривая"],
    [/proof of humanity/gi, "подтверждение, что вы человек"],
    [/Proof of Humanity/gi, "подтверждение, что вы человек"],
    [/Human Passport/gi, "верификация личности"],
    [/magic link/gi, "ссылка для входа"],
    [/Magic link/gi, "Ссылка для входа"],
    [/First-party cookie/gi, "собственная cookie сайта"],
    [/first-party cookie/gi, "собственная cookie сайта"],
    [/people_partner_ref/gi, "people_partner_ref"],
    [/\btestnet\b/gi, "тестовая сеть"],
    [/\bTestnet\b/g, "Тестовая сеть"],
    [/\bTESTNET\b/g, "ТЕСТОВАЯ СЕТЬ"],
    [/\bswap\b/gi, "обмен"],
    [/\bSwap\b/g, "Обмен"],
    [/\bstake\b/gi, "стейк"],
    [/\bStake\b/g, "Стейк"],
    [/\bstaking\b/gi, "стейкинг"],
    [/\bStaking\b/g, "Стейкинг"],
    [/\bpool\b/gi, "пул"],
    [/\bPool\b/g, "Пул"],
    [/\bCommunity\b/g, "Сообщество"],
    [/\bcommunity\b/g, "сообщество"],
    [/\bFounders\b/g, "Основатели"],
    [/\bfounders\b/g, "основатели"],
    [/\bFounder\b/g, "Основатель"],
    [/\bfounder\b/g, "основатель"],
    [/\bBounty\b/g, "Награды"],
    [/\bbounty\b/g, "награды"],
    [/\bGrowth\b/g, "Рост"],
    [/\bgrowth\b/g, "рост"],
    [/\bPartner\b/g, "Партнёр"],
    [/\bpartner\b/g, "партнёр"],
    [/\boff-chain\b/gi, "вне сети"],
    [/\bon-chain\b/gi, "в сети"],
    [/\breferral\b/gi, "реферал"],
    [/\bReferral\b/g, "Реферал"],
    [/\bBug bounty\b/gi, "программа поиска уязвимостей"],
    [/\bbug bounty\b/gi, "программа поиска уязвимостей"],
    [/\bOAuth\b/g, "OAuth"],
    [/\bNeon Postgres\b/g, "Neon Postgres"],
    [/\bResend\b/g, "Resend"],
    [/\bGoogle\b/g, "Google"],
    [/\bBase\b/g, "Base"],
    [/\bNFT\b/g, "НФТ"],
    [/\bNFTs\b/g, "НФТ"],
    [/\bAPR\b/g, "APR"],
    [/\bchain id\b/gi, "идентификатор цепи"],
    [/\bchain\s+97401\b/gi, "цепь 97401"],
    [/\bcliff\b/gi, "период без выплат"],
    [/\bticker\b/gi, "тикер"],
    [/\bUnbonding\b/g, "Разблокировка"],
    [/\bunbonding\b/gi, "разблокировка"],
    [/\bJailed\b/g, "Заблокирован"],
    [/\bjailed\b/gi, "заблокирован"],
    [/\bpending\b/gi, "ожидание"],
    [/\bPending\b/g, "Ожидание"],
    [/\bDashboard\b/g, "Панель"],
    [/\bdashboard\b/gi, "панель"],
    [/\bLeaderboard\b/g, "Таблица лидеров"],
    [/\bleaderboard\b/gi, "таблица лидеров"],
    [/\bwhitelist\b/gi, "белый список"],
    [/\bairdrop\b/gi, "раздача"],
    [/\bairdrops\b/gi, "раздачи"],
    [/\bvesting\b/gi, "вестинг"],
    [/\btimelock\b/gi, "таймлок"],
    [/\bmultisig\b/gi, "мультиподпись"],
    [/\bgovernance\b/gi, "голосование"],
    [/\bGovernance\b/g, "Голосование"],
    [/\bFactory\b/g, "Фабрика"],
    [/\bfactory\b/gi, "фабрика"],
    [/\bExplorer\b/g, "Обозреватель"],
    [/\bexplorer\b/gi, "обозреватель"],
    [/\bWallet\b/g, "Кошелёк"],
    [/\bwallet\b/gi, "кошелёк"],
    [/\bemail\b/gi, "электронная почта"],
    [/\bEmail\b/g, "Электронная почта"],
    [/\bhold\b/gi, "холд"],
    [/\bcurve\b/gi, "кривая"],
    [/\bmeme\b/gi, "мем"],
    [/\bmemecoins\b/gi, "мемкоины"],
    [/\bcookie\b/gi, "метка"],
    [/\bHumanity\b/g, "человечность"],
    [/\bMainnet\b/g, "Mainnet"],
  ],
  zh: [
    [/bonding curve/gi, "绑定曲线"],
    [/magic link/gi, "邮件登录链接"],
    [/Magic link/gi, "邮件登录链接"],
    [/Human Passport/gi, "身份验证"],
    [/\btestnet\b/gi, "测试网"],
    [/\bTestnet\b/g, "测试网"],
    [/\bchain id\b/gi, "链 ID"],
    [/\bchain\s+97401\b/gi, "链 97401"],
    [/\bcliff\b/gi, "锁定期"],
    [/\bticker\b/gi, "代号"],
    [/\bstaking\b/gi, "质押"],
    [/\bStaking\b/g, "质押"],
    [/\bstake\b/gi, "质押"],
    [/\bStake\b/g, "质押"],
    [/\bUnbonding\b/g, "解绑中"],
    [/\bunbonding\b/gi, "解绑"],
    [/\bJailed\b/g, "已监禁"],
    [/\bjailed\b/gi, "已监禁"],
    [/\bFounders\b/g, "创始人"],
    [/\bBounty\b/g, "赏金"],
    [/\bGrowth\b/g, "增长"],
    [/\bPartner\b/g, "合作伙伴"],
    [/\boff-chain\b/gi, "链下"],
    [/\bon-chain\b/gi, "链上"],
    [/\breferral\b/gi, "推荐"],
    [/\bgovernance\b/gi, "治理"],
    [/\bswap\b/gi, "兑换"],
    [/\bairdrop\b/gi, "空投"],
    [/\bvesting\b/gi, "归属"],
    [/\bAPR\b/g, "年化收益"],
    [/\bNFT\b/g, "NFT"],
    [/\bFirst-party cookie/gi, "本站 Cookie"],
    [/\bFounding\b/gi, "创始"],
    [/\bMillion Founders\b/gi, "百万创始人"],
    [/\bCommunity\b/g, "社区"],
    [/\bcommunity\b/g, "社区"],
    [/\bwallet\b/gi, "钱包"],
    [/\bWallet\b/g, "钱包"],
    [/\bemail\b/gi, "电子邮件"],
    [/\bpending\b/gi, "待处理"],
    [/\bPending\b/g, "待处理"],
    [/\bLeaderboard\b/g, "排行榜"],
    [/\bleaderboard\b/gi, "排行榜"],
    [/\bFactory\b/g, "工厂"],
    [/\bfactory\b/gi, "工厂"],
    [/\bExplorer\b/g, "浏览器"],
    [/\bexplorer\b/gi, "浏览器"],
    [/\btimelock\b/gi, "时间锁"],
    [/\bmultisig\b/gi, "多签"],
    [/\bwhitelist\b/gi, "白名单"],
    [/\bmeme\b/gi, "表情包"],
    [/\bmemecoins\b/gi, "迷因币"],
    [/\bbug\b/gi, "漏洞"],
    [/\bBug\b/g, "漏洞"],
    [/\bMainnet\b/g, "主网"],
    [/\bmainnet\b/gi, "主网"],
    [/\bcurve\b/gi, "曲线"],
    [/\bpool\b/gi, "资金池"],
    [/\btoken\b/gi, "代币"],
    [/\btokens\b/gi, "代币"],
  ],
  es: [
    [/bonding curve/gi, "curva de vinculación"],
    [/curva de bonding/gi, "curva de vinculación"],
    [/magic link/gi, "enlace de acceso por correo"],
    [/Magic link/gi, "Enlace de acceso por correo"],
    [/Human Passport/gi, "verificación de identidad"],
    [/\btestnet\b/gi, "red de prueba"],
    [/\bTestnet\b/g, "Red de prueba"],
    [/\bchain id\b/gi, "id. de cadena"],
    [/\bcliff\b/gi, "período de carencia"],
    [/\bticker\b/gi, "símbolo"],
    [/\bTicker\b/g, "Símbolo"],
    [/\bTICKER\b/g, "SÍMBOLO"],
    [/\bFounding\b/gi, "fundador"],
    [/\bFounding 1,000\b/gi, "programa fundador 1.000"],
    [/\bBounty Draw\b/gi, "sorteo de recompensas"],
    [/\bBounty\b/g, "Recompensas"],
    [/\bMillion Founders\b/gi, "millón de fundadores"],
    [/\bChangelog\b/gi, "registro de cambios"],
    [/\bPending\b/g, "Pendiente"],
    [/\bpending\b/gi, "pendiente"],
    [/\bUnbonding\b/g, "Desvinculación"],
    [/\bunbonding\b/gi, "desvinculación"],
    [/\bFounders\b/g, "Fundadores"],
    [/\bGrowth\b/g, "Crecimiento"],
    [/\bPartner\b/g, "Socio"],
    [/\boff-chain\b/gi, "fuera de cadena"],
    [/\bon-chain\b/gi, "en cadena"],
    [/\breferral\b/gi, "referido"],
    [/\bFirst-party cookie/gi, "cookie propia del sitio"],
    [/\bbug bounty\b/gi, "programa de recompensas por errores"],
    [/\bwhitelist\b/gi, "lista blanca"],
    [/\bairdrop\b/gi, "entrega de tokens"],
    [/\bairdrops\b/gi, "entregas de tokens"],
    [/\bvesting\b/gi, "devengo"],
    [/\btimelock\b/gi, "bloqueo temporal"],
    [/\bmultisig\b/gi, "multifirma"],
    [/\bLeaderboard\b/g, "Tabla de clasificación"],
    [/\bleaderboard\b/gi, "tabla de clasificación"],
    [/\bDashboard\b/g, "Panel"],
    [/\bdashboard\b/gi, "panel"],
    [/\bmemecoins\b/gi, "memecoins"],
    [/\bFactory\b/g, "Fábrica"],
    [/\bfactory\b/gi, "fábrica"],
    [/\bExplorer\b/g, "Explorador"],
    [/\bexplorer\b/gi, "explorador"],
    [/\bWallet\b/g, "Cartera"],
    [/\bwallet\b/gi, "cartera"],
    [/\bemail\b/gi, "correo"],
    [/\bEmail\b/g, "Correo"],
    [/\bstaking\b/gi, "participación"],
    [/\bStaking\b/g, "Participación"],
    [/\bstake\b/gi, "participación"],
    [/\bgovernance\b/gi, "gobernanza"],
    [/\bswap\b/gi, "intercambio"],
    [/\bNFT\b/g, "NFT"],
    [/\bNFTs\b/g, "NFT"],
    [/\bChangelog\b/g, "Registro de cambios"],
    [/\bwhitepaper\b/gi, "documento técnico"],
    [/\blitepaper\b/gi, "documento resumido"],
    [/\bCommunity\b/g, "Comunidad"],
    [/\bcommunity\b/g, "comunidad"],
    [/\bHuman\b/g, "Humano"],
    [/\bPassport\b/g, "Pasaporte"],
    [/\bMainnet\b/g, "Mainnet"],
    [/\bmainnet\b/gi, "red principal"],
  ],
};

function applyRules(s, lang) {
  let out = s;
  for (const [re, rep] of RULES[lang] ?? []) {
    out = out.replace(re, rep);
  }
  return out;
}

let files = 0;
for (const f of readdirSync(surfaces)) {
  const m = f.match(/^(.+)-(ru|zh|es)\.json$/);
  if (!m) continue;
  const lang = m[2];
  const p = join(surfaces, f);
  const data = JSON.parse(readFileSync(p, "utf8"));
  const next = flattenMutate(data, (s) => applyRules(s, lang));
  if (JSON.stringify(next) !== JSON.stringify(data)) {
    writeFileSync(p, `${JSON.stringify(next, null, 2)}\n`);
    files++;
  }
}
for (const lang of GATE) {
  const md = join(litepaper, `${lang}.md`);
  if (!existsSync(md)) continue;
  const raw = readFileSync(md, "utf8");
  const next = applyRules(raw, lang);
  if (next !== raw) writeFileSync(md, next);
}

// tokenomics-content.ts ru block
const tok = join(root, "src/lib/tokenomics-content.ts");
let tokSrc = readFileSync(tok, "utf8");
tokSrc = tokSrc.replace(/curveTitle: "Кривая привязки"/, 'curveTitle: "Ценовая кривая"');
writeFileSync(tok, tokSrc);

console.log("updated json files:", files);