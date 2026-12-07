"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { CloudSky, WireGlobe } from "./brand";
import { EmptyState, ErrorState, LoadingBlock } from "./states";

interface Squad {
  id: string;
  name: string;
  isDemo: boolean;
  role: string;
}

export function SquadsView() {
  const [squads, setSquads] = useState<Squad[] | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function load() {
    api<{ squads: Squad[] }>("/api/squads")
      .then((data) => {
        setSquads(data.squads);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) {
          window.location.href = "/sign-in";
          return;
        }
        setError(err instanceof ApiError ? err.message : "Squads did not load.");
      });
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const data = await api<{ squad: { id: string } }>("/api/squads", {
        method: "POST",
        body: JSON.stringify({ name }),
      });
      window.location.href = `/squads/${data.squad.id}`;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create the squad.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <CloudSky className="arrive rounded-[var(--radius-md)]">
        <div className="flex items-end justify-between px-4 py-4">
          <h1 className="font-display text-5xl italic leading-none">Squads</h1>
          <WireGlobe className="h-12 w-12" />
        </div>
      </CloudSky>
      <p className="mt-3 text-lg leading-8 text-ink-soft">
        Invite-only desks. A link expires, and it can be revoked. Membership is unique. Weekly squad points are the sum of member points on the shared questions.
      </p>
      <form
        className="mt-6 flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <Input aria-label="Squad name" placeholder="Night Desk" value={name} onChange={(event) => setName(event.target.value)} />
        <Button type="submit" disabled={busy}>
          {busy ? "Creating…" : "Create squad"}
        </Button>
      </form>
      {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
      <div className="mt-8">
        {!squads && !error ? <LoadingBlock label="Looking up your desks…" /> : null}
        {squads && squads.length === 0 ? (
          <EmptyState title="No squad yet." body="Start one and send an invite. The token is shown once and stored only as a hash." />
        ) : null}
        <ul className="space-y-3">
          {squads?.map((squad) => (
            <li key={squad.id}>
              <Link href={`/squads/${squad.id}`} className="flex min-h-[var(--touch)] items-center justify-between rounded-[var(--radius-md)] border border-line bg-paper-raised px-4">
                <span>
                  {squad.name} {squad.isDemo ? <span className="text-warning">DEMO</span> : null}
                </span>
                <span className="text-sm text-ink-soft">{squad.role}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
