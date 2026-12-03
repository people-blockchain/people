/**
 * Regression: fixed English leftovers must not reappear in ru/zh/es surfaces or litepaper md.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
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
];

const PT_EU_BAN = ["telemóvel", "utilizador", "utilizadores", " equipa", "Factores", "registo", "registar", "registos"];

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
  for (const f of readdirSync(surfaces)) {
    if (!f.endsWith("-pt.json")) continue;
    const rel = `src/lib/locales/surfaces/${f}`;
    const text = readFileSync(join(surfaces, f), "utf8");
    for (const needle of PT_EU_BAN) {
      if (text.includes(needle)) problems.push(`${rel}: ${needle.trim()}`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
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