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
      <main id="content" className="mx-auto w-full max-w-5xl px-4 pt-3 pb-10 md:px-6">
        {children}
      </main>
    </>
  );
}
