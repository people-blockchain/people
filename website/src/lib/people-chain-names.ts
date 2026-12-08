/**
 * Public chain labels for wallets and chain configs.
 * Chain 97400 is PEOPLE mainnet — wallet `chainName` is just "PEOPLE" (no "Mainnet"),
 * like Bitcoin / Polygon. Never call it a testnet.
 * Chain 97401 is the public development network (internal copy may say testnet).
 */
export const PEOPLE_MAINNET_BETA_CHAIN_ID = 97400;
export const PEOPLE_DEVNET_CHAIN_ID = 97401;
export const BASE_MAINNET_CHAIN_ID = 8453;
export const BASE_SEPOLIA_CHAIN_ID = 84532;

/** Public JSON-RPC for PEOPLE mainnet (97400). */
export const PEOPLE_MAINNET_RPC_URL = "https://rpc.peopleblockchain.network";

export const PEOPLE_EVM_PATH = "m/44'/60'/0'/0/0";

/** Wallet-facing network name for `wallet_addEthereumChain` / chain lists. */
export function peopleChainPublicName(chainId: number): string {
  if (chainId === PEOPLE_MAINNET_BETA_CHAIN_ID) return "PEOPLE";
  if (chainId === PEOPLE_DEVNET_CHAIN_ID) return "PEOPLE";
  if (chainId === BASE_MAINNET_CHAIN_ID) return "Base";
  if (chainId === BASE_SEPOLIA_CHAIN_ID) return "Base Sepolia";
  return `Chain ${chainId}`;
}

export function peopleNativeCurrency(): { name: string; symbol: string; decimals: number } {
  return { name: "People", symbol: "PPL", decimals: 18 };
}

/** EIP-3085 params to add PEOPLE mainnet (97400) to an injected wallet. */
export function peopleMainnetAddEthereumChainParams(rpcUrl: string = PEOPLE_MAINNET_RPC_URL) {
  const currency = peopleNativeCurrency();
  return {
    chainId: `0x${PEOPLE_MAINNET_BETA_CHAIN_ID.toString(16)}`,
    chainName: peopleChainPublicName(PEOPLE_MAINNET_BETA_CHAIN_ID),
    nativeCurrency: currency,
    rpcUrls: [rpcUrl.replace(/\/$/, "")],
    blockExplorerUrls: ["https://www.peopleblockchain.network/explorer"],
  };
}

export const TURNKEY_EVM_CHAIN_IDS = [
  PEOPLE_MAINNET_BETA_CHAIN_ID,
  PEOPLE_DEVNET_CHAIN_ID,
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
] as const;

export const TURNKEY_ETHEREUM_ACCOUNT = {
  curve: "CURVE_SECP256K1" as const,
  pathFormat: "PATH_FORMAT_BIP32" as const,
  path: PEOPLE_EVM_PATH,
  addressFormat: "ADDRESS_FORMAT_ETHEREUM" as const,
};
