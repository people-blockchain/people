import type { Language } from "@/lib/preferences";
import { withSocialLoginCopy } from "@/lib/social-login";
import { withCloudWalletCopy } from "@/lib/cloud-wallet";
import walletAr from "./locales/surfaces/wallet-ar.json" with { type: "json" };
import walletDe from "./locales/surfaces/wallet-de.json" with { type: "json" };
import walletEs from "./locales/surfaces/wallet-es.json" with { type: "json" };
import walletFr from "./locales/surfaces/wallet-fr.json" with { type: "json" };
import walletId from "./locales/surfaces/wallet-id.json" with { type: "json" };
import walletIt from "./locales/surfaces/wallet-it.json" with { type: "json" };
import walletPt from "./locales/surfaces/wallet-pt.json" with { type: "json" };
import walletTr from "./locales/surfaces/wallet-tr.json" with { type: "json" };
import walletVi from "./locales/surfaces/wallet-vi.json" with { type: "json" };
import walletZh from "./locales/surfaces/wallet-zh.json" with { type: "json" };
import walletRu from "./locales/surfaces/wallet-ru.json" with { type: "json" };
import { resolveLocaleCopy } from "./locale-strict";

export type WalletCopyContent = {
  title: string;
  lead: string;
  create: string;
  import: string;
  unlock: string;
  lock: string;
  password: string;
  passwordConfirm: string;
  passwordHint: string;
  writeDown: string;
  wroteDown: string;
  confirmWords: string;
  wordN: string;
  continue: string;
  back: string;
  mnemonic: string;
  privateKey: string;
  importHint: string;
  importAddress: string;
  importInvalidKey: string;
  receive: string;
  send: string;
  amount: string;
  to: string;
  fee: string;
  copyAddress: string;
  copied: string;
  exportKey: string;
  exportSeed: string;
  forget: string;
  locked: string;
  noWallets: string;
  ppl: string;
  tokens: string;
  nfts: string;
  nonce: string;
  explorer: string;
  factory: string;
  submitted: string;
  error: string;
  networkUnavailable: string;
  networkChecking: string;
  testnet: string;
  minPassword: string;
  faucet: string;
  faucetHint: string;
  faucetOk: string;
  faucetExternalLink: string;
  createdConnected: string;
  registrationPending: string;
  signInHeading: string;
  signInGoogle: string;
  signInMagicCta: string;
  signInMagicCtaCloud?: string;
  signInEmailLabel: string;
  signInEmailPlaceholder: string;
  signInDivider: string;
  signInOpening: string;
  signInUnavailable: string;
  signingIn: string;
  cloudExportHint: string;
  cloudDisconnect: string;
};

const baseWalletCopy: Record<string, WalletCopyContent> = {
  en: {
    title: "PEOPLE Wallet",
    // Social (preserved): "...Signing in with Google or email creates a cloud wallet..."
    lead: "Browser wallet: non-custodial. Keys are created in this browser, encrypted with your password, and never sent to our servers. Keys for a seed-phrase wallet stay on this device. Cloud email wallets are disabled for new sign-ins.",
    create: "Create a new wallet",
    import: "Import wallet",
    unlock: "Unlock",
    lock: "Lock",
    password: "Password",
    passwordConfirm: "Confirm password",
    passwordHint: "This password stays on this device. We cannot recover it.",
    writeDown: "Write these 12 words on paper. Anyone with them can spend your PPL.",
    wroteDown: "I wrote the phrase down",
    confirmWords: "Type the requested words to confirm you saved the phrase.",
    wordN: "Word",
    continue: "Continue",
    back: "Back",
    mnemonic: "12-word phrase",
    privateKey: "Private key (64 hex)",
    importHint: "Paste a 12-word phrase or a 64-character hex key. Both stay on this device.",
    importAddress: "Address this key controls",
    importInvalidKey: "Enter a 12-word phrase or a 64-character hex private key.",
    receive: "Receive",
    send: "Send PPL",
    amount: "Amount",
    to: "To address",
    fee: "Network fee",
    copyAddress: "Copy address",
    copied: "Copied",
    exportKey: "Show private key",
    exportSeed: "Show seed phrase",
    forget: "Remove from this browser",
    locked: "Unlock to send, create tokens, or export keys.",
    noWallets: "No wallet on this device yet.",
    ppl: "PPL",
    tokens: "Tokens",
    nfts: "NFTs",
    nonce: "Nonce",
    explorer: "View on explorer",
    factory: "Create a token or NFT",
    submitted: "Transaction accepted by the node.",
    error: "Could not complete",
    networkUnavailable: "Network temporarily unavailable",
    networkChecking: "Connecting…",
    testnet: "PEOPLE Mainnet Beta",
    minPassword: "Use at least 8 characters.",
    faucet: "Get Mainnet Beta PPL",
    faucetHint: "Mainnet Beta faucet only — no real value. Rate-limited.",
    faucetOk: "Mainnet Beta PPL sent to this address.",
    faucetExternalLink: "PEOPLE Blockchain Mainnet Beta · PPL · 97401 ↗",
    createdConnected: "Wallet created and connected to the network.",
    registrationPending: "Connecting to the network — we will retry automatically.",
    // Social (preserved): "Sign in with Google or email" / "Continue with Google"
    // Cloud (preserved): signInMagicCtaCloud = "Continue with email"
    signInHeading: "Open your wallet",
    signInGoogle: "Continue",
    signInMagicCta: "Continue",
    signInMagicCtaCloud: "Continue with email",
    signInEmailLabel: "Email",
    signInEmailPlaceholder: "you@example.com",
    signInDivider: "Or use a password on this device",
    signInOpening: "Opening your PEOPLE Wallet…",
    signInUnavailable: "Account wallet sign-in is not available on this deployment.",
    signingIn: "Signing in…",
    cloudExportHint:
      "Your key is stored encrypted on PEOPLE servers so you can restore it by signing in. PEOPLE's infrastructure is able to decrypt it. For full self-custody, use a browser wallet or an external wallet. Export the private key only if you need a backup outside PEOPLE.",
    cloudDisconnect: "Disconnect",
  },
  ru: walletRu as WalletCopyContent,
  es: walletEs as WalletCopyContent,
  pt: walletPt as WalletCopyContent,
  fr: walletFr as WalletCopyContent,
  de: walletDe as WalletCopyContent,
  it: walletIt as WalletCopyContent,
  tr: walletTr as WalletCopyContent,
  vi: walletVi as WalletCopyContent,
  id: walletId as WalletCopyContent,
  zh: walletZh as WalletCopyContent,
  ar: walletAr as WalletCopyContent,
};

export const walletCopy: Record<Language, WalletCopyContent> = new Proxy(
  baseWalletCopy as unknown as Record<Language, WalletCopyContent>,
  {
    get: (target, prop: string) =>
      withCloudWalletCopy(withSocialLoginCopy(resolveLocaleCopy("wallet", prop as Language, baseWalletCopy as Record<Language, WalletCopyContent>))),
  }
);
