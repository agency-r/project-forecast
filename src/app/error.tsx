"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-xl rounded-[var(--radius-md)] bg-danger-soft px-5 py-6">
      <h1 className="font-display text-3xl">The page stalled.</h1>
      <p className="mt-2 text-ink-soft">Try it again. If it keeps failing, the devnet reference can wait — free play does not depend on it.</p>
      <button type="button" onClick={reset} className="mt-4 min-h-[var(--touch)] underline">
        Retry
      </button>
    </div>
  );
}
