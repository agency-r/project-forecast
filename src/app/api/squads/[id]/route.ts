import { currentUser, handle, store } from "@/lib/api";
import { isDemoMode } from "@/lib/db";
import { getSquad, squadStandings } from "@/lib/domain";
import { utcWeekStart } from "@/lib/scoring";
import { AppError } from "@/lib/errors";

export const GET = handle(async (req, ctx) => {
  const { id } = await ctx.params;
  const db = await store();
  const user = await currentUser(req, db);
  if (!user) throw new AppError(401, "auth", "Sign in to continue.");
  const squad = await getSquad(db, id, user.id);
  const standings = await squadStandings(db, utcWeekStart(new Date()), isDemoMode());
  const row = standings.standings.find((item) => item.squadId === id) ?? null;
  return Response.json({ squad, standing: row });
});
