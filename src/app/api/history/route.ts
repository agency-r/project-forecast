import { handle, requireUser, store } from "@/lib/api";
import { listHistory } from "@/lib/domain";

export const GET = handle(async (req) => {
  const db = await store();
  const user = await requireUser(req, db);
  return Response.json({ calls: await listHistory(db, user.id) });
});
