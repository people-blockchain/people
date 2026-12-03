import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SwapApp } from "@/components/swap/SwapApp";
import { swapCopy } from "@/lib/swap-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";
import { isCosmosEvmChain } from "@/lib/chain-mode";
import { handleEvmCompatGet } from "@/lib/evm/people-compat";
import { SSR_PREFETCH_BUDGET_MS, withTimeout } from "@/lib/ssr-prefetch";
import type { PoolRow } from "@/components/swap/EvmSwapApp";
import type { AssetInfo } from "@/lib/asset-amounts";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "swap", "/swap", swapCopy[lang].lead);
}

/**
 * Pools and the asset registry come from the same cached, batched on-chain scan the
 * `/api/evm/compat` route serves to the client (see `chain-catalog.ts`): reading it here too lets
 * the first paint already show real pools/tokens instead of waiting for the browser to mount,
 * fetch, and re-render.
 */
async function loadInitialSwapData(): Promise<{ pools: PoolRow[]; assets: AssetInfo[] }> {
  const empty = new URLSearchParams();
  const fallback = { status: 502, body: [] as unknown[] };
  const [poolsResult, assetsResult] = await Promise.all([
    withTimeout(handleEvmCompatGet("liquidity-pools", empty).catch(() => fallback), SSR_PREFETCH_BUDGET_MS, fallback),
    withTimeout(handleEvmCompatGet("assets", empty).catch(() => fallback), SSR_PREFETCH_BUDGET_MS, fallback),
  ]);
  return {
    pools: Array.isArray(poolsResult.body) ? (poolsResult.body as PoolRow[]) : [],
    assets: Array.isArray(assetsResult.body) ? (assetsResult.body as AssetInfo[]) : [],
  };
}

export default async function SwapPage() {
  const { pools, assets } = isCosmosEvmChain() ? await loadInitialSwapData() : { pools: [], assets: [] };
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <SwapApp initialPools={pools} initialAssets={assets} />
      </main>
      <Footer />
    </div>
  );
}
