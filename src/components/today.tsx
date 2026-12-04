"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { ForecastCard, type ForecastCardModel } from "./forecast-card";
import { EmptyState, ErrorState, LoadingBlock } from "./states";

export function Today() {
  const [cards, setCards] = useState<ForecastCardModel[] | null>(null);
  const [demo, setDemo] = useState(false);
  const [today, setToday] = useState("");
  const [error, setError] = useState<string | null>(null);

  function load() {
    api<{ demo: boolean; today: string; questions: ForecastCardModel[] }>("/api/questions")
      .then((data) => {
        setCards(data.questions);
        setDemo(data.demo);
        setToday(data.today);
        setError(null);
      })
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "The drop did not load."));
  }

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="mx-auto max-w-xl">
      <p className="inline-block bg-highlight px-2 py-1 font-display text-sm italic leading-tight">A daily bet on what&apos;s next.</p>
      <p className="mt-3 font-mono text-xs tracking-[0.14em]">{today ? `${today} UTC` : "TODAY"}</p>
      <h1 className="mt-2 font-display text-5xl italic leading-[0.95] md:text-6xl">Three calls. Then the room.</h1>
      <p className="mt-4 text-lg leading-8 text-ink-soft">
        Set a chance of YES from 5% to 95% and lock it. Points are the Brier score. Free play is not a wager and is not on-chain.
      </p>
      {demo ? (
        <p className="mt-4 rounded-[var(--radius-md)] bg-highlight px-4 py-3 font-mono text-xs">
          DEMO fixtures. Labeled, and left out of production analytics.
        </p>
      ) : null}
      <div className="mt-8 space-y-5">
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!cards && !error ? <LoadingBlock label="Loading the drop…" /> : null}
        {cards && cards.length === 0 ? (
          <EmptyState title="Nothing on the drop." body="No open questions for this UTC day. An editor publishes the next three." />
        ) : null}
        {cards?.map((card, index) => (
          <ForecastCard key={card.question.id} card={card} index={index} total={cards.length} />
        ))}
      </div>
    </div>
  );
}
