import { currentUser, handle, store } from "@/lib/api";
import { publicUser } from "@/lib/domain";

export const GET = handle(async (req) => {
  const db = await store();
  const user = await currentUser(req, db);
  return Response.json({ user: user ? { ...publicUser(user), email: user.email } : null });
});
