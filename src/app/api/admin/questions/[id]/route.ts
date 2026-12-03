import { handle, requireAdmin, store } from "@/lib/api";
import {
  resolveQuestion,
  setQuestionFlags,
  transitionQuestion,
  updateQuestion,
  voidQuestion,
  type QuestionStatus,
} from "@/lib/domain";
import { readJson } from "@/lib/errors";
import { AppError } from "@/lib/errors";
import type { Outcome } from "@/lib/scoring";

export const PATCH = handle(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await readJson(req);
  const db = await store();
  const user = await requireAdmin(req, db);
  const editor = { id: user.id, handle: user.handle, role: "admin" as const };
  const action = String(body.action ?? "");
  if (action === "transition") {
    const question = await transitionQuestion(db, editor, id, String(body.to ?? "") as QuestionStatus);
    return Response.json({ question });
  }
  if (action === "edit") {
    const question = await updateQuestion(db, editor, id, {
      title: typeof body.title === "string" ? body.title : undefined,
      ruleText: typeof body.ruleText === "string" ? body.ruleText : undefined,
      closeAt: typeof body.closeAt === "string" ? body.closeAt : undefined,
      marketPubkey: body.marketPubkey === null || typeof body.marketPubkey === "string" ? body.marketPubkey : undefined,
      category: typeof body.category === "string" ? body.category : undefined,
    });
    return Response.json({ question });
  }
  if (action === "resolve") {
    const result = await resolveQuestion(db, editor, id, {
      outcome: body.outcome as Outcome,
      evidenceUrl: String(body.evidenceUrl ?? ""),
      confirm: body.confirm === true,
      notes: typeof body.notes === "string" ? body.notes : undefined,
    });
    return Response.json(result);
  }
  if (action === "void") {
    const question = await voidQuestion(db, editor, id, String(body.reason ?? ""));
    return Response.json({ question });
  }
  if (action === "flags") {
    const question = await setQuestionFlags(db, editor, id, {
      paused: typeof body.paused === "boolean" ? body.paused : undefined,
      disputed: typeof body.disputed === "boolean" ? body.disputed : undefined,
    });
    return Response.json({ question });
  }
  throw new AppError(400, "action", "Unknown admin action.");
});
