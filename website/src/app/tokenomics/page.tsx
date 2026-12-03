import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TokenomicsPage } from "@/components/tokenomics/TokenomicsPage";
import { tokenomicsCopy } from "@/lib/tokenomics-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "tokenomics", "/tokenomics", tokenomicsCopy[lang].lead);
}

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <TokenomicsPage />
      </main>
      <Footer />
    </div>
  );
}
