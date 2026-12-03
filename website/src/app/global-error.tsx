"use client";

import { SiteErrorView } from "@/components/SiteErrorView";
import { LanguageProvider } from "@/context/LanguageContext";
import "../globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="bg-canvas text-ink antialiased">
        <LanguageProvider>
          <SiteErrorView variant="global" reset={reset} />
        </LanguageProvider>
      </body>
    </html>
  );
}