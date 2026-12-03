"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { cn } from "@/lib/cn";

interface Me {
  id: string;
  handle: string;
  role: "player" | "admin";
  email: string | null;
}

const links = [
  { href: "/", label: "Today" },
  { href: "/ranks", label: "Ranks" },
  { href: "/squads", label: "Squads" },
  { href: "/history", label: "History" },
];

export function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<Me | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    api<{ user: Me | null }>("/api/me")
      .then((data) => {
        if (!cancelled) setUser(data.user);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5 md:px-6">
        <div className="flex items-start justify-between gap-4">
          <Link href="/" className="min-h-[var(--touch)]">
            <p className="text-xs tracking-[0.22em] text-ink-soft uppercase">Daily probability paper</p>
            <p className="font-display text-3xl leading-none md:text-4xl">Project Forecast</p>
          </Link>
          <div className="flex items-center gap-2">
            {user?.role === "admin" ? (
              <Link href="/admin" className="inline-flex min-h-[var(--touch)] items-center rounded-full px-3 text-sm underline">
                Admin
              </Link>
            ) : null}
            {user ? (
              <form action="/api/auth/session" method="post" onSubmit={(event) => event.preventDefault()}>
                <button
                  type="button"
                  className="inline-flex min-h-[var(--touch)] items-center rounded-full border border-line px-4 text-sm"
                  onClick={async () => {
                    await fetch("/api/auth/session", { method: "DELETE" });
                    window.location.href = "/";
                  }}
                >
                  {user.handle}
                </button>
              </form>
            ) : (
              <Link href="/sign-in" className="inline-flex min-h-[var(--touch)] items-center rounded-full bg-ink px-4 text-sm text-paper">
                Sign in
              </Link>
            )}
          </div>
        </div>
        <nav className="hidden gap-2 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "inline-flex min-h-[var(--touch)] items-center rounded-full px-4",
                pathname === link.href ? "bg-ink text-paper" : "text-ink-soft hover:text-ink",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function HeaderFallback() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto max-w-5xl px-4 py-5">
        <p className="text-xs tracking-[0.22em] text-ink-soft uppercase">Daily probability paper</p>
        <p className="font-display text-3xl">Project Forecast</p>
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={cn(
                "flex min-h-[var(--touch)] items-center justify-center text-sm",
                pathname === link.href ? "font-semibold text-accent" : "text-ink-soft",
              )}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
