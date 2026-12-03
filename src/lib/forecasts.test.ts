import { beforeEach, describe, expect, it } from "vitest";
import { setStore } from "@/lib/db";
import { getQuestionCard, submitForecast } from "@/lib/domain";
import { POST } from "@/app/api/forecasts/route";
import { asEditor, authed, editorUser, freshDb, openQuestion, player } from "@/test/helpers";

describe("forecast immutability", () => {
  const db = freshDb();
  beforeEach(() => setStore(db));

  it("locks a call once and rejects a duplicate, including through the route", async () => {
    const editor = asEditor(await editorUser(db));
    const question = await openQuestion(db, editor);
    const user = await player(db, "nina");
    const first = await submitForecast(db, user.id, { questionId: question.id, percent: 64, confirm: true });
    expect(first.forecast.p).toBe(0.64);
    expect(first.distribution.total).toBe(1);
    await expect(submitForecast(db, user.id, { questionId: question.id, percent: 90, confirm: true })).rejects.toMatchObject({
      code: "duplicate",
      status: 409,
    });
    const again = await POST(authed("http://local/api/forecasts", user.id, { questionId: question.id, percent: 90, confirm: true }));
    expect(again.status).toBe(409);
    const stored = await getQuestionCard(db, question.id, user.id);
    expect(stored.yourForecast?.percent).toBe(64);
  });

  it("rejects a late call when now is at close_at and locks the question", async () => {
    const editor = asEditor(await editorUser(db));
    const closeAt = "2026-12-03T18:00:00.000Z";
    const question = await openQuestion(db, editor, { closeAt, title: "Will the late window hold firm" });
    const user = await player(db, "leo");
    await expect(
      submitForecast(db, user.id, { questionId: question.id, percent: 50, confirm: true }, Date.parse(closeAt)),
    ).rejects.toMatchObject({ code: "late" });
    const card = await getQuestionCard(db, question.id, null);
    expect(card.question.status).toBe("LOCKED");
    expect(card.yourForecast).toBeNull();
  });

  it("rejects a call one millisecond after close and a missing confirmation", async () => {
    const editor = asEditor(await editorUser(db));
    const closeAt = "2026-12-04T18:00:00.000Z";
    const question = await openQuestion(db, editor, { closeAt, title: "Will confirmation be required here" });
    const user = await player(db, "mina");
    await expect(
      submitForecast(db, user.id, { questionId: question.id, percent: 40, confirm: false }, Date.parse(closeAt) - 1000),
    ).rejects.toMatchObject({ code: "confirm" });
    await expect(
      submitForecast(db, user.id, { questionId: question.id, percent: 40, confirm: true }, Date.parse(closeAt) + 1),
    ).rejects.toMatchObject({ code: "late" });
  });

  it("rejects 4%, 96%, and a paused question", async () => {
    const editor = asEditor(await editorUser(db));
    const question = await openQuestion(db, editor, { title: "Will the pause switch be honored" });
    const user = await player(db, "otis");
    await expect(submitForecast(db, user.id, { questionId: question.id, percent: 4, confirm: true })).rejects.toMatchObject({
      code: "percent",
    });
    await expect(submitForecast(db, user.id, { questionId: question.id, percent: 96, confirm: true })).rejects.toMatchObject({
      code: "percent",
    });
    const { setQuestionFlags } = await import("@/lib/domain");
    await setQuestionFlags(db, editor, question.id, { paused: true });
    await expect(submitForecast(db, user.id, { questionId: question.id, percent: 50, confirm: true })).rejects.toMatchObject({
      code: "paused",
    });
  });
});
