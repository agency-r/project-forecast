/**
 * On-chain markets documented as ">= 300 s" still fail when
 * endTs - blockTime is exactly 300: InvalidDuration (6012).
 * 330 is 301 seconds plus a clock-skew buffer. See docs/verification.md.
 */
export const MIN_MARKET_DURATION_SECS = 330;

export function assertMarketDuration(durationSecs: number): number {
  if (!Number.isInteger(durationSecs) || durationSecs < MIN_MARKET_DURATION_SECS) {
    throw new Error(
      `durationSecs must be an integer >= ${MIN_MARKET_DURATION_SECS}. durationSecs 300 is rejected on-chain as InvalidDuration (6012); 330 keeps endTs above that strict minimum after clock skew.`,
    );
  }
  return durationSecs;
}

type MarketCreator = {
  send: {
    createMarket: (input: {
      name: string;
      durationSecs: number;
      initialPriceBps?: number;
      depositUsdc?: number;
    }) => Promise<{ marketId: number; marketPda: string; signature: string }>;
  };
};

/** Creates a devnet market. depositUsdc is human mUSDC. durationSecs is validated before any RPC. */
export async function createDevnetMarket(
  client: MarketCreator,
  input: { name: string; durationSecs: number; initialPriceBps?: number; depositUsdc?: number },
) {
  const durationSecs = assertMarketDuration(input.durationSecs);
  return client.send.createMarket({ ...input, durationSecs });
}
