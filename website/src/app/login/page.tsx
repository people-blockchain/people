import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
import { SignedInRedirect } from "./SignedInRedirect";
import { isAuthConfigured, isGoogleConfigured, isResendConfigured } from "@/lib/partner/guards";
import { resolveRequestLang } from "@/lib/request-lang";
import { buildDocumentTitleMetadata } from "@/lib/route-metadata";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await resolveRequestLang();
  return {
    ...buildDocumentTitleMetadata(lang, "home", "/login"),
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; b64Params?: string; sessionId?: string }>;
}) {
  const params = await searchParams;
  return (
    <>
      <Suspense fallback={null}>
        <SignedInRedirect callbackUrl={params.callbackUrl} error={params.error} searchParams={params} />
      </Suspense>
      <LoginForm
        callbackUrl={params.callbackUrl ?? "/wallet"}
        errorCode={params.error}
        configured={isAuthConfigured()}
        googleEnabled={isGoogleConfigured()}
        magicEnabled={isResendConfigured()}
      />
    </>
  );
}
