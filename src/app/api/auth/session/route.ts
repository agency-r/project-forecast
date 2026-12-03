import { clearSessionCookie, sessionCookie, shouldBeAdmin, signSession } from "@/lib/auth";
import { handle, store } from "@/lib/api";
import { publicUser, signIn } from "@/lib/domain";
import { readJson } from "@/lib/errors";

export const POST = handle(async (req) => {
  const body = await readJson(req);
  const db = await store();
  const handleName = String(body.handle ?? "");
  const user = await signIn(db, {
    handle: handleName,
    email: typeof body.email === "string" ? body.email : null,
    makeAdmin: shouldBeAdmin(handleName, typeof body.adminSecret === "string" ? body.adminSecret : null),
  });
  return Response.json(
    { user: publicUser(user) },
    { headers: { "set-cookie": sessionCookie(signSession(user.id)) } },
  );
});

export const DELETE = handle(async () => {
  return Response.json({ ok: true }, { headers: { "set-cookie": clearSessionCookie() } });
});
