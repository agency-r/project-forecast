"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ErrorState } from "./states";

export function SignInView() {
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [adminSecret, setAdminSecret] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await api("/api/auth/session", {
        method: "POST",
        body: JSON.stringify({
          handle,
          email: email || null,
          adminSecret: adminSecret || null,
        }),
      });
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href = next && next.startsWith("/") ? next : "/";
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-display text-5xl italic">Sign in</h1>
      <p className="mt-3 text-lg leading-8 text-ink-soft">
        A handle is enough. No wallet is required. Email is optional and never appears on a public receipt. Free play is not a wager.
      </p>
      <form
        className="mt-6 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <label className="block text-sm" htmlFor="handle">
          Handle
        </label>
        <Input id="handle" autoComplete="username" value={handle} onChange={(event) => setHandle(event.target.value)} required />
        <label className="block text-sm" htmlFor="email">
          Email, optional
        </label>
        <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <details>
          <summary className="min-h-[var(--touch)] cursor-pointer text-sm">Editor secret</summary>
          <Input
            aria-label="Admin secret"
            type="password"
            value={adminSecret}
            onChange={(event) => setAdminSecret(event.target.value)}
            className="mt-2"
          />
        </details>
        {error ? <ErrorState message={error} /> : null}
        <Button type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Continue"}
        </Button>
      </form>
    </div>
  );
}
