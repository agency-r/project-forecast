import { describe, expect, it } from "vitest";
import {
  listAudit,
  resolveQuestion,
  runScoringJob,
  submitForecast,
  transitionQuestion,
  updateQuestion,
  voidQuestion,
} from "@/lib/domain";
import { pointsFor } from "@/lib/scoring";
import { asEditor, editorUser, freshDb, openQuestion, player } from "@/test/helpers";

describe("admin state machine", () => {
  it("rejects illegal transitions, requires evidence, scores once, and writes an audit log", async () => {
    const db = freshDb();
    const editor = asEditor(await editorUser(db));
    const question = await openQuestion(db, editor, { title: "Will the state machine hold" });
    await expect(transitionQuestion(db, editor, question.id, "RESOLVED")).rejects.toMatchObject({ code: "transition" });
    await expect(
      resolveQuestion(db, editor, question.id, { outcome: "YES", evidenceUrl: "https://example.com/e", confirm: true }),
    ).rejects.toMatchObject({ code: "transition" });

    const user = await player(db, "sam");
    await submitForecast(db, user.id, { questionId: question.id, percent: 80, confirm: true });
    await expect(
      updateQuestion(db, editor, question.id, { ruleText: "A rewritten rule that should not stick at all." }),
    ).rejects.toMatchObject({ code: "immutable" });
    const linked = await updateQuestion(db, editor, question.id, { marketPubkey: "GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y" });
    expect(linked.marketPubkey).toBe("GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y");

    await transitionQuestion(db, editor, question.id, "LOCKED");
    await expect(
      resolveQuestion(db, editor, question.id, { outcome: "YES", evidenceUrl: "not a url", confirm: true }),
    ).rejects.toMatchObject({ code: "evidence" });
    await expect(
      resolveQuestion(db, editor, question.id, { outcome: "YES", evidenceUrl: "https://example.com/e", confirm: false }),
    ).rejects.toMatchObject({ code: "confirm" });

    const resolved = await resolveQuestion(db, editor, question.id, {
      outcome: "YES",
      evidenceUrl: "https://example.com/evidence",
      confirm: true,
    });
    expect(resolved.question.status).toBe("RESOLVED");
    expect(resolved.scoring.inserted).toBe(1);
    const score = await db.get<{ points: number }>(`select points from scores where user_id = ?`, [user.id]);
    expect(score?.points).toBe(pointsFor(80, "YES"));

    const second = await resolveQuestion(db, editor, question.id, {
      outcome: "YES",
      evidenceUrl: "https://example.com/evidence",
      confirm: true,
    });
    expect(second.idempotent).toBe(true);
    expect(second.scoring.inserted).toBe(0);
    const scoreCount = await db.get<{ n: number }>(`select count(*) as n from scores where question_id = ?`, [question.id]);
    expect(Number(scoreCount?.n)).toBe(1);

    const rerun = await runScoringJob(db, editor, question.id);
    expect(rerun.inserted).toBe(0);

    await expect(
      resolveQuestion(db, editor, question.id, { outcome: "NO", evidenceUrl: "https://example.com/evidence", confirm: true }),
    ).rejects.toMatchObject({ code: "outcome_locked" });

    const voided = await voidQuestion(db, editor, question.id, "Evidence was withdrawn by the source.");
    expect(voided.status).toBe("VOID");
    const afterVoid = await db.get<{ n: number }>(`select count(*) as n from scores where question_id = ?`, [question.id]);
    expect(Number(afterVoid?.n)).toBe(0);

    const audit = await listAudit(db);
    const actions = audit.map((row) => row.action);
    expect(actions).toContain("question_resolve");
    expect(actions).toContain("scoring_job");
    expect(actions).toContain("question_void");
    expect(actions.filter((action) => action === "scoring_job").length).toBeGreaterThanOrEqual(2);
  });
});
