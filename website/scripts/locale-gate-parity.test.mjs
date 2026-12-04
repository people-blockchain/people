/**
 * Gate locales (ru/zh/es): href paths and {{placeholders}} must match English.
 * Internal hrefs must resolve to an app route.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { listSurfaceIds, loadSurface, flattenStrings, STRICT_GATE_LANGS, LANGS } from "./surface-i18n-audit.mjs";
import { en } from "../src/lib/locales/en.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const appDir = join(root, "src/app");
const GATE = STRICT_GATE_LANGS;

function extractPlaceholders(s) {
  const out = new Set();
  for (const m of s.matchAll(/\{\{([^}]+)\}\}/g)) out.add(m[1].trim());
  return out;
}

function extractBracePlaceholders(s) {
  const out = new Set();
  for (const m of s.matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)) out.add(m[1]);
  return out;
}

function isHrefLike(path, value) {
  const v = value.trim();
  if (!v) return false;
  if (path.endsWith("href") || path.endsWith("Href") || path.includes(".href")) return true;
  if (/^\/[a-zA-Z0-9_./\-#:?=&%@]*$/.test(v) && !v.includes(" ")) return true;
  return false;
}

function collectAppRoutes(dir, base = "") {
  const routes = new Set();
  if (!existsSync(dir)) return routes;
  for (const name of readdirSync(dir)) {
    if (name === "api" || name.startsWith("_")) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (!st.isDirectory()) continue;
    const decoded = decodeURIComponent(name);
    const segment = decoded.startsWith("[") ? `[param]` : decoded;
    const next = `${base}/${segment}`.replace(/\/+/g, "/") || "/";
    if (existsSync(join(full, "page.tsx"))) routes.add(base === "" && segment ? `/${segment}` : next);
    for (const r of collectAppRoutes(full, next === "/" ? `/${segment}` : next)) routes.add(r);
  }
  return routes;
}

const APP_ROUTES = collectAppRoutes(appDir);

function hrefResolves(href) {
  const trimmed = href.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return true;
  const pathPart = trimmed.split("#")[0] || "/";
  if (APP_ROUTES.has(pathPart)) return true;
  for (const route of APP_ROUTES) {
    if (!route.includes("[param]")) continue;
    const pattern = new RegExp(`^${route.replace(/\[param\]/g, "[^/]+").replace(/\//g, "\\/")}$`);
    if (pattern.test(pathPart)) return true;
  }
  return false;
}

async function localeTable(lang) {
  return (await import(`../src/lib/locales/${lang}.ts`))[lang];
}

test("iterateSources includes legal surfaces", () => {
  assert.ok(listSurfaceIds().includes("legal"), "legal-en.json must be in surface ids");
});

async function iterateSurfaceLangs() {
  const sources = [];
  for (const surface of listSurfaceIds()) {
    const enSurf = loadSurface(surface, "en");
    if (!enSurf) continue;
    for (const lang of LANGS) {
      if (lang === "en") continue;
      const data = loadSurface(surface, lang);
      if (!data) continue;
      sources.push({ rel: `surfaces/${surface}-${lang}.json`, data, en: enSurf });
    }
  }
  return sources;
}

async function iterateSources() {
  const sources = [];
  for (const surface of listSurfaceIds()) {
    for (const lang of GATE) {
      const data = loadSurface(surface, lang);
      const enSurf = loadSurface(surface, "en");
      if (!data || !enSurf) continue;
      sources.push({ rel: `surfaces/${surface}-${lang}.json`, data, en: enSurf });
    }
  }
  for (const lang of GATE) {
    sources.push({ rel: `locales/${lang}.ts`, data: await localeTable(lang), en: en });
  }
  return sources;
}

test("gate locales: href and path values match English", async () => {
  const problems = [];
  for (const { rel, data, en: enData } of await iterateSources()) {
    const enMap = flattenStrings(enData);
    for (const [path, value] of flattenStrings(data)) {
      if (!isHrefLike(path, value)) continue;
      const enValue = enMap.get(path);
      if (enValue === undefined) continue;
      if (value.trim() !== enValue.trim()) {
        problems.push(`${rel} ${path}: ${JSON.stringify(value)} !== en ${JSON.stringify(enValue)}`);
      }
    }
  }
  assert.deepEqual(problems, [], problems.slice(0, 30).join("\n"));
});

test("gate locales: placeholder sets match English", async () => {
  const problems = [];
  for (const { rel, data, en: enData } of await iterateSources()) {
    const enMap = flattenStrings(enData);
    for (const [path, value] of flattenStrings(data)) {
      const enValue = enMap.get(path);
      if (enValue === undefined || typeof value !== "string") continue;
      const a = [...extractPlaceholders(value)].sort().join(",");
      const b = [...extractPlaceholders(enValue)].sort().join(",");
      if (a !== b) problems.push(`${rel} ${path}: {${a}} !== en {${b}}`);
    }
  }
  assert.deepEqual(problems, [], problems.slice(0, 30).join("\n"));
});

test("gate locales: internal hrefs resolve to app routes", async () => {
  const problems = [];
  const seen = new Set();
  for (const { rel, data } of await iterateSources()) {
    for (const [, value] of flattenStrings(data)) {
      if (!isHrefLike("", value)) continue;
      const v = value.trim();
      if (!v.startsWith("/") || v.startsWith("//") || seen.has(v)) continue;
      seen.add(v);
      const pathOnly = v.split("#")[0] || "/";
      if (!hrefResolves(pathOnly)) problems.push(`${rel}: unresolved href ${v}`);
    }
  }
  assert.deepEqual(problems, [], problems.join("\n"));
});

test("all surfaces: {placeholder} token names match English", async () => {
  const problems = [];
  for (const { rel, data, en: enData } of await iterateSurfaceLangs()) {
    const enMap = flattenStrings(enData);
    for (const [path, value] of flattenStrings(data)) {
      if (typeof value !== "string") continue;
      const enValue = enMap.get(path);
      if (enValue === undefined || typeof enValue !== "string") continue;
      const a = [...extractBracePlaceholders(value)].sort().join(",");
      const b = [...extractBracePlaceholders(enValue)].sort().join(",");
      if (a !== b) problems.push(`${rel} ${path}: {${a}} !== en {${b}}`);
    }
  }
  assert.deepEqual(problems, [], problems.slice(0, 40).join("\n"));
});