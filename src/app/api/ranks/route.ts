import { handle, store } from "@/lib/api";
import { isDemoMode } from "@/lib/db";
import { squadStandings, weeklyRanks } from "@/lib/domain";
import { utcWeekStart } from "@/lib/scoring";

export const GET = handle(async (req) => {
  const url = new URL(req.url);
  const week = url.searchParams.get("week") || utcWeekStart(new Date());
  const includeDemo = isDemoMode() && url.searchParams.get("includeDemo") !== "0";
  const db = await store();
  const [board, squads] = await Promise.all([
    weeklyRanks(db, week, includeDemo),
    squadStandings(db, week, includeDemo),
  ]);
  return Response.json({ demo: includeDemo, ...board, squads: squads.standings });
});
