import { currentUser, handle, store } from "@/lib/api";
import { isDemoMode } from "@/lib/db";
import { listToday } from "@/lib/domain";

export const GET = handle(async (req) => {
  const db = await store();
  const user = await currentUser(req, db);
  const cards = await listToday(db, user?.id ?? null, Date.now(), isDemoMode());
  return Response.json({
    demo: isDemoMode(),
    today: new Date().toISOString().slice(0, 10),
    questions: cards,
  });
});
