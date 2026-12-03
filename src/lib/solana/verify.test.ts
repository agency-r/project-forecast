import { beforeEach, describe, expect, it } from "vitest";
import bs58 from "bs58";
import { setStore } from "@/lib/db";
import { POST } from "@/app/api/chain/verify/route";
import { PM_AMM_PROGRAM_ID } from "@/lib/solana/constants";
import {
  anchorDiscriminator,
  setTxFetcherForTests,
  verifyAndStore,
  type RpcTransaction,
} from "@/lib/solana/verify";
import { authed, freshDb, player } from "@/test/helpers";

const MARKET = "3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ";
const SIGNER = "So11111111111111111111111111111111111111112";
const RPC = "https://api.devnet.solana.com";

function instructionData(name: string): string {
  return bs58.encode(Buffer.concat([anchorDiscriminator(name), Buffer.from([0, 1, 2, 3])]));
}

function tx(partial: Partial<RpcTransaction> & { program?: string; ix?: string; err?: unknown; status?: string } = {}): RpcTransaction {
  return {
    slot: 42,
    meta: { err: partial.err ?? null },
    confirmationStatus: partial.status ?? "confirmed",
    transaction: {
      message: {
        accountKeys: [
          { pubkey: SIGNER, signer: true },
          { pubkey: MARKET, signer: false },
        ],
        instructions: [
          {
            programId: partial.program ?? PM_AMM_PROGRAM_ID,
            data: instructionData(partial.ix ?? "swap"),
            accountPubkeys: [SIGNER, MARKET],
          },
        ],
      },
    },
  };
}

describe("chain verification", () => {
  const db = freshDb();
  let calls = 0;
  beforeEach(() => {
    setStore(db);
    calls = 0;
    setTxFetcherForTests(async () => {
      calls += 1;
      return tx();
    });
  });

  const input = {
    signature: "5".repeat(64),
    cluster: "devnet",
    market: MARKET,
    signer: SIGNER,
    instruction: "swap",
  };

  it("persists a confirmed devnet swap once", async () => {
    const user = await player(db, "chain");
    const saved = await verifyAndStore(db, { ...input, userId: user.id }, { rpcUrl: RPC });
    expect(saved.status).toBe("confirmed");
    expect(saved.cluster).toBe("devnet");
    await expect(verifyAndStore(db, { ...input, userId: user.id }, { rpcUrl: RPC })).rejects.toMatchObject({
      code: "duplicate",
      status: 409,
    });
    const response = await POST(
      authed("http://local/api/chain/verify", user.id, { ...input, signature: "6".repeat(64) }),
    );
    expect(response.status).toBe(200);
  });

  it("rejects the wrong cluster before calling RPC", async () => {
    const user = await player(db, "cluster");
    calls = 0;
    await expect(
      verifyAndStore(db, { ...input, cluster: "mainnet-beta", userId: user.id }, { rpcUrl: RPC }),
    ).rejects.toMatchObject({ code: "wrong_cluster" });
    expect(calls).toBe(0);
    await expect(
      verifyAndStore(db, { ...input, signature: "7".repeat(64), userId: user.id }, { rpcUrl: "https://api.mainnet-beta.solana.com" }),
    ).rejects.toMatchObject({ code: "wrong_cluster" });
  });

  it("rejects the wrong program, a failed transaction, an unconfirmed transaction, and an RPC outage", async () => {
    const user = await player(db, "faults");
    setTxFetcherForTests(async () => tx({ program: "11111111111111111111111111111111" }));
    await expect(verifyAndStore(db, { ...input, signature: "8".repeat(64), userId: user.id }, { rpcUrl: RPC })).rejects.toMatchObject({
      code: "wrong_program",
    });
    setTxFetcherForTests(async () => tx({ err: { InstructionError: [0, "Custom"] } }));
    await expect(verifyAndStore(db, { ...input, signature: "9".repeat(64), userId: user.id }, { rpcUrl: RPC })).rejects.toMatchObject({
      code: "failed",
    });
    setTxFetcherForTests(async () => null);
    await expect(verifyAndStore(db, { ...input, signature: "a".repeat(64), userId: user.id }, { rpcUrl: RPC })).rejects.toMatchObject({
      code: "unconfirmed",
    });
    setTxFetcherForTests(async () => {
      throw new Error("429");
    });
    await expect(verifyAndStore(db, { ...input, signature: "b".repeat(64), userId: user.id }, { rpcUrl: RPC })).rejects.toMatchObject({
      code: "rpc",
      status: 503,
    });
  });
});
