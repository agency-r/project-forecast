# Project Forecast — Solana Devnet Evidence

**Solana Devnet test assets (mUSDC); zero monetary value.**

All signatures below were independently re-checked on 2026-12-03 with
`connection.getSignatureStatuses(..., { searchTransactionHistory: true })` and
`getParsedTransaction(sig, { commitment: "confirmed", maxSupportedTransactionVersion: 0 })`
against `https://api.devnet.solana.com`. Every lifecycle transaction below is
**finalized** with `err: null`. No secret keys are recorded in this file.

Verification completed Thursday, December 3, 2026 at 03:07:47 CST (America/Chicago)
/ 09:07:47 UTC. SDK: `@pm-amm/sdk@0.2.0`.

## Identifiers

| Item | Value |
|---|---|
| Cluster | Solana Devnet (`https://api.devnet.solana.com`) |
| Program ID | `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` |
| Collateral | mUSDC `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ` (6 decimals) |
| Builder public key | `G8yJm5eYxbuyZNPXES6CiAG32xFTdj1q6WXmcvd4pez7` |
| Market PDA | `Ch9TEj2eXR254ZEqQpHse2nARAFwuq6iE9LPBiGTmLMH` |
| Market id (numeric, for the reference app) | `46844625750457` |
| Market name | `PF Verification Market - Devnet E2E` |
| Parameters | `durationSecs: 330`, `initialPriceBps: 5000`, `depositUsdc: 50` |
| `endTs` | `1796288842` (2026-12-03 03:07:22 CST / 09:07:22 UTC) |
| Resolution | YES (`winningSide = 1`, `resolved = true`) |
| Reference app | https://pm-amm-devnet.vercel.app/market/46844625750457 |
| Builder explorer | https://solscan.io/account/G8yJm5eYxbuyZNPXES6CiAG32xFTdj1q6WXmcvd4pez7?cluster=devnet |
| Market explorer | https://solscan.io/account/Ch9TEj2eXR254ZEqQpHse2nARAFwuq6iE9LPBiGTmLMH?cluster=devnet |

`durationSecs` was requested as 300 (the documented on-chain minimum). A first
attempt with exactly 300 seconds was rejected (`InvalidDuration` 6012); see
gotchas in `verification.md`. The successful market used 330 seconds so the
on-chain duration is safely above the minimum. Still a ~5.5 minute market.

## Confirmed transactions

Explorer pattern: `https://solscan.io/tx/<SIG>?cluster=devnet`.

### 1. Faucet (1,000 mUSDC)

- Signature: `2XyGohwiHta2UaT8HEUgb6PaB7sMYrRnDf4PMFtuDtyiqDfccbDC1LSDsmPKgJBLDuhFJSDde86wchitrbJ8GBvp`
- Status: finalized, `err: null`, slot `528967853`
- Block time: 2026-12-03 02:43:23 CST (America/Chicago) / 08:43:23 UTC
- Solscan: https://solscan.io/tx/2XyGohwiHta2UaT8HEUgb6PaB7sMYrRnDf4PMFtuDtyiqDfccbDC1LSDsmPKgJBLDuhFJSDde86wchitrbJ8GBvp?cluster=devnet
- Faucet response: `{"ok":true,"amount":1000,"sol":0,"solSkipped":"reserve"}`
- Signer (faucet authority, not the builder): `EftrgEw3B744jSihxjrWcX7pW7Y6WTxBJw7RhrGbU2vi`
- Post-claim balances (at the time): 0 SOL, 1,000 mUSDC

The pm-AMM faucet minted 1,000 mUSDC but skipped the SOL drip because its SOL
reserve was empty. Owner-funded devnet SOL arrived later (see note below).

### 2. Create Market

- Signature: `5nHDTaaZhzNnoNATwUV6HNufFeB9mWtJymedm2LeXJThyC8FFT21nJzG9hqpFMJv94pPAwJ6nE4Af3GRk2qmhYNq`
- Status: finalized, `err: null`, slot `528972471`
- Block time: 2026-12-03 03:01:52 CST (America/Chicago) / 09:01:52 UTC
- Solscan: https://solscan.io/tx/5nHDTaaZhzNnoNATwUV6HNufFeB9mWtJymedm2LeXJThyC8FFT21nJzG9hqpFMJv94pPAwJ6nE4Af3GRk2qmhYNq?cluster=devnet
- Signer: builder `G8yJm5eYxbuyZNPXES6CiAG32xFTdj1q6WXmcvd4pez7`
- Invokes program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` (`Instruction: InitializeMarket`, then deposit liquidity)
- Post-create balances: 4.972195475 SOL, 950 mUSDC, 0 YES, 0 NO
- Initial YES price: ~50.00% (`initialPriceBps: 5000`)

### 3. Swap (`usdcToYes`, 5 mUSDC = 5,000,000 raw units)

- Signature: `4oK51YeGyMZLT3FSzEJjkqcTgGxKH1vjHH2N1PU6uAoacaZLSz6WbEp6Q6uSAzQEZCQjrWjmrCxWSmRz1WYz61mT`
- Status: finalized, `err: null`, slot `528972481`
- Block time: 2026-12-03 03:01:55 CST (America/Chicago) / 09:01:55 UTC
- Solscan: https://solscan.io/tx/4oK51YeGyMZLT3FSzEJjkqcTgGxKH1vjHH2N1PU6uAoacaZLSz6WbEp6Q6uSAzQEZCQjrWjmrCxWSmRz1WYz61mT?cluster=devnet
- Signer: builder `G8yJm5eYxbuyZNPXES6CiAG32xFTdj1q6WXmcvd4pez7`
- Invokes program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` (`Instruction: Swap`)
- Quote (via official `quoteSwap` helper, 2% fee included): `out = 9,511,302` raw, `fee = 100,000` raw, `minOutput = 9,416,188` (1% slippage)
- Independent RPC check (`getParsedTransaction`, commitment `confirmed`, `maxSupportedTransactionVersion: 0`): `err: null`, fee 5,000 lamports, 487,834 CU, signer is the builder, program ID present in the message
- Post-swap balances: 4.970681525 SOL, 945.05 mUSDC, **9.511304 YES**, 0 NO
- Post-swap YES price: ~53.03%
- Note: mUSDC went 950 → 945.05 because the 2% fee (0.10 mUSDC) is split 50/50 protocol / creator, and this wallet is the market creator, so 0.05 mUSDC of the fee returned to the builder.

### 4. Resolve Market (YES)

- Signature: `5WeKnF3LgTSZ57VUrK4honqWfpQU2NeLvscjBrtkLSg8UiufWQQZiHz4dGRExvJfg7GzUmTMKkbGh3oAEupiCavv`
- Status: finalized, `err: null`, slot `528973924`
- Block time: 2026-12-03 03:07:42 CST (America/Chicago) / 09:07:42 UTC
- Solscan: https://solscan.io/tx/5WeKnF3LgTSZ57VUrK4honqWfpQU2NeLvscjBrtkLSg8UiufWQQZiHz4dGRExvJfg7GzUmTMKkbGh3oAEupiCavv?cluster=devnet
- Signer: builder `G8yJm5eYxbuyZNPXES6CiAG32xFTdj1q6WXmcvd4pez7` (the market authority)
- Invokes program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` (`Instruction: ResolveMarket`)
- On-chain state after: `resolved = true`, `winningSide = 1` (YES)
- Balances unchanged (as expected): 4.970676525 SOL, 945.05 mUSDC, 9.511304 YES, 0 NO

### 5. Claim Winnings

- Signature: `iWQ8G9yYXdhnNNNUWhW5123cVwEjBw9ooNnCHCV6Qx5JDyASSLvmooXHVz57bvdYFM4UNXTNMuawFZrc9Q9p5Wq`
- Status: finalized, `err: null`, slot `528973934`
- Block time: 2026-12-03 03:07:45 CST (America/Chicago) / 09:07:45 UTC
- Solscan: https://solscan.io/tx/iWQ8G9yYXdhnNNNUWhW5123cVwEjBw9ooNnCHCV6Qx5JDyASSLvmooXHVz57bvdYFM4UNXTNMuawFZrc9Q9p5Wq?cluster=devnet
- Signer: builder `G8yJm5eYxbuyZNPXES6CiAG32xFTdj1q6WXmcvd4pez7`
- Invokes program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` (`Instruction: ClaimWinnings`)
- Redeemed 9.511304 YES at 1:1 for mUSDC: 945.05 + 9.511304 = **954.561304 mUSDC**, YES balance 0
- Final balances: **4.972180475 SOL**, **954.561304 mUSDC**, **0 YES**, **0 NO**
- The small SOL increase (~0.0015) is consistent with rent returned when the YES token account is closed during the claim.

## Final balances (builder)

| Asset | Amount |
|---|---|
| SOL | 4.972180475 |
| mUSDC | 954.561304 |
| YES | 0 |
| NO | 0 |

Independently re-read SOL after the run: 4,972,180,475 lamports (4.972180475 SOL).

## Related transactions (not part of the required five, recorded for completeness)

### Owner SOL funding (5 devnet SOL)

The pm-AMM faucet did not drip SOL (`solSkipped: "reserve"`). The owner sent 5 devnet SOL to the builder wallet.

- Signature: `WmxHNwMHWRqQQr3hRnoAYz1Xpz5UAXdTiWgLGiQyt5qSLQkdJodvsJdy91bSzm8Rp35Cq4eFXg75um8MqAZgjdz`
- Status: finalized, `err: null`, slot `528971684`
- Block time: 2026-12-03 02:58:43 CST (America/Chicago) / 08:58:43 UTC
- Solscan: https://solscan.io/tx/WmxHNwMHWRqQQr3hRnoAYz1Xpz5UAXdTiWgLGiQyt5qSLQkdJodvsJdy91bSzm8Rp35Cq4eFXg75um8MqAZgjdz?cluster=devnet
- Signer: `dev2JBjyB5CshoGsiJCwzdmJYiEUwAXMdqDR7txoFBJ`

### Rejected first create (`durationSecs: 300` → `InvalidDuration` 6012)

- Signature: `2gbt2FSTzhuSxpEQUFMyr9aQWcTgR1MqUx9VaxgmP1rqhEhKPuXS4njinQGC4JZyGxFsACfRzQENFAvs5qeXeoyY`
- Status: finalized, **failed**, slot `528971870`
- Block time: 2026-12-03 02:59:28 CST (America/Chicago) / 08:59:28 UTC
- Solscan: https://solscan.io/tx/2gbt2FSTzhuSxpEQUFMyr9aQWcTgR1MqUx9VaxgmP1rqhEhKPuXS4njinQGC4JZyGxFsACfRzQENFAvs5qeXeoyY?cluster=devnet
- On-chain log: `AnchorError ... initialize_market.rs:117. Error Code: InvalidDuration. Error Number: 6012.`
- Decoded `end_ts - blockTime === 300` exactly. The failed transaction was rolled back (no market account left behind). Retry with `durationSecs: 330` is the successful Create Market above.

## Reproduction

Script and raw run artifacts (no secret keys in the docs; the builder keypair file is local-only and must never be reused on mainnet):

- `/workspace/project-forecast/solana-verify/verify-e2e.cjs`
- `/workspace/project-forecast/solana-verify/evidence.json`
- `/workspace/project-forecast/solana-verify/run.log`
- `/workspace/project-forecast/solana-verify/independent-verify.json`
