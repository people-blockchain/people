import type { Metadata } from "next";
import { SiteChrome } from "@/components/SiteChrome";
import { BlocksList, type BlockRow } from "@/components/explorer/BlocksList";
import { explorerCopy } from "@/lib/explorer-copy";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";
import { isCosmosEvmChain } from "@/lib/chain-mode";
import { handleEvmCompatGet } from "@/lib/evm/people-compat";
import { SSR_PREFETCH_BUDGET_MS, withTimeout } from "@/lib/ssr-prefetch";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "explorer", "/explorer/blocks", explorerCopy[lang].lead);
}

/**
 * The list is served by the same cached, batched on-chain read the `/api/evm/compat` route hands
 * the browser (`blocks?limit=50`): reading it here too lets the first paint show real blocks
 * instead of a skeleton that lasts until hydration finishes. The client still refreshes every
 * 12 s, so a stale prefetch corrects itself.
 */
async function loadInitialBlocks(): Promise<BlockRow[]> {
  const params = new URLSearchParams("limit=50");
  const fallback = { status: 502, body: [] as unknown[] };
  const result = await withTimeout(
    handleEvmCompatGet("blocks", params).catch(() => fallback),
    SSR_PREFETCH_BUDGET_MS,
    fallback
  );
  return Array.isArray(result.body) ? (result.body as BlockRow[]) : [];
}

export default async function BlocksPage() {
  const blocks = isCosmosEvmChain() ? await loadInitialBlocks() : [];
  return (
    <SiteChrome>
      <BlocksList initialBlocks={blocks} />
    </SiteChrome>
  );
}
