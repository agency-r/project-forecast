/**
 * Devnet pm-AMM adapter.
 *
 * Wraps @pm-amm/sdk and the sponsor helpers (quoteSwap, minOutput, marketState,
 * fetchMarkets) so quotes include accrued L_eff and the 2% fee.
 *
 * Units: send.swap and send.redeemPair take raw 6-decimal amounts.
 * send.createMarket takes human mUSDC. This module's quoteMarket takes raw units.
 * Collateral is devnet mUSDC. It has no monetary value.
 *
 * Duration: the kit documents markets as ">= 300 s", but a create with
 * durationSecs 300 lands endTs - blockTime === 300 and fails
 * InvalidDuration (6012). createDevnetMarket requires an integer >= 330
 * (301s floor plus clock-skew buffer). See docs/verification.md.
 */
import { AnchorProvider } from "@anchor-lang/core";
import { PmAmmClient, type SwapDirection } from "@pm-amm/sdk";
import { Connection, PublicKey, type Transaction, type VersionedTransaction } from "@solana/web3.js";
import { musdcMint, programId, solanaRpcUrl } from "./constants";
import { assertMarketDuration, createDevnetMarket, MIN_MARKET_DURATION_SECS } from "./duration";
import { fetchMarkets, marketState, minOutput, quoteSwap } from "./pm-amm-helpers";

export { fetchMarkets, marketState, minOutput, quoteSwap };
export { assertMarketDuration, createDevnetMarket, MIN_MARKET_DURATION_SECS };
export type { SwapDirection };

export interface SigningWallet {
  publicKey: PublicKey;
  signTransaction<T extends Transaction | VersionedTransaction>(tx: T): Promise<T>;
  signAllTransactions<T extends Transaction | VersionedTransaction>(txs: T[]): Promise<T[]>;
}

export function readOnlyClient(rpc = solanaRpcUrl()) {
  const connection = new Connection(rpc, "confirmed");
  const client = PmAmmClient.readOnly(connection, new PublicKey(programId()), new PublicKey(musdcMint()));
  return { connection, client };
}

export async function readMarket(marketPda: string, rpc?: string) {
  const { client } = readOnlyClient(rpc);
  const [market] = await fetchMarkets(client, [new PublicKey(marketPda)]);
  if (!market) throw new Error("Market account not found on devnet.");
  return marketState(market);
}

/** amountMicro is raw 6-decimal mUSDC (5_000_000 = 5 mUSDC). */
export async function quoteMarket(marketPda: string, direction: SwapDirection, amountMicro: number, rpc?: string) {
  const { client } = readOnlyClient(rpc);
  const [market] = await fetchMarkets(client, [new PublicKey(marketPda)]);
  if (!market) throw new Error("Market account not found on devnet.");
  const state = marketState(market);
  if (state.resolved || state.expired) return { state, quote: null, minOut: null };
  const quote = quoteSwap(market, direction, amountMicro);
  return { state, quote, minOut: minOutput(quote) };
}

export function clientFromWallet(connection: Connection, wallet: SigningWallet) {
  const provider = new AnchorProvider(connection, wallet, { commitment: "confirmed" });
  return PmAmmClient.fromProvider(provider, new PublicKey(programId()), new PublicKey(musdcMint()));
}
