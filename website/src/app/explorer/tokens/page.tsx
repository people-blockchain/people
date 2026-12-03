import type { Metadata } from "next";
import { SiteChrome } from "@/components/SiteChrome";
import { TokenList, type PoolRow, type TokenRow } from "@/components/explorer/ExplorerLists";
import { explorerCopy } from "@/lib/explorer-copy";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";
import { isCosmosEvmChain } from "@/lib/chain-mode";
import { handleEvmCompatGet } from "@/lib/evm/people-compat";
import { SSR_PREFETCH_BUDGET_MS, withTimeout } from "@/lib/ssr-prefetch";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "explorer", "/explorer/tokens", explorerCopy[lang].lead);
}

/**
 * The token list is served by the same cached, batched on-chain scan the `/api/evm/compat` route
 * hands the browser (see `chain-catalog.ts`): reading it here too lets the first paint show real
 * tokens and pool reserves instead of a skeleton that lasts until hydration finishes.
 */
async function loadInitialTokenData(): Promise<{ assets: TokenRow[]; pools: PoolRow[] }> {
  const empty = new URLSearchParams();
  const fallback = { status: 502, body: [] as unknown[] };
  const [assetsResult, poolsResult] = await Promise.all([
    withTimeout(handleEvmCompatGet("assets", empty).catch(() => fallback), SSR_PREFETCH_BUDGET_MS, fallback),
    withTimeout(handleEvmCompatGet("liquidity-pools", empty).catch(() => fallback), SSR_PREFETCH_BUDGET_MS, fallback),
  ]);
  return {
    assets: Array.isArray(assetsResult.body) ? (assetsResult.body as TokenRow[]) : [],
    pools: Array.isArray(poolsResult.body) ? (poolsResult.body as PoolRow[]) : [],
  };
}

export default async function TokensPage() {
  const { assets, pools } = isCosmosEvmChain() ? await loadInitialTokenData() : { assets: [], pools: [] };
  return (
    <SiteChrome>
      <TokenList initialAssets={assets} initialPools={pools} />
    </SiteChrome>
  );
}
