# TokenWise — Tests

Coverage through backend milestone B09. This document records the known
test suites and outstanding verification for TokenWise.

## Local setup

Use the existing server dependencies. If tsx is missing, install it as a
development dependency with `npm install -D tsx`.

Run the following from Windows PowerShell:

```powershell
cd D:\TokenWise\server
npx tsc --noEmit
npx tsx src/utils/checkCatalog.ts
npx tsx --test src/engine/tests/optimizationEngine.test.ts
npx tsx --test src/services/ai/tests/workloadIntake.test.ts
npm run build
```

The two unit-test suites do not require a Gemini API key or real database.
Keep AI_INTAKE_ENABLED=false for these checks.

## B06 — Pricing catalog

File: `server/src/utils/checkCatalog.ts`

The catalog checker validates the bundled model catalog. Pricing values
are tied to the B06 snapshot (2026-12-19.1). Reverify source pricing and
update affected expectations deliberately when updating the snapshot.

Status: catalog runtime checks previously passed in an isolated Node 24
environment. Local repository validation remains required.

## B07 — Baseline calculation

Preserve any existing B07 test documentation and files. The original B07
source and test suite are not available in this documentation workspace.

Required verification:

- Correct input and output cost per million tokens.
- Correct monthly and annual spend.
- Correct request-level long-context pricing.
- Multiple workloads aggregate correctly.
- Invalid and negative values are rejected.
- Zero usage does not produce invented costs or savings.

Status: not independently verified against the user's B07 source.

## B08 — Deterministic optimization engine

File: `server/src/engine/tests/optimizationEngine.test.ts`

Run: `npx tsx --test src/engine/tests/optimizationEngine.test.ts`

1. All strategies disabled: preserves the baseline.
2. Batch-only workload: correct eligible fraction and rates.
3. Write-priced cache: misses pay cache write charges.
4. Batch plus cache: input/output token conservation and contribution reconciliation.
5. Explicit cache storage: charges storage; rejects an unprofitable cache.
6. Missing batch rate: never treats null as zero.
7. Frontier requirement and provider lock: model quality filtering.
8. Smart routing: preserves current model for non-easy traffic.
9. Model replacement vs routing: no double-counted switching.
10. Committed capacity: single hypothetical 20% discount.
11. Long context: correct B06 rate schedule and candidate screen.
12. Zero/invalid inputs: no invented savings, invalid inputs rejected.
13. Multiple workloads: monthly/annual aggregation and contributions.
14. Meterline lead: strict > $1,000/month savings threshold.
15. Cache profitability: low prefix length/zero hit rate gives zero savings.

Expected count: 15 tests. Previous isolated test result: 15 passed, using
B06 and reconstructed B07 contracts/calculation behavior. This does not
establish that the exact local project builds or passes.

## B09 — Gemini structured workload intake

File: `server/src/services/ai/tests/workloadIntake.test.ts`

Run: `npx tsx --test src/services/ai/tests/workloadIntake.test.ts`

| # | Test case | Expected behavior |
|---:|---|---|
| 1 | Valid partial draft | Reported, inferred and missing fields remain distinct. |
| 2 | Explicit zero | Zero is distinguishable from a missing value. |
| 3 | Malformed JSON or invalid shape | Reject missing and unexpected keys. |
| 4 | Unknown model or provider mismatch | Reject invalid catalog references. |
| 5 | Invalid numbers | Reject strings, negatives, fractional counts and invalid percentages. |
| 6 | Invalid provenance | Reject fabricated evidence and ambiguous provenance. |
| 7 | Invalid description | Reject oversized, blank or credential-like descriptions and extra keys. |
| 8 | Disabled, invalid or stale configuration | Do not reserve or call Gemini. |
| 9 | Budget exhausted or ledger unavailable | Fail closed before the provider call. |
| 10 | Successful extraction | Reserve before extraction; require user review. |
| 11 | Provider error or invalid extraction | Return manual fallback; retain uncertain charges. |
| 12 | Unknown usage | Do not refund the reservation without valid usage. |
| 13 | Transport request and usage | Bound request; ignore thought parts; read usage. |
| 14 | Partial, blocked or non-OK provider response | Reject without automatic retry. |
| 15 | Timeout | Return safe timeout fallback. |
| 16 | Budget arithmetic | Reserve headroom and reject impossible usage. |
| 17 | PostgreSQL adapter | Check atomic SQL statement shape and invalid settlement handling using a mock. |

Expected count: 17 tests. Previous isolated mock test result: 17 passed,
using B06 and a reconstructed B07 workload type. The SQL adapter tests
mock the database; they do not prove actual PostgreSQL concurrency.

## Summary

| Suite | Expected automated test count | Previous isolated result |
|---|---:|---|
| B08 optimization engine | 15 | 15 passed |
| B09 intake service | 17 | 17 passed |
| Total for B08 and B09 | 32 | 32 passed in separate isolated runs |

Both isolated test runs used Node 24 TypeScript stripping with import
extensions adapted in temporary copies. The counts exclude B06's
catalog checker and any existing B07 or frontend tests. No full local
TypeScript check, production build, real database migration or live
Gemini invocation is claimed here.

## Integration checks still pending

- [ ] Local server type check and build.
- [ ] Local catalog checker and B08/B09 unit tests.
- [ ] Apply and verify B09 Prisma migration on a development database.
- [ ] Exercise shared ledger with concurrent requests and multiple replicas.
- [ ] Confirm an exhausted budget prevents additional provider calls.
- [ ] Controlled live Gemini smoke test after verifying pricing, model limits,
      API compatibility and route rate limiting.
- [ ] Validate user review, missing fields and manual fallback in the UI.
- [ ] Test B10 API routes and error handling once implemented.
- [ ] Run full frontend-to-backend optimization and report flow.
- [ ] Verify .env files and API keys are excluded from Git.

Do not mark pending checks as passed until actual evidence exists.
