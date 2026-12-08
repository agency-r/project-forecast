import { handle } from "@/lib/api";
import { AppError } from "@/lib/errors";

export const GET = handle(async (req) => {
  const url = new URL(req.url);
  const market = url.searchParams.get("market");
  if (!market) throw new AppError(400, "market", "A devnet market address is required.");
  const direction = url.searchParams.get("direction");
  const amount = Number(url.searchParams.get("amount") ?? "0");
  try {
    const { readMarket, quoteMarket } = await import("@/lib/solana/pm-amm-server");
    if (direction && amount > 0) {
      const quoted = await quoteMarket(market, direction as "usdcToYes" | "usdcToNo", Math.round(amount));
      return Response.json({
        cluster: "devnet",
        note: "pm-AMM devnet quote in test mUSDC. It has no monetary value and does not change Forecast points.",
        price: quoted.state.price,
        resolved: quoted.state.resolved,
        winner: quoted.state.winner,
        secondsLeft: quoted.state.secondsLeft,
        quote: quoted.quote,
        minOut: quoted.minOut,
      });
    }
    const state = await readMarket(market);
    return Response.json({
      cluster: "devnet",
      note: "pm-AMM devnet reference probability. Test collateral has no monetary value. This is not your forecast.",
      price: state.price,
      resolved: state.resolved,
      winner: state.winner,
      secondsLeft: state.secondsLeft,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Devnet reference is unavailable.";
    throw new AppError(503, "rpc", message);
  }
});
