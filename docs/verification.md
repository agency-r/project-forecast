# Project Forecast — Verification

Retrieved and live-verified Thursday, December 3, 2026.

- Official kit and constants retrieved 02:41 CST (America/Chicago) / 08:41 UTC from https://predict-pm-amm.dev/hackathon.md and the official quickstart/helpers.
- Official hackathon page re-fetched 03:08 CST (America/Chicago) / 09:08 UTC: https://hackathons.solana.com/hackathons/perps-and-prediction-markets
- End-to-end on-chain lifecycle completed 03:07:47 CST (America/Chicago) / 09:07:47 UTC. See `solana-evidence.md` for signatures. Nothing in these docs is mocked or fabricated.

**Solana Devnet test assets (mUSDC); zero monetary value.**

## Official hackathon requirements

Source: https://hackathons.solana.com/hackathons/perps-and-prediction-markets (fetched 2026-12-03 03:08 CST).

- **Deadline:** Tuesday, December 8, 2026 at 4:00 PM ET / 3:00 PM CT (America/Chicago). The page copy is “Submissions close: Tuesday 8 December, 4:00pm ET”.
- **Prize pool:** $51,000 total — $50,000 main track (Solana Foundation; 1st $9,900 … 6th $7,100) plus $1,000 in bounties. The Spark pm-AMM bounty is $1,000 (structured as an investment, not a grant, plus support to raise up to $25,000 on Backable).
- **Main-track submission:** Submit before the deadline with at least one link (GitHub, live demo, or video). Teammates can be invited from the form. Edits are allowed until close. Individuals and teams; one submission per team. New projects and new features on existing projects are both welcome, as long as the submitted work was built during the hackathon. Open-source components are fine if disclosed.
- **Spark “Best use of the pm-AMM by PREDICT” bounty ($1,000):**
  - Eligibility: the pm-AMM must be a **core** part of the product, not a side feature or a mock. Working code with a public repo and a short demo.
  - Judging (official wording): “We judge **real, on-chain results**, not plans or projections: number of users, trades, volume, and fees generated on the pm-AMM.” Also: why the pm-AMM fits, narrative, depth of integration, product that works end to end today, standalone potential.
- **pm-AMM kit submission guidance** (https://predict-pm-amm.dev/hackathon.md): ship a **working app anyone can open and use** (a deployed URL on **devnet**, ideally with burner wallets so the jury can trade in one tap), plus its repo. A demo video is a bonus, not a substitute.

### Key discrepancy: “real on-chain results” vs official devnet targeting

The Spark bounty on the official Solana hackathon page judges “real, on-chain results” (users, trades, volume, fees) and requires that the pm-AMM is not a mock. That wording can be read as mainnet activity.

The official pm-AMM kit at https://predict-pm-amm.dev/hackathon.md is explicit: “Everything here targets **Solana devnet**: free test money, nothing has real value.” It also tells builders to use burner wallets for judges. The same program ID (`GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`) **also runs on mainnet with real USDC**; the kit warns to always pass the **devnet mUSDC mint** and a **devnet RPC**, and never to paste a mainnet wallet secret.

This verification therefore ran on **Solana Devnet**, which is what the kit instructs. Confirm with the organisers (Telegram [@mathis_btc](https://t.me/mathis_btc) or the Spark Telegram linked on the official page) whether devnet volume counts for the Spark bounty’s “real, on-chain results” criterion, or whether some mainnet activity is expected.

## Verified SDK package versions

Installed in `/workspace/project-forecast/solana-verify` via the official quickstart `package.json` (`npm install`):

| Package | Installed version |
|---|---|
| `@pm-amm/sdk` | **0.2.0** |
| `@anchor-lang/core` | 1.2.2 |
| `@solana/web3.js` | 1.99.0 |
| `@solana/spl-token` | 0.4.15 |
| Node.js | v24.22.1 |

This repository pins the same SDK line: `@pm-amm/sdk@0.2.0`, `@anchor-lang/core@1.2.2`, `@solana/spl-token@0.4.15`. It keeps a single `@solana/web3.js@1.98.4` so `PublicKey` checks stay on one copy. The end-to-end script above resolved `@solana/web3.js@1.99.0` from the official quickstart. `createDevnetMarket` (re-exported from `src/lib/solana/pm-amm.ts`, implemented in `src/lib/solana/duration.ts`) refuses `durationSecs < 330` so a caller cannot repeat the `InvalidDuration (6012)` failure.

Official kit constants (confirmed against https://predict-pm-amm.dev/hackathon.md and the live program):

| | |
|---|---|
| Cluster / RPC | Solana Devnet, `https://api.devnet.solana.com` |
| Program ID | `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` |
| Collateral | mUSDC `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ`, 6 decimals |
| Faucet | `POST https://pm-amm-devnet.vercel.app/api/faucet` with `{"wallet":"<PUBKEY>"}` |
| Reference app | https://pm-amm-devnet.vercel.app |
| Official quickstart | https://predict-pm-amm.dev/quickstart/index.cjs, https://predict-pm-amm.dev/quickstart/package.json |
| Helpers / burner | https://predict-pm-amm.dev/helpers/pm-amm-helpers.ts, https://predict-pm-amm.dev/burner/burner.ts, https://predict-pm-amm.dev/burner/useBurnerWallet.ts |

## Live end-to-end result

The script `/workspace/project-forecast/solana-verify/verify-e2e.cjs` ran a real create → swap → resolve → claim cycle on devnet. Full signatures, Solscan links, and balances are in [`solana-evidence.md`](solana-evidence.md).

- Builder (pubkey only): `G8yJm5eYxbuyZNPXES6CiAG32xFTdj1q6WXmcvd4pez7`
- Market PDA: `Ch9TEj2eXR254ZEqQpHse2nARAFwuq6iE9LPBiGTmLMH`
- Market id: `46844625750457`
- All five required transactions **finalized**, `err: null`
- Final balances: 4.972180475 SOL, 954.561304 mUSDC, 0 YES, 0 NO
- Swap independently verified via `getParsedTransaction` (program ID present, signer is the builder, `err: null`)

## SDK and devnet gotchas confirmed by the live run

1. **`durationSecs: 300` is rejected on-chain (`InvalidDuration`, 6012).** The docs and kit say markets must be “≥ 300 s”. A create with `durationSecs: 300` produced `end_ts - blockTime === 300` exactly and failed at `initialize_market.rs:117`. Failed signature: `2gbt2FSTzhuSxpEQUFMyr9aQWcTgR1MqUx9VaxgmP1rqhEhKPuXS4njinQGC4JZyGxFsACfRzQENFAvs5qeXeoyY`. Retry with `durationSecs: 330` succeeded. Treat 300 as a *strict* lower bound (use ≥ 301, plus a few seconds of clock-skew buffer). The failed transaction was rolled back; no leftover market account.

2. **Public devnet `requestAirdrop` is closed.** `https://api.devnet.solana.com` returns HTTP 410: “The RPC faucet is closed on this cluster. Request test SOL at https://faucet.solana.com”. The official quickstart’s SOL-airdrop fallback cannot work.

3. **The pm-AMM faucet may give mUSDC and skip SOL.** Our claim returned `{"ok":true,"amount":1000,"sol":0,"solSkipped":"reserve"}`. Passing `role: "builder"` did not help. Burner docs say `role: "player"` drips 0.02 SOL, which is still short of the ~0.04–0.05 SOL needed to create a market. Limit: one claim per wallet per hour. Creating markets requires a separately funded builder wallet.

4. **`@anchor-lang/core` + `@solana/web3.js@1.99` hides the real send error.** On the failed 300s create, Anchor wrapped a `ConfirmError` as `new SendTransactionError(err.message, logs)`. In web3.js 1.99 the constructor expects `{ action, signature, transactionMessage, logs }`, so the script only saw `SendTransactionError: Unknown action 'undefined'` with an undefined signature. Look up `getSignaturesForAddress` and transaction logs to recover the real program error (here, 6012).

5. **Node + CJS is required.** `@anchor-lang/core` is CommonJS; a raw ESM `import` from `@pm-amm/sdk` fails on `BN`. Use `require()` in a `.cjs` file (as the official quickstart does) or a bundler.

6. **`@pm-amm/sdk/package.json` is not an exported subpath.** `require("@pm-amm/sdk/package.json")` throws `ERR_PACKAGE_PATH_NOT_EXPORTED`. Read the file from disk if you need the version string.

7. **Units.** `send.createMarket({ depositUsdc })` takes **human** units (`50` = 50 mUSDC). `send.swap` and `send.redeemPair` take **raw** 6-decimal units (`5_000_000` = 5 mUSDC). `ix.*` builders always take raw units.

8. **Quotes and slippage.** Use official `pm-amm-helpers.ts` (`quoteSwap` + `minOutput`) rather than a hand-rolled `estimateSwapOutput`. Stored reserves date from `lastAccrualTs`; every swap accrues first. `estimateSwapOutput` is fee-unaware (2% is charged on the USDC leg). The helper is TypeScript-only; this run compiled it with esbuild to `helpers-compiled.cjs`. The live `usdcToYes` quote was `out = 9,511,302`, `fee = 100,000`, `minOut = 9,416,188`, and the swap landed 9.511304 YES.

9. **Public devnet RPC is rate-limited (429).** The script retries with exponential backoff. This run did not actually hit a 429 (`retries429: 0`), but the kit warns to batch reads (`fetchMarkets`), poll ≥ 15 s, and prefer a dedicated RPC (OrbitFlare and Helius are offering free plans to hackathon participants).

10. **Resolution is manual.** The market creator is the authority and must call `send.resolveMarket(market, "yes" | "no")` after `endTs`. There is no oracle. `winningSide` is `0` unresolved, `1` YES, `2` NO. Winners then `send.claimWinnings(market)` (1 mUSDC per winning token). This run resolved YES and claimed 9.511304 mUSDC, matching the YES balance 1:1.

11. **Market names** are 1..64 bytes. `initialPriceBps` must be 100..9900 (or 0 for the 50/50 default). 5000 is valid.

12. **`send.*` auto-creates ATAs and prepends a compute-unit budget.** `ix.swap` does not; if you build instructions yourself you must create both the YES and NO ATAs or you get `AccountNotInitialized (3012)`.

The script paths named above (`/workspace/project-forecast/solana-verify/…`) are the verification workspace that produced these signatures. They are not checked into this repo. The signatures, Solscan links, and balances in [`solana-evidence.md`](solana-evidence.md) are the record. No secret keys are stored here.

## Repository quality gates

```bash
npm test
npm run lint
npm run build
```

The Vitest suite covers:

- Brier examples: 80% YES and YES = 96, 80% YES and NO = 36, 50% = 75, plus the 5% and 95% boundaries.
- Immutable forecasts, rejection at `now >= close_at`, duplicate rejection through the route, paused questions.
- Weekly eligibility at 3 resolved calls, shared tie ranks, void exclusion from points and the denominator, participation and mean Brier stored separately.
- Invite hashing, expiry, revocation, and duplicate membership.
- Receipt privacy: private receipts 404 for strangers, and the public payload omits email, handle, and wallet unless a chain link was opted in. The opt-in copy says the forecast is not on-chain.
- Admin transitions, evidence and confirmation, idempotent scoring, audit rows, rule freeze, void deletes scores.
- `POST /api/chain/verify`: valid devnet swap, wrong cluster (no RPC call), wrong program, failed transaction, unconfirmed transaction, RPC error, duplicate signature.
- Market creation duration: `300` and `329` throw, `330` is the minimum passed to `send.createMarket`.

DEMO question `bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1` is linked to the resolved proof market `Ch9TEj2eXR254ZEqQpHse2nARAFwuq6iE9LPBiGTmLMH` so a judge can read real devnet state. That market is already resolved YES. It is not a live book for the free-play question, and it does not change Forecast points.

Free-play screens must never describe the forecast as an on-chain position. The devnet panel must say test mUSDC has no monetary value.
