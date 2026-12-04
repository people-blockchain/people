"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useLanguage } from "@/context/LanguageContext";
import { partnerCopy } from "@/lib/partner/copy";
import { signInAgreementAfterPrefix, signInAgreementAndGap } from "@/lib/partner/sign-in-agreement";
import { walletUxCopy } from "@/lib/wallet-ux-copy";
import { isWeb3AuthActive } from "@/lib/web3auth-config";
import { isCloudWalletEnabled } from "@/lib/cloud-wallet";
import { isTurnkeyWalletProvider } from "@/lib/wallet-provider-flag";
import { WalletCloudSignIn } from "./WalletCloudSignIn";
import { WalletTurnkeySignIn } from "./WalletTurnkeySignIn";

const WalletWeb3AuthSignIn = dynamic(
  () => import("./WalletWeb3AuthSignIn").then((m) => m.WalletWeb3AuthSignIn),
  { ssr: false },
);

export function UnifiedWalletAuthPanel({
  onConnected,
  autoConnect = false,
  showAgreement = false,
  showExplainer = true,
  onOpenImport,
}: {
  onConnected?: () => void;
  autoConnect?: boolean;
  showAgreement?: boolean;
  showExplainer?: boolean;
  onOpenImport?: () => void;
}) {
  const { lang } = useLanguage();
  const c = walletUxCopy(lang);
  const t = partnerCopy[lang];
  const mpcActive = isWeb3AuthActive();
  const cloudActive = isCloudWalletEnabled();
  const turnkeyActive = isTurnkeyWalletProvider();
  const explainer = mpcActive ? c.modalExplainerMpc : c.modalExplainer;

  return (
    <div className="space-y-4" data-testid="unified-wallet-auth">
      {showExplainer && (mpcActive || cloudActive || turnkeyActive) ? (
        <p className="text-sm leading-relaxed text-ink-2" data-testid="wallet-modal-explainer">
          {explainer}
        </p>
      ) : null}
      {turnkeyActive ? (
        <>
          {mpcActive ? (
            <WalletWeb3AuthSignIn skipVault onConnected={onConnected} autoConnect={autoConnect} onOpenImport={onOpenImport} />
          ) : (
            <WalletCloudSignIn skipVault onConnected={onConnected} autoConnect={autoConnect} onOpenImport={onOpenImport} />
          )}
          <WalletTurnkeySignIn onConnected={onConnected} autoConnect={autoConnect} />
        </>
      ) : mpcActive ? (
        <WalletWeb3AuthSignIn onConnected={onConnected} autoConnect={autoConnect} onOpenImport={onOpenImport} />
      ) : cloudActive ? (
        <WalletCloudSignIn onConnected={onConnected} autoConnect={autoConnect} onOpenImport={onOpenImport} />
      ) : null}
      {showAgreement ? (
        <p className="text-center text-xs leading-relaxed text-ink-3">
          {t.signInAgreementBefore}{" "}
          <Link href="/terms" className="text-brand hover:underline">
            {t.signInTermsLink}
          </Link>{" "}
          {t.signInAgreementAnd}
          {signInAgreementAndGap(t.signInAgreementAnd) ? " " : null}
          <Link href="/privacy" className="text-brand hover:underline">
            {t.signInPrivacyLink}
          </Link>
          {signInAgreementAfterPrefix(t.signInAgreementAfter)}
          {t.signInAgreementAfter}
        </p>
      ) : null}
    </div>
  );
}
