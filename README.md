# FORECAST

A daily bet on what's next. A mobile-first daily prediction game. Three binary questions, a probability from 5% to 95%, and a Brier score on a 100-point scale. Free play is an account with a handle. It is not a wager and it is not written to Solana.

An optional panel on each question trades the [pm-AMM](https://predict-pm-amm.dev/hackathon.md) on Solana devnet with test mUSDC. That position is separate from Forecast points and has no monetary value.

Built for the Solana Perps & Prediction Markets hackathon. Submissions close Tuesday, Dec 8, 2026 at 4:00 PM ET (3:00 PM CT).

## Run

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:43123](http://127.0.0.1:43123).

No `DATABASE_URL` is required. The app uses SQLite and seeds labeled DEMO questions so the board, ranks, and a squad are visible. Sign in with a handle. The local admin secret is `dev-admin-secret` (see `env.example`).

```bash
npm test
npm run lint
npm run build
```

## Layout

| Path | What it is |
| --- | --- |
| `/` | Today's drop |
| `/questions/[id]` | Call, community, devnet position |
| `/ranks` | Weekly board and squad standings |
| `/squads`, `/invite/[token]` | Invite-only squads |
| `/history`, `/receipts/[id]` | Calls and shareable receipts |
| `/admin` | Question state machine |
| `src/lib/solana/pm-amm.ts` | Devnet pm-AMM adapter |
| `supabase/migrations/0001_init.sql` | Postgres schema and RLS |
| `docs/` | Decisions, metrics, runbook, verification |

## Preview

Set `SESSION_SECRET`, `ADMIN_SECRET`, and `APP_URL`. Use `DATABASE_URL` for Postgres or leave it empty for SQLite. Keep `SOLANA_RPC_URL` on devnet. Details are in `docs/runbook.md`.
