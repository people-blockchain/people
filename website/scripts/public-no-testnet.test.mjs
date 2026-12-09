import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { buildLlmsTxt } from "../src/lib/seo/llms.ts";
import { jsonLdGraph, organizationJsonLd, webSiteJsonLd } from "../src/lib/seo/json-ld.ts";
import { SITE_DESCRIPTION, SITE_DESCRIPTION_RU } from "../src/lib/site.ts";
import { peopleEvmChain } from "../src/lib/evm/config.ts";
import { buildWeb3AuthChainConfig } from "../src/lib/web3auth-chain-config.ts";

/**
 * Public copy always calls the network "PEOPLE Mainnet Beta", never a testnet, in any language.
 */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCAL_TESTNET =
  /testnet|test[ -]network|testnetz|réseau de test|red(es)? de prueba|rede(s)? de teste|rete di test|test ağ|mạng thử nghiệm|jaringan uji|测试网|тестнет|тестов\S* сет|الشبكة التجريبية|شبكة الاختبار/i;
/** Literal chain id shown in node health examples. */
const CHAIN_ID_LITERAL = /people-public-testnet-v2-\d{4}-\d{2}-\d{2}/g;

function offending(text) {
  return LOCAL_TESTNET.test(text.replace(CHAIN_ID_LITERAL, ""));
}

function* stringValues(value, path = "") {
  if (typeof value === "string") yield [path, value];
  else if (Array.isArray(value)) for (const [i, v] of value.entries()) yield* stringValues(v, `${path}[${i}]`);
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) yield* stringValues(v, path ? `${path}.${k}` : k);
}

test("locale surfaces never call the network a testnet", () => {
  const dir = join(root, "src/lib/locales/surfaces");
  const hits = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const json = JSON.parse(readFileSync(join(dir, file), "utf8"));
    for (const [path, text] of stringValues(json)) {
      if (path.endsWith(".id")) continue;
      if (offending(text)) hits.push(`${file} ${path}: ${text.slice(0, 120)}`);
    }
  }
  assert.deepEqual(hits, []);
});

test("main locale bundles and litepapers never call the network a testnet", async () => {
  const hits = [];
  const locales = join(root, "src/lib/locales");
  for (const file of readdirSync(locales).filter((f) => /^[a-z]{2}\.ts$/.test(f))) {
    const mod = await import(join(locales, file));
    for (const [path, text] of stringValues(mod.default ?? mod)) if (offending(text)) hits.push(`${file} ${path}: ${text.slice(0, 120)}`);
  }
  const litepapers = join(root, "src/content/litepaper");
  for (const file of readdirSync(litepapers).filter((f) => f.endsWith(".md"))) {
    readFileSync(join(litepapers, file), "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (offending(line)) hits.push(`litepaper/${file}:${i + 1}: ${line.slice(0, 120)}`);
      });
  }
  assert.deepEqual(hits, []);
});

test("site metadata, JSON-LD and llms.txt name PEOPLE Mainnet Beta, not a testnet", () => {
  for (const text of [SITE_DESCRIPTION, SITE_DESCRIPTION_RU, buildLlmsTxt(), JSON.stringify(jsonLdGraph(organizationJsonLd(), webSiteJsonLd()))]) {
    assert.equal(offending(text), false, text.slice(0, 200));
  }
  assert.match(SITE_DESCRIPTION, /PEOPLE Mainnet Beta/);
});

test("page metadata never says testnet", () => {
  const hits = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "api") walk(full);
      } else if (/^(page|layout)\.tsx?$/.test(entry.name)) {
        readFileSync(full, "utf8")
          .split("\n")
          .forEach((line, i) => {
            if (/^\s*(\/\/|\*)/.test(line)) return;
            if (/["'`][^"'`]*testnet[^"'`]*["'`]/i.test(line)) hits.push(`${relative(root, full)}:${i + 1}`);
          });
      }
    }
  };
  walk(join(root, "src/app"));
  assert.deepEqual(hits, []);
});

test("wallet-facing chain names never say testnet; 97400 is PEOPLE; site chain stays 97401 until cutover", () => {
  assert.equal(peopleEvmChain.id, 97401);
  assert.equal(peopleEvmChain.name, "PEOPLE");
  assert.doesNotMatch(peopleEvmChain.name, /testnet/i);
  const web3auth = buildWeb3AuthChainConfig("http://127.0.0.1:9");
  assert.equal(web3auth.displayName, "PEOPLE");
  assert.equal(web3auth.chainId, "0x17c79");
});

test("factory config reports a live network, never the testnet label", () => {
  const src = readFileSync(join(root, "src/lib/factory-config.ts"), "utf8");
  assert.match(src, /networkStatus: connected \? "live" : "unavailable"/);
  assert.doesNotMatch(src, /networkStatus:[^\n]*"testnet"/);
});

test("copy modules and components never put testnet in user-facing strings", () => {
  const hits = [];
  const ids = new Set(["testnet", "live_on_testnet", "buy-testnet-note"]);
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!["api", "generated", "locales"].includes(entry.name)) walk(full);
        continue;
      }
      if (!/\.tsx?$/.test(entry.name) || /\.test\.tsx?$/.test(entry.name)) continue;
      readFileSync(full, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return;
          for (const [, text] of line.matchAll(/"([^"\n]*)"|`([^`\n]*)`/g)) {
            if (text === undefined || ids.has(text)) continue;
            if (offending(text)) hits.push(`${relative(root, full)}:${i + 1}: ${text.slice(0, 100)}`);
          }
        });
    }
  };
  walk(join(root, "src/lib"));
  walk(join(root, "src/components"));
  walk(join(root, "src/app"));
  assert.deepEqual(hits, []);
});
