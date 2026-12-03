import { handle, store } from "@/lib/api";
import { previewInvite } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  return Response.json(await previewInvite(db, String(body.token ?? "")));
});
