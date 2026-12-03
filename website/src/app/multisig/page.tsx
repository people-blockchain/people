import type { Metadata } from "next";

export const dynamic = "force-dynamic";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MultisigPanel } from "@/components/multisig/MultisigPanel";
import { getMultisigCopy } from "@/lib/multisig-copy";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return { ...buildDocumentTitleMetadata(lang, "home", "/multisig"), robots: { index: false } };
}

export default async function MultisigPage() {
  const lang = await resolveRequestLang();
  const copy = getMultisigCopy(lang);
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex-1">
        <MultisigPanel copy={copy} />
      </main>
      <Footer />
    </div>
  );
}
