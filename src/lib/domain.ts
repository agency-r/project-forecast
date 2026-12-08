import { createHash, randomBytes } from "node:crypto";
import { AppError, isUniqueViolation } from "@/lib/errors";
import {
  addUtcDays,
  assertPercent,
  brierLoss,
  percentToP,
  pointsFor,
  utcDay,
  utcWeekStart,
  type Outcome,
} from "@/lib/scoring";
import type { Db, Question, QuestionStatus, User, Visibility } from "@/lib/db/types";

export type { QuestionStatus };

type Row = Record<string, unknown>;

function asBool(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "t" || value === "true";
}
function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}
function asDay(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}
function asNum(value: unknown): number {
  return typeof value === "number" ? value : Number(value);
}
function asStr(value: unknown): string {
  return String(value);
}
function asNull(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  return String(value);
}

export function mapUser(row: Row): User {
  return {
    id: asStr(row.id),
    handle: asStr(row.handle),
    email: asNull(row.email),
    alias: asNull(row.alias),
    role: row.role === "admin" ? "admin" : "player",
    isDemo: asBool(row.is_demo),
    createdAt: asIso(row.created_at),
  };
}

export function mapQuestion(row: Row): Question {
  return {
    id: asStr(row.id),
    slug: asStr(row.slug),
    title: asStr(row.title),
    ruleText: asStr(row.rule_text),
    category: asNull(row.category),
    status: asStr(row.status) as QuestionStatus,
    dropOn: asDay(row.drop_on),
    openAt: row.open_at ? asIso(row.open_at) : null,
    closeAt: asIso(row.close_at),
    resolvedOutcome: row.resolved_outcome === "YES" || row.resolved_outcome === "NO" ? row.resolved_outcome : null,
    marketPubkey: asNull(row.market_pubkey),
    paused: asBool(row.paused),
    disputed: asBool(row.disputed),
    isDemo: asBool(row.is_demo),
    forecastCount: asNum(row.forecast_count),
    createdAt: asIso(row.created_at),
    updatedAt: asIso(row.updated_at),
  };
}

const TRANSITIONS: Record<QuestionStatus, QuestionStatus[]> = {
  DRAFT: ["APPROVED"],
  APPROVED: ["OPEN"],
  OPEN: ["LOCKED", "VOID"],
  LOCKED: ["RESOLVED", "VOID"],
  RESOLVED: ["VOID"],
  VOID: [],
};

export async function getUser(db: Db, id: string): Promise<User | null> {
  const row = await db.get(`select * from users where id = ?`, [id]);
  return row ? mapUser(row) : null;
}

export async function signIn(
  db: Db,
  input: { handle: string; email?: string | null; makeAdmin: boolean },
  now = Date.now(),
): Promise<User> {
  const handle = input.handle.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(handle)) {
    throw new AppError(400, "handle", "Use 3–20 letters, numbers, or underscores.");
  }
  if (handle.startsWith("demo_")) {
    throw new AppError(400, "handle", "That handle is reserved for DEMO fixtures. Pick another.");
  }
  let email: string | null = null;
  if (input.email && input.email.trim()) {
    email = input.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new AppError(400, "email", "That email does not look right.");
    }
  }
  const existing = await db.get(`select * from users where handle = ?`, [handle]);
  const stamp = new Date(now).toISOString();
  if (!existing) {
    const id = crypto.randomUUID();
    await db.run(
      `insert into users (id, handle, email, alias, role, is_demo, created_at) values (?, ?, ?, null, ?, ?, ?)`,
      [id, handle, email, input.makeAdmin ? "admin" : "player", false, stamp],
    );
    const created = await getUser(db, id);
    if (!created) throw new AppError(500, "internal", "Could not create the player.");
    return created;
  }
  const user = mapUser(existing);
  if (user.isDemo) {
    throw new AppError(400, "handle", "That handle is a DEMO fixture. Pick another.");
  }
  const role = input.makeAdmin ? "admin" : user.role;
  await db.run(`update users set email = coalesce(?, email), role = ? where id = ?`, [email, role, user.id]);
  return (await getUser(db, user.id))!;
}

async function mustQuestion(db: Db, id: string): Promise<Question> {
  const row = await db.get(`select * from questions where id = ?`, [id]);
  if (!row) throw new AppError(404, "not_found", "Question not found.");
  return mapQuestion(row);
}

export interface Distribution {
  total: number;
  meanPercent: number | null;
  buckets: { from: number; to: number; label: string; count: number }[];
}

const BANDS: [number, number][] = [
  [5, 14],
  [15, 24],
  [25, 34],
  [35, 44],
  [45, 54],
  [55, 64],
  [65, 74],
  [75, 84],
  [85, 95],
];

export async function distributionFor(db: Db, questionId: string, includeDemo = true): Promise<Distribution> {
  const rows = await db.all(
    `select f.percent as percent, u.is_demo as is_demo
     from forecasts f join users u on u.id = f.user_id
     where f.question_id = ?`,
    [questionId],
  );
  const counts = new Map<number, number>();
  let total = 0;
  let sum = 0;
  for (const row of rows) {
    if (!includeDemo && asBool(row.is_demo)) continue;
    const percent = asNum(row.percent);
    counts.set(percent, (counts.get(percent) ?? 0) + 1);
    total += 1;
    sum += percent;
  }
  return {
    total,
    meanPercent: total ? sum / total : null,
    buckets: BANDS.map(([from, to]) => {
      let count = 0;
      for (const [percent, n] of counts) if (percent >= from && percent <= to) count += n;
      return { from, to, label: `${from}–${to}%`, count };
    }),
  };
}

export interface QuestionCard {
  question: Question;
  yourForecast: { id: string; percent: number; p: number; receiptId: string } | null;
  distribution: Distribution | null;
}

async function attachCard(db: Db, question: Question, userId: string | null, includeDemo: boolean): Promise<QuestionCard> {
  let yourForecast: QuestionCard["yourForecast"] = null;
  if (userId) {
    const row = await db.get(
      `select f.id, f.percent, r.id as receipt_id
       from forecasts f join receipts r on r.forecast_id = f.id
       where f.user_id = ? and f.question_id = ?`,
      [userId, question.id],
    );
    if (row) {
      const percent = asNum(row.percent);
      yourForecast = { id: asStr(row.id), percent, p: percent / 100, receiptId: asStr(row.receipt_id) };
    }
  }
  const reveal = Boolean(yourForecast) || question.status === "RESOLVED";
  return {
    question,
    yourForecast,
    distribution: reveal ? await distributionFor(db, question.id, includeDemo || question.isDemo) : null,
  };
}

export async function listToday(db: Db, userId: string | null, now = Date.now(), includeDemo = true): Promise<QuestionCard[]> {
  const day = utcDay(new Date(now).toISOString());
  const rows = await db.all(
    `select * from questions
     where (status = 'OPEN') or (drop_on = ? and status in ('LOCKED', 'RESOLVED'))
     order by close_at asc`,
    [day],
  );
  const questions = rows.map(mapQuestion).filter((question) => includeDemo || !question.isDemo);
  const curated = [
    "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
    "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
    "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3",
  ];
  const byId = new Map(questions.map((question) => [question.id, question]));
  const drop = curated.map((id) => byId.get(id)).filter((question): question is Question => Boolean(question));
  const chosen = (drop.length > 0 ? drop : questions.filter((question) => question.status === "OPEN" && Date.parse(question.closeAt) > now)).slice(0, 3);
  const cards: QuestionCard[] = [];
  for (const question of chosen) cards.push(await attachCard(db, question, userId, includeDemo));
  return cards;
}

export async function getQuestionCard(
  db: Db,
  id: string,
  userId: string | null,
  includeDemo = true,
): Promise<QuestionCard> {
  const question = await mustQuestion(db, id);
  if (question.isDemo && !includeDemo) throw new AppError(404, "not_found", "Question not found.");
  return attachCard(db, question, userId, includeDemo);
}

export async function submitForecast(
  db: Db,
  userId: string,
  input: { questionId: string; percent: number; confirm: boolean; includeDemo?: boolean },
  now = Date.now(),
) {
  if (input.confirm !== true) {
    throw new AppError(400, "confirm", "Confirm the call before it can be locked.");
  }
  let percent: number;
  try {
    percent = assertPercent(input.percent);
  } catch {
    throw new AppError(400, "percent", "Probability must be an integer from 5 to 95.");
  }
  const user = await getUser(db, userId);
  if (!user) throw new AppError(401, "auth", "Sign in to continue.");
  const preview = await mustQuestion(db, input.questionId);
  if (preview.status === "OPEN" && Date.parse(preview.closeAt) <= now) {
    await db.run(`update questions set status = 'LOCKED', updated_at = ? where id = ? and status = 'OPEN'`, [
      new Date(now).toISOString(),
      preview.id,
    ]);
    throw new AppError(409, "late", "The desk is closed. Late calls are rejected.");
  }
  return db.transaction(async (tx) => {
    const question = await mustQuestion(tx, input.questionId);
    if (question.paused) throw new AppError(409, "paused", "This question is paused.");
    if (question.status !== "OPEN") throw new AppError(409, "closed", "This question is not open for calls.");
    if (Date.parse(question.closeAt) <= now) {
      throw new AppError(409, "late", "The desk is closed. Late calls are rejected.");
    }
    const existing = await tx.get(`select id, percent from forecasts where user_id = ? and question_id = ?`, [
      userId,
      question.id,
    ]);
    if (existing) throw new AppError(409, "duplicate", "You already locked a call on this question.");
    const id = crypto.randomUUID();
    const receiptId = crypto.randomUUID();
    const created = new Date(now).toISOString();
    try {
      await tx.run(
        `insert into forecasts (id, user_id, question_id, p, percent, created_at) values (?, ?, ?, ?, ?, ?)`,
        [id, userId, question.id, percentToP(percent), percent, created],
      );
    } catch (error) {
      if (isUniqueViolation(error)) throw new AppError(409, "duplicate", "You already locked a call on this question.");
      throw error;
    }
    await tx.run(
      `insert into receipts (id, forecast_id, user_id, question_id, visibility, public_alias, show_chain_link, created_at)
       values (?, ?, ?, ?, 'private', null, ?, ?)`,
      [receiptId, id, userId, question.id, false, created],
    );
    await tx.run(`update questions set forecast_count = forecast_count + 1, updated_at = ? where id = ?`, [
      created,
      question.id,
    ]);
    const source = user.isDemo || question.isDemo ? "demo" : "live";
    await tx.run(
      `insert into events (id, name, user_id, question_id, source, payload, created_at)
       values (?, 'forecast_submitted', ?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), userId, question.id, source, JSON.stringify({ percent }), created],
    );
    return {
      forecast: { id, questionId: question.id, percent, p: percentToP(percent), receiptId, createdAt: created },
      distribution: await distributionFor(tx, question.id, input.includeDemo !== false || question.isDemo),
      market: question.marketPubkey ? { pubkey: question.marketPubkey, cluster: "devnet" as const } : null,
    };
  });
}

export interface RankRow {
  rank: number | null;
  userId: string;
  handle: string;
  alias: string | null;
  isDemo: boolean;
  points: number;
  calls: number;
  resolvedCalls: number;
  participation: number;
  meanBrier: number | null;
  eligible: boolean;
}

export async function weeklyRanks(db: Db, weekStart: string, includeDemo = true) {
  const weekEnd = addUtcDays(weekStart, 7);
  let questions = (await db.all(
    `select * from questions where drop_on >= ? and drop_on < ? and status in ('OPEN', 'LOCKED', 'RESOLVED')`,
    [weekStart, weekEnd],
  )).map(mapQuestion);
  if (!includeDemo) questions = questions.filter((question) => !question.isDemo);
  const shared = questions.length;
  if (shared === 0) {
    return { weekStart, weekEnd, questionCount: 0, eligible: [] as RankRow[], ineligible: [] as RankRow[] };
  }
  const ids = questions.map((question) => question.id);
  const status = new Map(questions.map((question) => [question.id, question.status]));
  const forecasts = await db.all(
    `select f.user_id, f.question_id, u.handle, u.alias, u.is_demo as user_demo, s.points as points, s.brier as brier
     from forecasts f
     join users u on u.id = f.user_id
     left join scores s on s.forecast_id = f.id
     where f.question_id in (${ids.map(() => "?").join(",")})`,
    ids,
  );
  const byUser = new Map<
    string,
    { handle: string; alias: string | null; isDemo: boolean; calls: number; resolvedCalls: number; points: number; brierSum: number; brierN: number }
  >();
  for (const row of forecasts) {
    if (!includeDemo && asBool(row.user_demo)) continue;
    const userId = asStr(row.user_id);
    const entry = byUser.get(userId) ?? {
      handle: asStr(row.handle),
      alias: asNull(row.alias),
      isDemo: asBool(row.user_demo),
      calls: 0,
      resolvedCalls: 0,
      points: 0,
      brierSum: 0,
      brierN: 0,
    };
    entry.calls += 1;
    if (status.get(asStr(row.question_id)) === "RESOLVED") entry.resolvedCalls += 1;
    if (row.points !== null && row.points !== undefined) {
      entry.points += asNum(row.points);
      entry.brierSum += asNum(row.brier);
      entry.brierN += 1;
    }
    byUser.set(userId, entry);
  }
  const rows: RankRow[] = [...byUser.entries()].map(([userId, entry]) => ({
    rank: null,
    userId,
    handle: entry.handle,
    alias: entry.alias,
    isDemo: entry.isDemo,
    points: Math.round(entry.points * 100) / 100,
    calls: entry.calls,
    resolvedCalls: entry.resolvedCalls,
    participation: shared ? entry.calls / shared : 0,
    meanBrier: entry.brierN ? entry.brierSum / entry.brierN : null,
    eligible: entry.resolvedCalls >= 3,
  }));
  const eligible = rows.filter((row) => row.eligible).sort(sortBoard);
  const ineligible = rows.filter((row) => !row.eligible).sort((a, b) => b.resolvedCalls - a.resolvedCalls || a.handle.localeCompare(b.handle));
  assignRanks(eligible);
  return { weekStart, weekEnd, questionCount: shared, eligible, ineligible };
}

function sortBoard(a: RankRow, b: RankRow): number {
  return b.points - a.points || a.handle.localeCompare(b.handle);
}

function assignRanks(rows: RankRow[]): void {
  let last: number | null = null;
  rows.forEach((row, index) => {
    if (last === null || row.points !== last) {
      row.rank = index + 1;
      last = row.points;
    } else {
      row.rank = rows[index - 1].rank;
    }
  });
}

export async function squadStandings(db: Db, weekStart: string, includeDemo = true) {
  const board = await weeklyRanks(db, weekStart, includeDemo);
  const points = new Map<string, number>();
  for (const row of [...board.eligible, ...board.ineligible]) points.set(row.userId, row.points);
  const squads = (await db.all(`select * from squads order by created_at asc`)).filter((row) => includeDemo || !asBool(row.is_demo));
  const standings: {
    squadId: string;
    name: string;
    isDemo: boolean;
    members: number;
    points: number;
    meanPoints: number;
    rank: number | null;
  }[] = [];
  for (const squad of squads) {
    const members = await db.all(`select user_id from memberships where squad_id = ?`, [squad.id]);
    const total = members.reduce((sum, member) => sum + (points.get(asStr(member.user_id)) ?? 0), 0);
    standings.push({
      squadId: asStr(squad.id),
      name: asStr(squad.name),
      isDemo: asBool(squad.is_demo),
      members: members.length,
      points: Math.round(total * 100) / 100,
      meanPoints: members.length ? Math.round((total / members.length) * 100) / 100 : 0,
      rank: null as number | null,
    });
  }
  standings.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  let last: number | null = null;
  standings.forEach((row, index) => {
    if (last === null || row.points !== last) {
      row.rank = index + 1;
      last = row.points;
    } else row.rank = standings[index - 1].rank;
  });
  return { weekStart, standings };
}

function slugify(title: string): string {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
  return `${base || "question"}-${randomBytes(3).toString("hex")}`;
}

export interface Editor {
  id: string;
  handle: string;
  role: "admin" | "player";
}

async function audit(db: Db, actorId: string | null, action: string, entityType: string, entityId: string, detail: unknown, now: number) {
  await db.run(
    `insert into audit_logs (id, actor_id, action, entity_type, entity_id, detail, created_at) values (?, ?, ?, ?, ?, ?, ?)`,
    [crypto.randomUUID(), actorId, action, entityType, entityId, JSON.stringify(detail ?? {}), new Date(now).toISOString()],
  );
}

function assertMarket(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value)) {
    throw new AppError(400, "market", "Market address should be a base58 Solana public key.");
  }
  return value;
}

export async function createQuestion(
  db: Db,
  editor: Editor,
  input: { title: string; ruleText: string; closeAt: string; dropOn?: string; category?: string; marketPubkey?: string | null },
  now = Date.now(),
) {
  const title = input.title?.trim() ?? "";
  const ruleText = input.ruleText?.trim() ?? "";
  if (title.length < 8 || title.length > 140) throw new AppError(400, "title", "Title should be 8–140 characters.");
  if (ruleText.length < 20) throw new AppError(400, "rule", "Write a resolution rule before this can be drafted.");
  const close = new Date(input.closeAt);
  if (Number.isNaN(close.getTime())) throw new AppError(400, "close_at", "closeAt must be an ISO timestamp.");
  const dropOn = input.dropOn ?? utcDay(close.toISOString());
  const id = crypto.randomUUID();
  const stamp = new Date(now).toISOString();
  await db.run(
    `insert into questions (
      id, slug, title, rule_text, category, status, drop_on, open_at, close_at, resolved_outcome,
      market_pubkey, paused, disputed, is_demo, forecast_count, created_at, updated_at
    ) values (?, ?, ?, ?, ?, 'DRAFT', ?, null, ?, null, ?, ?, ?, ?, 0, ?, ?)`,
    [id, slugify(title), title, ruleText, input.category?.trim() || null, dropOn, close.toISOString(), assertMarket(input.marketPubkey), false, false, false, stamp, stamp],
  );
  await audit(db, editor.id, "question_create", "question", id, { title }, now);
  return mustQuestion(db, id);
}

export async function updateQuestion(
  db: Db,
  editor: Editor,
  id: string,
  patch: { title?: string; ruleText?: string; closeAt?: string; marketPubkey?: string | null; category?: string },
  now = Date.now(),
) {
  const question = await mustQuestion(db, id);
  const locked = question.forecastCount > 0;
  if (locked && (patch.title !== undefined || patch.ruleText !== undefined || patch.closeAt !== undefined)) {
    throw new AppError(409, "immutable", "The rule is frozen after the first forecast.");
  }
  const title = patch.title?.trim() ?? question.title;
  const ruleText = patch.ruleText?.trim() ?? question.ruleText;
  const closeAt = patch.closeAt ? new Date(patch.closeAt).toISOString() : question.closeAt;
  if (patch.closeAt && Number.isNaN(Date.parse(patch.closeAt))) throw new AppError(400, "close_at", "closeAt must be an ISO timestamp.");
  const market = patch.marketPubkey !== undefined ? assertMarket(patch.marketPubkey) : question.marketPubkey;
  await db.run(
    `update questions set title = ?, rule_text = ?, close_at = ?, market_pubkey = ?, category = ?, updated_at = ? where id = ?`,
    [title, ruleText, closeAt, market, patch.category ?? question.category, new Date(now).toISOString(), id],
  );
  await audit(db, editor.id, "question_update", "question", id, { locked, fields: Object.keys(patch) }, now);
  return mustQuestion(db, id);
}

export async function transitionQuestion(db: Db, editor: Editor, id: string, to: QuestionStatus, now = Date.now()) {
  const question = await mustQuestion(db, id);
  if (!TRANSITIONS[question.status].includes(to)) {
    throw new AppError(409, "transition", `Cannot move ${question.status} to ${to}.`);
  }
  if (to === "RESOLVED") throw new AppError(409, "transition", "Resolve with evidence and an editor approval.");
  if (to === "VOID") throw new AppError(409, "transition", "Void with a reason.");
  const stamp = new Date(now).toISOString();
  const openAt = to === "OPEN" ? question.openAt ?? stamp : question.openAt;
  await db.run(`update questions set status = ?, open_at = ?, updated_at = ? where id = ?`, [to, openAt, stamp, id]);
  await audit(db, editor.id, "question_transition", "question", id, { from: question.status, to }, now);
  return mustQuestion(db, id);
}

function assertEvidence(url: string): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new AppError(400, "evidence", "Evidence must be an http(s) URL.");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new AppError(400, "evidence", "Evidence must be an http(s) URL.");
  }
  return url;
}

export async function resolveQuestion(
  db: Db,
  editor: Editor,
  id: string,
  input: { outcome: Outcome; evidenceUrl: string; confirm: boolean; notes?: string },
  now = Date.now(),
) {
  if (!editor.id) throw new AppError(401, "auth", "A signed-in editor has to approve a resolution.");
  if (input.confirm !== true) throw new AppError(400, "confirm", "Confirm that you reviewed the evidence.");
  if (input.outcome !== "YES" && input.outcome !== "NO") throw new AppError(400, "outcome", "Outcome must be YES or NO.");
  const evidenceUrl = assertEvidence(input.evidenceUrl ?? "");
  const question = await mustQuestion(db, id);
  if (question.status === "RESOLVED") {
    if (question.resolvedOutcome !== input.outcome) {
      throw new AppError(409, "outcome_locked", "This question already resolved the other way. Void it before a new outcome.");
    }
    const scoring = await runScoringJob(db, editor, id, now);
    return { question, scoring, idempotent: true };
  }
  if (question.status !== "LOCKED") {
    throw new AppError(409, "transition", "Lock the question before resolving it.");
  }
  const stamp = new Date(now).toISOString();
  await db.transaction(async (tx) => {
    await tx.run(
      `insert into resolutions (id, question_id, outcome, evidence_url, approved_by, notes, created_at)
       values (?, ?, ?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), id, input.outcome, evidenceUrl, editor.id, input.notes?.trim() || null, stamp],
    );
    await tx.run(
      `update questions set status = 'RESOLVED', resolved_outcome = ?, updated_at = ? where id = ?`,
      [input.outcome, stamp, id],
    );
    await audit(tx, editor.id, "question_resolve", "question", id, { outcome: input.outcome, evidenceUrl }, now);
  });
  const scoring = await runScoringJob(db, editor, id, now);
  return { question: await mustQuestion(db, id), scoring, idempotent: false };
}

export async function voidQuestion(db: Db, editor: Editor, id: string, reason: string, now = Date.now()) {
  const question = await mustQuestion(db, id);
  if (!TRANSITIONS[question.status].includes("VOID")) {
    throw new AppError(409, "transition", `Cannot void a ${question.status} question.`);
  }
  if (!reason || reason.trim().length < 8) throw new AppError(400, "reason", "A void needs a short reason.");
  const stamp = new Date(now).toISOString();
  await db.transaction(async (tx) => {
    await tx.run(`delete from scores where question_id = ?`, [id]);
    await tx.run(
      `update questions set status = 'VOID', resolved_outcome = null, updated_at = ? where id = ?`,
      [stamp, id],
    );
    await audit(tx, editor.id, "question_void", "question", id, { from: question.status, reason: reason.trim() }, now);
  });
  return mustQuestion(db, id);
}

export async function setQuestionFlags(
  db: Db,
  editor: Editor,
  id: string,
  flags: { paused?: boolean; disputed?: boolean },
  now = Date.now(),
) {
  const question = await mustQuestion(db, id);
  const paused = flags.paused ?? question.paused;
  const disputed = flags.disputed ?? question.disputed;
  await db.run(`update questions set paused = ?, disputed = ?, updated_at = ? where id = ?`, [
    paused,
    disputed,
    new Date(now).toISOString(),
    id,
  ]);
  await audit(db, editor.id, "question_flags", "question", id, { paused, disputed }, now);
  return mustQuestion(db, id);
}

export async function runScoringJob(db: Db, editor: Editor, questionId: string, now = Date.now()) {
  const question = await mustQuestion(db, questionId);
  if (question.status !== "RESOLVED" || !question.resolvedOutcome) {
    throw new AppError(409, "not_resolved", "Scoring runs only after a resolution.");
  }
  const outcome = question.resolvedOutcome;
  const missing = await db.all(
    `select f.id, f.user_id, f.percent, u.is_demo as user_demo
     from forecasts f join users u on u.id = f.user_id
     where f.question_id = ?
       and not exists (select 1 from scores s where s.forecast_id = f.id)`,
    [questionId],
  );
  const stamp = new Date(now).toISOString();
  const week = utcWeekStart(question.dropOn);
  let inserted = 0;
  await db.transaction(async (tx) => {
    for (const row of missing) {
      const percent = asNum(row.percent);
      try {
        await tx.run(
          `insert into scores (id, forecast_id, question_id, user_id, points, brier, week_start, is_demo, created_at)
           values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            crypto.randomUUID(),
            asStr(row.id),
            questionId,
            asStr(row.user_id),
            pointsFor(percent, outcome),
            brierLoss(percent, outcome),
            week,
            asBool(row.user_demo) || question.isDemo,
            stamp,
          ],
        );
        inserted += 1;
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
      }
    }
    await audit(tx, editor.id, "scoring_job", "question", questionId, { inserted, outcome }, now);
  });
  return { inserted, questionId };
}

export async function listQuestions(db: Db, includeDemo = true): Promise<Question[]> {
  const rows = await db.all(`select * from questions order by drop_on desc, created_at desc`);
  return rows.map(mapQuestion).filter((question) => includeDemo || !question.isDemo);
}

export async function listAudit(db: Db, limit = 40) {
  const rows = await db.all(`select * from audit_logs order by created_at desc limit ?`, [Math.min(limit, 100)]);
  return rows.map((row) => ({
    id: asStr(row.id),
    actorId: asNull(row.actor_id),
    action: asStr(row.action),
    entityType: asStr(row.entity_type),
    entityId: asStr(row.entity_id),
    detail: asStr(row.detail),
    createdAt: asIso(row.created_at),
  }));
}

export async function createSquad(db: Db, userId: string, name: string, now = Date.now()) {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 40) throw new AppError(400, "name", "Squad name should be 2–40 characters.");
  const user = await getUser(db, userId);
  if (!user) throw new AppError(401, "auth", "Sign in to continue.");
  const id = crypto.randomUUID();
  const stamp = new Date(now).toISOString();
  await db.transaction(async (tx) => {
    await tx.run(`insert into squads (id, name, owner_id, is_demo, created_at) values (?, ?, ?, ?, ?)`, [
      id,
      trimmed,
      userId,
      user.isDemo,
      stamp,
    ]);
    await tx.run(`insert into memberships (id, squad_id, user_id, role, created_at) values (?, ?, ?, 'owner', ?)`, [
      crypto.randomUUID(),
      id,
      userId,
      stamp,
    ]);
  });
  return getSquad(db, id, userId);
}

async function membership(db: Db, squadId: string, userId: string) {
  return db.get(`select * from memberships where squad_id = ? and user_id = ?`, [squadId, userId]);
}

export async function listMySquads(db: Db, userId: string) {
  const rows = await db.all(
    `select s.*, m.role as member_role
     from squads s join memberships m on m.squad_id = s.id
     where m.user_id = ?
     order by s.created_at desc`,
    [userId],
  );
  return rows.map((row) => ({
    id: asStr(row.id),
    name: asStr(row.name),
    isDemo: asBool(row.is_demo),
    role: asStr(row.member_role),
    createdAt: asIso(row.created_at),
  }));
}

export async function getSquad(db: Db, id: string, viewerId: string | null) {
  const squad = await db.get(`select * from squads where id = ?`, [id]);
  if (!squad) throw new AppError(404, "not_found", "Squad not found.");
  const member = viewerId ? await membership(db, id, viewerId) : undefined;
  if (!member) throw new AppError(403, "forbidden", "This squad is invite-only.");
  const members = await db.all(
    `select u.id, u.handle, u.is_demo, m.role, m.created_at
     from memberships m join users u on u.id = m.user_id
     where m.squad_id = ?
     order by m.created_at asc`,
    [id],
  );
  const isOwner = asStr(member.role) === "owner";
  const invites = isOwner
    ? (await db.all(`select id, expires_at, revoked_at, use_count, created_at from invites where squad_id = ? order by created_at desc`, [id])).map((row) => ({
        id: asStr(row.id),
        expiresAt: asIso(row.expires_at),
        revokedAt: row.revoked_at ? asIso(row.revoked_at) : null,
        useCount: asNum(row.use_count),
        createdAt: asIso(row.created_at),
      }))
    : [];
  return {
    id: asStr(squad.id),
    name: asStr(squad.name),
    isDemo: asBool(squad.is_demo),
    role: asStr(member.role),
    members: members.map((row) => ({
      id: asStr(row.id),
      handle: asStr(row.handle),
      isDemo: asBool(row.is_demo),
      role: asStr(row.role),
    })),
    invites,
  };
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createInvite(db: Db, userId: string, squadId: string, expiresInHours = 168, now = Date.now()) {
  const squad = await getSquad(db, squadId, userId);
  if (squad.role !== "owner") throw new AppError(403, "forbidden", "Only the squad owner can mint invites.");
  if (expiresInHours < 1 || expiresInHours > 24 * 30) {
    throw new AppError(400, "expiry", "Invites last between 1 hour and 30 days.");
  }
  const token = randomBytes(32).toString("base64url");
  const id = crypto.randomUUID();
  const stamp = new Date(now).toISOString();
  const expires = new Date(now + expiresInHours * 60 * 60 * 1000).toISOString();
  await db.run(
    `insert into invites (id, squad_id, token_hash, created_by, expires_at, revoked_at, use_count, created_at)
     values (?, ?, ?, ?, ?, null, 0, ?)`,
    [id, squadId, hashToken(token), userId, expires, stamp],
  );
  return { id, token, expiresAt: expires, path: `/invite/${token}` };
}

export async function revokeInvite(db: Db, userId: string, squadId: string, inviteId: string, now = Date.now()) {
  const squad = await getSquad(db, squadId, userId);
  if (squad.role !== "owner") throw new AppError(403, "forbidden", "Only the squad owner can revoke invites.");
  const invite = await db.get(`select * from invites where id = ? and squad_id = ?`, [inviteId, squadId]);
  if (!invite) throw new AppError(404, "not_found", "Invite not found.");
  if (!invite.revoked_at) {
    await db.run(`update invites set revoked_at = ? where id = ?`, [new Date(now).toISOString(), inviteId]);
  }
  return { id: inviteId, revoked: true };
}

export async function previewInvite(db: Db, token: string, now = Date.now()) {
  const invite = await db.get(
    `select i.*, s.name as squad_name from invites i join squads s on s.id = i.squad_id where i.token_hash = ?`,
    [hashToken(token)],
  );
  if (!invite) throw new AppError(404, "not_found", "Invite not found.");
  const members = await db.get<{ n: number }>(`select count(*) as n from memberships where squad_id = ?`, [invite.squad_id]);
  return {
    squadId: asStr(invite.squad_id),
    squadName: asStr(invite.squad_name),
    expiresAt: asIso(invite.expires_at),
    revoked: Boolean(invite.revoked_at),
    expired: Date.parse(asIso(invite.expires_at)) <= now,
    memberCount: asNum(members?.n ?? 0),
  };
}

export async function redeemInvite(db: Db, userId: string, token: string, now = Date.now()) {
  const user = await getUser(db, userId);
  if (!user) throw new AppError(401, "auth", "Sign in to continue.");
  const hash = hashToken(token);
  return db.transaction(async (tx) => {
    const invite = await tx.get(`select * from invites where token_hash = ?`, [hash]);
    if (!invite) throw new AppError(404, "not_found", "Invite not found.");
    if (invite.revoked_at) throw new AppError(410, "revoked", "This invite was revoked.");
    if (Date.parse(asIso(invite.expires_at)) <= now) throw new AppError(410, "expired", "This invite has expired.");
    const existing = await tx.get(`select id from memberships where squad_id = ? and user_id = ?`, [invite.squad_id, userId]);
    if (existing) throw new AppError(409, "duplicate", "You are already in this squad.");
    try {
      await tx.run(
        `insert into memberships (id, squad_id, user_id, role, created_at) values (?, ?, ?, 'member', ?)`,
        [crypto.randomUUID(), invite.squad_id, userId, new Date(now).toISOString()],
      );
    } catch (error) {
      if (isUniqueViolation(error)) throw new AppError(409, "duplicate", "You are already in this squad.");
      throw error;
    }
    await tx.run(`update invites set use_count = use_count + 1 where id = ?`, [invite.id]);
    return { squadId: asStr(invite.squad_id) };
  });
}

const CHAIN_NOTE =
  "This is a separate Solana devnet test trade in mUSDC, which has no monetary value. The forecast itself is not on-chain.";

export interface ReceiptView {
  id: string;
  visibility: Visibility;
  question: { title: string; ruleText: string };
  call: { percent: number; p: number };
  submittedAt: string;
  outcome: Outcome | null;
  points: number | null;
  canonicalPath: string;
  alias: string | null;
  owner: boolean;
  showChainLink: boolean;
  chain: { explorerUrl: string; cluster: "devnet"; note: string } | null;
}

export async function getReceipt(db: Db, id: string, viewerId: string | null): Promise<ReceiptView> {
  const row = await db.get(
    `select r.*, f.percent, f.created_at as forecast_at, q.title, q.rule_text, q.status, q.resolved_outcome, s.points
     from receipts r
     join forecasts f on f.id = r.forecast_id
     join questions q on q.id = r.question_id
     join users u on u.id = r.user_id
     left join scores s on s.forecast_id = f.id
     where r.id = ?`,
    [id],
  );
  if (!row) throw new AppError(404, "not_found", "Receipt not found.");
  const owner = viewerId === asStr(row.user_id);
  const visibility = asStr(row.visibility) as Visibility;
  if (visibility !== "public" && !owner) throw new AppError(404, "private", "This receipt is private.");
  let chain: ReceiptView["chain"] = null;
  if (asBool(row.show_chain_link)) {
    const tx = await db.get(
      `select signature from chain_tx where user_id = ? and question_id = ? and cluster = 'devnet' and status = 'confirmed' order by created_at desc limit 1`,
      [row.user_id, row.question_id],
    );
    if (tx) {
      chain = {
        explorerUrl: `https://solscan.io/tx/${asStr(tx.signature)}?cluster=devnet`,
        cluster: "devnet",
        note: CHAIN_NOTE,
      };
    }
  }
  return {
    id: asStr(row.id),
    visibility,
    question: { title: asStr(row.title), ruleText: asStr(row.rule_text) },
    call: { percent: asNum(row.percent), p: asNum(row.percent) / 100 },
    submittedAt: asIso(row.forecast_at),
    outcome: row.status === "RESOLVED" && (row.resolved_outcome === "YES" || row.resolved_outcome === "NO") ? row.resolved_outcome : null,
    points: row.points === null || row.points === undefined ? null : asNum(row.points),
    canonicalPath: `/receipts/${asStr(row.id)}`,
    alias: asNull(row.public_alias),
    owner,
    showChainLink: asBool(row.show_chain_link),
    chain,
  };
}

export async function updateReceipt(
  db: Db,
  userId: string,
  id: string,
  patch: { visibility?: Visibility; publicAlias?: string | null; showChainLink?: boolean },
) {
  const row = await db.get(`select * from receipts where id = ?`, [id]);
  if (!row) throw new AppError(404, "not_found", "Receipt not found.");
  if (asStr(row.user_id) !== userId) throw new AppError(403, "forbidden", "Only the author can change this receipt.");
  let visibility = asStr(row.visibility) as Visibility;
  if (patch.visibility) {
    if (patch.visibility !== "public" && patch.visibility !== "private") {
      throw new AppError(400, "visibility", "Visibility is public or private.");
    }
    visibility = patch.visibility;
  }
  let alias = asNull(row.public_alias);
  if (patch.publicAlias !== undefined) {
    if (patch.publicAlias === null || patch.publicAlias.trim() === "") alias = null;
    else {
      const next = patch.publicAlias.trim();
      if (next.length < 2 || next.length > 24 || next.includes("@") || !/^[A-Za-z0-9 _.'-]+$/.test(next)) {
        throw new AppError(400, "alias", "Alias is 2–24 characters, with no email address.");
      }
      alias = next;
    }
  }
  const show = patch.showChainLink ?? asBool(row.show_chain_link);
  await db.run(`update receipts set visibility = ?, public_alias = ?, show_chain_link = ? where id = ?`, [
    visibility,
    alias,
    show,
    id,
  ]);
  return getReceipt(db, id, userId);
}

export async function listHistory(db: Db, userId: string) {
  const rows = await db.all(
    `select f.id as forecast_id, f.percent, f.created_at, q.id as question_id, q.title, q.status, q.resolved_outcome, q.is_demo,
            r.id as receipt_id, r.visibility, s.points
     from forecasts f
     join questions q on q.id = f.question_id
     join receipts r on r.forecast_id = f.id
     left join scores s on s.forecast_id = f.id
     where f.user_id = ?
     order by f.created_at desc`,
    [userId],
  );
  return rows.map((row) => ({
    forecastId: asStr(row.forecast_id),
    questionId: asStr(row.question_id),
    title: asStr(row.title),
    percent: asNum(row.percent),
    status: asStr(row.status),
    outcome: row.resolved_outcome === "YES" || row.resolved_outcome === "NO" ? row.resolved_outcome : null,
    points: row.points === null || row.points === undefined ? null : asNum(row.points),
    receiptId: asStr(row.receipt_id),
    visibility: asStr(row.visibility),
    createdAt: asIso(row.created_at),
    isDemo: asBool(row.is_demo),
  }));
}

export async function metrics(db: Db) {
  async function count(sql: string, params: unknown[] = []) {
    const row = await db.get<{ n: number | string }>(sql, params);
    return Number(row?.n ?? 0);
  }
  return {
    liveUsers: await count(`select count(*) as n from users where is_demo = ?`, [false]),
    demoUsers: await count(`select count(*) as n from users where is_demo = ?`, [true]),
    liveForecasts: await count(
      `select count(*) as n from forecasts f
       join users u on u.id = f.user_id
       join questions q on q.id = f.question_id
       where u.is_demo = ? and q.is_demo = ?`,
      [false, false],
    ),
    demoTouchingForecasts: await count(
      `select count(*) as n from forecasts f
       join users u on u.id = f.user_id
       join questions q on q.id = f.question_id
       where u.is_demo = ? or q.is_demo = ?`,
      [true, true],
    ),
    liveScores: await count(`select count(*) as n from scores where is_demo = ?`, [false]),
    demoScores: await count(`select count(*) as n from scores where is_demo = ?`, [true]),
    liveEvents: await count(`select count(*) as n from events where source = 'live'`),
    demoEvents: await count(`select count(*) as n from events where source = 'demo'`),
  };
}

export function publicUser(user: User) {
  return { id: user.id, handle: user.handle, role: user.role, alias: user.alias, isDemo: user.isDemo };
}
