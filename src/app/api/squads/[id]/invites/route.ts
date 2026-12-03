import { handle, requireUser, store } from "@/lib/api";
import { createInvite } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const POST = handle(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await readJson(req);
  const db = await store();
  const user = await requireUser(req, db);
  const hours = body.expiresInHours === undefined ? 168 : Number(body.expiresInHours);
  const invite = await createInvite(db, user.id, id, hours);
  return Response.json({ invite });
});
