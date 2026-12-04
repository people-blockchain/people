/**
 * Fail CI when user-facing English literals leak into components (.tsx under src).
 * Complements surface JSON audits (i18n-complete-guard).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");

const SCAN_ROOTS = ["src/components", "src/app"];

/** Substrings that must never appear as visible UI copy in TSX (regression list). */
const FORBIDDEN = [
  "Founders / Verify",
  ">Founders</span>",
  "Founders / Verificar",
  "Sign in to check and deploy",
  "Step 1 · Connect wallet",
  "Connect a wallet (Step 1) to sign.",
  "This page couldn't load",
  "This page could not be found",
  "Back to home",
  "PPL at month",
  ">Explorer<",
  "PEOPLE Blockchain testnet · PPL",
  "Magic link",
  "magic link",
  "Кривая bonding",
  "bonding-кривой",
  "Bounty Draw",
  "Million Founders",
  "Founding 1,000",
  "Founding 1.000",
  '"changelogTitle":"Changelog"',
  "Founding 1,000 待定席位",
  "（Pending）",
  "Cosmos chain id",
  "EVM chain id",
  "chain id `people",
  "People Blockchain — Litepaper",
  '">Testnet<',
  'statusTestnet": "Testnet"',
  "邮件 magic link",
  "Magic link по почте",
  "Тестнет PEOPLE",
  " · TICKER",
];

/** Files allowed to contain English fallbacks or internal-only strings. */
const ALLOW_FILES = new Set([
  "src/components/founders/HumanPassportFlow.tsx",
  "src/components/founding/FoundingCaptureLayer.tsx",
]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (name === "node_modules") continue;
      walk(full, out);
    } else if (name.endsWith(".tsx")) {
      out.push(full);
    }
  }
  return out;
}

function filesToScan() {
  const files = [];
  for (const sub of SCAN_ROOTS) {
    walk(join(root, sub), files);
  }
  return files;
}

function meaningfulLines(source) {
  return source
    .split("\n")
    .filter((line) => {
      const t = line.trim();
      if (!t || t.startsWith("//") || t.startsWith("*") || t.startsWith("/*") || t.includes("{/*")) return false;
      if (/^\s*en:\s*"/.test(line)) return false;
      if (/FOUNDERS_VERIFY_NAV_LABEL/.test(line)) return false;
      if (/step1Heading:|step2Heading:|connectToSign:|historyHeading:/.test(line)) return false;
      if (/Founders \/ Verify pill likewise/.test(line)) return false;
      return true;
    });
}

test("components: no forbidden hardcoded English literals", () => {
  const problems = [];
  for (const file of filesToScan()) {
    const rel = relative(root, file).replace(/\\/g, "/");
    if (ALLOW_FILES.has(rel)) continue;
    const lines = meaningfulLines(readFileSync(file, "utf8"));
    const text = lines.join("\n");
    for (const needle of FORBIDDEN) {
      if (text.includes(needle)) {
        problems.push(`${rel}: contains "${needle}"`);
      }
    }
    if (/\{[^}]*\}>\s*Explorer\s*<\/Link>/.test(text) || />\s*Explorer\s*</.test(text)) {
      problems.push(`${rel}: hardcoded Explorer link label`);
    }
    if (/>\s*Testnet\s*</.test(text)) {
      problems.push(`${rel}: hardcoded Testnet chip label`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});