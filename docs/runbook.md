# Runbook

## Local

```bash
npm install
npm run dev
```

The app listens on port 43123. With no `DATABASE_URL`, SQLite is created at `data/dev.sqlite` and DEMO questions are seeded. On Vercel, where `/var/task` is read-only, that file is `/tmp/project-forecast/data.sqlite` unless `SQLITE_PATH` is set. `/tmp` is ephemeral per instance.

Sign in with any handle of 3–20 letters, numbers, or underscores. To open `/admin`, enter the admin secret on the sign-in form. Outside production the default secret is `dev-admin-secret`.

## Environment

See `env.example`.

| Variable | Role |
| --- | --- |
| DATABASE_URL | Postgres connection. Unset uses SQLite (`data/dev.sqlite`, or `/tmp/project-forecast/data.sqlite` on Vercel). |
| SESSION_SECRET | HMAC key for the session cookie. Public reads work without it. Sign-in needs it in production. |
| ADMIN_SECRET | Editor elevation. Required for a real admin in production. |
| ADMIN_HANDLES | Handles that are always admins. |
| DEMO_MODE | `true` or `false`. Unset follows whether `DATABASE_URL` is empty. |
| APP_URL | Origin printed on receipts. |
| SOLANA_RPC_URL | Must be a devnet HTTPS endpoint. Default `https://api.devnet.solana.com`. |
| PM_AMM_PROGRAM_ID | `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` |
| MUSDC_MINT | `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ` |
| DEVNET_BUILDER_SECRET | Optional. Not read by the web app. Do not commit it. |

Copy `env.example` to `.env.local` for a preview deploy. Set `DEMO_MODE=false` when `DATABASE_URL` points at a shared database you do not want seeded.

## Editorial loop

1. Sign in with the admin secret.
2. Draft a question with a rule and a close time.
3. Approve, then open.
4. After the first forecast, the rule, title, and close time are frozen. You can still link a devnet market address.
5. Lock when the desk should stop taking calls. A late submission also locks the question.
6. Resolve with YES or NO, an http(s) evidence URL, and the approval checkbox. Scoring runs in the same action.
7. Run scoring again from the resolved question if you need to fill any missing rows. Existing scores are left in place.
8. Void with a reason to drop the question from ranks and delete its scores. Pause or mark a dispute without changing the status.

## Devnet trades

On a question page, the Devnet position panel creates a burner wallet in localStorage and asks `POST https://pm-amm-devnet.vercel.app/api/faucet` for 1,000 mUSDC and a little devnet SOL. The faucet allows one claim per wallet per hour. An injected wallet (Phantom on devnet) is the other path.

Quotes use `quoteSwap` / `minOutput`. Trades call `send.swap` with raw 6-decimal units. Resolved markets can `claimWinnings`. The browser then `POST /api/chain/verify`, which re-reads the transaction from devnet RPC.

If the public RPC returns 429, wait and retry. The panel polls every 20 seconds and pauses while the tab is hidden. A missing market address is an empty state, not a fake price.

## Preview deploy

Build with `npm run build` and start with `npm start` (port 43123). Provide `SESSION_SECRET`, `ADMIN_SECRET`, and either SQLite on a writable disk or `DATABASE_URL`. Set `APP_URL` to the public origin. Keep `SOLANA_RPC_URL` on devnet.

## Troubleshooting

- `SESSION_SECRET is not configured` — production sign-in before the secret is set. Reads of `/api/questions`, `/api/ranks`, and `/api/me` still succeed.
- `ENOENT ... /var/task/data` — an old build writing SQLite into the read-only app directory. Current builds use `/tmp/project-forecast/data.sqlite`.
- Late call — `now >= close_at` or the question is not OPEN.
- Duplicate call — the player already locked that question.
- Invite 410 — expired or revoked.
- Chain 422 — wrong cluster, program, market, signer, or instruction, or the transaction failed or is unconfirmed.
- Chain 409 — that signature is already stored.
- Chain 503 — devnet RPC did not answer.
- Admin 403 — the session is not an admin and the secret header does not match.
