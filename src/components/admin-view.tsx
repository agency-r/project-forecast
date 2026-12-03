"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { Button } from "./ui/button";
import { Input, Textarea } from "./ui/input";
import { ErrorState, LoadingBlock } from "./states";

interface Question {
  id: string;
  title: string;
  ruleText: string;
  status: string;
  closeAt: string;
  dropOn: string;
  paused: boolean;
  disputed: boolean;
  isDemo: boolean;
  forecastCount: number;
  marketPubkey: string | null;
  resolvedOutcome: "YES" | "NO" | null;
}

interface AuditRow {
  id: string;
  action: string;
  createdAt: string;
  detail: string;
}

export function AdminView() {
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [ruleText, setRuleText] = useState("");
  const [closeAt, setCloseAt] = useState("");

  function load() {
    Promise.all([api<{ questions: Question[] }>("/api/admin/questions"), api<{ audit: AuditRow[] }>("/api/admin/audit")])
      .then(([q, a]) => {
        setQuestions(q.questions);
        setAudit(a.audit);
        setError(null);
      })
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Admin console unavailable."));
  }

  useEffect(() => {
    load();
  }, []);

  async function act(id: string, body: Record<string, unknown>) {
    setError(null);
    try {
      await api(`/api/admin/questions/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Action failed.");
    }
  }

  async function create() {
    setError(null);
    try {
      await api("/api/admin/questions", {
        method: "POST",
        body: JSON.stringify({ title, ruleText, closeAt: new Date(closeAt).toISOString(), category: "Desk" }),
      });
      setTitle("");
      setRuleText("");
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not draft the question.");
    }
  }

  if (error && !questions) return <ErrorState message={error} />;
  if (!questions) return <LoadingBlock label="Opening the desk…" />;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-5xl">Editor desk</h1>
      <p className="mt-3 text-lg leading-8 text-ink-soft">
        Draft, approve, open, lock, resolve, or void. A resolution needs an evidence URL and your confirmation. The rule freezes after the first forecast. Scoring can be run again without double-counting.
      </p>
      {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
      <form
        className="mt-6 space-y-3 rounded-[var(--radius-md)] border border-line bg-paper-raised p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <h2 className="font-display text-2xl">New draft</h2>
        <Input aria-label="Title" placeholder="Title" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <Textarea aria-label="Resolution rule" placeholder="Resolution rule" value={ruleText} onChange={(event) => setRuleText(event.target.value)} required />
        <Input aria-label="Close time" type="datetime-local" value={closeAt} onChange={(event) => setCloseAt(event.target.value)} required />
        <Button type="submit">Save draft</Button>
      </form>
      <ul className="mt-8 space-y-4">
        {questions.map((question) => (
          <li key={question.id} className="rounded-[var(--radius-md)] border border-line p-4">
            <p className="text-xs tracking-[0.14em] text-ink-soft uppercase">
              {question.status}
              {question.isDemo ? " · DEMO" : ""} · {question.forecastCount} calls
              {question.paused ? " · paused" : ""}
              {question.disputed ? " · disputed" : ""}
            </p>
            <h2 className="mt-1 font-display text-2xl">{question.title}</h2>
            <p className="text-sm text-ink-soft">Closes {question.closeAt.slice(0, 16).replace("T", " ")} UTC</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {question.status === "DRAFT" ? (
                <Button onClick={() => void act(question.id, { action: "transition", to: "APPROVED" })}>Approve</Button>
              ) : null}
              {question.status === "APPROVED" ? (
                <Button onClick={() => void act(question.id, { action: "transition", to: "OPEN" })}>Open</Button>
              ) : null}
              {question.status === "OPEN" ? (
                <Button onClick={() => void act(question.id, { action: "transition", to: "LOCKED" })}>Lock</Button>
              ) : null}
              <Button variant="secondary" onClick={() => void act(question.id, { action: "flags", paused: !question.paused })}>
                {question.paused ? "Unpause" : "Pause"}
              </Button>
              <Button variant="secondary" onClick={() => void act(question.id, { action: "flags", disputed: !question.disputed })}>
                {question.disputed ? "Clear dispute" : "Mark dispute"}
              </Button>
            </div>
            {question.forecastCount === 0 ? (
              <RuleEditor question={question} onSave={(ruleText) => act(question.id, { action: "edit", ruleText })} />
            ) : (
              <p className="mt-3 text-sm text-ink-soft">Rule is frozen. {question.forecastCount} forecasts are in.</p>
            )}
            <MarketEditor
              value={question.marketPubkey ?? ""}
              onSave={(marketPubkey) => act(question.id, { action: "edit", marketPubkey: marketPubkey || null })}
            />
            {question.status === "LOCKED" || question.status === "RESOLVED" ? (
              <ResolveForm
                onResolve={(outcome, evidenceUrl) =>
                  act(question.id, { action: "resolve", outcome, evidenceUrl, confirm: true })
                }
              />
            ) : null}
            {question.status === "OPEN" || question.status === "LOCKED" || question.status === "RESOLVED" ? (
              <VoidForm onVoid={(reason) => act(question.id, { action: "void", reason })} />
            ) : null}
          </li>
        ))}
      </ul>
      <section className="mt-10">
        <h2 className="font-display text-2xl">Audit log</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {audit.map((row) => (
            <li key={row.id} className="border-b border-line py-2">
              <span className="text-ink-soft">{row.createdAt.slice(0, 16).replace("T", " ")} UTC</span> · {row.action}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function RuleEditor({ question, onSave }: { question: Question; onSave: (rule: string) => void }) {
  const [rule, setRule] = useState(question.ruleText);
  return (
    <div className="mt-3 space-y-2">
      <Textarea aria-label={`Rule for ${question.title}`} value={rule} onChange={(event) => setRule(event.target.value)} />
      <Button variant="secondary" onClick={() => onSave(rule)}>
        Save rule
      </Button>
    </div>
  );
}

function MarketEditor({ value, onSave }: { value: string; onSave: (value: string) => void }) {
  const [market, setMarket] = useState(value);
  return (
    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
      <Input aria-label="Devnet market" value={market} onChange={(event) => setMarket(event.target.value)} placeholder="Devnet market pubkey" />
      <Button variant="secondary" onClick={() => onSave(market.trim())}>
        Link market
      </Button>
    </div>
  );
}

function ResolveForm({ onResolve }: { onResolve: (outcome: "YES" | "NO", evidenceUrl: string) => void }) {
  const [outcome, setOutcome] = useState<"YES" | "NO">("YES");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [confirm, setConfirm] = useState(false);
  return (
    <form
      className="mt-4 space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!confirm) return;
        onResolve(outcome, evidenceUrl);
      }}
    >
      <p className="text-sm font-medium">Resolve</p>
      <div className="flex gap-2">
        <Button variant={outcome === "YES" ? "primary" : "secondary"} onClick={() => setOutcome("YES")}>
          YES
        </Button>
        <Button variant={outcome === "NO" ? "primary" : "secondary"} onClick={() => setOutcome("NO")}>
          NO
        </Button>
      </div>
      <Input aria-label="Evidence URL" placeholder="https://evidence.example/source" value={evidenceUrl} onChange={(event) => setEvidenceUrl(event.target.value)} />
      <label className="flex min-h-[var(--touch)] items-center gap-3 text-sm">
        <input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} />
        I reviewed the evidence and approve this resolution
      </label>
      <Button type="submit" disabled={!confirm || evidenceUrl.length < 8}>
        Resolve and score
      </Button>
    </form>
  );
}

function VoidForm({ onVoid }: { onVoid: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  return (
    <form
      className="mt-3 flex flex-col gap-2 sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        onVoid(reason);
      }}
    >
      <Input aria-label="Void reason" placeholder="Why this question is void" value={reason} onChange={(event) => setReason(event.target.value)} />
      <Button variant="danger" type="submit">
        Void
      </Button>
    </form>
  );
}
