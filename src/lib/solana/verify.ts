import { createHash } from "node:crypto";
import bs58 from "bs58";
import { AppError, isUniqueViolation } from "@/lib/errors";
import type { Db } from "@/lib/db/types";
import { assertDevnetRpc, programId, solanaRpcUrl } from "./constants";

export interface RpcInstruction {
  programId: string;
  data?: string;
  accountPubkeys?: string[];
}

export interface RpcTransaction {
  slot: number | null;
  meta: { err: unknown } | null;
  confirmationStatus?: string | null;
  transaction: {
    message: {
      accountKeys: { pubkey: string; signer: boolean }[];
      instructions: RpcInstruction[];
    };
  };
}

export type TxFetcher = (signature: string, rpcUrl: string) => Promise<RpcTransaction | null>;

export interface VerifyInput {
  signature: string;
  cluster: string;
  market: string;
  signer: string;
  instruction: string;
  questionId?: string | null;
  userId?: string | null;
}

const INSTRUCTION_NAMES: Record<string, string> = {
  swap: "swap",
  claimWinnings: "claim_winnings",
  claim_winnings: "claim_winnings",
  redeemPair: "redeem_pair",
  redeem_pair: "redeem_pair",
  depositLiquidity: "deposit_liquidity",
  withdrawLiquidity: "withdraw_liquidity",
};

let fetcherOverride: TxFetcher | null = null;

export function setTxFetcherForTests(fetcher: TxFetcher | null): void {
  fetcherOverride = fetcher;
}

export function anchorDiscriminator(ixName: string): Buffer {
  return createHash("sha256").update(`global:${ixName}`).digest().subarray(0, 8);
}

function decodeData(data: string): Buffer {
  if (data.startsWith("hex:")) return Buffer.from(data.slice(4), "hex");
  return Buffer.from(bs58.decode(data));
}

export function verifyTransactionShape(tx: RpcTransaction | null, input: VerifyInput): { slot: number | null } {
  if (input.cluster !== "devnet") {
    throw new AppError(422, "wrong_cluster", "Only Solana devnet transactions are accepted.");
  }
  if (!tx) throw new AppError(422, "unconfirmed", "Transaction is not confirmed on devnet.");
  if (tx.meta?.err) throw new AppError(422, "failed", "Transaction failed on devnet.");
  const status = tx.confirmationStatus;
  if (status && status !== "confirmed" && status !== "finalized") {
    throw new AppError(422, "unconfirmed", "Transaction is not confirmed.");
  }
  const idlName = INSTRUCTION_NAMES[input.instruction];
  if (!idlName) throw new AppError(422, "wrong_instruction", "Instruction is not a supported pm-AMM action.");
  const keys = tx.transaction.message.accountKeys;
  const expectedProgram = programId();
  const matches = tx.transaction.message.instructions.filter((ix) => ix.programId === expectedProgram);
  if (matches.length === 0) {
    throw new AppError(422, "wrong_program", "Transaction does not call the pm-AMM program.");
  }
  const signer = keys.find((key) => key.pubkey === input.signer);
  if (!signer?.signer) throw new AppError(422, "wrong_signer", "The signer did not sign this transaction.");
  const disc = anchorDiscriminator(idlName);
  const matched = matches.find((ix) => {
    if (!ix.data) return false;
    const bytes = decodeData(ix.data);
    return bytes.subarray(0, 8).equals(disc);
  });
  if (!matched) throw new AppError(422, "wrong_instruction", "Instruction discriminator does not match.");
  const accounts = matched.accountPubkeys?.length ? matched.accountPubkeys : keys.map((key) => key.pubkey);
  if (!accounts.includes(input.market)) {
    throw new AppError(422, "wrong_market", "Market account is not part of the pm-AMM instruction.");
  }
  return { slot: tx.slot };
}

export function normalizeRpcTransaction(raw: unknown): RpcTransaction | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as {
    slot?: number;
    confirmationStatus?: string;
    meta?: { err?: unknown; loadedAddresses?: { writable?: string[]; readonly?: string[] } } | null;
    transaction?: { message?: Record<string, unknown> };
  };
  const message = value.transaction?.message;
  if (!message) return null;
  const header = message.header as { numRequiredSignatures?: number } | undefined;
  const rawKeys = (message.accountKeys as unknown[]) ?? [];
  const accountKeys = rawKeys.map((key, index) => {
    if (typeof key === "string") {
      return { pubkey: key, signer: index < (header?.numRequiredSignatures ?? 0) };
    }
    const obj = key as { pubkey: string; signer?: boolean };
    return { pubkey: obj.pubkey, signer: Boolean(obj.signer) };
  });
  for (const key of value.meta?.loadedAddresses?.writable ?? []) accountKeys.push({ pubkey: key, signer: false });
  for (const key of value.meta?.loadedAddresses?.readonly ?? []) accountKeys.push({ pubkey: key, signer: false });
  const rawIxs = (message.instructions as Record<string, unknown>[]) ?? [];
  const instructions: RpcInstruction[] = rawIxs.map((ix) => {
    const program = typeof ix.programId === "string" ? ix.programId : accountKeys[Number(ix.programIdIndex)]?.pubkey;
    const indexes = (ix.accounts as number[]) ?? [];
    return {
      programId: program ?? "",
      data: typeof ix.data === "string" ? ix.data : undefined,
      accountPubkeys: indexes.map((i) => accountKeys[i]?.pubkey).filter((k): k is string => Boolean(k)),
    };
  });
  return {
    slot: value.slot ?? null,
    meta: value.meta ? { err: value.meta.err ?? null } : { err: null },
    confirmationStatus: value.confirmationStatus ?? "confirmed",
    transaction: { message: { accountKeys, instructions } },
  };
}

export async function defaultTxFetcher(signature: string, rpcUrl: string): Promise<RpcTransaction | null> {
  const response = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "getTransaction",
      params: [signature, { commitment: "confirmed", maxSupportedTransactionVersion: 0, encoding: "json" }],
    }),
  });
  if (!response.ok) throw new Error(`rpc ${response.status}`);
  const json = (await response.json()) as { error?: { message?: string }; result?: unknown };
  if (json.error) throw new Error(json.error.message || "rpc error");
  return normalizeRpcTransaction(json.result);
}

export async function verifyAndStore(
  db: Db,
  input: VerifyInput,
  opts?: { rpcUrl?: string; fetcher?: TxFetcher; now?: number },
): Promise<{ ok: true; signature: string; status: "confirmed"; cluster: "devnet"; slot: number | null }> {
  if (!input.signature || typeof input.signature !== "string") {
    throw new AppError(400, "signature", "A transaction signature is required.");
  }
  const rpcUrl = opts?.rpcUrl ?? solanaRpcUrl();
  try {
    assertDevnetRpc(rpcUrl);
  } catch (error) {
    throw new AppError(422, "wrong_cluster", error instanceof Error ? error.message : "Server RPC is not devnet.");
  }
  if (input.cluster !== "devnet") {
    throw new AppError(422, "wrong_cluster", "Only Solana devnet transactions are accepted.");
  }
  const fetcher = opts?.fetcher ?? fetcherOverride ?? defaultTxFetcher;
  let tx: RpcTransaction | null;
  try {
    tx = await fetcher(input.signature, rpcUrl);
  } catch {
    throw new AppError(503, "rpc", "Devnet RPC did not answer. Try again shortly.");
  }
  const { slot } = verifyTransactionShape(tx, input);
  const created = new Date(opts?.now ?? Date.now()).toISOString();
  try {
    await db.run(
      `insert into chain_tx (
        id, signature, cluster, program_id, market, signer, instruction, status, slot, user_id, question_id, created_at
      ) values (?, ?, 'devnet', ?, ?, ?, ?, 'confirmed', ?, ?, ?, ?)`,
      [
        crypto.randomUUID(),
        input.signature,
        programId(),
        input.market,
        input.signer,
        INSTRUCTION_NAMES[input.instruction],
        slot,
        input.userId ?? null,
        input.questionId ?? null,
        created,
      ],
    );
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError(409, "duplicate", "This signature is already recorded.");
    }
    throw error;
  }
  return { ok: true, signature: input.signature, status: "confirmed", cluster: "devnet", slot };
}
