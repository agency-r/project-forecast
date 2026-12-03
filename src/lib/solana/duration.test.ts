import { describe, expect, it } from "vitest";
import { assertMarketDuration, createDevnetMarket, MIN_MARKET_DURATION_SECS } from "./duration";

describe("market duration", () => {
  it("rejects durationSecs 300 (InvalidDuration 6012) and requires 330", () => {
    expect(MIN_MARKET_DURATION_SECS).toBe(330);
    expect(() => assertMarketDuration(300)).toThrow(/6012/);
    expect(() => assertMarketDuration(301)).toThrow(/330/);
    expect(() => assertMarketDuration(329)).toThrow(/330/);
    expect(() => assertMarketDuration(329.9)).toThrow();
    expect(assertMarketDuration(330)).toBe(330);
    expect(assertMarketDuration(3600)).toBe(3600);
  });

  it("does not call createMarket unless durationSecs is at least 330", async () => {
    const seen: number[] = [];
    const client = {
      send: {
        createMarket: async (input: { name: string; durationSecs: number; depositUsdc?: number }) => {
          seen.push(input.durationSecs);
          return { marketId: 1, marketPda: "pda", signature: "sig" };
        },
      },
    };
    await expect(
      createDevnetMarket(client, { name: "too short", durationSecs: 300, depositUsdc: 50 }),
    ).rejects.toThrow(/6012/);
    expect(seen).toEqual([]);
    const created = await createDevnetMarket(client, {
      name: "PF Verification Market - Devnet E2E",
      durationSecs: 330,
      initialPriceBps: 5000,
      depositUsdc: 50,
    });
    expect(created.signature).toBe("sig");
    expect(seen).toEqual([330]);
  });
});
