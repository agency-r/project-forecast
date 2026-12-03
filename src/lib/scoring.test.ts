import { describe, expect, it } from "vitest";
import { brierLoss, percentToP, pointsFor } from "./scoring";

describe("Brier points", () => {
  it("scores the published examples exactly", () => {
    expect(pointsFor(80, "YES")).toBe(96);
    expect(pointsFor(80, "NO")).toBe(36);
    expect(pointsFor(50, "YES")).toBe(75);
    expect(pointsFor(50, "NO")).toBe(75);
  });

  it("scores the 5% and 95% boundaries", () => {
    expect(percentToP(5)).toBe(0.05);
    expect(percentToP(95)).toBe(0.95);
    expect(pointsFor(5, "YES")).toBe(9.75);
    expect(pointsFor(95, "YES")).toBe(99.75);
    expect(pointsFor(5, "NO")).toBe(99.75);
    expect(pointsFor(95, "NO")).toBe(9.75);
    expect(brierLoss(80, "YES")).toBeCloseTo(0.04);
    expect(brierLoss(50, "NO")).toBeCloseTo(0.25);
  });

  it("rejects probabilities outside 5–95 and non-integers", () => {
    expect(() => pointsFor(4, "YES")).toThrow();
    expect(() => pointsFor(96, "YES")).toThrow();
    expect(() => pointsFor(50.5, "YES")).toThrow();
  });
});
