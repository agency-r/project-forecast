import { handle, requireAdmin, store } from "@/lib/api";
import { listAudit } from "@/lib/domain";

export const GET = handle(async (req) => {
  const db = await store();
  await requireAdmin(req, db);
  return Response.json({ audit: await listAudit(db) });
});
