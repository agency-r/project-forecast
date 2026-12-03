export type Outcome = "YES" | "NO";

/** Integer percent in [5, 95]. Stored probability is percent / 100. */
export function assertPercent(percent: number): number {
  if (typeof percent !== "number" || !Number.isInteger(percent) || percent < 5 || percent > 95) {
    throw new Error("percent must be an integer from 5 to 95");
  }
  return percent;
}

export function percentToP(percent: number): number {
  return assertPercent(percent) / 100;
}

/**
 * Points = 100 * (1 - (p - y)^2), computed in integer hundredths so the
 * published examples are exact: 80/YES -> 96, 80/NO -> 36, 50 -> 75.
 */
export function pointsFor(percent: number, outcome: Outcome): number {
  const p = assertPercent(percent);
  const y = outcome === "YES" ? 100 : 0;
  return (10_000 - (p - y) ** 2) / 100;
}

/** Brier loss (p - y)^2. Lower is better. Voids are never scored. */
export function brierLoss(percent: number, outcome: Outcome): number {
  const p = assertPercent(percent);
  const y = outcome === "YES" ? 100 : 0;
  return ((p - y) ** 2) / 10_000;
}

/** ISO week starting Monday, keyed by YYYY-MM-DD in UTC. */
export function utcWeekStart(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) throw new Error("invalid date");
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() - day + 1);
  return utc.toISOString().slice(0, 10);
}

export function addUtcDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function utcDay(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  return date.toISOString().slice(0, 10);
}
