import { Burst, WireGlobe } from "./brand";

export function LoadingBlock({ label }: { label: string }) {
  return (
    <div className="space-y-3" role="status" aria-live="polite">
      <div className="h-8 w-2/3 animate-pulse rounded-full bg-line" />
      <div className="h-28 animate-pulse rounded-[var(--radius-md)] bg-line/70" />
      <p className="text-sm text-ink-soft">{label}</p>
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-dashed border-line bg-paper-raised px-5 py-8">
      <div className="mb-3 flex gap-3 text-cobalt">
        <Burst />
        <WireGlobe />
      </div>
      <h2 className="font-display text-2xl italic">{title}</h2>
      <p className="mt-2 text-base leading-7 text-ink-soft">{body}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-[var(--radius-md)] border border-danger/30 bg-danger-soft px-5 py-4">
      <p className="text-base">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="mt-3 min-h-[var(--touch)] underline">
          Try again
        </button>
      ) : null}
    </div>
  );
}
