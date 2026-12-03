"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Button } from "./ui/button";
import { ErrorState, LoadingBlock } from "./states";

export function InviteView({ token }: { token: string }) {
  const [preview, setPreview] = useState<{ squadName: string; expired: boolean; revoked: boolean; memberCount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ squadName: string; expired: boolean; revoked: boolean; memberCount: number }>("/api/invites/preview", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then(setPreview)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Invite not found."));
  }, [token]);

  async function redeem() {
    setBusy(true);
    setError(null);
    try {
      const result = await api<{ squadId: string }>("/api/invites/redeem", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
      setDone(result.squadId);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        window.location.href = `/sign-in?next=/invite/${token}`;
        return;
      }
      setError(err instanceof ApiError ? err.message : "Could not join.");
      setBusy(false);
    }
  }

  if (error && !preview) return <ErrorState message={error} />;
  if (!preview) return <LoadingBlock label="Checking the invite…" />;

  return (
    <div className="mx-auto max-w-xl">
      <p className="text-sm tracking-[0.16em] text-ink-soft uppercase">Squad invite</p>
      <h1 className="mt-2 font-display text-5xl">{preview.squadName}</h1>
      <p className="mt-3 text-lg leading-8 text-ink-soft">
        {preview.memberCount} members. {preview.revoked ? "This invite was revoked." : preview.expired ? "This invite has expired." : "The token is checked against a hash. It is not stored in the clear."}
      </p>
      {done ? (
        <a className="mt-6 inline-flex min-h-[var(--touch)] items-center underline" href={`/squads/${done}`}>
          You are in. Open the squad.
        </a>
      ) : (
        <Button className="mt-6" disabled={busy || preview.expired || preview.revoked} onClick={() => void redeem()}>
          {busy ? "Joining…" : "Join squad"}
        </Button>
      )}
      {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
    </div>
  );
}
