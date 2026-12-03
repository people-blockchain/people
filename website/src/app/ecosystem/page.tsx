import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { EcosystemDirectory } from "@/components/ecosystem/EcosystemDirectory";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return buildDocumentTitleMetadata(lang, "home", "/ecosystem");
}

export default function EcosystemPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <EcosystemDirectory />
      </main>
      <Footer />
    </div>
  );
}
