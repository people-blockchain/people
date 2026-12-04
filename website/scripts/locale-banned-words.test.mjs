/**
 * Regression: fixed English leftovers must not reappear in ru/zh/es surfaces or litepaper md.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { STRICT_GATE_LANGS } from "./surface-i18n-audit.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const surfaces = join(root, "src/lib/locales/surfaces");
const litepaper = join(root, "src/content/litepaper");
const GATE = STRICT_GATE_LANGS;

/** Substrings that must not appear in gate locale copy (URLs/backticks stripped first). */
const REGRESSION = [
  "Кривая bonding",
  "Magic link по почте",
  "PEOPLE Blockchain testnet · PPL · 97401",
  "Тестнет PEOPLE",
  '"statusTestnet": "Testnet"',
  "Cosmos chain id",
  "EVM chain id",
  "People Blockchain — Litepaper",
  "Founding 1,000 待定席位（Pending）",
  "邮件 magic link",
  "名称和 ticker",
  "PEOPLE Blockchain testnet · chain 97401",
  "Bounty Draw",
  "Million Founders",
  "Founding 1,000 Vault",
  "Las plazas Founding 1,000",
  "Founding 1,000.",
  '"ticker": "TICKER"',
  '"changelogTitle":"Changelog"',
  " · chain 97401",
  "bonding curve",
  "bonding-кривой",
  "chain id `people",
  "un cliff de",
  "curva de bonding",
  "Obtener PPL de testnet",
  "Grifo de testnet",
  "faucet de testnet",
  "1 December",
  "December 1",
  "1. December",
  "December 1,",
  "Rede principal Beta",
  "ana ağ Beta",
  "PEOPLE ana ağ",
  "jaringan utama Beta",
  "mạng chính Beta",
  "Growth havuz",
  "Growth quỹ",
  "Growth kolam",
  "Bindungskurve",
  "courbe de liaison",
  "curva de ligação",
  "curva de vinculação",
  "đường cong liên kết",
  "kurva ikatan",
  "curva di collegamento",
  "منحنى الربط",
  "bağlanma eğrisi",
  "Bağlanma Eğrisi",
  "绑定曲线",
  "кривая привязки",
  "кривой привязки",
];

const PT_EU_BAN = [
  "telemóvel",
  "utilizador",
  "utilizadores",
  "equipa",
  "facto",
  "ecrã",
  "ficheiro",
  "contacto",
  "acção",
  "registo",
  "registar",
  "registos",
  "factores",
  "descarregar",
  "descarrega",
  "génese",
  "genese",
  "libertar",
  "equipement",
  "contentor",
  "arranque",
  "regista",
  "cadastros",
  "secção",
  "partilhar",
  "connosco",
];

const PT_PT_TU = /\b(tua|teu|teus|teua)\b/i;
const PT_PT_PARTILH = /(?<!com)partilh\w*/i;

/** Broken spellings (verifiqueção) and broad queção corruption. */
const PT_QUECAO_CORRUPT = /verifiqueç(ão|ões)/i;
const PT_QUECAO_BROAD = /queç(ão|ões)/i;

/** EU present continuous: «está a correr». */
const PT_EST_A_VERB = /\bestá a \w+r\b/i;

/** EU vocabulary scanned by regression helper (also in PT_EU_BAN). */
const PT_EU_SCAN =
  /\b(contentor|arranque|regista|descarrega|cadastros|secção|ecrã|utilizador|partilhar|connosco)\b/i;

/** tu conditional / subjunctive (EU). */
const PT_TU_CONDITIONAL =
  /\b(perderes|quiseres|puderes|souberes|saberes|tiveres|fizeres|quisesses)\b/i;

/** tu preterite (explicit forms). */
const PT_TU_PRETERITE =
  /\b(recebeste|fizeste|perdeste|soubeste|quiseste|pudeste|tiveste|foste|viste|estiveste)\b/i;

/** Reflexive tu: Torna-te. */
const PT_TU_REFLEXIVE = /\b[A-Za-zÀ-ú]{3,}-te\b/i;

const PT_TU_IMPERATIVE_VERBS =
  "Obtém|Mantém|Usa|Copia|Espera|Guarda|Liga|Ativa|Instala|Seleciona|Arranca|Corre|Experimenta|Abre|Cria|Procura|Remove|Envia|Pede|Compara|Restringe";
const PT_TU_IMPERATIVE_RE = new RegExp(
  `(?:^|[.!?]\\s+|\\n)(${PT_TU_IMPERATIVE_VERBS})\\b`,
  "gm",
);

/**
 * After «não/nunca»: tu imperatives ending in -as / -es / -is.
 * @type {Set<string>}
 */
const PT_NEG_ALLOW = new Set([
  "mais",
  "menos",
  "vezes",
  "atrás",
  "depois",
  "antes",
  "após",
  "sempre",
  "fácil",
  "possível",
  "impossível",
]);

const PT_NEG_TU_ENDINGS = /\b(não|nunca)\s+(\S+)/gi;

/** Likely adjective/noun, not tu imperative after «não». */
const PT_NEG_NOT_VERB = /(?:adas|idas|veis|rios|rias|ores|icas|áveis|íveis|eis|ais|uas|tas|ios|ums|ens|antes|entes)$/i;

/** @param {string} raw */
function negTuVerbHit(raw) {
  const word = raw.replace(/[.,;:!?»«"')(\]]+$/g, "").toLowerCase();
  if (PT_NEG_ALLOW.has(word)) return null;
  if (word.length < 5) return null;
  if (!/(?:as|es|is)$/i.test(word)) return null;
  if (PT_NEG_NOT_VERB.test(word)) return null;
  return word;
}

/** @param {string} text */
export function scanPtBrRegression(text) {
  const problems = [];
  if (PT_QUECAO_CORRUPT.test(text)) problems.push("verifiqueção-corruption");
  if (PT_QUECAO_BROAD.test(text)) problems.push("queção");
  if (PT_EST_A_VERB.test(text)) problems.push("está a …r");
  if (PT_EU_SCAN.test(text)) problems.push("eu-vocab");
  if (PT_TU_CONDITIONAL.test(text)) problems.push("tu-conditional");
  if (PT_TU_PRETERITE.test(text)) problems.push("tu-preterite");
  if (/\bTorna-te\b/.test(text)) problems.push("Torna-te");
  else if (PT_TU_REFLEXIVE.test(text)) problems.push("tu-clitic-te");
  for (const m of text.matchAll(PT_NEG_TU_ENDINGS)) {
    const hit = negTuVerbHit(m[2]);
    if (hit) problems.push(`neg-tu:${hit}`);
  }
  for (const m of text.matchAll(PT_TU_IMPERATIVE_RE)) {
    const verb = m[1];
    if (verb === "Abre") {
      const after = text.slice(m.index + m[0].length, m.index + m[0].length + 24);
      if (/^\s+em\s+\d/.test(after)) continue;
    }
    problems.push(`tu-imperative:${verb}`);
  }
  return [...new Set(problems)];
}

/** @deprecated alias */
export function scanPtBrTuRegression(text) {
  return scanPtBrRegression(text);
}

function collectPtCopyFiles() {
  const files = [];
  for (const f of readdirSync(surfaces)) {
    if (f.endsWith("-pt.json")) files.push(join(surfaces, f));
  }
  const ptTs = join(root, "src/lib/locales/pt.ts");
  if (existsSync(ptTs)) files.push(ptTs);
  const ptMd = join(litepaper, "pt.md");
  if (existsSync(ptMd)) files.push(ptMd);
  const extras = [
    join(root, "src/lib/og-meta.ts"),
    join(root, "src/lib/market-panel-copy.ts"),
    join(root, "src/lib/contract-copy.ts"),
    join(root, "src/components/wallet/PeopleMobileConnect.tsx"),
    join(root, "src/lib/founding/copy.ts"),
  ];
  for (const p of extras) {
    if (existsSync(p)) files.push(p);
  }
  const srcDir = join(root, "src");
  for (const sub of ["components", "lib"]) {
    const base = join(srcDir, sub);
    if (!existsSync(base)) continue;
    walkCode(base, files);
  }
  return files;
}

function ptTextFromFile(rel, raw) {
  if (rel.startsWith("src/") && /\.(ts|tsx)$/.test(rel)) {
    const parts = [...extractPtLocaleBlocks(raw), ...extractPtInlineStrings(raw)];
    return parts.join("\n") || (rel.endsWith("/pt.ts") ? raw : "");
  }
  return raw;
}

function walkCode(dir, out) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    try {
      const st = statSync(path);
      if (st.isDirectory()) {
        if (name !== "node_modules") walkCode(path, out);
      } else if (/\.(ts|tsx)$/.test(name) && !out.includes(path)) {
        out.push(path);
      }
    } catch {
      /* skip */
    }
  }
}

function extractPtLocaleBlocks(source) {
  const blocks = [];
  let from = 0;
  while (from < source.length) {
    const start = source.indexOf("pt: {", from);
    if (start === -1) break;
    let i = start + "pt: ".length;
    let depth = 0;
    let began = false;
    for (; i < source.length; i++) {
      const c = source[i];
      if (c === "{") {
        depth++;
        began = true;
      } else if (c === "}") {
        depth--;
        if (began && depth === 0) {
          blocks.push(source.slice(start, i + 1));
          from = i + 1;
          break;
        }
      }
    }
    if (i >= source.length) break;
  }
  return blocks;
}

/** Inline `pt: "…"` / `pt: '…'` string literals in locale maps. */
function extractPtInlineStrings(source) {
  const out = [];
  const re = /\bpt:\s*(['"])(?:\\.|(?!\1)[^\\\n])*\1/g;
  for (const m of source.matchAll(re)) out.push(m[0]);
  return out;
}

function stripIgnored(raw) {
  return raw
    .replace(/https?:\/\/[^\s)\]"']+/gi, " ")
    .replace(/`[^`]*`/g, " ");
}

function collectSurfaceFiles() {
  const out = [];
  for (const f of readdirSync(surfaces)) {
    for (const lang of GATE) {
      if (f.endsWith(`-${lang}.json`)) out.push(join(surfaces, f));
    }
  }
  return out.sort();
}

test("ru/zh/es: regression English leftovers", () => {
  const problems = [];
  for (const file of collectSurfaceFiles()) {
    const rel = file.slice(root.length + 1);
    const text = stripIgnored(readFileSync(file, "utf8"));
    for (const needle of REGRESSION) {
      if (text.includes(needle)) problems.push(`${rel}: ${needle}`);
    }
  }
  for (const lang of GATE) {
    const md = join(litepaper, `${lang}.md`);
    if (!existsSync(md)) continue;
    const rel = md.slice(root.length + 1);
    const text = stripIgnored(readFileSync(md, "utf8"));
    for (const needle of REGRESSION) {
      if (text.includes(needle)) problems.push(`${rel}: ${needle}`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("pt surfaces: Brazilian Portuguese wording", () => {
  const problems = [];
  const files = collectPtCopyFiles();
  const ptBanRes = PT_EU_BAN.map((word) => {
    const w = word.trim().toLowerCase();
    return { word: w, re: new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i") };
  });
  for (const file of files) {
    const rel = file.slice(root.length + 1);
    const raw = readFileSync(file, "utf8");
    const text = ptTextFromFile(rel, raw);
    if (!text) continue;
    for (const { word, re } of ptBanRes) {
      if (re.test(text)) problems.push(`${rel}: ${word}`);
    }
    if (PT_PT_TU.test(text)) problems.push(`${rel}: tua/teu`);
    if (PT_PT_PARTILH.test(text)) problems.push(`${rel}: partilh*`);
    for (const hit of scanPtBrRegression(text)) {
      problems.push(`${rel}: ${hit}`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("pt BR regression scanner catches reintroduced EU/tu samples", () => {
  const bad = [
    "Verifiqueção: curl",
    "Não corras docker run",
    "Não compres tokens de teste.",
    "Obtém PPL de teste agora.",
    "que recebeste no faucet",
    "Torna-te validador hoje",
    "O contentor está a correr",
    "Verifique os cadastros do nó",
    "Experimenta uma transferência.",
    "OAuth compartilha connosco o nome",
  ];
  for (const sample of bad) {
    const hits = scanPtBrRegression(sample);
    assert.ok(hits.length > 0, `expected hits for: ${sample} got ${hits}`);
  }
  const good = [
    "Verificação: curl http://127.0.0.1:4001/health",
    "Obtenha PPL de teste. Não execute docker compose down -v.",
    "A PEOPLE Mainnet Beta abre em 10 de dezembro de 2026.",
    "Nunca mais envie sua frase.",
  ];
  for (const sample of good) {
    assert.deepEqual(scanPtBrRegression(sample), [], sample);
  }
});

test("buy surfaces: brand stays PEOPLE Mainnet Beta in pt/tr/vi/id", () => {
  const problems = [];
  for (const lang of ["pt", "tr", "vi", "id"]) {
    const file = join(surfaces, `buy-${lang}.json`);
    const j = JSON.parse(readFileSync(file, "utf8"));
    const sub = j.hero?.subUpcoming ?? "";
    if (!sub.includes("PEOPLE Mainnet Beta")) {
      problems.push(`buy-${lang}.json hero.subUpcoming must include PEOPLE Mainnet Beta`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});