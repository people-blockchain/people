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
  // Empty deployment snapshot — do not read the live ppl-sale-mainnet.json (v2 is filled there).
  assert.equal(resolvePartnerHubConfig({}, { chains: {} }), null);
  const cfg = resolvePartnerHubConfig({ SALE_PARTNER_CURVE_HUB_V1_ADDRESS: V1 }, { chains: {} });
  assert.deepEqual(cfg, { address: V1.toLowerCase(), version: "v1" });
});

test("resolvePartnerHubConfig reads v2 from ppl-sale-mainnet.json when env unset", () => {
  const cfg = resolvePartnerHubConfig({});
  assert.equal(cfg?.version, "v2");
  assert.equal(cfg?.address, "0x5d145a4ebf689466acafd2e536669659e46524f8");
});