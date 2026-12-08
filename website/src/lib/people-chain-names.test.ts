import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { peopleChainPublicName, PEOPLE_MAINNET_BETA_CHAIN_ID, PEOPLE_DEVNET_CHAIN_ID } from "./people-chain-names.ts";

describe("peopleChainPublicName", () => {
  it("labels 97400 as PEOPLE (wallet name, no Mainnet) and never as a testnet", () => {
    const name = peopleChainPublicName(PEOPLE_MAINNET_BETA_CHAIN_ID);
    assert.equal(name, "PEOPLE");
    assert.equal(/testnet/i.test(name), false);
    assert.equal(/mainnet/i.test(name), false);
  });

  it("labels 97401 PEOPLE without calling it Mainnet Beta", () => {
    assert.equal(peopleChainPublicName(PEOPLE_DEVNET_CHAIN_ID), "PEOPLE");
  });
});
