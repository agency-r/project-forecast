import { signSession } from "@/lib/auth";
import { createSqliteMemory } from "@/lib/db";
import type { Db } from "@/lib/db/types";
import {
  createQuestion,
  signIn,
  transitionQuestion,
  type Editor,
} from "@/lib/domain";

export function freshDb(): Db {
  return createSqliteMemory();
}

export async function player(db: Db, handle = "ada") {
  return signIn(db, { handle, email: `${handle}@example.com`, makeAdmin: false });
}

export async function editorUser(db: Db) {
  return signIn(db, { handle: "editor", makeAdmin: true });
}

export function asEditor(user: { id: string; handle: string }): Editor {
  return { id: user.id, handle: user.handle, role: "admin" };
}

export async function openQuestion(
  db: Db,
  editor: Editor,
  input: { title?: string; ruleText?: string; closeAt?: string; dropOn?: string } = {},
) {
  const question = await createQuestion(db, editor, {
    title: input.title ?? "Will the desk file on time today",
    ruleText: input.ruleText ?? "Resolves YES if the editor cites a public candle URL before close. Otherwise NO.",
    closeAt: input.closeAt ?? new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    dropOn: input.dropOn,
  });
  await transitionQuestion(db, editor, question.id, "APPROVED");
  return transitionQuestion(db, editor, question.id, "OPEN");
}

export function authed(url: string, userId: string, body?: unknown, method = "POST"): Request {
  return new Request(url, {
    method,
    headers: {
      "content-type": "application/json",
      cookie: `pf_session=${signSession(userId)}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
