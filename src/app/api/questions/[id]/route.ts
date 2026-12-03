import { currentUser, handle, store } from "@/lib/api";
import { isDemoMode } from "@/lib/db";
import { getQuestionCard } from "@/lib/domain";

export const GET = handle(async (req, ctx) => {
  const { id } = await ctx.params;
  const db = await store();
  const user = await currentUser(req, db);
  const card = await getQuestionCard(db, id, user?.id ?? null, isDemoMode());
  return Response.json({ demo: isDemoMode(), ...card });
});
