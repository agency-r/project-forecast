"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Burst, CloudSky, ExtrudedMark, PixelArrow, TaglineSlab, Wordmark } from "./brand";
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
        const now = Date.now();
        const live = (card: ForecastCardModel) =>
          card.question.status === "OPEN" && !card.question.paused && Date.parse(card.question.closeAt) > now;
        setCards([...data.questions].sort((a, b) => Number(live(b)) - Number(live(a))));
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
      <section className="arrive -mx-4 overflow-hidden md:-mx-0 md:rounded-[var(--radius-md)]">
        <CloudSky>
          <div className="flex items-end justify-between gap-2 px-4 pt-3 pb-6">
            <div>
              <Wordmark className="text-5xl text-bone" />
              <div className="mt-3">
                <TaglineSlab />
              </div>
            </div>
            <ExtrudedMark className="h-20 w-16 shrink-0" />
          </div>
        </CloudSky>
        <div className="flex items-start gap-2 bg-bone px-4 py-3">
          <PixelArrow className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-base leading-snug font-medium">
            Call 3 things that happen today. Get points for being right, and for being sure. Beat your friends.
          </p>
        </div>
      </section>
      <p className="mt-2 flex items-center justify-between font-mono text-[11px] text-ink-soft">
        <span>{today ? `${today} UTC` : "TODAY"} · Free. Not a wager. Not on-chain.</span>
        <Burst className="h-4 w-4" />
      </p>
      {demo ? <p className="mt-1 font-mono text-[11px]">DEMO rows are labeled and stay out of production analytics.</p> : null}
      <div className="mt-3 space-y-4">
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {!cards && !error ? <LoadingBlock label="Loading the drop…" /> : null}
        {cards && cards.length === 0 ? (
          <EmptyState title="Nothing on the drop." body="No open questions for this UTC day. An editor publishes the next three." />
        ) : null}
        {cards?.map((card, index) => (
          <div key={card.question.id} className="arrive" style={{ animationDelay: `${index * 70}ms` }}>
            <ForecastCard card={card} index={index} total={cards.length} />
          </div>
        ))}
      </div>
    </div>
  );
}
