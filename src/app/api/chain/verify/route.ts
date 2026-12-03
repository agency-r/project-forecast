import { handle, requireUser, store } from "@/lib/api";
import { verifyAndStore } from "@/lib/solana/verify";
import { readJson } from "@/lib/errors";

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  const user = await requireUser(req, db);
  const result = await verifyAndStore(db, {
    signature: String(body.signature ?? ""),
    cluster: String(body.cluster ?? ""),
    market: String(body.market ?? ""),
    signer: String(body.signer ?? ""),
    instruction: String(body.instruction ?? ""),
    questionId: typeof body.questionId === "string" ? body.questionId : null,
    userId: user.id,
  });
  return Response.json(result);
});
