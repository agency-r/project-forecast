import { handle, requireAdmin, store } from "@/lib/api";
import { runScoringJob } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  const user = await requireAdmin(req, db);
  const scoring = await runScoringJob(db, { id: user.id, handle: user.handle, role: "admin" }, String(body.questionId ?? ""));
  return Response.json({ scoring });
});
