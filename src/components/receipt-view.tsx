"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ErrorState, LoadingBlock } from "./states";

interface Receipt {
  id: string;
  visibility: "public" | "private";
  question: { title: string; ruleText: string };
  call: { percent: number; p: number };
  submittedAt: string;
  outcome: "YES" | "NO" | null;
  points: number | null;
  canonicalPath: string;
  alias: string | null;
  owner: boolean;
  showChainLink: boolean;
  chain: { explorerUrl: string; cluster: "devnet"; note: string } | null;
}

export function ReceiptView({ id }: { id: string }) {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [alias, setAlias] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  function load() {
    api<{ receipt: Receipt }>(`/api/receipts/${id}`)
      .then((data) => {
        setReceipt(data.receipt);
        setAlias(data.receipt.alias ?? "");
        setError(null);
      })
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Receipt unavailable."));
  }

  useEffect(() => {
    load();
  }, [id]);

  async function save(patch: Record<string, unknown>) {
    setNotice(null);
    try {
      const data = await api<{ receipt: Receipt }>(`/api/receipts/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      setReceipt(data.receipt);
      setNotice("Saved.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update the receipt.");
    }
  }

  if (error && !receipt) return <ErrorState message={error} />;
  if (!receipt) return <LoadingBlock label="Opening the receipt…" />;
  const url = typeof window === "undefined" ? receipt.canonicalPath : `${window.location.origin}${receipt.canonicalPath}`;

  return (
    <article className="mx-auto max-w-xl">
      <p className="text-sm tracking-[0.18em] text-ink-soft uppercase">Receipt · {receipt.visibility}</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">{receipt.question.title}</h1>
      <p className="mt-4 font-display text-6xl">{receipt.call.percent}%</p>
      <p className="text-ink-soft">chance of YES · locked {receipt.submittedAt.slice(0, 16).replace("T", " ")} UTC</p>
      <p className="mt-4 leading-7 text-ink-soft">{receipt.question.ruleText}</p>
      <p className="mt-4 text-lg">
        {receipt.outcome ? `Outcome ${receipt.outcome}` : "Pending resolution"}
        {receipt.points !== null ? ` · ${receipt.points} points` : ""}
      </p>
      <p className="mt-2 text-sm">Signed {receipt.alias ? `as ${receipt.alias}` : "without a public alias"}.</p>
      <p className="mt-4 break-all text-sm text-ink-soft">{url}</p>
      {receipt.chain ? (
        <p className="mt-4 rounded-[var(--radius-md)] bg-paper px-4 py-3 text-sm">
          <a className="underline" href={receipt.chain.explorerUrl}>
            Verified Solana devnet transaction
          </a>
          . {receipt.chain.note}
        </p>
      ) : (
        <p className="mt-4 text-sm text-ink-soft">This forecast is not on-chain.</p>
      )}
      {receipt.owner ? (
        <form
          className="mt-6 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            void save({
              visibility: receipt.visibility,
              publicAlias: alias,
              showChainLink: receipt.showChainLink,
            });
          }}
        >
          <div className="flex gap-2">
            <Button
              variant={receipt.visibility === "private" ? "primary" : "secondary"}
              onClick={() => void save({ visibility: "private" })}
            >
              Private
            </Button>
            <Button
              variant={receipt.visibility === "public" ? "primary" : "secondary"}
              onClick={() => void save({ visibility: "public" })}
            >
              Public
            </Button>
          </div>
          <label className="block text-sm" htmlFor="alias">
            Public alias, optional
          </label>
          <Input id="alias" value={alias} onChange={(event) => setAlias(event.target.value)} placeholder="Leave blank to stay anonymous" />
          <label className="flex min-h-[var(--touch)] items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={receipt.showChainLink}
              onChange={(event) => void save({ showChainLink: event.target.checked })}
            />
            Show a verified devnet explorer link if you have one
          </label>
          <Button type="submit">Save alias</Button>
          {notice ? <p className="text-sm text-good">{notice}</p> : null}
        </form>
      ) : null}
      {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
    </article>
  );
}
