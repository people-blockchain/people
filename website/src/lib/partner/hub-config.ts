/**
 * Partner commission sync hub address: prefers PplCurveHubV2, optional legacy v1 when configured.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type PartnerHubVersion = "v1" | "v2";

export type PartnerHubConfig = {
  address: string;
  version: PartnerHubVersion;
};

const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

function validHubAddress(raw: string | undefined): string | null {
  const value = (raw ?? "").trim();
  if (!ADDRESS_RE.test(value)) return null;
  return value.toLowerCase();
}

function readMainnetSaleDeployment():
  | { chains?: Record<string, { v2?: { saleContract?: string }; saleContract?: string }> }
  | undefined {
  const candidates = [
    join(process.cwd(), "../contracts/deployments/ppl-sale-mainnet.json"),
    join(process.cwd(), "contracts/deployments/ppl-sale-mainnet.json"),
  ];
  for (const path of candidates) {
    if (!existsSync(path)) continue;
    try {
      return JSON.parse(readFileSync(path, "utf8")) as {
        chains?: Record<string, { v2?: { saleContract?: string }; saleContract?: string }>;
      };
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/** Injectable deployment snapshot for tests (defaults to live env + optional JSON path). */
export function resolvePartnerHubConfig(
  env: Record<string, string | undefined> = process.env,
  deployment?: { chains?: Record<string, { v2?: { saleContract?: string }; saleContract?: string }> },
): PartnerHubConfig | null {
  const fromFile = deployment ?? readMainnetSaleDeployment();
  const v2FromEnv = validHubAddress(env.NEXT_PUBLIC_PPL_V2_HUB_ADDRESS);
  if (v2FromEnv) return { address: v2FromEnv, version: "v2" };

  const v2FromDeployment = validHubAddress(fromFile?.chains?.["8453"]?.v2?.saleContract);
  if (v2FromDeployment) return { address: v2FromDeployment, version: "v2" };

  const v1Explicit =
    validHubAddress(env.SALE_PARTNER_CURVE_HUB_V1_ADDRESS) ??
    validHubAddress(env.NEXT_PUBLIC_SALE_HUB_ADDRESS);
  if (v1Explicit) return { address: v1Explicit, version: "v1" };

  return null;
}