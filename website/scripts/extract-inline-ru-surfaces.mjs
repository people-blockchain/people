#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const surfaces = join(dirname(fileURLToPath(import.meta.url)), "../src/lib/locales/surfaces");

const { docsContent } = await import("../src/lib/docs-content.ts");
const { explorerCopy } = await import("../src/lib/explorer-copy.ts");
const { feesCopy } = await import("../src/lib/fees-content.ts");
const { walletCopy } = await import("../src/lib/wallet-copy.ts");
const { hub } = await import("../src/lib/hub-content.ts");
const { factoryCopy } = await import("../src/lib/factory-content.ts");

const pairs = [
  ["docs", docsContent.ru],
  ["explorer", explorerCopy.ru],
  ["fees", feesCopy.ru],
  ["wallet", walletCopy.ru],
  ["hub", hub.ru],
  ["factory", factoryCopy.ru],
];

for (const [name, data] of pairs) {
  const path = join(surfaces, `${name}-ru.json`);
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  console.log("wrote", path);
}