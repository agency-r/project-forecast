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
    return new ImageResponse(
      card(receipt.question.title, `${receipt.call.percent}% YES`, `${outcome} · ${points}`, false),
      { width: 1200, height: 630 },
    );
  } catch (error) {
    const title = error instanceof AppError && error.code === "private" ? "Private receipt" : "Receipt unavailable";
    return new ImageResponse(card(title, "Nothing else is shown.", "Free forecast. Not on-chain.", true), {
      width: 1200,
      height: 630,
    });
  }
}

function card(title: string, mid: string, foot: string, quiet: boolean) {
  return React.createElement(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#FFFFF6",
        color: "#111111",
        fontFamily: "Arial, Helvetica, sans-serif",
      },
    },
    React.createElement(
      "div",
      {
        style: {
          width: 280,
          background: "#2A5CE6",
          color: "#FFFFF6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 180,
          fontStyle: "italic",
          fontWeight: 800,
        },
      },
      "F",
    ),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 56, flex: 1 } },
      React.createElement(
        "div",
        { style: { display: "flex", fontSize: 54, fontStyle: "italic", fontWeight: 800, letterSpacing: -2 } },
        "FORECAST",
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 12 } },
        React.createElement("div", { style: { display: "flex", fontSize: quiet ? 42 : 48, fontWeight: 800, lineHeight: 1.05 } }, title),
        React.createElement("div", { style: { display: "flex", fontSize: 28 } }, mid),
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 8 } },
        React.createElement(
          "div",
          { style: { display: "flex", alignSelf: "flex-start", background: "#F4DA01", padding: "8px 12px", fontWeight: 800 } },
          "A daily bet on what's next.",
        ),
        React.createElement("div", { style: { display: "flex", fontSize: 20 } }, foot),
        React.createElement("div", { style: { display: "flex", fontSize: 18 } }, "Free forecast. Not a wager. Not on-chain."),
      ),
    ),
  );
}
