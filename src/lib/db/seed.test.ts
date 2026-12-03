import { describe, expect, it } from "vitest";
import { PROOF_MARKET } from "@/lib/solana/constants";
import { createSqliteMemory, linkVerifiedDevnetMarket, seedDemo } from "./index";

describe("demo seed", () => {
  it("links the finalized devnet proof market onto the first DEMO question", async () => {
    const db = createSqliteMemory();
    await seedDemo(db);
    const linked = await db.get<{ market_pubkey: string }>(
      "select market_pubkey from questions where id = ?",
      ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1"],
    );
    expect(linked?.market_pubkey).toBe(PROOF_MARKET);
    const other = await db.get<{ market_pubkey: string | null }>(
      "select market_pubkey from questions where id = ?",
      ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2"],
    );
    expect(other?.market_pubkey ?? null).toBeNull();
  });

  it("fills a missing proof link without overwriting an editor market", async () => {
    const db = createSqliteMemory();
    await seedDemo(db);
    await db.run("update questions set market_pubkey = null where id = ?", [
      "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
    ]);
    await linkVerifiedDevnetMarket(db);
    const filled = await db.get<{ market_pubkey: string }>(
      "select market_pubkey from questions where id = ?",
      ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1"],
    );
    expect(filled?.market_pubkey).toBe(PROOF_MARKET);
    await db.run("update questions set market_pubkey = ? where id = ?", [
      "GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y",
      "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
    ]);
    await linkVerifiedDevnetMarket(db);
    const kept = await db.get<{ market_pubkey: string }>(
      "select market_pubkey from questions where id = ?",
      ["bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1"],
    );
    expect(kept?.market_pubkey).toBe("GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y");
  });
});
