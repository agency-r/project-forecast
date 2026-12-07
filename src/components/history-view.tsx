"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { CloudSky, PixelArrow } from "./brand";
import { EmptyState, ErrorState, LoadingBlock } from "./states";

interface Call {
  questionId: string;
  title: string;
  percent: number;
  status: string;
  outcome: "YES" | "NO" | null;
  points: number | null;
  receiptId: string;
  visibility: string;
  createdAt: string;
  isDemo: boolean;
}

export function HistoryView() {
  const [calls, setCalls] = useState<Call[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ calls: Call[] }>("/api/history")
      .then((data) => setCalls(data.calls))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) {
          window.location.href = "/sign-in";
          return;
        }
        setError(err instanceof ApiError ? err.message : "History did not load.");
      });
  }, []);

  return (
    <div className="mx-auto max-w-xl">
      <CloudSky className="arrive rounded-[var(--radius-md)]">
        <div className="flex items-end justify-between px-4 py-4">
          <h1 className="font-display text-5xl italic leading-none">Archive</h1>
          <PixelArrow className="h-10 w-10" />
        </div>
      </CloudSky>
      <p className="mt-3 text-lg leading-8 text-ink-soft">Resolved and still pending. A receipt stays private until you say otherwise. A free call is not on-chain.</p>
      {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
      {!calls && !error ? <div className="mt-6"><LoadingBlock label="Pulling your calls…" /></div> : null}
      {calls && calls.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No calls yet." body="The daily drop is on the front page. Lock a probability and it will land here." />
        </div>
      ) : null}
      <ul className="mt-6 space-y-3">
        {calls?.map((call) => (
          <li key={call.receiptId} className="rounded-[var(--radius-md)] border border-line bg-paper-raised p-4">
            <p className="text-xs tracking-[0.14em] text-ink-soft uppercase">
              {call.status}
              {call.isDemo ? " · DEMO" : ""} · {call.visibility}
            </p>
            <h2 className="mt-1 font-display text-2xl">{call.title}</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {call.percent}% YES · {call.createdAt.slice(0, 16).replace("T", " ")} UTC
              {call.outcome ? ` · ${call.outcome}` : ""}
              {call.points !== null ? ` · ${call.points} pts` : ""}
            </p>
            <Link href={`/receipts/${call.receiptId}`} className="mt-2 inline-flex min-h-[var(--touch)] items-center underline">
              Receipt
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
