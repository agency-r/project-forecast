import { handle, requireUser, store } from "@/lib/api";
import { redeemInvite } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  const user = await requireUser(req, db);
  return Response.json(await redeemInvite(db, user.id, String(body.token ?? "")));
});
