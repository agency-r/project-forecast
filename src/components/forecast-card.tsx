"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Burst, StatusChip } from "./brand";
import { Button } from "./ui/button";
import { ConfirmDialog } from "./ui/dialog";
import { ProbabilitySlider } from "./ui/slider";
import { Countdown } from "./countdown";
import { ErrorState } from "./states";

export interface Distribution {
  total: number;
  meanPercent: number | null;
  buckets: { from: number; to: number; label: string; count: number }[];
}

export interface QuestionModel {
  id: string;
  title: string;
  ruleText: string;
  category: string | null;
  status: string;
  closeAt: string;
  paused: boolean;
  disputed: boolean;
  isDemo: boolean;
  resolvedOutcome: "YES" | "NO" | null;
  marketPubkey: string | null;
  forecastCount?: number;
}

export interface ForecastCardModel {
  question: QuestionModel;
  yourForecast: { id: string; percent: number; p: number; receiptId: string } | null;
  distribution: Distribution | null;
}

export function ForecastCard({
  card,
  index = 0,
  total = 1,
  lead = false,
  onLocked,
}: {
  card: ForecastCardModel;
  index?: number;
  total?: number;
  lead?: boolean;
  onLocked?: () => void;
}) {
  const { question } = card;
  const [percent, setPercent] = useState(50);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [distribution, setDistribution] = useState(card.distribution);
  const [mine, setMine] = useState(card.yourForecast);
  const [reference, setReference] = useState<string | null>(null);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [stamp, setStamp] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function loadReference() {
    if (!question.marketPubkey) {
      setReference(null);
      setReferenceError("No pm-AMM market is linked, so there is no devnet reference price.");
      return;
    }
    setReferenceError(null);
    try {
      const data = await api<{ price: number; resolved?: boolean; winner?: "yes" | "no" | null }>(
        `/api/chain/quote?market=${encodeURIComponent(question.marketPubkey)}`,
      );
      setReference(describeReference(data));
    } catch (err) {
      setReferenceError(err instanceof ApiError ? err.message : "Devnet reference is unavailable.");
    }
  }

  async function lock() {
    setBusy(true);
    setError(null);
    try {
      const result = await api<{
        forecast: { receiptId: string; percent: number; p: number; id: string };
        distribution: Distribution;
      }>("/api/forecasts", {
        method: "POST",
        body: JSON.stringify({ questionId: question.id, percent, confirm: true }),
      });
      setMine({
        id: result.forecast.id,
        percent: result.forecast.percent,
        p: result.forecast.p,
        receiptId: result.forecast.receiptId,
      });
      setDistribution(result.distribution);
      setOpen(false);
      setStamp(true);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => setStamp(false), reduce ? 0 : 1100);
      void loadReference();
      onLocked?.();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The call did not lock.");
      if (err instanceof ApiError && err.status === 401) {
        window.location.href = "/sign-in";
      }
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!mine || !question.marketPubkey) return;
    let cancelled = false;
    api<{ price: number; resolved?: boolean; winner?: "yes" | "no" | null }>(
      `/api/chain/quote?market=${encodeURIComponent(question.marketPubkey)}`,
    )
      .then((data) => {
        if (!cancelled) setReference(describeReference(data));
      })
      .catch((err: unknown) => {
        if (!cancelled) setReferenceError(err instanceof ApiError ? err.message : "Devnet reference is unavailable.");
      });
    return () => {
      cancelled = true;
    };
  }, [mine, question.marketPubkey]);

  const shown = mine?.percent ?? percent;
  const pastClose = now !== null && Date.parse(question.closeAt) <= now;
  const closed = question.status !== "OPEN" || question.paused || pastClose;
  const statusKind = closed ? "locked" : "open";

  function leanYes() {
    if (mine || closed) return;
    setPercent((current) => (current < 50 ? 65 : current));
  }
  function leanNo() {
    if (mine || closed) return;
    setPercent((current) => (current > 50 ? 35 : current));
  }

  return (
    <article className="relative min-w-0 max-w-full rounded-[var(--radius-md)] border border-line bg-paper-raised p-4 shadow-[var(--shadow)]">
      {stamp ? (
        <div className="stamp-in pointer-events-none absolute top-16 right-4 z-10 rounded-md border-4 border-ink bg-highlight px-3 py-1 font-display text-3xl text-ink uppercase italic">
          <Burst className="mr-1 inline h-6 w-6" />
          Locked
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs tracking-[0.14em]">Q{index + 1} OF {total}</p>
        <span className="inline-flex min-h-8 items-center rounded-full bg-[#EFEFE8] px-3 font-mono text-xs">
          <Countdown closeAt={question.closeAt} />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusChip kind={statusKind} />
        {question.isDemo ? <span className="font-mono text-xs">DEMO</span> : null}
        {question.disputed ? <span className="font-mono text-xs text-danger">Disputed</span> : null}
        {question.paused ? <span className="font-mono text-xs">Paused</span> : null}
        {question.resolvedOutcome ? <span className="font-mono text-xs">{question.resolvedOutcome}</span> : null}
      </div>
      <h2 className="mt-3 font-display text-3xl leading-tight md:text-4xl">{displayTitle(question.title)}</h2>
      <p className="mt-1 font-mono text-xs">{question.forecastCount ?? 0} called</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={leanYes}
          disabled={Boolean(mine) || closed}
          className="flex min-h-[var(--touch)] flex-col items-start justify-center rounded-2xl bg-cobalt px-4 py-2 text-left text-white disabled:opacity-90"
        >
          <span className="font-mono text-xs">YES</span>
          <span className="font-display text-3xl leading-none">{shown}%</span>
        </button>
        <button
          type="button"
          onClick={leanNo}
          disabled={Boolean(mine) || closed}
          className="flex min-h-[var(--touch)] flex-col items-start justify-center rounded-2xl bg-mist px-4 py-2 text-left text-ink disabled:opacity-90"
        >
          <span className="font-mono text-xs">NO</span>
          <span className="font-display text-3xl leading-none">{100 - shown}%</span>
        </button>
      </div>
      {mine ? (
        <div className="arrive mt-4 space-y-4">
          <p className="font-mono text-sm">Locked at {mine.percent}% YES. It cannot be edited. This forecast is not on-chain.</p>
          <DistributionChart distribution={distribution} yours={mine.percent} />
          <ReferenceLine
            text={reference}
            error={
              question.marketPubkey
                ? referenceError
                : "No pm-AMM market is linked, so there is no devnet reference price."
            }
            onLoad={() => void loadReference()}
            loaded={!question.marketPubkey || reference !== null || referenceError !== null}
          />
          <div className="flex flex-wrap gap-x-4">
            <Link href={`/receipts/${mine.receiptId}`} className="inline-flex min-h-[var(--touch)] items-center underline">
              Open receipt
            </Link>
            <Link href={`/questions/${question.id}`} className="inline-flex min-h-[var(--touch)] items-center underline">
              Devnet position
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          {closed ? (
            <p className="text-ink-soft">
              Calls are closed on this question.{" "}
              <Link href={`/questions/${question.id}`} className="underline">
                Open the question
              </Link>
            </p>
          ) : (
            <>
              {lead ? null : <p className="font-mono text-xs text-ink-soft">Set the exact chance of YES, 5 to 95. YES / NO only picks a direction.</p>}
              <div className="slider-live">
              <ProbabilitySlider value={percent} onChange={setPercent} />
            </div>
              <div className="flex justify-between font-mono text-xs text-ink-soft">
                <span>5% YES</span>
                <span>95% YES</span>
              </div>
              {error ? <ErrorState message={error} /> : null}
              <div className="flex flex-col items-start gap-3">
                <Button className="w-full text-lg" onClick={() => setOpen(true)}>Predict →</Button>
                {lead ? null : (
                <Link href={`/questions/${question.id}`} className="inline-flex min-h-[var(--touch)] items-center text-sm underline">
                  Question detail and devnet position
                </Link>
                )}
              </div>
              <ConfirmDialog
                open={open}
                onOpenChange={setOpen}
                title={`Lock ${percent}% YES?`}
                description="This call is immutable. Points are the Brier score after an editor resolves it. A free forecast is not a trade and is not written to Solana."
                confirmLabel="Lock it"
                onConfirm={() => void lock()}
                busy={busy}
              />
            </>
          )}
          </div>
      )}
      <details className="mt-3">
        <summary className="min-h-[var(--touch)] cursor-pointer text-sm font-medium">Resolution rule</summary>
        <p className="pb-2 text-base leading-7 text-ink-soft">{question.ruleText}</p>
      </details>
    </article>
  );
}

function displayTitle(title: string) {
  return title.replace(/^DEMO\s*·\s*/i, "");
}

function describeReference(data: { price: number; resolved?: boolean; winner?: "yes" | "no" | null }) {
  const percent = `${Math.round(data.price * 1000) / 10}% YES`;
  if (data.resolved) {
    const side = data.winner === "yes" ? "YES" : data.winner === "no" ? "NO" : "unspecified";
    return `${percent}. Resolved devnet proof (${side}). Test mUSDC has zero monetary value. This is not your forecast.`;
  }
  return `${percent} on devnet`;
}

function DistributionChart({ distribution, yours }: { distribution: Distribution | null; yours: number }) {
  if (!distribution) return <p className="text-sm text-ink-soft">Community distribution appears after you lock a call.</p>;
  const max = Math.max(1, ...distribution.buckets.map((bucket) => bucket.count));
  return (
    <div>
      <p className="text-sm text-ink-soft">
        Community · {distribution.total} calls
        {distribution.meanPercent !== null ? ` · mean ${Math.round(distribution.meanPercent)}%` : ""}
      </p>
      <ul className="mt-3 space-y-2">
        {distribution.buckets.map((bucket) => {
          const active = yours >= bucket.from && yours <= bucket.to;
          return (
            <li key={bucket.label} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-2 text-sm">
              <span className={active ? "font-semibold" : "text-ink-soft"}>{bucket.label}</span>
              <span className="h-3 overflow-hidden rounded-full bg-line" aria-hidden>
                <span
                  className={`block h-full rounded-full ${active ? "bg-accent" : "bg-ink/70"}`}
                  style={{ width: `${(bucket.count / max) * 100}%` }}
                />
              </span>
              <span>{bucket.count}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ReferenceLine({
  text,
  error,
  onLoad,
  loaded,
}: {
  text: string | null;
  error: string | null;
  onLoad: () => void;
  loaded: boolean;
}) {
  return (
    <div className="rounded-[var(--radius-md)] bg-paper px-4 py-3 text-sm">
      <p className="font-mono text-xs tracking-[0.14em] uppercase">pm-AMM devnet reference</p>
      {text ? <p className="mt-1 text-base">{text}</p> : null}
      {error ? <p className="mt-1 text-ink-soft">{error}</p> : null}
      {!loaded ? (
        <button type="button" className="mt-2 min-h-[var(--touch)] underline" onClick={onLoad}>
          Load reference price
        </button>
      ) : null}
      <p className="mt-1 text-ink-soft">Test mUSDC has no monetary value. This price is not your forecast.</p>
    </div>
  );
}
