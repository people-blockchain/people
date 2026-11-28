/**
 * Turnkey wallet kit ships `.flex` / `.hidden` in `@layer utilities`, which overrides app
 * responsive utilities when loaded after Tailwind. globals.css keeps those rules in a lower layer.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const globalsPath = join(root, "src/app/globals.css");
const providerPath = join(root, "src/components/turnkey/TurnkeyEmbeddedProvider.tsx");

test("Turnkey styles load in a layer below app utilities", () => {
  const globals = readFileSync(globalsPath, "utf8");
  const head = globals.slice(0, 400);
  assert.match(
    head,
    /@layer\s+turnkey,\s*theme,\s*base,\s*components,\s*utilities;/,
    "globals must declare turnkey before utilities",
  );
  assert.match(
    head,
    /@import\s+"@turnkey\/react-wallet-kit\/styles\.css"\s+layer\(turnkey\);/,
    "Turnkey stylesheet must be imported into layer(turnkey)",
  );
});

test("TurnkeyEmbeddedProvider does not import styles.css (globals owns the import)", () => {
  const provider = readFileSync(providerPath, "utf8");
  assert.doesNotMatch(provider, /@turnkey\/react-wallet-kit\/styles\.css/);
});

test("desktop header brand anchor sizes from content (nav must not overlap lockup)", () => {
  const globals = readFileSync(globalsPath, "utf8");
  const lockupColumnRule = /\.header-brand-lockup-column\s*\{[^}]*max-width:\s*100%[^}]*\}/s.exec(
    globals,
  );
  assert.ok(lockupColumnRule, "globals must define unscoped .header-brand-lockup-column max-width: 100%");
  const afterLockupColumn = globals.slice(lockupColumnRule.index + lockupColumnRule[0].length);

  const lateDesktopOverride = afterLockupColumn.match(
    /@media\s*\(\s*min-width:\s*768px\s*\)\s*\{[\s\S]*?\.header-brand-anchor,\s*\n\s*\.header-brand-bundle,\s*\n\s*\.header-brand-lockup-column\s*\{[\s\S]*?\}\s*\.header-brand-bundle\s*\{\s*grid-template-columns:\s*max-content;\s*\}\s*\}/,
  );
  assert.ok(
    lateDesktopOverride,
    "globals must define late 768px override after unscoped lockup column max-width: 100%",
  );
  const rule = lateDesktopOverride[0];
  assert.match(rule, /flex:\s*none/, "late override must set flex: none at md+");
  assert.match(rule, /min-width:\s*max-content/, "anchor must use min-width: max-content at md+");
  assert.match(rule, /max-width:\s*none/, "lockup column must clear cyclic max-width: 100% at md+");
  assert.match(
    rule,
    /\.header-brand-bundle\s*\{[^}]*grid-template-columns:\s*max-content/,
    "bundle must use grid-template-columns: max-content at md+",
  );

  const overrideIndex = globals.indexOf(lateDesktopOverride[0]);
  const priorMaxWidth100 = globals.lastIndexOf("max-width: 100%", overrideIndex);
  assert.ok(
    priorMaxWidth100 >= 0 && priorMaxWidth100 < overrideIndex,
    "unscoped max-width: 100% must appear before the late md+ override",
  );
});