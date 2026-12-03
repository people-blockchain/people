"use client";

import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { uxCopy } from "@/lib/ux-copy";

type Variant = "route" | "global" | "notFound";

export function SiteErrorView({
  variant,
  reset,
}: {
  variant: Variant;
  reset?: () => void;
}) {
  const { lang } = useLanguage();
  const u = uxCopy[lang];
  const title =
    variant === "notFound"
      ? u.notFoundTitle
      : variant === "global"
        ? u.globalErrorTitle
        : u.errorPageTitle;
  const lead =
    variant === "notFound"
      ? u.notFoundLead
      : variant === "global"
        ? u.globalErrorLead
        : u.errorPageLead;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar />
      <main id="main" className="warm-page flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-neutral-500">{u.errorEyebrow}</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-4 max-w-md text-neutral-600">{lead}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {variant !== "notFound" && reset ? (
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-500"
            >
              {u.errorReload}
            </button>
          ) : null}
          <Link
            href="/"
            className="inline-flex rounded-md border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface-2"
          >
            {u.notFoundHome}
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}