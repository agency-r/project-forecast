"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, UserRound } from "lucide-react";
import { api } from "@/lib/client";
import { cn } from "@/lib/cn";
import { Mark, Wordmark } from "./brand";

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
  { href: "/archive", label: "Archive" },
];

function active(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/archive") return pathname === "/archive" || pathname.startsWith("/history");
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<Me | null | undefined>(undefined);
  const [quiet, setQuiet] = useState(false);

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
    <header className="border-b border-line bg-bone">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 md:px-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex min-h-[var(--touch)] items-center gap-2">
            <Mark className="h-10 w-10" />
            <Wordmark className="text-2xl md:text-3xl" />
          </Link>
          <div className="flex items-center gap-1">
            {user?.role === "admin" ? (
              <Link href="/admin" className="inline-flex min-h-[var(--touch)] items-center rounded-full px-3 font-mono text-xs underline">
                Admin
              </Link>
            ) : null}
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full"
              aria-expanded={quiet}
              aria-label="Alerts"
              onClick={() => setQuiet((value) => !value)}
            >
              <Bell className="h-5 w-5" />
            </button>
            {user ? (
              <button
                type="button"
                className="inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-2 font-mono text-xs"
                aria-label={`Signed in as ${user.handle}. Sign out.`}
                onClick={async () => {
                  await fetch("/api/auth/session", { method: "DELETE" });
                  router.push("/");
                  router.refresh();
                }}
              >
                <UserRound className="h-5 w-5" />
                <span className="hidden sm:inline">{user.handle}</span>
              </button>
            ) : (
              <Link href="/sign-in" className="inline-flex h-11 w-11 items-center justify-center rounded-full" aria-label="Sign in">
                <UserRound className="h-5 w-5" />
              </Link>
            )}
          </div>
        </div>
        {quiet ? <p className="font-mono text-xs text-ink-soft">No alerts. The daily drop is the signal.</p> : null}
        <div className="hidden md:block">
          <TabRow pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

export function HeaderFallback() {
  return (
    <header className="border-b border-line bg-bone">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4">
        <Mark className="h-10 w-10" />
        <Wordmark className="text-2xl" />
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bone/95 px-2 py-2 backdrop-blur md:hidden">
      <TabRow pathname={pathname} />
    </nav>
  );
}

function TabRow({ pathname }: { pathname: string }) {
  return (
    <div className="flex gap-1 overflow-x-auto" role="list">
      {links.map((link) => {
        const on = active(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "inline-flex min-h-[var(--touch)] items-center rounded-full px-4 font-mono text-sm whitespace-nowrap",
              on ? "bg-highlight text-ink" : "text-ink-soft",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
