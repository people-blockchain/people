/**
 * One-off: replace inline `ru` blocks in content modules with JSON imports.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function patchFactory() {
  const path = join(root, "src/lib/factory-content.ts");
  let s = readFileSync(path, "utf8");
  if (!s.includes("factory-ru.json")) {
    s = s.replace(
      'import factoryZh from "./locales/surfaces/factory-zh.json" with { type: "json" };',
      'import factoryZh from "./locales/surfaces/factory-zh.json" with { type: "json" };\nimport factoryRu from "./locales/surfaces/factory-ru.json" with { type: "json" };\nimport { resolveLocaleCopy } from "./locale-strict";',
    );
  }
  const ruStart = s.indexOf("\n  ru: {\n");
  const ruEnd = s.indexOf("\n  es: factoryEs");
  if (ruStart !== -1 && ruEnd !== -1) {
    s = `${s.slice(0, ruStart)}\n  ru: factoryRu as FactoryCopyContent,${s.slice(ruEnd)}`;
  }
  if (!s.includes('resolveLocaleCopy("factory"')) {
    s = s.replace(
      /get: \(target, prop: string\) => target\[prop as keyof typeof target\] \?\? target\.en,/,
      'get: (target, prop: string) =>\n      resolveLocaleCopy("factory", prop as Language, baseFactoryCopy as Record<Language, FactoryCopyContent>),',
    );
  }
  writeFileSync(path, s);
}

function patchHub() {
  const path = join(root, "src/lib/hub-content.ts");
  let s = readFileSync(path, "utf8");
  if (!s.includes("hub-ru.json")) {
    s = s.replace(
      'import hubZh from "./locales/surfaces/hub-zh.json" with { type: "json" };',
      'import hubZh from "./locales/surfaces/hub-zh.json" with { type: "json" };\nimport hubRu from "./locales/surfaces/hub-ru.json" with { type: "json" };\nimport { resolveLocaleCopy } from "./locale-strict";',
    );
  }
  const ruStart = s.indexOf("\n  ru: {\n");
  const ruEnd = s.indexOf("\n  es: hubEs");
  if (ruStart !== -1 && ruEnd !== -1) {
    s = `${s.slice(0, ruStart)}\n  ru: hubRu,${s.slice(ruEnd)}`;
  }
  if (!s.includes('resolveLocaleCopy("hub"')) {
    s = s.replace(
      /get: \(target, prop: string\) => target\[prop as Language\] \?\? target\.en,/,
      'get: (target, prop: string) =>\n    resolveLocaleCopy("hub", prop as Language, rawHub as unknown as Record<Language, HubLocale>),',
    );
  }
  writeFileSync(path, s);
}

function patchWallet() {
  const path = join(root, "src/lib/wallet-copy.ts");
  let s = readFileSync(path, "utf8");
  if (!s.includes("wallet-ru.json")) {
    s = s.replace(
      'import walletZh from "./locales/surfaces/wallet-zh.json" with { type: "json" };',
      'import walletZh from "./locales/surfaces/wallet-zh.json" with { type: "json" };\nimport walletRu from "./locales/surfaces/wallet-ru.json" with { type: "json" };\nimport { resolveLocaleCopy } from "./locale-strict";',
    );
  }
  const ruStart = s.indexOf("\n  ru: {\n");
  const ruEnd = s.indexOf("\n  es: walletEs");
  if (ruStart !== -1 && ruEnd !== -1) {
    s = `${s.slice(0, ruStart)}\n  ru: walletRu as WalletCopyContent,${s.slice(ruEnd)}`;
  }
  if (!s.includes('resolveLocaleCopy("wallet"')) {
    s = s.replace(
      /withCloudWalletCopy\(withSocialLoginCopy\(target\[prop as keyof typeof target\] \?\? target\.en\)\)/,
      'withCloudWalletCopy(withSocialLoginCopy(resolveLocaleCopy("wallet", prop as Language, baseWalletCopy as Record<Language, WalletCopyContent>)))',
    );
  }
  writeFileSync(path, s);
}

function patchDocs() {
  const path = join(root, "src/lib/docs-content.ts");
  let lines = readFileSync(path, "utf8").split("\n");
  if (lines.some((l) => l.includes("docs-ru.json"))) {
    return;
  }
  const importAt = lines.findIndex((l) => l.includes('docs-zh.json"'));
  lines.splice(
    importAt + 1,
    0,
    'import docsRu from "./locales/surfaces/docs-ru.json" with { type: "json" };',
    'import { resolveLocaleCopy } from "./locale-strict";',
  );
  const exportIdx = lines.findIndex((l) => l.startsWith("export const docsContent:"));
  const enIdx = lines.findIndex((l) => l.trim() === '"en": {');
  const closeIdx = lines.findIndex((l, i) => i > enIdx && l === "};");
  if (exportIdx === -1 || enIdx === -1 || closeIdx === -1) {
    throw new Error("docs-content.ts structure unexpected");
  }
  const head = lines.slice(0, exportIdx);
  const tailAfterClose = lines.slice(closeIdx + 1);
  const middle = [
    "export const docsContentBase: Record<Language, Guide> = {",
    "  ru: docsRu as Guide,",
    ...lines.slice(enIdx, closeIdx),
    "};",
    "",
    "export const docsContent: Record<Language, Guide> = new Proxy(",
    "  docsContentBase as unknown as Record<Language, Guide>,",
    "  {",
    "    get: (_target, prop: string) =>",
    '      resolveLocaleCopy("docs", prop as Language, docsContentBase as Record<Language, Guide>),',
    "  },",
    ");",
  ];
  writeFileSync(path, [...head, ...middle, ...tailAfterClose].join("\n"));
}

patchFactory();
patchHub();
patchWallet();
patchDocs();
console.log("patched factory, hub, wallet, docs");