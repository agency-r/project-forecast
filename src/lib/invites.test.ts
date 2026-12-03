import { describe, expect, it } from "vitest";
import { createInvite, createSquad, hashToken, redeemInvite, revokeInvite } from "@/lib/domain";
import { freshDb, player } from "@/test/helpers";

describe("squad invites", () => {
  it("stores only a hash, expires, revokes, and blocks a second membership", async () => {
    const db = freshDb();
    const owner = await player(db, "owner");
    const guest = await player(db, "guest");
    const other = await player(db, "other");
    const squad = await createSquad(db, owner.id, "Night Desk");
    const invite = await createInvite(db, owner.id, squad.id, 24, Date.parse("2026-12-03T12:00:00.000Z"));
    const rows = await db.all<{ token_hash: string }>(`select token_hash from invites`);
    expect(rows).toHaveLength(1);
    expect(rows[0].token_hash).toBe(hashToken(invite.token));
    expect(JSON.stringify(rows)).not.toContain(invite.token);

    await expect(
      redeemInvite(db, guest.id, invite.token, Date.parse("2026-12-05T12:00:00.000Z")),
    ).rejects.toMatchObject({ code: "expired" });

    const fresh = await createInvite(db, owner.id, squad.id, 2, Date.parse("2026-12-03T12:00:00.000Z"));
    await revokeInvite(db, owner.id, squad.id, fresh.id, Date.parse("2026-12-03T13:00:00.000Z"));
    await expect(redeemInvite(db, guest.id, fresh.token, Date.parse("2026-12-03T13:30:00.000Z"))).rejects.toMatchObject({
      code: "revoked",
    });

    const open = await createInvite(db, owner.id, squad.id, 5, Date.parse("2026-12-03T12:00:00.000Z"));
    const joined = await redeemInvite(db, guest.id, open.token, Date.parse("2026-12-03T12:30:00.000Z"));
    expect(joined.squadId).toBe(squad.id);
    await expect(redeemInvite(db, guest.id, open.token, Date.parse("2026-12-03T12:40:00.000Z"))).rejects.toMatchObject({
      code: "duplicate",
    });
    const second = await createInvite(db, owner.id, squad.id, 5, Date.parse("2026-12-03T12:00:00.000Z"));
    await expect(redeemInvite(db, guest.id, second.token, Date.parse("2026-12-03T12:45:00.000Z"))).rejects.toMatchObject({
      code: "duplicate",
    });
    await redeemInvite(db, other.id, second.token, Date.parse("2026-12-03T12:50:00.000Z"));
    const members = await db.get<{ n: number }>(`select count(*) as n from memberships where squad_id = ?`, [squad.id]);
    expect(Number(members?.n)).toBe(3);
  });
});
