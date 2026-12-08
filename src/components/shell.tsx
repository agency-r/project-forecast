import { Suspense, type ReactNode } from "react";
import { Header, HeaderFallback } from "./nav";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Suspense fallback={<HeaderFallback />}>
        <Header />
      </Suspense>
      <main id="content" className="mx-auto w-full min-w-0 max-w-5xl overflow-x-clip px-4 pt-3 pb-6 md:px-6">
        {children}
      </main>
      <footer className="mx-auto max-w-5xl px-4 pb-8 font-mono text-[11px] leading-5 text-ink-soft md:px-6">
        Free forecasts are not a wager and are not on-chain. Optional Solana devnet trades use test mUSDC with zero monetary value. DEMO rows stay out of production analytics.
      </footer>
    </>
  );
}
