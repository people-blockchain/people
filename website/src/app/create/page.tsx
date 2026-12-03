import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FactoryHub } from "@/components/factory/FactoryHub";
import { factoryCopy } from "@/lib/factory-content";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  const copy = factoryCopy[lang];
  return buildDocumentTitleMetadata(lang, "create", "/create", copy.hub.subtitle);
}

export default function CreatePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <FactoryHub />
      </main>
      <Footer />
    </div>
  );
}