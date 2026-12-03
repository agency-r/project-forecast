import { handle, requireUser, store } from "@/lib/api";
import { revokeInvite } from "@/lib/domain";

export const DELETE = handle(async (req, ctx) => {
  const { id, inviteId } = await ctx.params;
  const db = await store();
  const user = await requireUser(req, db);
  return Response.json(await revokeInvite(db, user.id, id, inviteId));
});
