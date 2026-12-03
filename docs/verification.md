# Verification

Hackathon submissions close Tuesday, Dec 8, 2026 at 4:00 PM ET (3:00 PM CT). Aim to submit at least three hours earlier.

Sponsor bounty: pm-AMM must be a core path. This repo trades and quotes through `@pm-amm/sdk` and `pm-amm-helpers.ts` on devnet program `GV1FMGHRYBjQLaghE5fnGuYCuCcpdt3GD5xEX3TwN16y` with mUSDC `3WQ8hCqTNwjrh8WzE2XyoZoUrd1miPcwWfMkmFPUMEWZ`.

## Automated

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

## Manual

1. Open `/`, sign in, move a slider, confirm, and see the community bars.
2. Open the question and use the burner. A quote should show a devnet price or a clear RPC error. A successful trade posts a signature and verifies it.
3. Open `/ranks` and confirm DEMO rows are badged. With `DEMO_MODE=false`, they disappear.
4. Create a squad, copy the one-time invite, redeem it in another handle, and revoke a second invite.
5. Open a receipt, toggle public, set an alias, and request `/api/receipts/{id}/og`.
6. As admin, walk DRAFT to RESOLVED with an evidence URL, then void it and confirm the score is gone.

Free-play screens must never describe the forecast as an on-chain position. The devnet panel must say test mUSDC has no monetary value.
