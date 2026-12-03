import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteChrome } from "@/components/SiteChrome";
import { WalletApp } from "@/components/wallet/WalletApp";
import { resolveNodeWebSocketUrl, resolvePublicChainId } from "@/lib/node-rpc";
import { walletCopy } from "@/lib/wallet-copy";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  const base = buildDocumentTitleMetadata(lang, "wallet", "/wallet", walletCopy[lang].lead);
  return { ...base, manifest: "/people-wallet.webmanifest" };
}

export default function WalletPage() {
  return (
    <SiteChrome>
      <Suspense fallback={null}>
        <WalletApp wsUrl={resolveNodeWebSocketUrl()} chainId={resolvePublicChainId()} nftTransfersEnabled={process.env.NFT_TRANSFERS_ENABLED === "1"} />
      </Suspense>
    </SiteChrome>
  );
}
