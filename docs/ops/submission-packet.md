# Project Forecast — Hackathon Submission Packet

**Status:** Ready-to-fill draft. Do not submit until the owner approves the final copy, every live URL works, and every metric cell is a verified actual (or an explicit "not yet measured"). Never fabricate traction.

**Temporary product identifier:** Project Forecast (replaceable visual system; brand TBD). Do not use any prior or discarded brand names in the submission form.

**Official submission form:** https://hackathons.solana.com/hackathons/perps-and-prediction-markets

**Verified deadline:** Tuesday 8 December 2026 at 4:00 PM ET / 3:00 PM CT.

**Target submit-by:** Monday 7 December 2026 if the product is frozen, and in all cases **no later than 1:00 PM ET / 12:00 PM CT on Tuesday 8 December 2026** (at least three hours early). Edits remain allowed until the official close; the early submit is to avoid a last-hour outage.

---

## Official requirements (verified from the competition page)

Captured from the official hackathon page and the Spark pm-AMM kit. Re-check the live pages before the owner hits Submit.

| Requirement | Verified rule | Packet response |
| --- | --- | --- |
| Register, then Submit Project before the deadline | Required | Owner submits; this packet is only draft copy |
| At least one link | GitHub, live demo, or video | Provide all four: live URL, repo, video, explorer evidence |
| Teammates | Invite from the submit form | [TEAMMATE_HANDLES] |
| Edits | Allowed until submissions close | Submit early, then only patch factual updates |
| Existing vs new project | Judges score work built during the hackathon | This is a **new project** started for this hackathon |
| Eligibility | Individuals or teams, one submission per team | One Project Forecast submission |
| Main track judging | Real user and problem; working end-to-end demo; why Solana; quality of execution; "could this be a real product people will actually use?" | See Main Track copy below |
| Main track prizes | $50,000 pool awarded by the Solana Foundation (1st $9,900 … 6th $7,100) | Do not discuss prize splits in the public copy |
| Spark `$PREDICT` pm-AMM bounty | pm-AMM must be a **core** part of the product, not a mock; working code; public repo; short demo | See bounty pitch below |
| Spark prize structure | If awarded, a **$1,000 investment** (not a grant), plus support from Spark to raise up to $25,000 on Backable | Do not describe this as cash-for-nothing |
| Kit expectation | A deployed Devnet app anyone can open, ideally with burner wallets so jurors can trade in one tap; repo required; demo video is a bonus, not a substitute | Burner path is in the product and the 90s demo |
| Devnet disclosure | Official kit: "free test money, nothing has real value" | Label every financial surface and metric as Solana Devnet |

Sponsor infrastructure (mention in the submission **only if actually used**): OrbitFlare free Developer RPC; Helius one-month Developer plan. Links: https://orbitflare.com, https://www.helius.dev.

---

## Link placeholders

Fill at freeze. Leave a placeholder blank rather than inventing a URL.

| Field | Placeholder | Notes |
| --- | --- | --- |
| Live app | `[LIVE_URL]` | Must load without a special account. Devnet label visible on any financial screen. |
| Public repository | `[REPO_URL]` | Public before submit. Include README, env example, and how to run. |
| Demo video (90s) | `[DEMO_VIDEO_URL]` | See `ops/demo-script-90s.md`. Unlisted is fine; must be open without a login wall. |
| Explorer evidence index | `[EXPLORER_EVIDENCE_URL]` | A README section, gist, or docs page listing cluster, program, market, and signatures. |
| Program ID (devnet) | `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` | Official Spark / pm-AMM kit |
| Collateral (devnet mUSDC) | `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ` | 6 decimals; test asset; zero monetary value |
| Example market | `[MARKET_PUBKEY]` | The market shown in the demo |
| Swap signature | `[SWAP_SIGNATURE]` | Solscan: `https://solscan.io/tx/[SWAP_SIGNATURE]?cluster=devnet` |
| Resolve signature | `[RESOLVE_SIGNATURE]` | `cluster=devnet` |
| `claimWinnings` signature | `[CLAIM_SIGNATURE]` | `cluster=devnet` |
| Commit hash at freeze | `[COMMIT_HASH]` | The exact SHA submitted |
| Contact | `[OWNER_CONTACT]` | Form field only |

---

# Part 1 — Main Track submission copy

Paste into the official form. Keep the "What was built during the hackathon" section honest at freeze: delete any bullet that is not actually shipping.

## Project name

Project Forecast *(temporary identifier; update if a final name is approved before submit)*

## One-line summary

A daily forecasting game: three shared questions, calibrated scoring, private Squads, and shareable receipts, with optional one-tap trading on the `$PREDICT` pm-AMM on Solana Devnet.

## Problem

People already make predictions all day in group chats. "BTC finishes green." "Utah wins tonight." Those calls disappear into the scroll. There is no record, no score for being calibrated rather than loud, and no reason to come back tomorrow. Existing prediction markets, meanwhile, often greet a new user with a wallet, a book or pool they do not understand, and a cold, empty market. The social habit is real. The product habit is not.

## Solution

Project Forecast is a daily ritual first, and a market second.

Every day we publish three objective, short-duration, binary questions (crypto / Solana, macro / tech, culture / sports), each with a public source, exact UTC close and resolution times, and an explicit void condition. Players set a YES probability on a 5–95% slider, review the close time, and lock an immutable forecast. Only after that commit do we reveal the community average and a live pm-AMM reference probability. Scoring uses a Brier rule, `Points = 100 × [1 − (p − y)²]`, so being well-calibrated beats being overconfident. Weekly standings use shared questions, require a minimum of three resolved calls, and exclude voids.

Friends play in private, invite-only Squads with no financial stakes and no payouts. When a question resolves, a public receipt and OG card make the result worth sharing: question, probability, time, outcome, score, canonical URL, and an optional verified explorer link. Wallet addresses and personal data stay off the receipt by default.

The free daily game does not require a wallet and is not on-chain. Separately, anyone can optionally trade the same question on Solana Devnet via the Spark `$PREDICT` pm-AMM, using a one-tap burner wallet or Phantom on Devnet. That path uses test assets (including mUSDC) with **zero monetary value**. We verify signatures server-side against a Devnet RPC and show them on Solscan with `cluster=devnet`.

## Why Solana

Short-duration daily markets only work if a full create → quote → swap → resolve → claim cycle is cheap, fast, and visible. Solana Devnet, together with the pm-AMM program and TypeScript SDK, lets a new player complete that cycle in minutes, including a juror who has no wallet installed (burner path). Transaction signatures are public, inspectable evidence — the standard this hackathon asked for — rather than a mocked trading UI. We are not stretching a general-purpose chain to host a chat game; we are putting the financial slice of a daily binary market on the venue that can settle it while the social game runs off-chain.

## Architecture

Two state machines, deliberately separated.

**Client.** Next.js PWA: typed API, accessible components, social auth, optional wallet adapter, question cards, 5–95% slider, Squad standings, public receipts, OG image generation.

**Server.** Supabase / Postgres with RLS. The server is the source of truth for the free game: forecast uniqueness, close-time enforcement, Brier scoring, receipt visibility, invite tokens, admin approval / resolve / void, and audit logs. A chain adapter isolates quotes, positions, resolution, and settlement. Incoming Devnet signatures are verified independently via RPC (cluster, program, market, signer, confirmation status) before they are recorded. We never custody funds, never auto-sign, and never accept a client-reported signature at face value.

**Chain.** Official `$PREDICT` pm-AMM on Solana Devnet (program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y`, collateral mint `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ`). Markets are created from a builder wallet. Players trade with `swap`, markets are resolved by the authority after `endTs` with an evidence packet that mirrors the off-chain question, and winners call `claimWinnings`. All of this is Devnet test money.

Question states: `DRAFT → APPROVED → OPEN → LOCKED → RESOLVED | VOID`. Forecasts are immutable once accepted. Transactions: created → awaiting signature → submitted → confirmed / failed / expired.

## What was built during the hackathon

This project was started for this hackathon. At copy-freeze, keep only the lines that are actually live, then add the commit hash `[COMMIT_HASH]`.

**P0 / intended ship list (tick at freeze, delete anything not working):**

- [ ] Daily three-question drop, public source, close countdown
- [ ] Auth with low friction; no wallet required for free play
- [ ] Immutable forecasts; late and duplicate calls rejected
- [ ] Evidence-based admin resolution and void
- [ ] Brier scoring and weekly standings (minimum three resolved calls; voids excluded)
- [ ] Public receipts and OG share cards (wallet hidden by default)
- [ ] Private Squads with expiring invite tokens
- [ ] Live pm-AMM reference probability on the question (post-commit)
- [ ] One-tap Devnet burner (or Phantom Devnet) swap on the same question
- [ ] Server-side RPC verification of Devnet signatures
- [ ] Admin resolve on-chain and `claimWinnings` settlement
- [ ] Metrics that separately count free forecasts vs verified Devnet wallets / transactions
- [ ] Public repo, live URL, 90-second demo, explorer evidence

**Intentionally not built (do not claim these):** real-money markets, tokens, creator billing, head-to-head stakes, native iOS/Android apps, advanced reputation, mainnet.

## Links

- Live app: `[LIVE_URL]`
- Public repo: `[REPO_URL]`
- Demo video: `[DEMO_VIDEO_URL]`
- Explorer evidence: `[EXPLORER_EVIDENCE_URL]`
  - Swap: `https://solscan.io/tx/[SWAP_SIGNATURE]?cluster=devnet`
  - Resolve: `https://solscan.io/tx/[RESOLVE_SIGNATURE]?cluster=devnet`
  - Claim: `https://solscan.io/tx/[CLAIM_SIGNATURE]?cluster=devnet`

---

# Part 2 — Spark `$PREDICT` pm-AMM bounty pitch

Eligibility reminder: the pm-AMM is a **core** part of how Project Forecast works, not a side widget and not a mock. The free social game is the distribution surface; the tradable probability, the one-tap Devnet trade, and the settle/claim cycle run on the official pm-AMM program.

If awarded, we understand the prize is a $1,000 investment (not a grant), plus support from the Spark team to raise up to $25,000 on Backable.

## 1. Traction (highest weight)

Judges asked for real, on-chain results — users, trades, volume, and fees on the pm-AMM — not plans. The table below is a **template**. Fill every "Live actual" cell at freeze from production analytics and verified Devnet RPC data. If a number is zero, write `0`. If it was not measured, write `not yet measured`. **Do not prefill, estimate, or round a hope into a fact.** Exclude team, fixture, and QA traffic, or show it on a separate line that is clearly marked excluded.

Stretch goals from the internal brief (500 registered players / 1,500 free forecasts; 100 Devnet wallets / 300 verified transactions; 20 Squads / 100 share actions) are **targets, not promises**, and must not appear in the submitted form as if they were achieved.

### Free game (off-chain) — not pm-AMM traction

| Metric | Definition | Live actual | As-of (CT) |
| --- | --- | --- | --- |
| Unique visitors | Deduplicated visits to the live app | `[TBD]` |  |
| Registered players | Unique accounts, excluding team/fixtures | `[TBD]` |  |
| Players with a first forecast | Registered players who locked ≥ 1 call | `[TBD]` |  |
| Total free forecasts | Immutable accepted forecasts | `[TBD]` |  |
| Next-day return | Players who forecast on day N and again on day N+1 | `[TBD]` |  |
| Active Squads | Squads with ≥ 2 members and ≥ 1 forecast in the week | `[TBD]` |  |
| Invite redemptions | Successful Squad invite accepts | `[TBD]` |  |
| Share actions | Explicit share / copy-link events | `[TBD]` |  |
| Referred activations | New players whose first forecast is attributed to a receipt or invite | `[TBD]` |  |

### Verified Solana Devnet pm-AMM — the bounty ledger

All value here is **Devnet test money with zero monetary value**. Do not convert mUSDC into a USD headline.

| Metric | Definition | Live actual | Evidence |
| --- | --- | --- | --- |
| Distinct verified Devnet wallets | Unique pubkeys that produced a server-verified, confirmed pm-AMM transaction | `[TBD]` | RPC + `chain_tx` table |
| Confirmed pm-AMM transactions | Verified signatures (swap, LP, resolve, claim, etc.), status = confirmed, cluster = devnet | `[TBD]` | `[EXPLORER_EVIDENCE_URL]` |
| Swaps | Confirmed `swap` instructions on our markets | `[TBD]` |  |
| Notional swap volume (mUSDC) | Sum of verified swap notionals, 6-decimal mUSDC | `[TBD]` mUSDC (test, value = 0) |  |
| Fees generated on the pm-AMM (mUSDC) | Protocol / pool fees actually paid on our verified swaps | `[TBD]` mUSDC (test, value = 0) |  |
| Markets created | Devnet markets we created for daily questions | `[TBD]` | `[MARKET_PUBKEY]`, … |
| Resolutions | Confirmed `resolveMarket` txs | `[TBD]` |  |
| Settlements | Confirmed `claimWinnings` txs | `[TBD]` |  |

Narrative sentence for the form (rewrite with actuals, or omit the numbers if still TBD):

> As of [FREEZE_TIME_CT] America/Chicago, Project Forecast has [N] registered players and [N] free off-chain forecasts, plus [N] distinct verified Devnet wallets, [N] confirmed pm-AMM transactions, [N] mUSDC of test-notional volume, and [N] mUSDC of test fees. Free-game counts and Devnet counts are kept in separate ledgers. All chain activity is Solana Devnet; test assets have zero monetary value.

## 2. Why the pm-AMM

We used the official `$PREDICT` pm-AMM (Paradigm's prediction-market AMM, as implemented by the Spark program and `@pm-amm/sdk`) because our markets are short-duration daily binaries, not long-lived uncorrelated assets and not once-a-season parimutuel pools.

The design, as laid out in [Paradigm's pm-AMM note](https://www.paradigm.xyz/writing/pm-amm) and in the [hackathon kit](https://predict-pm-amm.dev/hackathon.md), is an automated market maker for YES/NO outcome tokens that live in `(0, 1)` and **expire**. That last property is the one that breaks most imported AMM designs, and it is exactly our product: a question that opens at 15:00 UTC and is locked the same day.

**Versus a central limit order book.** A book can price a contract tightly when professional market makers are willing to stand there. For a daily social market that may only live a few hours, that inventory is often missing. The spread gaps out, one side of the book vanishes as information arrives, and a consumer who showed up to make one tap has nothing to trade. The pm-AMM quotes a continuous price from 0 to 1 without requiring a market maker to keep two-sided inventory in the book.

**Versus LMSR (Hanson's logarithmic market scoring rule).** LMSR is the classical subsidized automated market maker for information aggregation. Liquidity is governed by a static `b` parameter, and the operator should expect to lose money as the cost of that subsidy. That is a reasonable design for a long-running institutional market with a known budget. It is a poor fit for *three new short markets every day*: the subsidy does not automatically shrink as expiry approaches, and running many parallel LMSR books is an open-ended inventory and budget problem. We need bounded, time-aware liquidity, not an always-on subsidy.

**Versus a constant-product AMM (x·y = k).** A CPMM is built for assets that do not expire. Liquidity is constant through time, and loss-versus-rebalancing (LVR) is not uniform across the price interval that matters for a YES token. As certainty rises near expiry, offering the same depth is an invitation to be picked off by informed flow. You can bolt YES/NO tokens onto a CPMM, but you inherit the wrong loss profile for a market whose life is measured in hours.

**Versus parimutuel pools.** Classic parimutuel pricing (and many "pool share" UIs) discovers a price late, often only as the pool closes. Early participants cannot easily trade out. There is no continuous mid that a second player, or an AMM reference on our forecast card, can mark to throughout the day. Our product needs a live reference probability *after* a player locks a forecast, and an optional exit via swap, not a black box that settles only at the bell.

**What the pm-AMM changes.** The static pm-AMM is constructed so LVR is uniform across prices in `(0, 1)`. The **dynamic** pm-AMM goes further: liquidity decays toward expiry, in the form

`L_t = L_0 · √((T − t) / T)`

as described in the Paradigm note. Depth is largest when time-to-expiry is largest, and it falls as `t → T`. That is not a bug. It is how the curve resists the spike in LVR that would otherwise appear as the event becomes obvious. Expected LP loss is **bounded** (the note's stylized result is that LPs should expect to lose on the order of half of the initial liquidity value to arbitrage over the life of the market, with residual value returned as liquidity is withdrawn) rather than being an open-ended adverse-selection bill. Pricing remains continuous on `(0, 1)` for the whole life of the question, which is what we need to (a) show a live reference probability on each daily card and (b) let a burner wallet complete a one-tap swap without waiting for a bid.

**Why this is the right engine for Project Forecast.** Our P0 markets are binary, objective, and short. A new pool is born every day and dies the same evening. The dynamic, LVR-aware curve is built for that shape. The official Solana program already implements create, swap (six directions, fee-aware quotes via the kit helpers), resolve, and `claimWinnings` (one mUSDC of test collateral per winning token). We did not reimplement the curve, and we did not fake it in the client. We integrated the SDK, quote through `pm-amm-helpers` so we do not over-promise against stale reserves, and treat the on-chain price as the market reference in the product.

## 3. Narrative

Prediction markets do not usually fail because no one has an opinion. They fail because the first visit is lonely, the second visit is optional, and the third visit never happens.

Project Forecast starts from a habit that already exists: people forecasting in chats. We give that habit a daily appointment (three questions, one shared drop), a score that rewards calibration instead of bankroll, a private league that a community admin can actually run, and a receipt worth posting. Distribution is social and opt-in, not "connect a wallet and stare at an empty book."

The market is the honesty layer, not the front door. After you lock a free forecast, you see a live pm-AMM probability. If you want to put test size behind the same view, you can — in one tap, on Devnet, with assets that are clearly worthless in fiat terms. That optional step is how a social ritual becomes a real prediction-market loop without forcing every player through custody, gas anxiety, or mainnet risk during a hackathon.

Why now: short-duration consumer markets are already in the culture, Solana can settle the full cycle inside a daily window, and the official pm-AMM kit finally gives builders a Devnet engine and a burner path that a juror can use without installing a wallet. The product is the daily game people would open tomorrow morning. The chain is how we prove the price, the trade, and the settlement.

## 4. Depth of integration

The pm-AMM is not a footer link. It is in the player loop and in the admin loop.

- **Live reference probabilities.** After a forecast is locked, the question card reads a live on-chain mid from the pm-AMM (kit `marketState` / fee-aware helpers, not a hand-rolled curve against stale reserves). This is the "market reference" in the product, alongside the community average.
- **One-tap Devnet trading.** A burner wallet (official kit: in-browser key, faucet-funded test mUSDC and Devnet SOL) or Phantom set to Solana Devnet can `swap` on the day's market. Markets themselves are created from our builder wallet, not from user burners.
- **Full lifecycle.** `createMarket` → quote → `swap` → evidence-based `resolveMarket` after `endTs` → `claimWinnings`. The same evidence packet that resolves the free question is the authority's basis for the on-chain resolution. There is no hidden oracle; resolution is explicit and audited, which matches the kit (manual authority resolve, no built-in oracle).
- **Server-side RPC verification.** The client may submit a signature; the server re-fetches it on a Devnet RPC, checks cluster, program ID, market, confirmation, and uniqueness, and only then writes `chain_tx`. Wrong cluster, failed, expired, or replayed signatures are rejected.
- **Honest labelling.** Every financial surface states Solana Devnet and zero monetary value. Free forecasts are stored off-chain and are never described as on-chain positions.

## 5. Product today

A hackathon build does not need to be perfect; it does need to work end to end. At submit time, replace this paragraph with a walkthrough of what a juror can do **without us in the room**, and delete any step that is not live.

**Intended juror path (tick at freeze):**

- [ ] Open `[LIVE_URL]` on mobile or desktop with no login wall on the marketing / today view
- [ ] See today's three questions and close times
- [ ] Sign in, set a 5–95% probability, lock a forecast, and see the post-commit community + pm-AMM reference
- [ ] Join or view a private Squad and standings
- [ ] Optionally one-tap a Devnet burner (or Phantom Devnet), swap, and open a `cluster=devnet` Solscan signature
- [ ] After close, see evidence-based resolution, a Brier score, and a public receipt / OG card
- [ ] If they traded, call or observe `claimWinnings` and a second verified signature
- [ ] Read the public repo and this evidence list

**Known limitations at freeze:** `[KNOWN_LIMITATIONS — fill honestly, or write "none material"]`

## 6. Standalone potential

The hackathon slice is the daily game plus a Devnet vertical slice. The durable product is a habit with distribution already attached.

- **Community Squads.** Crypto, sports, and creator chats already forecast informally. An invite-only league, with no stakes required, is a wedge a community admin can say yes to this week.
- **Creator leagues.** After the hackathon — and only after a real willingness-to-pay conversation — a creator or host could run a named league around a recurring drop. We are not building billing or tokens during the hackathon.
- **Sponsored drops.** Brands or communities can underwrite a day's questions or a themed set, still with public sources and locked rules, without turning the free game into a casino.
- **White-label community leagues.** The same daily engine can be offered as a privately branded Squad for a server or newsletter.
- **Qualifying on-chain markets.** If we ever move past Devnet, fee rights, liquidity costs, jurisdiction, and security have to be reviewed first. That is a later, explicit decision. It is not part of this submission and is not promised here.

The stand-alone test is simple: would a Squad owner run another week if the hackathon ended? The product is built so the answer can be yes even if nobody ever trades real money.

---

## Owner submit checklist

- [ ] Official page re-read on submit day; deadline still 8 December 2026, 4:00 PM ET
- [ ] Packet submitted by 1:00 PM ET / 12:00 PM CT on 8 December at the latest
- [ ] Project name confirmed (Project Forecast or an approved replacement)
- [ ] No prior/discarded brand names anywhere in the form, repo, or video
- [ ] `[LIVE_URL]`, `[REPO_URL]`, `[DEMO_VIDEO_URL]`, `[EXPLORER_EVIDENCE_URL]` all load
- [ ] Every traction cell is a live actual or an explicit "not yet measured" / `0`
- [ ] Free-forecast metrics are visually and verbally separated from Devnet wallet / tx / volume / fee metrics
- [ ] Every Devnet mention includes test assets / zero monetary value
- [ ] "What was built during the hackathon" matches the running build at `[COMMIT_HASH]`
- [ ] Bounty eligibility is real: pm-AMM is core, code is public, demo exists, juror can complete a one-tap Devnet trade
- [ ] Owner has approved the final paste and is the person who submits
- [ ] Approved by: _______________  CT timestamp: _______________

---

## Related ops files

- Question bank (still DRAFT until approved): `ops/daily-questions-bank.md`
- Outreach drafts (do not send until approved): `ops/pilot-outreach-drafts.md`
- 90-second demo script and shot list: `ops/demo-script-90s.md`
