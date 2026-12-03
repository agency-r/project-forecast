export const DEVNET_RPC = "https://api.devnet.solana.com";
export const PM_AMM_PROGRAM_ID = "GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y";
export const MUSDC_MINT = "3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ";
export const FAUCET_URL = "https://pm-amm-devnet.vercel.app/api/faucet";
export const USDC_DECIMALS = 6;

/**
 * Finalized devnet proof market from docs/solana-evidence.md.
 * Resolved YES (`winningSide = 1`). Test mUSDC, zero monetary value.
 */
export const PROOF_MARKET = "Ch9TEj2eXR254ZEqQpHse2nARAFwuq6iE9LPBiGTmLMH";

export function solanaRpcUrl(): string {
  return process.env.SOLANA_RPC_URL || process.env.NEXT_PUBLIC_SOLANA_RPC_URL || DEVNET_RPC;
}

export function programId(): string {
  return process.env.PM_AMM_PROGRAM_ID || process.env.NEXT_PUBLIC_PM_AMM_PROGRAM_ID || PM_AMM_PROGRAM_ID;
}

export function musdcMint(): string {
  return process.env.MUSDC_MINT || process.env.NEXT_PUBLIC_MUSDC_MINT || MUSDC_MINT;
}

/** Guardrail: the server only talks to a devnet RPC host. */
export function assertDevnetRpc(url: string): void {
  let hostname = "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") throw new Error("protocol");
    hostname = parsed.hostname;
  } catch {
    throw new Error("RPC URL is not a valid https URL.");
  }
  if (hostname.includes("mainnet")) throw new Error("Refusing a mainnet RPC.");
  const allowed =
    hostname === "api.devnet.solana.com" ||
    hostname.endsWith(".devnet.solana.com") ||
    (hostname.includes("devnet") && hostname.endsWith("helius-rpc.com"));
  if (!allowed) throw new Error("Server RPC is not a Solana devnet endpoint.");
}
