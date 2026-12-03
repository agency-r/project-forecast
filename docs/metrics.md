# Metrics

Production analytics exclude DEMO. A row is live only when the user and the question are both `is_demo = false`. An event is live only when `source = 'live'`. Any forecast that touches a demo user or a demo question is recorded as `source = demo`.

`GET /api/metrics` (admin) returns:

| Field | Definition |
| --- | --- |
| liveUsers | users with `is_demo = false` |
| demoUsers | users with `is_demo = true` |
| liveForecasts | forecasts whose user and question are both live |
| demoTouchingForecasts | forecasts whose user or question is demo |
| liveScores | score rows with `is_demo = false` |
| demoScores | score rows with `is_demo = true` |
| liveEvents | events with `source = live` |
| demoEvents | events with `source = demo` |

## Rank math

These are product stats, separate from the counters above.

- Points for one call: `100 * (1 - (p - y)^2)`, with `y` 1 for YES and 0 for NO.
- Weekly points: sum of score rows on non-void questions whose `drop_on` is inside the ISO week.
- Eligibility: at least 3 forecasts on RESOLVED questions in that set.
- Participation: forecasts in the set divided by the number of OPEN, LOCKED, and RESOLVED questions in the week.
- Mean Brier loss: average of `(p - y)^2` over scored calls. Lower is sharper. It is displayed and not used to sort.
- Rank: competition rank on points. Equal totals share a rank. The following rank skips.
- Squad points: sum of member weekly points. Mean points are shown beside the total.

Voids contribute neither points nor a question to the denominator. Pending calls count toward participation and not toward points or eligibility.
