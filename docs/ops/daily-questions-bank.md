# Project Forecast — Daily Questions Bank

**Status:** DRAFT — pending owner approval. Do not publish, schedule, or pin any question in this file until the owner has approved it in writing.

**Temporary product identifier:** Project Forecast (replaceable before launch). Do not use any prior or discarded brand names.

**Hackathon window:** First public drops are planned for Day 1 Friday 4 December 2026, Day 2 Saturday 5 December 2026, and Day 3 Sunday 6 December 2026. Official submission close is Tuesday 8 December 2026 at 16:00 ET / 15:00 CT. Target submission is at least three hours early.

---

## Owner approval gate

Every question below is in state **DRAFT**. The product state machine is:

`DRAFT → APPROVED → OPEN → LOCKED → RESOLVED` or `VOID`.

Only an approved question may move to `OPEN`. After the first forecast is accepted on a question, **do not edit the question text, source, timestamps, resolution rule, or void condition**. If a material error is found after first forecast, void the question and document the reason in the audit log.

Approval checklist (owner initials + timestamp on each question):

- [ ] Question is binary, objective, and short-duration.
- [ ] Reference source URL loads, is public, and can produce a screenshotable official value.
- [ ] Open / close / resolution timestamps are exact, in UTC, and close is before the outcome is knowable (or, for daily candles, before the official candle is complete).
- [ ] Resolution rule has no subjective judgment.
- [ ] Void condition is explicit and covers postponement, missing source data, and official-final delays.
- [ ] Category mix for the day is one Crypto/Solana, one Macro/Tech, one Culture/Sports.
- [ ] Approved by owner: _______________  Date/time (CT): _______________

---

## Shared conventions

All nine questions use these conventions unless a row overrides them.

| Convention | Rule |
| --- | --- |
| Daily drop open | **15:00:00 UTC** (09:00 AM America/Chicago CT, UTC−6) on the drop date |
| Timestamp format | ISO 8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`). CT equivalents are labeled for operators. |
| Forecast window | A forecast is accepted only at or after `open_at` and strictly before `close_at`. Late or duplicate user/question forecasts are rejected atomically. |
| Slider range | Players set a YES probability `p` in **[0.05, 0.95]**. |
| Scoring | After a non-void resolution, points = `100 × [1 − (p − y)²]` where `y = 1` if YES, `y = 0` if NO. Voids are excluded from weekly totals and mean Brier loss. |
| Evidence | At resolution, attach: source URL, UTC capture time, screenshot or raw payload, and the official value used. Admin resolution is evidence-based and audited. |
| Ties on "strictly above / strictly greater" | Equal values resolve **NO**, not void, unless the void condition says otherwise. |
| Financial boundary | These questions are for the **free daily game** (off-chain forecasts). Any optional Solana devnet pm-AMM market on the same prompt is a separate test-money flow and is never implied by publishing a free question. |

### Coinbase Exchange daily candle method (Crypto questions)

Primary source is the public Coinbase Exchange candlestick API, which publishes UTC-aligned daily candles.

- Endpoint docs: [Get product candles](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles)
- Request: `GET https://api.exchange.coinbase.com/products/{PRODUCT}-USD/candles?granularity=86400&start={DATE}T00:00:00.000Z&end={NEXT_DATE}T00:00:00.000Z`
- Response row: `[time, low, high, open, close, volume]`
- Select the unique row whose `time` equals `{DATE}T00:00:00Z` (the UTC daily bucket starting at midnight).
- `open` is array index 3; `close` is array index 4.
- The daily candle is complete only after `00:00:00Z` on the following date. That is why Crypto questions close at 22:00:00Z and resolve at 00:30:00Z the next day.

Human-readable corroboration (not the official print if it disagrees with the API candle): [Bitcoin](https://www.coinbase.com/price/bitcoin), [Solana](https://www.coinbase.com/price/solana).

---

## Day 1 — Friday 4 December 2026

Three-question drop. Shared open: `2026-12-04T15:00:00Z` (09:00 AM CT).

### D1-Q1 — Bitcoin UTC daily close vs open

| Field | Value |
| --- | --- |
| **ID** | D1-Q1 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Crypto/Solana |
| **Question text** | Will the Coinbase Exchange BTC-USD UTC daily candle for 4 December 2026 close strictly above its open? |
| **Reference source URL** | https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400&start=2026-12-04T00:00:00.000Z&end=2026-12-05T00:00:00.000Z |
| **Source docs** | https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles |
| **Open** | `2026-12-04T15:00:00Z` (09:00 AM CT, Friday 4 Dec) |
| **Close** | `2026-12-04T22:00:00Z` (04:00 PM CT, Friday 4 Dec) |
| **Resolution** | `2026-12-05T00:30:00Z` (06:30 PM CT Friday 4 Dec / 12:30 AM CT Saturday 5 Dec) |
| **Resolution rule** | After `2026-12-05T00:00:00Z`, fetch the BTC-USD `granularity=86400` candle whose `time` is `2026-12-04T00:00:00Z`. Resolve **YES** if `close > open`. Resolve **NO** if `close ≤ open`. Use the API's published decimals with no additional rounding. |
| **Void condition** | Void if, by `resolve_at`, Coinbase Exchange has not published a complete 86400-second UTC candle for 2026-12-04 for product `BTC-USD`; if the endpoint is unavailable and no official candle can be retrieved; or if the `BTC-USD` product is halted or delisted such that no official daily candle exists for that date. Do not substitute a different venue (Binance, CoinGecko, Coinbase retail spot page) if the Exchange candle is missing. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

### D1-Q2 — S&P 500 Friday close vs Thursday close

| Field | Value |
| --- | --- |
| **ID** | D1-Q2 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Macro/Tech |
| **Question text** | Will the S&P 500 official close on Friday 4 December 2026 be strictly higher than its official close on Thursday 3 December 2026? |
| **Reference source URL** | https://finance.yahoo.com/quote/%5EGSPC/history/ |
| **Corroboration URL** | https://www.google.com/finance/quote/.INX:INDEXSP |
| **Open** | `2026-12-04T15:00:00Z` (09:00 AM CT, Friday 4 Dec) |
| **Close** | `2026-12-04T20:45:00Z` (02:45 PM CT, Friday 4 Dec) — 15 minutes before the regular-session equity close at 16:00 ET / 15:00 CT |
| **Resolution** | `2026-12-04T22:00:00Z` (04:00 PM CT, Friday 4 Dec) |
| **Resolution rule** | On the Yahoo Finance `^GSPC` historical table, read the **Close** column (not Adj Close) for the row dated 4 December 2026 and the row dated 3 December 2026. Resolve **YES** if Close(2026-12-04) > Close(2026-12-03). Resolve **NO** if Close(2026-12-04) ≤ Close(2026-12-03). If the primary page is unavailable or does not display both dated Close values by `resolve_at`, use the published official close and previous close for those dates on Google Finance `.INX:INDEXSP` and record the fallback in the evidence packet. |
| **Void condition** | Void if 4 December 2026 is not a full or official NYSE/Nasdaq trading day for the S&P 500 (unscheduled full-day close); if an official closing index level for either 3 December or 4 December 2026 has not been published on the primary source or the designated fallback by `resolve_at`; or if the two sources that must be compared are missing or conflict and no single official close can be identified. A routine early close still counts if an official closing level is published; if no official close is published, void. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

### D1-Q3 — Big 12 Championship: Utah vs Texas Tech

| Field | Value |
| --- | --- |
| **ID** | D1-Q3 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Culture/Sports |
| **Question text** | Will the Utah Utes defeat the Texas Tech Red Raiders in the 2026 Edward Jones Big 12 Football Championship Game, scheduled for Friday 4 December 2026 at AT&T Stadium in Arlington, Texas? |
| **Reference source URL** | https://www.espn.com/college-football/game/_/gameId/401869533/texas-tech-utah |
| **Scheduled kickoff** | 01:00:00 UTC Saturday 5 December 2026 (08:00 PM ET / 07:00 PM CT Friday 4 December 2026), ABC |
| **Open** | `2026-12-04T15:00:00Z` (09:00 AM CT, Friday 4 Dec) |
| **Close** | `2026-12-05T00:45:00Z` (06:45 PM CT, Friday 4 Dec) — 15 minutes before scheduled kickoff |
| **Resolution** | `2026-12-05T06:00:00Z` (12:00 AM CT, Saturday 5 Dec) |
| **Resolution rule** | Use the official final score on the ESPN game page (box score / final). Resolve **YES** if Utah's official final point total is strictly greater than Texas Tech's official final point total, including overtime. Resolve **NO** if Texas Tech's official final point total is greater than or equal to Utah's (a tie is NO, because Utah did not defeat Texas Tech). Ignore spreads, rankings, and unofficial in-game scores. |
| **Void condition** | Void if the game is postponed, canceled, relocated in a way that it is not completed as the 2026 Big 12 Football Championship, declared a no-contest, or not played to an official final by `resolve_at`. A delayed kickoff still counts if an official final is published by `resolve_at`. Do not wait past `resolve_at` for a suspended game to be completed; void instead and do not unofficially extend the market. If the ESPN page is down, an official final published by Big 12 or NCAA.com may be used as evidence and must be attached; if no official final exists by `resolve_at`, void. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

---

## Day 2 — Saturday 5 December 2026

Three-question drop. Shared open: `2026-12-05T15:00:00Z` (09:00 AM CT). US cash equities are closed; the Macro/Tech question uses a public, same-day snapshot source.

### D2-Q1 — Solana UTC daily close vs open

| Field | Value |
| --- | --- |
| **ID** | D2-Q1 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Crypto/Solana |
| **Question text** | Will the Coinbase Exchange SOL-USD UTC daily candle for 5 December 2026 close strictly above its open? |
| **Reference source URL** | https://api.exchange.coinbase.com/products/SOL-USD/candles?granularity=86400&start=2026-12-05T00:00:00.000Z&end=2026-12-06T00:00:00.000Z |
| **Source docs** | https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles |
| **Open** | `2026-12-05T15:00:00Z` (09:00 AM CT, Saturday 5 Dec) |
| **Close** | `2026-12-05T22:00:00Z` (04:00 PM CT, Saturday 5 Dec) |
| **Resolution** | `2026-12-06T00:30:00Z` (06:30 PM CT Saturday 5 Dec / 12:30 AM CT Sunday 6 Dec) |
| **Resolution rule** | After `2026-12-06T00:00:00Z`, fetch the SOL-USD `granularity=86400` candle whose `time` is `2026-12-05T00:00:00Z`. Resolve **YES** if `close > open`. Resolve **NO** if `close ≤ open`. Use the API's published decimals with no additional rounding. |
| **Void condition** | Void if, by `resolve_at`, Coinbase Exchange has not published a complete 86400-second UTC candle for 2026-12-05 for product `SOL-USD`; if the endpoint is unavailable and no official candle can be retrieved; or if the `SOL-USD` product is halted or delisted such that no official daily candle exists for that date. Do not substitute a different venue. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

### D2-Q2 — Steam Charts: Counter-Strike 2 at #1

| Field | Value |
| --- | --- |
| **ID** | D2-Q2 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Macro/Tech |
| **Question text** | Will Counter-Strike 2 (Steam App ID 730) be ranked #1 by Current Players on the public Steam Charts Most Played list at the close snapshot on 5 December 2026? |
| **Reference source URL** | https://store.steampowered.com/charts/mostplayed |
| **Open** | `2026-12-05T15:00:00Z` (09:00 AM CT, Saturday 5 Dec) |
| **Close** | `2026-12-05T22:00:00Z` (04:00 PM CT, Saturday 5 Dec) |
| **Resolution** | `2026-12-05T22:30:00Z` (04:30 PM CT, Saturday 5 Dec) |
| **Resolution rule** | At `close_at`, capture the public Steam Charts Most Played page (screenshot + archived HTML or equivalent, with UTC timestamp). Rank games by the **Current Players** column, descending. Resolve **YES** if the #1 game row is Counter-Strike 2, identified as Steam App ID **730** (the listing title may read "Counter-Strike 2"). Resolve **NO** if any other app occupies #1. If the Steam client or a non-game utility appears as a row, ignore that row and use the highest-ranked game; this chart normally lists games only. |
| **Void condition** | Void if the Most Played chart is unavailable, fails to load, or does not display a Current Players ranking at the snapshot; if App ID 730 cannot be identified on the list and the display title is ambiguous; or if two titles are visually tied for #1 with no official tie-break published on the page. A capture taken more than 5 minutes after `close_at` is invalid; if no timely capture exists by `resolve_at`, void. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

### D2-Q3 — SEC Championship: Georgia vs Texas

| Field | Value |
| --- | --- |
| **ID** | D2-Q3 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Culture/Sports |
| **Question text** | Will the Georgia Bulldogs defeat the Texas Longhorns in the 2026 SEC Football Championship Game, scheduled for Saturday 5 December 2026 at Mercedes-Benz Stadium in Atlanta, Georgia? |
| **Reference source URL** | https://www.espn.com/college-football/game/_/gameId/401869545/texas-georgia |
| **Scheduled kickoff** | 21:00:00 UTC Saturday 5 December 2026 (04:00 PM ET / 03:00 PM CT), ABC |
| **Open** | `2026-12-05T15:00:00Z` (09:00 AM CT, Saturday 5 Dec) |
| **Close** | `2026-12-05T20:45:00Z` (02:45 PM CT, Saturday 5 Dec) — 15 minutes before scheduled kickoff |
| **Resolution** | `2026-12-06T03:00:00Z` (09:00 PM CT, Saturday 5 Dec) |
| **Resolution rule** | Use the official final score on the ESPN game page (box score / final). Resolve **YES** if Georgia's official final point total is strictly greater than Texas's official final point total, including overtime. Resolve **NO** if Texas's official final point total is greater than or equal to Georgia's (a tie is NO). Ignore spreads, rankings, and unofficial in-game scores. |
| **Void condition** | Void if the game is postponed, canceled, declared a no-contest, or not played to an official final by `resolve_at`. A delayed kickoff still counts if an official final is published by `resolve_at`. Do not wait past `resolve_at` for a suspended game; void instead. If the ESPN page is down, an official final published by the SEC or NCAA.com may be used as evidence and must be attached; if no official final exists by `resolve_at`, void. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

---

## Day 3 — Sunday 6 December 2026

Three-question drop. Shared open: `2026-12-06T15:00:00Z` (09:00 AM CT).

### D3-Q1 — SOL vs BTC, same-day UTC return

| Field | Value |
| --- | --- |
| **ID** | D3-Q1 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Crypto/Solana |
| **Question text** | Will the Coinbase Exchange SOL-USD UTC daily candle for 6 December 2026 have a strictly higher open-to-close return than the Coinbase Exchange BTC-USD UTC daily candle for the same date? |
| **Reference source URL (SOL)** | https://api.exchange.coinbase.com/products/SOL-USD/candles?granularity=86400&start=2026-12-06T00:00:00.000Z&end=2026-12-07T00:00:00.000Z |
| **Reference source URL (BTC)** | https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400&start=2026-12-06T00:00:00.000Z&end=2026-12-07T00:00:00.000Z |
| **Source docs** | https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles |
| **Open** | `2026-12-06T15:00:00Z` (09:00 AM CT, Sunday 6 Dec) |
| **Close** | `2026-12-06T22:00:00Z` (04:00 PM CT, Sunday 6 Dec) |
| **Resolution** | `2026-12-07T00:30:00Z` (06:30 PM CT Sunday 6 Dec / 12:30 AM CT Monday 7 Dec) |
| **Resolution rule** | After `2026-12-07T00:00:00Z`, fetch both `granularity=86400` candles whose `time` is `2026-12-06T00:00:00Z`. Compute `r_SOL = (close_SOL − open_SOL) / open_SOL` and `r_BTC = (close_BTC − open_BTC) / open_BTC` using the API's published decimals with no intermediate rounding. Resolve **YES** if `r_SOL > r_BTC`. Resolve **NO** if `r_SOL ≤ r_BTC`. Attach both raw candle payloads in the evidence packet. |
| **Void condition** | Void if either official daily candle is missing, incomplete, or unretrievable by `resolve_at`; if either `open` is zero or otherwise unusable as a denominator; or if either product is halted or delisted such that no official daily candle exists for 2026-12-06. Do not substitute a different venue. Do not resolve on an incomplete intra-day print. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

### D3-Q2 — US App Store: is the top free iPhone app a game?

| Field | Value |
| --- | --- |
| **ID** | D3-Q2 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Macro/Tech |
| **Question text** | Will the #1 app on the official United States App Store iPhone Top Free chart be in the Games category at the close snapshot on 6 December 2026? |
| **Reference source URL** | https://apps.apple.com/us/iphone/charts/36 |
| **Open** | `2026-12-06T15:00:00Z` (09:00 AM CT, Sunday 6 Dec) |
| **Close** | `2026-12-06T22:00:00Z` (04:00 PM CT, Sunday 6 Dec) |
| **Resolution** | `2026-12-06T22:30:00Z` (04:30 PM CT, Sunday 6 Dec) |
| **Resolution rule** | At `close_at`, capture the official US iPhone Top Free chart (screenshot + archived page, with UTC timestamp). Identify the #1 ranked app. Resolve **YES** if that app's primary App Store category, as shown on the chart and/or the official App Store product page linked from the chart, is **Games** (including any Games subcategory such as Action, Adventure, Puzzle, or Simulation). Resolve **NO** if the primary category is anything else (for example Social Networking, Photo & Video, Entertainment, Productivity, Finance, or Utilities). Category is determined by Apple's listing, not by a player's informal description of the app. |
| **Void condition** | Void if the US iPhone Top Free chart is unavailable or does not display a #1 app at the snapshot; if the #1 app has no visible primary category on the chart or its official product page; if the storefront cannot be loaded as the United States chart; or if no timely capture (within 5 minutes after `close_at`) exists by `resolve_at`. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

### D3-Q3 — NFL Week 13: Eagles at Cardinals

| Field | Value |
| --- | --- |
| **ID** | D3-Q3 |
| **Status** | DRAFT — pending owner approval |
| **Category** | Culture/Sports |
| **Question text** | Will the Philadelphia Eagles defeat the Arizona Cardinals in their 2026 NFL regular-season Week 13 game, scheduled for Sunday 6 December 2026 at State Farm Stadium? |
| **Reference source URL** | https://www.nfl.com/games/eagles-at-cardinals-2026-reg-13 |
| **Scheduled kickoff** | 21:05:00 UTC Sunday 6 December 2026 (04:05 PM ET / 03:05 PM CT), FOX |
| **Open** | `2026-12-06T15:00:00Z` (09:00 AM CT, Sunday 6 Dec) |
| **Close** | `2026-12-06T20:50:00Z` (02:50 PM CT, Sunday 6 Dec) — 15 minutes before scheduled kickoff |
| **Resolution** | `2026-12-07T01:30:00Z` (07:30 PM CT, Sunday 6 Dec) |
| **Resolution rule** | Use the official final score on the NFL Game Center page. Resolve **YES** if Philadelphia's official final point total is strictly greater than Arizona's official final point total, including overtime. Resolve **NO** if Arizona's official final point total is greater than or equal to Philadelphia's. An official NFL tie therefore resolves **NO**, because Philadelphia did not defeat Arizona. Ignore spreads, win-probability widgets, and unofficial in-game scores. |
| **Void condition** | Void if the game is postponed, canceled, declared a no-contest, or not played to an official NFL final by `resolve_at`. A delayed kickoff still counts if an official final is published by `resolve_at`. Do not wait past `resolve_at` for a suspended game; void instead. If NFL.com is down, an official final published on the league's scoreboard or an equivalent nfl.com box score may be used as evidence and must be attached; if no official final exists by `resolve_at`, void. |
| **Owner approval** | Name: _______________  CT timestamp: _______________  Decision: APPROVE / REVISE / DROP |

---

## Operator snapshot

| ID | Day | Category | Close (UTC) | Resolve (UTC) | Close (CT) | Resolve (CT) |
| --- | --- | --- | --- | --- | --- | --- |
| D1-Q1 | Fri 4 Dec | Crypto/Solana | 2026-12-04T22:00:00Z | 2026-12-05T00:30:00Z | Fri 4:00 PM | Fri 6:30 PM |
| D1-Q2 | Fri 4 Dec | Macro/Tech | 2026-12-04T20:45:00Z | 2026-12-04T22:00:00Z | Fri 2:45 PM | Fri 4:00 PM |
| D1-Q3 | Fri 4 Dec | Culture/Sports | 2026-12-05T00:45:00Z | 2026-12-05T06:00:00Z | Fri 6:45 PM | Sat 12:00 AM |
| D2-Q1 | Sat 5 Dec | Crypto/Solana | 2026-12-05T22:00:00Z | 2026-12-06T00:30:00Z | Sat 4:00 PM | Sat 6:30 PM |
| D2-Q2 | Sat 5 Dec | Macro/Tech | 2026-12-05T22:00:00Z | 2026-12-05T22:30:00Z | Sat 4:00 PM | Sat 4:30 PM |
| D2-Q3 | Sat 5 Dec | Culture/Sports | 2026-12-05T20:45:00Z | 2026-12-06T03:00:00Z | Sat 2:45 PM | Sat 9:00 PM |
| D3-Q1 | Sun 6 Dec | Crypto/Solana | 2026-12-06T22:00:00Z | 2026-12-07T00:30:00Z | Sun 4:00 PM | Sun 6:30 PM |
| D3-Q2 | Sun 6 Dec | Macro/Tech | 2026-12-06T22:00:00Z | 2026-12-06T22:30:00Z | Sun 4:00 PM | Sun 4:30 PM |
| D3-Q3 | Sun 6 Dec | Culture/Sports | 2026-12-06T20:50:00Z | 2026-12-07T01:30:00Z | Sun 2:50 PM | Sun 7:30 PM |

CT times are America/Chicago (UTC−6, standard time). Friday evening sports resolution at `2026-12-05T06:00:00Z` is 12:00 AM CT Saturday.

---

## Publishing notes (after approval only)

1. Schedule all three Day N questions together so players see one shared daily drop.
2. Capture Coinbase / Yahoo / Steam / App Store evidence at the stated close or, for daily candles, immediately after `00:00:00Z`.
3. Never imply that locking a free forecast submits an on-chain transaction.
4. If a source dispute arises, pause resolution, preserve logs, and void rather than improvise a new rule.
