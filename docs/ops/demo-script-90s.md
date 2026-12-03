# Project Forecast — 90-Second Proof-Driven Demo Script

**Status:** Owner-review draft. Record only after the live loop works end-to-end on Solana Devnet and the owner has approved the talking points, on-screen URLs, and metrics.

**Temporary product identifier:** Project Forecast. Do not use any prior or discarded brand names on-screen, in narration, or in titles.

**Source structure:** Handoff deck Slide 25 — a 90-second proof-driven demo.

| Block | Time | Slide 25 brief | This script |
| --- | --- | --- | --- |
| 1 | 0:00–0:35 | Problem: group chat predictions disappear. Show today's drop, forecast, and squad. | Problem → 3-question drop → 5–95% slider → lock → post-commit reveal → private Squad standings |
| 2 | 0:35–1:15 | Show an actual devnet signature, settlement, resolved score, and shareable receipt. | One-tap burner or Phantom Devnet swap on the pm-AMM → Solscan Devnet signature → evidence-based admin resolution → `claimWinnings` → Brier points → public receipt + OG card |
| 3 | 1:15–1:30 | Show real metrics, repo, and live URL. Clearly label testnet. | Honest metrics with free forecasts separated from verified Devnet wallets/txs → public repo → live URL → explicit Devnet label |

**Target length:** 90 seconds, uncut if possible. Speak at a calm demo pace (~140–150 words/minute). Do not pad with roadmap. Do not invent metrics. Confirm official submission requirements and owner approval before this video is attached to the hackathon form.

**On-screen chrome, always visible during chain shots:** a persistent badge that reads `SOLANA DEVNET — TEST ASSETS, ZERO MONETARY VALUE`.

---

## Pre-record checklist

Record from a clean staging or approved production build. Prefetch every screen so the 90 seconds do not wait on a spinner.

- [ ] Today's (or a seeded demo-day) 3-question drop is visible, with close countdown.
- [ ] A private Squad with standings is ready (non-fixture players if possible; if fixtures are used, do not present them as organic traction).
- [ ] Devnet burner path is funded and ready; Phantom Devnet is a backup if the burner path fails in rehearsal.
- [ ] A real pm-AMM market exists for the demonstrated question (create → swap will be shown live or as a just-confirmed signature from the same take).
- [ ] Solscan Devnet tab is logged out of any mainnet view; URL includes `cluster=devnet`.
- [ ] Admin resolution evidence packet is ready (source URL, screenshot, official value).
- [ ] `claimWinnings` can be submitted and confirmed in the take, or a just-confirmed Devnet signature is ready to show without pretending it happened live if timing is tight. Prefer live.
- [ ] Public receipt page and OG card render with no wallet address shown by default.
- [ ] Metrics dashboard shows **live actuals only**, with free-forecast counters visually separated from Devnet wallet / tx counters. No placeholders dressed as totals. If a number is zero, show zero.
- [ ] Public repo URL and live app URL are final (or clearly marked as the submitted URLs).
- [ ] Owner has approved this script and the on-screen numbers.

---

## Shot list and narration

Times are elapsed from the start of the take. Cut on action. Do not show a seed phrase, a mainnet wallet, or an unlabelled explorer page.

### Block 1 — 0:00–0:35  Problem, drop, forecast, Squad

**0:00–0:08 — Shot 1. Problem**

- **Picture:** A tight crop of a group chat (staged, no real third-party personal data) with informal predictions scrolling away, then a hard cut to a blank chat. Alternative if no chat staging: a still of disappearing message bubbles over a dark paper-and-ink frame, then cut to the app.
- **On-screen text:** `Group-chat predictions disappear.`
- **Narration:**
  > Group chats are full of predictions. "Bitcoin finishes green." "Utah wins tonight." By tomorrow, those calls have scrolled away — no record, no score, no reason to come back.

**0:08–0:16 — Shot 2. Today's 3-question drop**

- **Picture:** Today screen of Project Forecast, mobile width first (375px), then a slight push in. Show all three question cards, close countdown, and Daily progress. No wallet connect modal.
- **On-screen text:** `Three shared questions. Every day.`
- **Narration:**
  > This is Project Forecast. Three shared questions, every day — crypto, macro, and sports. No wallet required to play.

**0:16–0:28 — Shot 3. Slider, lock, post-commit reveal**

- **Picture:** Open one question card. Drag the probability slider within the 5–95% range (e.g. 72%). Show close time clearly. Tap confirm / lock. The forecast becomes immutable (status chip: locked). Immediately reveal the post-commit community average and the live pm-AMM reference probability. Do not show those references before lock.
- **On-screen text:** `5–95% slider. Lock. Then the reveal.`
- **Narration:**
  > I set my YES probability on a five-to-ninety-five percent slider, review the close time, and lock it. The call is immutable. Only after I commit do we reveal the community average and the live pm-AMM reference price.

**0:28–0:35 — Shot 4. Private Squad standings**

- **Picture:** Cut to the private Squad page: invite-only membership, weekly standings, participation, tie handling if visible. Highlight the current player's row.
- **On-screen text:** `Private Squad. No stakes. No payout.`
- **Narration:**
  > My private Squad standings update. Invite-only, no financial stakes, no payouts. Just a record of who was actually calibrated.

---

### Block 2 — 0:35–1:15  Real Devnet market, settlement, score, receipt

**0:35–0:48 — Shot 5. One-tap Devnet swap**

- **Picture:** The optional Devnet panel on the same question, explicitly labelled. One-tap burner wallet ready (preferred), or Phantom with the network set to Solana Devnet. Show test mUSDC balance. Execute `swap` (for example USDC → YES) on the live pm-AMM market. Wait for confirmation on camera if it lands inside this window.
- **On-screen text (persistent badge already on):** `SOLANA DEVNET — TEST ASSETS, ZERO MONETARY VALUE`
- **Additional lower-third:** `Optional flow. Free forecasts stay off-chain.`
- **Narration:**
  > Optional, and clearly labelled Devnet: one tap creates a burner wallet, funded with test mUSDC that has zero monetary value. I swap into YES on the same question, on the Spark pm-AMM, on Solana Devnet.

**0:48–0:55 — Shot 6. Solscan Devnet signature**

- **Picture:** Open the confirmed transaction on Solscan with `?cluster=devnet` in the URL. Hold the signature, cluster, program, and success status long enough to read. Do not flash a mainnet URL.
- **On-screen text:** `Verified Devnet signature`
- **Narration:**
  > Here's the confirmed signature on Solscan — cluster equals Devnet. This is a real transaction, not a mock trading screen.

**0:55–1:05 — Shot 7. Evidence-based resolution and `claimWinnings`**

- **Picture:** Admin console: question in `LOCKED`, evidence packet (source URL, official value, screenshot). Admin resolves YES or NO. Then the user (or demo wallet) calls `claimWinnings` on the resolved market. Show the confirmed settlement transaction, again on Devnet.
- **On-screen text:** `Resolve with evidence. Settle with claimWinnings.`
- **Narration:**
  > After close, an admin resolves with the official source and evidence. The market settles on-chain, and I claim winnings on Devnet with claimWinnings.

**1:05–1:15 — Shot 8. Brier score, public receipt, OG card**

- **Picture:** Score breakdown: `Points = 100 × [1 − (p − y)²]`, with the actual `p`, `y`, and points from this take (real numbers only). Cut to the public receipt landing page, then the generated OG card / share preview: question, probability, timestamp, outcome, score, canonical URL, optional verified explorer link. Confirm that no wallet address or personal data appears by default.
- **On-screen text:** `Calibrated score. Shareable receipt.`
- **Narration:**
  > Off-chain, the Brier score is computed: one hundred times one minus p minus y, squared. My public receipt and OG card are ready to share — probability, outcome, score, and the optional verified explorer link.

---

### Block 3 — 1:15–1:30  Real metrics, repo, live URL, Devnet label

**1:15–1:24 — Shot 9. Metrics, split clearly**

- **Picture:** Metrics dashboard or a simple end-card table with two visually distinct columns or stacked groups:

  **Free forecasts (off-chain):** unique visitors, registered players, first forecasts, total free forecasts, next-day return, active Squads, share actions, referred activations.

  **Verified Solana Devnet (test money, zero monetary value):** distinct verified Devnet wallets, confirmed Devnet signatures, settlements / `claimWinnings`, pm-AMM volume and fees in mUSDC.

- Show live actuals. If a cell is not yet known, it is blank or "not yet measured" — never a invented count. Exclude team and fixture traffic, or mark it as excluded.
- **On-screen text:** `Actuals only. Free game ≠ Devnet txs.`
- **Narration:**
  > Real metrics only, in two ledgers: free off-chain forecasts, and separately, verified Devnet wallets and transactions. Test money, zero monetary value.

**1:24–1:30 — Shot 10. Repo, live URL, close label**

- **Picture:** End card, quiet paper background, temporary visual system (neutral ink, one blue accent). Three lines only:

  - Live app: `[LIVE_URL]`
  - Public repo: `[REPO_URL]`
  - Explorer evidence: `[EXPLORER_EVIDENCE_URL]`

- Large persistent label: `SOLANA DEVNET`.
- **Narration:**
  > Public repo. Live URL. Everything financial you just saw is Solana Devnet — test assets, zero monetary value. This is the product.

---

## Full narration (contiguous, for teleprompter)

> Group chats are full of predictions. "Bitcoin finishes green." "Utah wins tonight." By tomorrow, those calls have scrolled away — no record, no score, no reason to come back.
>
> This is Project Forecast. Three shared questions, every day — crypto, macro, and sports. No wallet required to play.
>
> I set my YES probability on a five-to-ninety-five percent slider, review the close time, and lock it. The call is immutable. Only after I commit do we reveal the community average and the live pm-AMM reference price.
>
> My private Squad standings update. Invite-only, no financial stakes, no payouts. Just a record of who was actually calibrated.
>
> Optional, and clearly labelled Devnet: one tap creates a burner wallet, funded with test mUSDC that has zero monetary value. I swap into YES on the same question, on the Spark pm-AMM, on Solana Devnet.
>
> Here's the confirmed signature on Solscan — cluster equals Devnet. This is a real transaction, not a mock trading screen.
>
> After close, an admin resolves with the official source and evidence. The market settles on-chain, and I claim winnings on Devnet with claimWinnings.
>
> Off-chain, the Brier score is computed: one hundred times one minus p minus y, squared. My public receipt and OG card are ready to share — probability, outcome, score, and the optional verified explorer link.
>
> Real metrics only, in two ledgers: free off-chain forecasts, and separately, verified Devnet wallets and transactions. Test money, zero monetary value.
>
> Public repo. Live URL. Everything financial you just saw is Solana Devnet — test assets, zero monetary value. This is the product.

Approximate word count: 270 words in 90 seconds is tight; if a rehearsal overruns, drop the second sentence of Shot 4 and the "This is a real transaction…" line in Shot 6 first. Do not drop the Devnet value disclaimer or the metrics split.

---

## What this demo must never do

- Never show or imply mainnet, real USDC, or real payouts.
- Never present fixture accounts, team wallets, or seeded forecasts as organic traction.
- Never say the free daily forecast "is on-chain."
- Never skip the Solscan `cluster=devnet` proof in favor of an in-app spinner that only looks like a trade.
- Never use a prior brand name, a token ticker for this product, or a promise of post-hackathon fundraising.

---

## After the take

- Store the unlisted video URL in the submission packet as `[DEMO_VIDEO_URL]`.
- Paste the exact signatures shown on camera into the explorer-evidence list.
- If a metric on screen changes before submission, re-export Shot 9 or hold on a still of the approved freeze numbers — do not leave a stale overclaim in the cut.
- Official submission close: Tuesday 8 December 2026 at 4:00 PM ET / 3:00 PM CT. Target video freeze early enough that the packet can be submitted at least three hours early (by 1:00 PM ET / 12:00 PM CT).
