import { Suspense, type ReactNode } from "react";
import { BottomNav, Header, HeaderFallback } from "./nav";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Suspense fallback={<HeaderFallback />}>
        <Header />
      </Suspense>
      <main id="content" className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 md:px-6 md:pb-16">
        {children}
      </main>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </>
  );
}
