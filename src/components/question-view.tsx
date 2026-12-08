"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { ForecastCard, type ForecastCardModel } from "./forecast-card";
import { ErrorState, LoadingBlock } from "./states";

const DevnetPanel = dynamic(() => import("./devnet-panel").then((mod) => mod.DevnetPanel), {
  ssr: false,
  loading: () => <p className="text-sm text-ink-soft">Loading the devnet desk…</p>,
});

export function QuestionView({ id }: { id: string }) {
  const [card, setCard] = useState<ForecastCardModel | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<ForecastCardModel & { demo: boolean }>(`/api/questions/${id}`)
      .then((data) => setCard({ question: data.question, yourForecast: data.yourForecast, distribution: data.distribution }))
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Question not found."));
  }, [id]);

  if (error) return <ErrorState message={error} />;
  if (!card) return <LoadingBlock label="Opening the question…" />;
  return (
    <div className="mx-auto grid min-w-0 max-w-5xl gap-6 lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)]">
      <ForecastCard card={card} />
      <DevnetPanel questionId={card.question.id} marketPubkey={card.question.marketPubkey} />
    </div>
  );
}
