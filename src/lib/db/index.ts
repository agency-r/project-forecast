import { accessSync, constants, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { PROOF_MARKET } from "@/lib/solana/constants";
import { pointsFor, brierLoss, utcWeekStart, utcDay, addUtcDays } from "@/lib/scoring";
import { POSTGRES_MIGRATION_SQL, SQLITE_SCHEMA_SQL } from "./bundled-sql";
import type { Db, Dialect } from "./types";

/** Writable on Vercel serverless. /var/task is read-only. */
export const SERVERLESS_SQLITE_PATH = "/tmp/project-forecast/data.sqlite";

type Row = Record<string, unknown>;

function bind(dialect: Dialect, params: unknown[]): unknown[] {
  return params.map((value) => {
    if (typeof value === "boolean") return dialect === "sqlite" ? (value ? 1 : 0) : value;
    return value ?? null;
  });
}

function sqliteArgs(params: unknown[]): SQLInputValue[] {
  return bind("sqlite", params).map((value) => {
    if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "bigint") return value;
    if (value instanceof Uint8Array) return value;
    return value ? 1 : 0;
  });
}

function toPg(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

class SqliteDb implements Db {
  dialect = "sqlite" as const;
  private inTx = false;

  constructor(private db: DatabaseSync) {}

  async all<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
    const rows = this.db.prepare(sql).all(...sqliteArgs(params)) as Row[];
    return rows.map((row) => ({ ...row }) as T);
  }

  async get<T = Row>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    const row = this.db.prepare(sql).get(...sqliteArgs(params)) as Row | undefined;
    return row ? ({ ...row } as T) : undefined;
  }

  async run(sql: string, params: unknown[] = []): Promise<{ changes: number }> {
    const result = this.db.prepare(sql).run(...sqliteArgs(params));
    return { changes: Number(result.changes ?? 0) };
  }

  async transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
    if (this.inTx) return fn(this);
    this.db.exec("BEGIN");
    this.inTx = true;
    try {
      const result = await fn(this);
      this.db.exec("COMMIT");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    } finally {
      this.inTx = false;
    }
  }
}

type PgQueryable = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: Row[]; rowCount: number | null }>;
};

class PostgresDb implements Db {
  dialect = "postgres" as const;

  constructor(
    private client: PgQueryable,
    private inTx = false,
    private release?: () => void,
    private pool?: { connect: () => Promise<PgQueryable & { release: () => void }> },
  ) {}

  async all<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
    const result = await this.client.query(toPg(sql), bind(this.dialect, params));
    return result.rows as T[];
  }

  async get<T = Row>(sql: string, params: unknown[] = []): Promise<T | undefined> {
    const rows = await this.all<T>(sql, params);
    return rows[0];
  }

  async run(sql: string, params: unknown[] = []): Promise<{ changes: number }> {
    const result = await this.client.query(toPg(sql), bind(this.dialect, params));
    return { changes: result.rowCount ?? 0 };
  }

  async transaction<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
    if (this.inTx) return fn(this);
    if (!this.pool) throw new Error("Postgres pool is not configured.");
    const client = await this.pool.connect();
    const tx = new PostgresDb(client, true, client.release);
    try {
      await client.query("BEGIN");
      await client.query("select set_config('app.role', 'service', true)");
      const result = await fn(tx);
      await client.query("COMMIT");
      return result;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

function readIfPresent(path: string): string | null {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

function sqliteSchema(): string {
  return readIfPresent(join(process.cwd(), "src/lib/db/schema.sqlite.sql")) ?? SQLITE_SCHEMA_SQL;
}

export function directoryIsWritable(directory: string): boolean {
  try {
    mkdirSync(directory, { recursive: true });
    accessSync(directory, constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Default SQLite location.
 * An explicit SQLITE_PATH always wins.
 * On Vercel, or when ./data cannot be created, use /tmp so the read-only
 * /var/task filesystem does not crash API routes.
 */
export function resolveSqlitePath(
  env: Record<string, string | undefined> = process.env,
  cwd = process.cwd(),
  canWrite: (directory: string) => boolean = directoryIsWritable,
): string {
  if (env.SQLITE_PATH) return env.SQLITE_PATH;
  if (env.VERCEL === "1") return SERVERLESS_SQLITE_PATH;
  const localDir = join(cwd, "data");
  if (!canWrite(localDir)) return SERVERLESS_SQLITE_PATH;
  return join(localDir, "dev.sqlite");
}

export function createSqliteMemory(): Db {
  const db = new DatabaseSync(":memory:");
  db.exec(sqliteSchema());
  return new SqliteDb(db);
}

export function createSqliteFile(path: string): Db {
  mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec(sqliteSchema());
  return new SqliteDb(db);
}

export async function createPostgres(connectionString: string): Promise<Db> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString, max: 8 });
  pool.on("connect", (client) => {
    void client.query("select set_config('app.role', 'service', false)");
  });
  const sql = readIfPresent(join(process.cwd(), "supabase/migrations/0001_init.sql")) ?? POSTGRES_MIGRATION_SQL;
  const client = await pool.connect();
  try {
    await client.query(sql);
  } finally {
    client.release();
  }
  return new PostgresDb(pool, false, undefined, pool);
}

let singleton: Db | null = null;

export function isDemoMode(): boolean {
  if (process.env.DEMO_MODE === "true") return true;
  if (process.env.DEMO_MODE === "false") return false;
  return !process.env.DATABASE_URL;
}

export function setStore(db: Db | null): void {
  singleton = db;
}

export function getStore(): Db {
  if (!singleton) {
    throw new Error("Store is not ready. Call openStore() during startup.");
  }
  return singleton;
}

let opening: Promise<Db> | null = null;

export function openStore(): Promise<Db> {
  if (singleton) return Promise.resolve(singleton);
  if (!opening) {
    opening = (async () => {
      const url = process.env.DATABASE_URL;
      const db = url
        ? await createPostgres(url)
        : createSqliteFile(resolveSqlitePath());
      if (isDemoMode()) {
        await seedDemoIfEmpty(db);
        await linkVerifiedDevnetMarket(db);
      }
      singleton = db;
      return db;
    })().finally(() => {
      opening = null;
    });
  }
  return opening;
}

async function seedDemoIfEmpty(db: Db): Promise<void> {
  const row = await db.get<{ n: number }>("select count(*) as n from questions");
  if (Number(row?.n ?? 0) > 0) return;
  await seedDemo(db);
}

/** Attach the finalized proof market when a demo question has no market yet. Does not overwrite an editor's link. */
export async function linkVerifiedDevnetMarket(db: Db, now = Date.now()): Promise<void> {
  const stamp = new Date(now).toISOString();
  await db.run(
    `update questions set market_pubkey = ?, updated_at = ?
     where id = ? and (market_pubkey is null or market_pubkey = '')`,
    [PROOF_MARKET, stamp, "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1"],
  );
  const titles: [string, string][] = [
    ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1", "Will SOL close green today?"],
    ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2", "Will Solana avoid a major incident today?"],
    ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3", "Will this repo stay public through close?"],
  ];
  for (const [id, title] of titles) {
    await db.run(`update questions set title = ?, updated_at = ? where id = ? and is_demo = ?`, [title, stamp, id, true]);
  }
}

export async function seedDemo(db: Db, now = Date.now()): Promise<void> {
  const stamp = new Date(now).toISOString();
  const today = utcDay(stamp);
  const weekStart = utcWeekStart(stamp);
  const earlier = weekStart === today ? addUtcDays(today, -2) : weekStart;

  const users = [
    ["11111111-1111-4111-8111-111111111111", "demo_ada"],
    ["22222222-2222-4222-8222-222222222222", "demo_bao"],
    ["33333333-3333-4333-8333-333333333333", "demo_cio"],
  ] as const;

  for (const [id, handle] of users) {
    await db.run(
      `insert into users (id, handle, email, alias, role, is_demo, created_at)
       values (?, ?, null, null, 'player', ?, ?)`,
      [id, handle, true, stamp],
    );
  }

  const resolved = [
    {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
      title: "DEMO · Monday desk opened",
      rule: "DEMO fixture. Resolves YES. Included so the weekly board is visible in local play. Excluded from production analytics.",
      outcome: "YES" as const,
      calls: [80, 50, 20],
    },
    {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
      title: "DEMO · Build stayed green",
      rule: "DEMO fixture. Resolves NO. A wrong-side call scores the complement. Excluded from production analytics.",
      outcome: "NO" as const,
      calls: [80, 20, 50],
    },
    {
      id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
      title: "DEMO · Three questions shipped",
      rule: "DEMO fixture. Resolves YES. Three resolved calls make a player eligible for the weekly board.",
      outcome: "YES" as const,
      calls: [95, 80, 50],
    },
  ];

  for (const question of resolved) {
    await insertQuestion(db, {
      id: question.id,
      title: question.title,
      rule: question.rule,
      status: "RESOLVED",
      dropOn: earlier,
      openAt: `${earlier}T12:00:00.000Z`,
      closeAt: `${earlier}T18:00:00.000Z`,
      outcome: question.outcome,
      forecastCount: 3,
      now: stamp,
    });
    await db.run(
      `insert into resolutions (id, question_id, outcome, evidence_url, approved_by, notes, created_at)
       values (?, ?, ?, ?, null, ?, ?)`,
      [
        crypto.randomUUID(),
        question.id,
        question.outcome,
        "https://example.com/demo-evidence",
        "DEMO fixture resolution. Not a live editorial decision.",
        stamp,
      ],
    );
    for (let i = 0; i < users.length; i++) {
      const percent = question.calls[i];
      const forecastId = crypto.randomUUID();
      const receiptId = crypto.randomUUID();
      await db.run(
        `insert into forecasts (id, user_id, question_id, p, percent, created_at) values (?, ?, ?, ?, ?, ?)`,
        [forecastId, users[i][0], question.id, percent / 100, percent, stamp],
      );
      await db.run(
        `insert into receipts (id, forecast_id, user_id, question_id, visibility, public_alias, show_chain_link, created_at)
         values (?, ?, ?, ?, 'private', null, ?, ?)`,
        [receiptId, forecastId, users[i][0], question.id, false, stamp],
      );
      await db.run(
        `insert into scores (id, forecast_id, question_id, user_id, points, brier, week_start, is_demo, created_at)
         values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          crypto.randomUUID(),
          forecastId,
          question.id,
          users[i][0],
          pointsFor(percent, question.outcome),
          brierLoss(percent, question.outcome),
          utcWeekStart(earlier),
          true,
          stamp,
        ],
      );
    }
  }

  const close = new Date(now);
  close.setUTCHours(23, 59, 0, 0);
  if (close.getTime() - now < 2 * 60 * 60 * 1000) close.setUTCDate(close.getUTCDate() + 1);
  const openQuestions = [
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
      title: "Will SOL close green today?",
      category: "Markets",
      rule: "DEMO fixture. Resolves YES if the editor's SOL/USD UTC daily candle (Coinbase SOL-USD) closes strictly above its open. A missing print voids the question. Evidence is the candle URL. This call is free-play and is not a trade. The linked devnet market is a resolved proof (YES), test mUSDC with zero monetary value, and it does not score this question.",
      market: PROOF_MARKET,
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
      title: "Will Solana avoid a major incident today?",
      category: "Network",
      rule: "DEMO fixture. Resolves YES if status.solana.com lists no new Major or Critical incident whose start falls before close. Evidence is the status history URL.",
    },
    {
      id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
      title: "Will this repo stay public through close?",
      category: "Desk",
      rule: "DEMO fixture. Resolves YES if this FORECAST repository's default branch is publicly readable at close. A 404 or takedown is NO. Evidence is the repository URL.",
    },
  ];

  for (const question of openQuestions) {
    await insertQuestion(db, {
      id: question.id,
      title: question.title,
      rule: question.rule,
      category: question.category,
      status: "OPEN",
      dropOn: utcDay(close.toISOString()),
      openAt: stamp,
      closeAt: close.toISOString(),
      outcome: null,
      forecastCount: 3,
      now: stamp,
      market: "market" in question ? question.market : null,
    });
    const percents = [40, 55, 70];
    for (let i = 0; i < users.length; i++) {
      const forecastId = crypto.randomUUID();
      await db.run(
        `insert into forecasts (id, user_id, question_id, p, percent, created_at) values (?, ?, ?, ?, ?, ?)`,
        [forecastId, users[i][0], question.id, percents[i] / 100, percents[i], stamp],
      );
      await db.run(
        `insert into receipts (id, forecast_id, user_id, question_id, visibility, public_alias, show_chain_link, created_at)
         values (?, ?, ?, ?, 'private', null, ?, ?)`,
        [crypto.randomUUID(), forecastId, users[i][0], question.id, false, stamp],
      );
    }
  }

  const squadId = "cccccccc-cccc-4ccc-8ccc-ccccccccccc1";
  await db.run(
    `insert into squads (id, name, owner_id, is_demo, created_at) values (?, ?, ?, ?, ?)`,
    [squadId, "DEMO · Night Desk", users[0][0], true, stamp],
  );
  for (let i = 0; i < users.length; i++) {
    await db.run(
      `insert into memberships (id, squad_id, user_id, role, created_at) values (?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), squadId, users[i][0], i === 0 ? "owner" : "member", stamp],
    );
  }
}

async function insertQuestion(
  db: Db,
  input: {
    id: string;
    title: string;
    rule: string;
    category?: string;
    status: string;
    dropOn: string;
    openAt: string;
    closeAt: string;
    outcome: "YES" | "NO" | null;
    forecastCount: number;
    now: string;
    market?: string | null;
  },
) {
  const slug = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  await db.run(
    `insert into questions (
      id, slug, title, rule_text, category, status, drop_on, open_at, close_at,
      resolved_outcome, market_pubkey, paused, disputed, is_demo, forecast_count, created_at, updated_at
    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.id,
      slug,
      input.title,
      input.rule,
      input.category ?? "DEMO",
      input.status,
      input.dropOn,
      input.openAt,
      input.closeAt,
      input.outcome,
      input.market ?? null,
      false,
      false,
      true,
      input.forecastCount,
      input.now,
      input.now,
    ],
  );
}
