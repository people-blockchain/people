import type { Language } from "@/lib/preferences";
import { FEE_SPLIT_PLAIN } from "./fee-split-public";
import feesAr from "./locales/surfaces/fees-ar.json" with { type: "json" };
import feesDe from "./locales/surfaces/fees-de.json" with { type: "json" };
import feesEs from "./locales/surfaces/fees-es.json" with { type: "json" };
import feesFr from "./locales/surfaces/fees-fr.json" with { type: "json" };
import feesId from "./locales/surfaces/fees-id.json" with { type: "json" };
import feesIt from "./locales/surfaces/fees-it.json" with { type: "json" };
import feesPt from "./locales/surfaces/fees-pt.json" with { type: "json" };
import feesTr from "./locales/surfaces/fees-tr.json" with { type: "json" };
import feesVi from "./locales/surfaces/fees-vi.json" with { type: "json" };
import feesZh from "./locales/surfaces/fees-zh.json" with { type: "json" };
import feesRu from "./locales/surfaces/fees-ru.json" with { type: "json" };
import { resolveLocaleCopy } from "./locale-strict";
import { formatPplExact } from "@/lib/asset-amounts";
import {
  APPROVED_CONTRACT_GAS_PRICE_WEI,
  DEFAULT_NFT_MINT_FEE_WEI,
  DEFAULT_TOKEN_CREATE_FEE_WEI,
  DEFAULT_TRANSFER_FEE_WEI,
  TYPICAL_CONTRACT_DEPLOY_FEE_WEI,
} from "@/lib/factory-fees";

export type FeesCopyContent = {
  tag: string;
  title: string;
  lead: string;
  approvedNote: string;
  table: { operation: string; amount: string; note: string }[];
  contractNote: string;
  modelANote: string;
  payOptionsNote: string;
  stableFeeNetworkNote: string;
  growthReferralTitle: string;
  growthReferralBody: string;
  tableColOperation: string;
  tableColTariff: string;
  tableColNote: string;
  createContractLink: string;
};

const baseFeesCopy: Record<string, FeesCopyContent> = {
  en: {
    tag: "FEES & PRICING",
    title: "Public PPL tariffs",
    lead:
      "What common actions on PEOPLE Blockchain cost. Every fee is paid in PPL, the network's own coin.",
    approvedNote:
      "These are the prices the site uses today. The wallet always shows the exact fee before you sign.",
    table: [
      {
        operation: "Ordinary transfer",
        amount: `${formatPplExact(DEFAULT_TRANSFER_FEE_WEI)} PPL`,
        note: "Sending PPL or a token to someone",
      },
      {
        operation: "Token create (minimum)",
        amount: `${formatPplExact(DEFAULT_TOKEN_CREATE_FEE_WEI)} PPL`,
        note: "Launching your own token",
      },
      {
        operation: "NFT mint (minimum)",
        amount: `${formatPplExact(DEFAULT_NFT_MINT_FEE_WEI)} PPL`,
        note: "Creating one NFT",
      },
      {
        operation: "Contract gas price",
        amount: `${formatPplExact(APPROVED_CONTRACT_GAS_PRICE_WEI)} PPL per gas unit`,
        note: "Paid in advance when you publish or use a contract",
      },
      {
        operation: "Typical contract deploy (estimate)",
        amount: `~${formatPplExact(TYPICAL_CONTRACT_DEPLOY_FEE_WEI)} PPL`,
        note: "A simple token contract (about 1,200,000 gas units)",
      },
    ],
    contractNote:
      "The exact cost depends on how large the contract is. You choose a gas limit before signing; gas you don't use is not returned.",
    modelANote: FEE_SPLIT_PLAIN.en,
    payOptionsNote:
      "Token and NFT creation fees can be paid in PPL, or in a supported testnet stablecoin (tUSDC/tUSDT) through the StableFeeGateway contract — your choice. 100% of token and NFT launch fees (USDC/USDT) go to public PPL buybacks; bought-back PPL is then split 30/25/20/10/15 by the treasury multisig, same as every other buyback. 30% of network fees go to public PPL buybacks (treasury 20% + liquidity 10%); the remaining 70% go to validators (30%), the community pool (25%) and the Growth Pool (15%) — and it all ultimately goes back to participants. The approved policy is 1.00 USD to launch a token and 2.00 USD to mint an NFT, payable in USDC/USDT or in PPL at a 20% TWAP discount. What is deployed today is narrower than that policy: the factory charges a fixed PPL amount (see the table above) and the StableFeeGateway charges a fixed owner-approved USD amount (1.00 USD / 2.00 USD). The PPL TWAP-discount path is approved but not deployed. Gas is always paid in PPL.",
    stableFeeNetworkNote:
      "Paying network fees in a stablecoin works on the PEOPLE network only. This is separate from buying PPL in the sale (see /buy).",
    growthReferralTitle: "Growth referral (L1 / L2)",
    growthReferralBody:
      "15% of eligible protocol fees fund the Growth Pool. When Growth rewards settle, two paid referral lines share that budget: L1 at 70% and L2 at 30%. This is separate from the token's own community share and from ordinary fee routing to validators and the Community Pool.",
    tableColOperation: "Operation",
    tableColTariff: "Tariff",
    tableColNote: "Note",
    createContractLink: "Create a contract",
  },
  ru: feesRu as FeesCopyContent,
  es: feesEs as FeesCopyContent,
  pt: feesPt as FeesCopyContent,
  fr: feesFr as FeesCopyContent,
  de: feesDe as FeesCopyContent,
  it: feesIt as FeesCopyContent,
  tr: feesTr as FeesCopyContent,
  vi: feesVi as FeesCopyContent,
  id: feesId as FeesCopyContent,
  zh: feesZh as FeesCopyContent,
  ar: feesAr as FeesCopyContent,
};

export const feesCopy: Record<Language, FeesCopyContent> = new Proxy(
  baseFeesCopy as unknown as Record<Language, FeesCopyContent>,
  {
    get: (target, prop: string) =>
      resolveLocaleCopy("fees", prop as Language, baseFeesCopy as Record<Language, FeesCopyContent>),
  }
);
