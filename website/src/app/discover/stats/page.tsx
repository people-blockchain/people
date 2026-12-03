import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DiscoverStatsPanel } from "@/components/discover/DiscoverStatsPanel";
import { discoverCopy } from "@/lib/discover-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return {
    ...buildDocumentTitleMetadata(lang, "home", "/discover/stats", discoverCopy[lang].stats.title),
    robots: { index: false, follow: false },
  };
}

export default function DiscoverStatsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <DiscoverStatsPanel />
      </main>
      <Footer />
    </div>
  );
}
