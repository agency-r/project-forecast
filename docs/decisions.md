# Decisions

## Name

The product name is FORECAST. The wordmark includes a ™. The tagline is “A daily bet on what’s next.” “Bet” is brand voice only. Free-play copy must not ask anyone to wager money, and a free forecast is never described as on-chain. Devnet trades stay labeled as test assets with zero monetary value.

## Type

Helvetica Now Display is the brand display face and is licensed. It is not in the repo. The shipped stand-in is Archivo (weights 500–800, italic) loaded with `next/font/google` into `--font-display` and `--font-sans`. Swap the font in `src/theme/tokens.ts` and `src/app/layout.tsx` if a licensed file is added later. Labels, metadata, timestamps, and section numbers use IBM Plex Mono (`--font-mono`), which is free.

The highlight yellow is `#F4DA01`, the most common pixel sampled from the brand-board tagline banner (4 Dec 2026). White text on Sky (`#5B83EB`, contrast 3.56) and Mist (`#8EAAF0`, contrast 2.29) fails WCAG AA for body text, so those surfaces use near-black ink. White on Cobalt (`#2A5CE6`, contrast 5.57) and ink on the yellow pill (contrast 13.4) pass AA.

## Persistence

The app uses one repository API (`Db`) with two drivers:

- Postgres when `DATABASE_URL` is set. `supabase/migrations/0001_init.sql` is applied on boot (`CREATE TABLE IF NOT EXISTS`, policies dropped and recreated). Supabase can also apply that file with its CLI.
- SQLite (`node:sqlite`) at `data/dev.sqlite`, or `:memory:` in tests, when no Postgres URL is configured.

SQL is written with `?` placeholders. The Postgres driver renumbers them. Booleans are real `boolean` columns in Postgres and integers in SQLite; the driver converts them.

Row level security is enabled and forced. Public policies allow reading published questions and receipts marked `public`. The app server sets `app.role = service` on each Postgres connection. Table owners and the Supabase service role bypass RLS, so the Next.js process is the authorization boundary. Routes check the session before they read or write.

## Sessions

Sign-in is a handle plus an optional email. The session is an HMAC-signed HTTP-only cookie (`pf_session`) lasting 7 days. A wallet is not required for free play. `ADMIN_SECRET` or `ADMIN_HANDLES` grants the admin role. In non-production, missing secrets fall back to `dev-session-secret` and `dev-admin-secret`. Production refuses to boot a session without `SESSION_SECRET`.

## DEMO fixtures

When demo mode is on (the default without `DATABASE_URL`), the empty database is seeded with questions, players, forecasts, and a squad whose titles and handles start with `DEMO`. `is_demo` is true on those rows. Events that touch a demo user or a demo question are stored with `source = demo`.

Production analytics (`/api/metrics`, and ranks when demo mode is off) ignore those rows. Live players cannot claim a `demo_` handle. Demo mode is explicit: `DEMO_MODE=true` or `false`. Unset follows the absence of `DATABASE_URL`.

## Scoring

`p` is an integer percent from 5 to 95, stored as both `percent` and `p = percent/100`.

`Points = 100 * (1 - (p - y)^2)`, computed in integer hundredths so 80% YES / YES is 96, 80% YES / NO is 36, and 50% is 75.

Weekly rank is the sum of those points on questions whose `drop_on` falls in the ISO week (Monday UTC) and whose status is OPEN, LOCKED, or RESOLVED. VOID questions are omitted from the question count and have their score rows deleted. A player is eligible at 3 resolved calls. Equal point totals share a rank and the next rank skips (1, 2, 2, 4). Participation is calls divided by the shared-question count. Mean Brier loss is the average of `(p - y)^2` on scored calls. Neither number is folded into the rank.

Squad points are the sum of member points for that week. Ties share a rank.

## Forecasts

`POST /api/forecasts` requires `confirm: true`, an open unpaused question, and `now < close_at`. A call at exactly `close_at` is late and moves the question to LOCKED. The unique key `(user_id, question_id)` rejects a duplicate even if two requests pass the read. The community histogram is returned only after that insert (or once the question is RESOLVED). The pm-AMM price is fetched separately and labeled as a devnet reference.

The resolution rule, title, and close time cannot change after `forecast_count > 0`. An editor may still link a devnet market pubkey.

## Squads

Invite tokens are 32 random bytes, base64url. Only the SHA-256 hex hash is stored. Invites expire (1 hour to 30 days, default 7 days) and can be revoked. Redeeming inserts a membership; the unique `(squad_id, user_id)` key rejects a second join.

## Receipts

Receipts start private, with no alias and no chain link. A public receipt shows the question, the call, the UTC timestamp, the outcome, the score, and the canonical path. The author handle, email, and wallet are not in the payload. An optional alias is 2–24 characters and cannot contain `@`. A devnet explorer link appears only when `show_chain_link` is set and a confirmed `chain_tx` exists, and the copy says the forecast itself is not on-chain.

## Chain

`src/lib/solana/pm-amm.ts` wraps `@pm-amm/sdk@0.2.0` plus the sponsor helpers copied into `src/lib/solana/pm-amm-helpers.ts` (`quoteSwap`, `minOutput`, `marketState`, `fetchMarkets`). Quotes include accrued `L_eff` and the 2% fee. `send.swap` amounts are raw 6-decimal units. `createDevnetMarket` refuses `durationSecs` below 330 because a live create at exactly 300 failed with `InvalidDuration` (6012). The verified market is `Ch9TEj2eXR254ZEqQpHse2nARAFwuq6iE9LPBiGTmLMH` (`docs/solana-evidence.md`). DEMO question `bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1` links that resolved proof so judges can read real devnet state. It is not the free-play outcome.

`POST /api/chain/verify` fetches the signature from the configured devnet RPC (`getTransaction`, commitment confirmed). It rejects any other cluster, a non-devnet RPC host, a missing program id, a discriminator mismatch, a market that is not in the instruction, a signer who did not sign, a failed or unconfirmed transaction, and a duplicate signature. RPC failures return 503. Supported instructions: swap, claim winnings, redeem pair, deposit and withdraw liquidity.

One copy of `@solana/web3.js` is installed. The burner wallet kit is vendored with storage key `project-forecast-burner`. The secret stays in browser localStorage and is devnet-only.

## State machine

`DRAFT -> APPROVED -> OPEN -> LOCKED -> RESOLVED`, with `VOID` from OPEN, LOCKED, or RESOLVED. Resolve requires an http(s) evidence URL, `confirm: true`, and a signed-in editor. Repeating the same outcome re-runs scoring and inserts zero new rows. A different outcome is rejected until the question is voided. Pause and dispute are flags, not statuses. Every editor action writes `audit_logs`.
