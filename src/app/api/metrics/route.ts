import { handle, requireAdmin, store } from "@/lib/api";
import { metrics } from "@/lib/domain";

export const GET = handle(async (req) => {
  const db = await store();
  await requireAdmin(req, db);
  return Response.json({ metrics: await metrics(db) });
});
