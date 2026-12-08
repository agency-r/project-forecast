"use client";

import { useEffect, useState } from "react";
import { Connection, PublicKey, type Transaction, type VersionedTransaction } from "@solana/web3.js";
import { api, ApiError } from "@/lib/client";
import { DEVNET_RPC, PROOF_MARKET } from "@/lib/solana/constants";
import { clientFromWallet, marketState, minOutput, quoteSwap, type SwapDirection } from "@/lib/solana/pm-amm";
import { useBurnerWallet } from "@/lib/solana/useBurnerWallet";
import type { PmAmmClient } from "@pm-amm/sdk";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ErrorState } from "./states";

interface Injected {
  publicKey?: { toString(): string };
  connect(): Promise<unknown>;
  signTransaction<T>(tx: T): Promise<T>;
  signAllTransactions<T>(txs: T[]): Promise<T[]>;
}

export function DevnetPanel({ questionId, marketPubkey }: { questionId: string; marketPubkey: string | null }) {
  const burner = useBurnerWallet({ storageKey: "project-forecast-burner", rpc: DEVNET_RPC });
  const [mode, setMode] = useState<"burner" | "wallet">("burner");
  const [walletClient, setWalletClient] = useState<PmAmmClient | null>(null);
  const [walletKey, setWalletKey] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [market, setMarket] = useState(marketPubkey ?? "");
  const [amount, setAmount] = useState("5");
  const [direction, setDirection] = useState<SwapDirection>("usdcToYes");
  const [price, setPrice] = useState<string | null>(null);
  const [quoteText, setQuoteText] = useState<string | null>(null);
  const [minOut, setMinOut] = useState<number | null>(null);
  const [resolved, setResolved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const client = mode === "burner" ? burner.client : walletClient;
  const signer = mode === "burner" ? burner.publicKey?.toBase58() ?? null : walletKey;

  async function refresh() {
    if (!client || !market) return;
    let pk: PublicKey;
    try {
      pk = new PublicKey(market);
    } catch {
      setError("That market address is not a public key.");
      return;
    }
    const account = await client.fetchMarket(pk);
    if (!account) throw new Error("Market account not found on devnet.");
    const state = marketState(account);
    setResolved(state.resolved || state.expired);
    setPrice(`${Math.round(state.price * 1000) / 10}% YES`);
    const human = Number(amount);
    if (!state.resolved && !state.expired && human > 0) {
      const micro = Math.round(human * 1_000_000);
      const quote = quoteSwap(account, direction, micro);
      const min = minOutput(quote);
      setMinOut(min);
      setQuoteText(`You receive about ${(quote.out / 1_000_000).toFixed(4)} tokens after the 2% fee. Min out ${min}.`);
    } else {
      setQuoteText(null);
      setMinOut(null);
    }
  }

  useEffect(() => {
    if (!client || !market) return;
    let stop = false;
    const run = () => {
      if (document.visibilityState === "hidden") return;
      refresh().catch((err: unknown) => {
        if (!stop) setError(err instanceof Error ? err.message : "Quote failed.");
      });
    };
    run();
    const id = window.setInterval(run, 20_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
    // Refresh when the trade inputs change, and on a 20s timer while the tab is visible.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, market, amount, direction]);

  async function connectWallet() {
    setWalletError(null);
    const injected = (window as unknown as { solana?: Injected }).solana;
    if (!injected) {
      setWalletError("No injected wallet. Use the devnet burner, or install Phantom on devnet.");
      return;
    }
    await injected.connect();
    if (!injected.publicKey) {
      setWalletError("The wallet did not return a public key.");
      return;
    }
    const publicKey = new PublicKey(injected.publicKey.toString());
    const connection = new Connection(DEVNET_RPC, "confirmed");
    const wallet = {
      publicKey,
      signTransaction: <T extends Transaction | VersionedTransaction>(tx: T) => injected.signTransaction(tx),
      signAllTransactions: <T extends Transaction | VersionedTransaction>(txs: T[]) => injected.signAllTransactions(txs),
    };
    setWalletClient(clientFromWallet(connection, wallet));
    setWalletKey(publicKey.toBase58());
  }

  async function trade() {
    if (!client || !signer || minOut === null) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const micro = Math.round(Number(amount) * 1_000_000);
      const signature = await client.send.swap(new PublicKey(market), direction, micro, minOut);
      await api("/api/chain/verify", {
        method: "POST",
        body: JSON.stringify({
          signature,
          cluster: "devnet",
          market,
          signer,
          instruction: "swap",
          questionId,
        }),
      });
      setMessage(`Trade confirmed on devnet. Signature ${signature.slice(0, 8)}… Forecast points did not change.`);
      await burner.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : err instanceof Error ? err.message : "Trade failed.");
    } finally {
      setBusy(false);
    }
  }

  async function claim() {
    if (!client || !signer) return;
    setBusy(true);
    setError(null);
    try {
      const signature = await client.send.claimWinnings(new PublicKey(market));
      await api("/api/chain/verify", {
        method: "POST",
        body: JSON.stringify({
          signature,
          cluster: "devnet",
          market,
          signer,
          instruction: "claimWinnings",
          questionId,
        }),
      });
      setMessage(`Winnings claimed on devnet. Signature ${signature.slice(0, 8)}…`);
      await burner.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Claim failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="min-w-0 max-w-full rounded-[var(--radius-md)] border border-accent/30 bg-paper-raised p-5">
      <p className="text-xs tracking-[0.18em] text-accent uppercase">Devnet · test mUSDC · zero monetary value</p>
      <h2 className="mt-2 font-display text-3xl">Devnet position</h2>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        This panel trades the pm-AMM on Solana devnet. It is separate from free-play points. mUSDC is play money. A forecast is never implied to be on-chain.
      </p>
      {market === PROOF_MARKET ? (
        <p className="mt-3 text-sm leading-6 break-all">
          Linked market {PROOF_MARKET} is a finalized devnet proof (resolved YES). It is not a live book for this free-play question. Evidence is in docs/solana-evidence.md.
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant={mode === "burner" ? "primary" : "secondary"} onClick={() => setMode("burner")}>
          Burner wallet
        </Button>
        <Button variant={mode === "wallet" ? "primary" : "secondary"} onClick={() => setMode("wallet")}>
          Wallet
        </Button>
      </div>
      {mode === "burner" ? (
        <p className="mt-3 break-all text-sm leading-6 text-ink-soft">
          {burner.status === "loading" || burner.status === "funding" ? "Creating and funding a devnet burner…" : null}
          {burner.status === "ready" && burner.balances
            ? `${burner.balances.sol.toFixed(3)} SOL · ${burner.balances.usdc.toFixed(2)} mUSDC · ${signer?.slice(0, 6)}…`
            : null}
          {burner.status === "error" ? burner.error : null}
        </p>
      ) : (
        <div className="mt-3 space-y-2">
          <Button variant="secondary" onClick={() => void connectWallet()}>
            Connect wallet
          </Button>
          {walletKey ? <p className="text-sm text-ink-soft">{walletKey}</p> : null}
          {walletError ? <ErrorState message={walletError} /> : null}
        </div>
      )}
      <label className="mt-4 block text-sm" htmlFor="market">
        pm-AMM market address
      </label>
      <Input id="market" value={market} onChange={(event) => setMarket(event.target.value.trim())} spellCheck={false} />
      <label className="mt-4 block text-sm" htmlFor="amount">
        Size in mUSDC
      </label>
      <Input id="amount" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant={direction === "usdcToYes" ? "primary" : "secondary"} onClick={() => setDirection("usdcToYes")}>
          Buy YES
        </Button>
        <Button variant={direction === "usdcToNo" ? "primary" : "secondary"} onClick={() => setDirection("usdcToNo")}>
          Buy NO
        </Button>
      </div>
      {price ? <p className="mt-4 text-base">Live price {price}</p> : <p className="mt-4 text-sm text-ink-soft">Waiting for a devnet quote.</p>}
      {quoteText ? <p className="text-sm text-ink-soft">{quoteText}</p> : null}
      {error ? <div className="mt-3"><ErrorState message={error} /></div> : null}
      {message ? <p className="mt-3 text-sm text-good">{message}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => void trade()} disabled={busy || !client || resolved || minOut === null}>
          {busy ? "Submitting…" : "Trade on devnet"}
        </Button>
        {resolved ? (
          <Button variant="secondary" onClick={() => void claim()} disabled={busy || !client}>
            Claim winnings
          </Button>
        ) : null}
      </div>
    </section>
  );
}
