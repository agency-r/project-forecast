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
      <p className="text-sm tracking-[0.18em] text-ink-soft uppercase">{today ? `${today} UTC` : "Today"}</p>
      <h1 className="mt-2 font-display text-5xl leading-[0.95] md:text-6xl">Three questions before midnight.</h1>
      <p className="mt-4 text-lg leading-8 text-ink-soft">
        Call each one as a chance of YES, from 5% to 95%. Lock it, then see the room. Points are the Brier score on a 100-point scale. Nothing on this page is a wager.
      </p>
      {demo ? (
        <p className="mt-4 rounded-[var(--radius-md)] bg-warning-soft px-4 py-3 text-sm text-warning">
          DEMO fixtures are on the desk so you can play without a database. They are labeled DEMO and left out of production analytics.
        </p>
      ) : null}
      <div className="mt-8 space-y-5">
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!cards && !error ? <LoadingBlock label="Setting the type for today…" /> : null}
        {cards && cards.length === 0 ? (
          <EmptyState title="The desk is clear." body="No open questions for this UTC day. An editor publishes the next drop from the admin console." />
        ) : null}
        {cards?.map((card) => (
          <ForecastCard key={card.question.id} card={card} />
        ))}
      </div>
    </div>
  );
}
