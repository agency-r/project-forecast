import { describe, expect, it } from "vitest";
import { submitForecast, voidQuestion, weeklyRanks, resolveQuestion, transitionQuestion, metrics } from "@/lib/domain";
import { asEditor, editorUser, freshDb, openQuestion, player } from "@/test/helpers";

describe("weekly ranks", () => {
  it("requires 3 resolved calls, shares tie ranks, and ignores voids", async () => {
    const db = freshDb();
    const editor = asEditor(await editorUser(db));
    const week = "2026-11-30";
    const make = (title: string, dropOn: string) =>
      openQuestion(db, editor, {
        title,
        dropOn,
        closeAt: `${dropOn}T20:00:00.000Z`,
      });
    const q1 = await make("Will Monday resolve yes cleanly", "2026-11-30");
    const q2 = await make("Will Tuesday resolve yes cleanly", "2026-12-01");
    const q3 = await make("Will Wednesday resolve yes too", "2026-12-02");
    const qVoid = await make("Will this void drop out entirely", "2026-12-03");

    const ada = await player(db, "ada");
    const bao = await player(db, "bao");
    const cio = await player(db, "cio");
    const dee = await player(db, "dee");

    const call = (userId: string, questionId: string, percent: number) =>
      submitForecast(db, userId, { questionId, percent, confirm: true }, Date.parse("2026-11-30T12:00:00.000Z"));

    for (const question of [q1, q2, q3]) {
      await call(ada.id, question.id, 80);
      await call(bao.id, question.id, 50);
      await call(cio.id, question.id, 50);
      await call(dee.id, question.id, 5);
    }
    await call(ada.id, qVoid.id, 95);
    await call(dee.id, qVoid.id, 5);
    const partial = await player(db, "erin");
    await call(partial.id, q1.id, 80);
    await call(partial.id, q2.id, 80);

    for (const question of [q1, q2, q3, qVoid]) {
      await transitionQuestion(db, editor, question.id, "LOCKED");
    }
    for (const question of [q1, q2, q3]) {
      await resolveQuestion(db, editor, question.id, {
        outcome: "YES",
        evidenceUrl: "https://example.com/candle",
        confirm: true,
      });
    }
    await voidQuestion(db, editor, qVoid.id, "Fixture void for the rank test.");

    const board = await weeklyRanks(db, week, true);
    expect(board.questionCount).toBe(3);
    const byHandle = Object.fromEntries(board.eligible.map((row) => [row.handle, row]));
    expect(byHandle.ada.points).toBe(288);
    expect(byHandle.bao.points).toBe(225);
    expect(byHandle.cio.points).toBe(225);
    expect(byHandle.ada.rank).toBe(1);
    expect(byHandle.bao.rank).toBe(2);
    expect(byHandle.cio.rank).toBe(2);
    expect(byHandle.dee.points).toBe(29.25);
    expect(byHandle.dee.rank).toBe(4);
    expect(byHandle.ada.resolvedCalls).toBe(3);
    expect(byHandle.ada.meanBrier).toBeCloseTo(0.04);
    expect(byHandle.ada.participation).toBe(1);
    expect(board.ineligible).toHaveLength(1);

    const after = await weeklyRanks(db, week, true);
    const erin = after.ineligible.find((row) => row.handle === "erin");
    expect(erin?.eligible).toBe(false);
    expect(erin?.resolvedCalls).toBe(2);
    expect(erin?.points).toBe(192);
  });

  it("keeps DEMO rows out of the live metrics counters", async () => {
    const db = freshDb();
    const editor = asEditor(await editorUser(db));
    const question = await openQuestion(db, editor, { title: "Will a live call stay live" });
    const user = await player(db, "live");
    await submitForecast(db, user.id, { questionId: question.id, percent: 50, confirm: true });
    await db.run(`insert into users (id, handle, email, alias, role, is_demo, created_at) values (?, 'demo_z', null, null, 'player', ?, ?)`, [
      "99999999-9999-4999-8999-999999999999",
      true,
      new Date().toISOString(),
    ]);
    const report = await metrics(db);
    expect(report.liveForecasts).toBe(1);
    expect(report.demoUsers).toBe(1);
    expect(report.liveEvents).toBe(1);
    expect(report.demoEvents).toBe(0);
  });
});
