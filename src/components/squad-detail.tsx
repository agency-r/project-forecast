"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Button } from "./ui/button";
import { ErrorState, LoadingBlock } from "./states";

interface Invite {
  id: string;
  expiresAt: string;
  revokedAt: string | null;
  useCount: number;
}

interface Squad {
  id: string;
  name: string;
  isDemo: boolean;
  role: string;
  members: { id: string; handle: string; isDemo: boolean; role: string }[];
  invites: Invite[];
}

export function SquadDetail({ id }: { id: string }) {
  const [squad, setSquad] = useState<Squad | null>(null);
  const [standing, setStanding] = useState<{ rank: number | null; points: number; meanPoints: number } | null>(null);
  const [fresh, setFresh] = useState<{ token: string; path: string; expiresAt: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    api<{ squad: Squad; standing: { rank: number | null; points: number; meanPoints: number } | null }>(`/api/squads/${id}`)
      .then((data) => {
        setSquad(data.squad);
        setStanding(data.standing);
        setError(null);
      })
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "This squad is not available."));
  }

  useEffect(() => {
    load();
  }, [id]);

  async function mint() {
    setError(null);
    try {
      const data = await api<{ invite: { token: string; path: string; expiresAt: string } }>(`/api/squads/${id}/invites`, {
        method: "POST",
        body: JSON.stringify({ expiresInHours: 168 }),
      });
      setFresh(data.invite);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not mint an invite.");
    }
  }

  async function revoke(inviteId: string) {
    await api(`/api/squads/${id}/invites/${inviteId}`, { method: "DELETE" });
    load();
  }

  if (error && !squad) return <ErrorState message={error} />;
  if (!squad) return <LoadingBlock label="Opening the squad…" />;

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-sm tracking-[0.16em] text-ink-soft uppercase">{squad.role}</p>
      <h1 className="mt-2 font-display text-5xl">
        {squad.name} {squad.isDemo ? <span className="text-2xl text-warning">DEMO</span> : null}
      </h1>
      {standing ? (
        <p className="mt-3 text-ink-soft">
          This week: rank {standing.rank ?? "—"}, {standing.points} points, mean {standing.meanPoints}.
        </p>
      ) : null}
      <h2 className="mt-8 font-display text-2xl">Members</h2>
      <ul className="mt-2">
        {squad.members.map((member) => (
          <li key={member.id} className="flex min-h-[var(--touch)] items-center justify-between border-b border-line text-sm">
            <span>
              {member.handle} {member.isDemo ? "· DEMO" : ""}
            </span>
            <span className="text-ink-soft">{member.role}</span>
          </li>
        ))}
      </ul>
      {squad.role === "owner" ? (
        <section className="mt-8">
          <h2 className="font-display text-2xl">Invites</h2>
          <Button className="mt-3" onClick={() => void mint()}>
            Mint a 7-day invite
          </Button>
          {fresh ? (
            <p className="mt-3 break-all rounded-[var(--radius-md)] bg-good-soft px-4 py-3 text-sm">
              Shown once: {window.location.origin}
              {fresh.path}. Expires {fresh.expiresAt.slice(0, 16).replace("T", " ")} UTC. The server stored only a hash.
            </p>
          ) : null}
          <ul className="mt-4 space-y-2">
            {squad.invites.map((invite) => (
              <li key={invite.id} className="flex min-h-[var(--touch)] items-center justify-between gap-3 text-sm">
                <span>
                  {invite.revokedAt ? "Revoked" : `Expires ${invite.expiresAt.slice(0, 10)}`} · used {invite.useCount}
                </span>
                {invite.revokedAt ? null : (
                  <button type="button" className="min-h-[var(--touch)] underline" onClick={() => void revoke(invite.id)}>
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
    </div>
  );
}
