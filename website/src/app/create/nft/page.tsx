import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FactoryWizard } from "@/components/factory/FactoryWizard";
import { factoryCopy } from "@/lib/factory-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  const copy = factoryCopy[lang];
  return buildDocumentTitleMetadata(lang, "createNft", "/create/nft", copy.nft.lead);
}

export default function CreateNftPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <FactoryWizard kind="nft" />
      </main>
      <Footer />
    </div>
  );
}