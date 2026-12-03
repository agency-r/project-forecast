import { currentUser, handle, requireUser, store } from "@/lib/api";
import { getReceipt, updateReceipt } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const GET = handle(async (req, ctx) => {
  const { id } = await ctx.params;
  const db = await store();
  const user = await currentUser(req, db);
  const receipt = await getReceipt(db, id, user?.id ?? null);
  return Response.json({
    receipt,
    canonicalUrl: `${process.env.APP_URL?.replace(/\/$/, "") || ""}${receipt.canonicalPath}`,
  });
});

export const PATCH = handle(async (req, ctx) => {
  const { id } = await ctx.params;
  const body = await readJson(req);
  const db = await store();
  const user = await requireUser(req, db);
  const receipt = await updateReceipt(db, user.id, id, {
    visibility: body.visibility === "public" || body.visibility === "private" ? body.visibility : undefined,
    publicAlias: body.publicAlias === null || typeof body.publicAlias === "string" ? body.publicAlias : undefined,
    showChainLink: typeof body.showChainLink === "boolean" ? body.showChainLink : undefined,
  });
  return Response.json({ receipt });
});
