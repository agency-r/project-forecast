import { handle, requireAdmin, store } from "@/lib/api";
import { isDemoMode } from "@/lib/db";
import { createQuestion, listQuestions } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const GET = handle(async (req) => {
  const db = await store();
  await requireAdmin(req, db);
  return Response.json({ questions: await listQuestions(db, true) });
});

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  const user = await requireAdmin(req, db);
  const question = await createQuestion(db, { id: user.id, handle: user.handle, role: "admin" }, {
    title: String(body.title ?? ""),
    ruleText: String(body.ruleText ?? ""),
    closeAt: String(body.closeAt ?? ""),
    dropOn: typeof body.dropOn === "string" ? body.dropOn : undefined,
    category: typeof body.category === "string" ? body.category : undefined,
    marketPubkey: typeof body.marketPubkey === "string" ? body.marketPubkey : null,
  });
  return Response.json({ question, demoMode: isDemoMode() });
});
