export type Dialect = "sqlite" | "postgres";

export interface Db {
  dialect: Dialect;
  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  get<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | undefined>;
  run(sql: string, params?: unknown[]): Promise<{ changes: number }>;
  transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T>;
}

export type Role = "player" | "admin";
export type QuestionStatus = "DRAFT" | "APPROVED" | "OPEN" | "LOCKED" | "RESOLVED" | "VOID";
export type Visibility = "public" | "private";

export interface User {
  id: string;
  handle: string;
  email: string | null;
  alias: string | null;
  role: Role;
  isDemo: boolean;
  createdAt: string;
}

export interface Question {
  id: string;
  slug: string;
  title: string;
  ruleText: string;
  category: string | null;
  status: QuestionStatus;
  dropOn: string;
  openAt: string | null;
  closeAt: string;
  resolvedOutcome: "YES" | "NO" | null;
  marketPubkey: string | null;
  paused: boolean;
  disputed: boolean;
  isDemo: boolean;
  forecastCount: number;
  createdAt: string;
  updatedAt: string;
}
