import React from "react";
import { ImageResponse } from "next/og";
import { store } from "@/lib/api";
import { getReceipt } from "@/lib/domain";
import { AppError } from "@/lib/errors";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const db = await store();
  try {
    const receipt = await getReceipt(db, id, null);
    const outcome = receipt.outcome ? `Outcome ${receipt.outcome}` : "Pending";
    const points = receipt.points === null ? "Not scored" : `${receipt.points} points`;
    return new ImageResponse(card([
      "Project Forecast",
      receipt.question.title,
      `${receipt.call.percent}% YES`,
      `${outcome} · ${points}`,
      "Free-play receipt. Not a wager.",
    ]), { width: 1200, height: 630 });
  } catch (error) {
    const title = error instanceof AppError && error.code === "private" ? "Private receipt" : "Receipt unavailable";
    return new ImageResponse(card(["Project Forecast", title, "Nothing else is shown."]), { width: 1200, height: 630 });
  }
}

function card(lines: string[]) {
  return React.createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#F4F0E6",
        color: "#1C1915",
        padding: "72px",
        fontFamily: "Georgia, serif",
      },
    },
    React.createElement(
      "div",
      { style: { display: "flex", fontSize: 28, letterSpacing: 4, textTransform: "uppercase" } },
      lines[0],
    ),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 16 } },
      ...lines.slice(1).map((line, index) =>
        React.createElement(
          "div",
          {
            key: `${index}-${line}`,
            style: { display: "flex", fontSize: index === 0 ? 64 : 32, lineHeight: 1.15 },
          },
          line,
        ),
      ),
    ),
  );
}
