"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { CloudSky, ExtrudedMark } from "./brand";
import { EmptyState, ErrorState, LoadingBlock } from "./states";

interface RankRow {
  rank: number | null;
  handle: string;
  alias: string | null;
  isDemo: boolean;
  points: number;
  calls: number;
  resolvedCalls: number;
  participation: number;
  meanBrier: number | null;
  eligible: boolean;
}

interface SquadRow {
  rank: number | null;
  name: string;
  isDemo: boolean;
  members: number;
  points: number;
  meanPoints: number;
}

export function RanksView() {
  const [data, setData] = useState<{
    demo: boolean;
    weekStart: string;
    questionCount: number;
    eligible: RankRow[];
    ineligible: RankRow[];
    squads: SquadRow[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<NonNullable<typeof data>>("/api/ranks")
      .then(setData)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Ranks did not load."));
  }, []);

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!data) return <LoadingBlock label="Adding the week…" />;

  return (
    <div className="mx-auto max-w-3xl">
      <CloudSky className="arrive rounded-[var(--radius-md)]">
        <div className="flex items-end justify-between px-4 py-4">
          <div>
            <p className="font-mono text-xs">Week of {data.weekStart}</p>
            <h1 className="font-display text-5xl italic leading-none">Ranks</h1>
          </div>
          <ExtrudedMark className="h-16 w-14" />
        </div>
      </CloudSky>
      <p className="mt-3 max-w-xl text-lg leading-8 text-ink-soft">
        Rank is the sum of points on the shared questions. You need 3 resolved calls. Ties share a rank. Participation and mean Brier loss sit beside the score, not inside it. Voids add neither points nor a question to the count.
      </p>
      {data.demo ? (
        <p className="mt-4 rounded-[var(--radius-md)] bg-warning-soft px-4 py-3 text-sm text-warning">
          DEMO rows are visible here for local play and excluded from production analytics.
        </p>
      ) : null}
      <p className="mt-4 text-sm text-ink-soft">{data.questionCount} shared questions this week.</p>
      {data.eligible.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="Nobody is eligible yet." body="Eligibility starts at 3 resolved calls. Pending calls still count toward participation once the week has questions." />
        </div>
      ) : (
        <RankTable rows={data.eligible} />
      )}
      {data.ineligible.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-display text-2xl">Not yet eligible</h2>
          <ul className="mt-3 space-y-2">
            {data.ineligible.map((row) => (
              <li key={row.handle} className="flex min-h-[var(--touch)] items-center justify-between gap-3 text-sm">
                <span>
                  {row.alias || row.handle} {row.isDemo ? "· DEMO" : ""}
                </span>
                <span className="text-ink-soft">
                  {row.resolvedCalls}/3 resolved · {row.points} pts · Brier {row.meanBrier === null ? "—" : row.meanBrier.toFixed(3)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="mt-10">
        <h2 className="font-display text-2xl">Squads</h2>
        {data.squads.length === 0 ? (
          <p className="mt-2 text-ink-soft">No squads on the board yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {data.squads.map((squad) => (
              <li key={squad.name} className="flex min-h-[var(--touch)] items-center justify-between gap-3 py-2">
                <span>
                  {squad.rank}. {squad.name} {squad.isDemo ? "· DEMO" : ""}
                </span>
                <span className="text-sm text-ink-soft">
                  {squad.points} pts · mean {squad.meanPoints} · {squad.members} members
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function RankTable({ rows }: { rows: RankRow[] }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs tracking-[0.14em] text-ink-soft uppercase">
          <tr>
            <th className="py-2 pr-3">Rank</th>
            <th className="py-2 pr-3">Player</th>
            <th className="py-2 pr-3">Points</th>
            <th className="py-2 pr-3">Played</th>
            <th className="py-2">Mean Brier</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.handle} className="border-t border-line">
              <td className="py-3 pr-3">{row.rank}</td>
              <td className="py-3 pr-3">
                {row.alias || row.handle} {row.isDemo ? <span className="text-warning">DEMO</span> : null}
              </td>
              <td className="py-3 pr-3">{row.points}</td>
              <td className="py-3 pr-3">{Math.round(row.participation * 100)}%</td>
              <td className="py-3">{row.meanBrier === null ? "—" : row.meanBrier.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
