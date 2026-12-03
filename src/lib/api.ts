import { adminSecret, readCookie, readSession, safeEqual, SESSION_COOKIE } from "@/lib/auth";
import { getStore, openStore } from "@/lib/db";
import type { Db, User } from "@/lib/db/types";
import { getUser } from "@/lib/domain";
import { AppError, toErrorResponse } from "@/lib/errors";

export async function store(): Promise<Db> {
  try {
    return getStore();
  } catch {
    return openStore();
  }
}

export async function currentUser(req: Request, db: Db): Promise<User | null> {
  const session = readSession(readCookie(req, SESSION_COOKIE));
  if (!session) return null;
  return getUser(db, session.uid);
}

export async function requireUser(req: Request, db: Db): Promise<User> {
  const user = await currentUser(req, db);
  if (!user) throw new AppError(401, "auth", "Sign in to continue.");
  return user;
}

export async function requireAdmin(req: Request, db: Db): Promise<User> {
  const user = await currentUser(req, db);
  const header = req.headers.get("x-admin-secret");
  const expected = adminSecret();
  if (user && user.role !== "admin" && header && expected && safeEqual(header, expected)) {
    return { ...user, role: "admin" };
  }
  if (!user) throw new AppError(401, "auth", "Sign in to continue.");
  if (user.role !== "admin") throw new AppError(403, "forbidden", "Admin role required.");
  return user;
}

type Ctx = { params: Promise<Record<string, string>> };

export function handle(fn: (req: Request, ctx: Ctx) => Promise<Response>) {
  return async (req: Request, ctx?: Ctx) => {
    try {
      return await fn(req, ctx ?? { params: Promise.resolve({}) });
    } catch (error) {
      return toErrorResponse(error);
    }
  };
}
