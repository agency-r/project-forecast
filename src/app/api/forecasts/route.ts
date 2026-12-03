import { handle, requireUser, store } from "@/lib/api";
import { isDemoMode } from "@/lib/db";
import { submitForecast } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  const user = await requireUser(req, db);
  const result = await submitForecast(db, user.id, {
    questionId: String(body.questionId ?? ""),
    percent: Number(body.percent),
    confirm: body.confirm === true,
    includeDemo: isDemoMode(),
  });
  return Response.json(result);
});
