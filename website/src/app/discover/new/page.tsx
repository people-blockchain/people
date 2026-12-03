import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DiscoverCreateForm } from "@/components/discover/DiscoverCreateForm";
import { discoverCopy } from "@/lib/discover-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return { ...buildDocumentTitleMetadata(lang, "home", "/discover/new", discoverCopy[lang].lead), robots: { index: false, follow: true } };
}

export default function DiscoverNewPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <DiscoverCreateForm />
      </main>
      <Footer />
    </div>
  );
}
