import { describe, expect, it } from "vitest";
import { getReceipt, submitForecast, updateReceipt } from "@/lib/domain";
import { PM_AMM_PROGRAM_ID } from "@/lib/solana/constants";
import { asEditor, editorUser, freshDb, openQuestion, player } from "@/test/helpers";

describe("receipt privacy", () => {
  it("hides private receipts and never leaks email, handle, or wallet by default", async () => {
    const db = freshDb();
    const editor = asEditor(await editorUser(db));
    const question = await openQuestion(db, editor, { title: "Will the receipt stay quiet" });
    const user = await player(db, "quinn");
    const stranger = await player(db, "stranger");
    const submitted = await submitForecast(db, user.id, { questionId: question.id, percent: 72, confirm: true });
    const wallet = "So11111111111111111111111111111111111111112";
    await db.run(
      `insert into chain_tx (id, signature, cluster, program_id, market, signer, instruction, status, slot, user_id, question_id, created_at)
       values (?, 'sigdemo', 'devnet', ?, 'marketdemo', ?, 'swap', 'confirmed', 1, ?, ?, ?)`,
      [crypto.randomUUID(), PM_AMM_PROGRAM_ID, wallet, user.id, question.id, new Date().toISOString()],
    );

    await expect(getReceipt(db, submitted.forecast.receiptId, null)).rejects.toMatchObject({ code: "private" });
    await expect(getReceipt(db, submitted.forecast.receiptId, stranger.id)).rejects.toMatchObject({ code: "private" });

    const ownerView = await getReceipt(db, submitted.forecast.receiptId, user.id);
    const ownerJson = JSON.stringify(ownerView);
    expect(ownerJson).not.toContain(user.email);
    expect(ownerJson).not.toContain(user.handle);
    expect(ownerJson).not.toContain(wallet);
    expect(ownerJson).not.toContain("sigdemo");
    expect(ownerView.chain).toBeNull();
    expect(ownerView.alias).toBeNull();

    const published = await updateReceipt(db, user.id, submitted.forecast.receiptId, {
      visibility: "public",
      publicAlias: "Quinn Q",
      showChainLink: true,
    });
    expect(published.alias).toBe("Quinn Q");
    expect(published.visibility).toBe("public");
    expect(published.chain?.cluster).toBe("devnet");
    expect(published.chain?.note.toLowerCase()).toContain("not on-chain");
    expect(published.chain?.explorerUrl).toContain("cluster=devnet");
    const publicJson = JSON.stringify(published);
    expect(publicJson).not.toContain(wallet);
    expect(publicJson).not.toContain(user.email!);
    expect(publicJson).not.toContain(`"${user.handle}"`);

    await expect(updateReceipt(db, user.id, submitted.forecast.receiptId, { publicAlias: "a@b.co" })).rejects.toMatchObject({
      code: "alias",
    });
  });
});
