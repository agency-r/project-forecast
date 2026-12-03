import { handle, requireUser, store } from "@/lib/api";
import { createSquad, listMySquads } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const GET = handle(async (req) => {
  const db = await store();
  const user = await requireUser(req, db);
  return Response.json({ squads: await listMySquads(db, user.id) });
});

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  const user = await requireUser(req, db);
  const squad = await createSquad(db, user.id, String(body.name ?? ""));
  return Response.json({ squad });
});
