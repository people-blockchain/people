import assert from "node:assert/strict";
import { test } from "node:test";
import { resolvePartnerHubConfig } from "./hub-config.ts";

const V2 = "0x1111111111111111111111111111111111111111";
const V1 = "0x84388772788B7a383Dc2a0bDCd655D15A8279DC8";

test("resolvePartnerHubConfig prefers v2 env address", () => {
  const cfg = resolvePartnerHubConfig({ NEXT_PUBLIC_PPL_V2_HUB_ADDRESS: V2 });
  assert.deepEqual(cfg, { address: V2.toLowerCase(), version: "v2" });
});

test("resolvePartnerHubConfig uses deployment v2 when env unset", () => {
  const cfg = resolvePartnerHubConfig({}, { chains: { "8453": { v2: { saleContract: V2 } } } });
  assert.deepEqual(cfg, { address: V2.toLowerCase(), version: "v2" });
});

test("resolvePartnerHubConfig uses explicit v1 only when configured", () => {
  assert.equal(resolvePartnerHubConfig({}), null);
  const cfg = resolvePartnerHubConfig({ SALE_PARTNER_CURVE_HUB_V1_ADDRESS: V1 });
  assert.deepEqual(cfg, { address: V1.toLowerCase(), version: "v1" });
});