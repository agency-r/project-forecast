/**
 * Server loader for the pm-AMM SDK.
 *
 * The package's ESM build does `import { BN } from "@anchor-lang/core"`, and that
 * named export does not exist when Node loads Anchor's CommonJS build. The CJS
 * SDK build (`require("@pm-amm/sdk")`) is the one that works in a Next server
 * and on Vercel.
 */
import { createRequire } from "node:module";
import { musdcMint, programId, solanaRpcUrl } from "./constants";
import { marketState, minOutput, quoteSwap } from "./pm-amm-helpers";

type SwapDirection = "usdcToYes" | "usdcToNo" | "yesToUsdc" | "noToUsdc" | "yesToNo" | "noToYes";

const require = createRequire(import.meta.url);
const { PmAmmClient } = require("@pm-amm/sdk") as {
  PmAmmClient: {
    readOnly: (connection: unknown, program: unknown, mint: unknown) => {
      fetchMarket: (pda: unknown) => Promise<Parameters<typeof marketState>[0] | null>;
    };
  };
};
const { Connection, PublicKey } = require("@solana/web3.js") as {
  Connection: new (url: string, commitment: string) => unknown;
  PublicKey: new (value: string) => unknown;
};

function readOnlyClient(rpc = solanaRpcUrl()) {
  const connection = new Connection(rpc, "confirmed");
  const client = PmAmmClient.readOnly(connection, new PublicKey(programId()), new PublicKey(musdcMint()));
  return client;
}

export async function readMarket(marketPda: string, rpc?: string) {
  const market = await readOnlyClient(rpc).fetchMarket(new PublicKey(marketPda));
  if (!market) throw new Error("Market account not found on devnet.");
  return marketState(market);
}

/** amountMicro is raw 6-decimal mUSDC. Resolved or expired markets return state and no quote. */
export async function quoteMarket(marketPda: string, direction: SwapDirection, amountMicro: number, rpc?: string) {
  const market = await readOnlyClient(rpc).fetchMarket(new PublicKey(marketPda));
  if (!market) throw new Error("Market account not found on devnet.");
  const state = marketState(market);
  if (state.resolved || state.expired) return { state, quote: null, minOut: null };
  const quote = quoteSwap(market, direction, amountMicro);
  return { state, quote, minOut: minOutput(quote) };
}
