# Refactoring Status — Diagnosed

## Phase 1: Root Cause Investigation (Complete)

### What was diagnosed
The codebase had a **monolithic `refresh_market_data.mjs`** (~300 lines) mixing:
- API data fetching (`fetchETFData`, `fetchDaily`, `fetchRiskFree`)
- Computation (`monthEndCloses`, `logReturns`, `commonMonths`, `buildCorrelationMatrix`)
- Data structuring and output generation (`buildMarketData`)
- Validation and file writing

This made the code hard to test, maintain, and extend.

### Evidence
- `REFACTORING_PLAN.md` explicitly identified this as the #1 priority
- Original file contained ~300 lines of mixed concerns

## Phase 2: Pattern Analysis

### What was found already in the codebase
✅ **File splitting is COMPLETE** — modular files already exist:

| File | Purpose |
|------|---------|
| `frontend/scripts/market-data/fetch-market-data.mjs` | API calls only (ETF Explorer + Nasdaq + FRED) |
| `frontend/scripts/market-data/compute-correlation.mjs` | Pearson correlation, month-end closes, log returns |
| `frontend/scripts/market-data/build-market-data.mjs` | JSON output generation |
| `frontend/scripts/market-data/validate.mjs` | Basic data validation |
| `frontend/scripts/refresh_market_data.mjs` | Entry point tying modules together |

✅ **Type definitions updated** — `frontend/src/lib/types.ts` already has:
- `beta?: number`
- `maxDrawdown?: number`
- `r_1y`, `r_3y`, `r_5y`, `r_10y` historical returns

### What's still partially undone (from REFACTORING_PLAN.md)
| Priority | Item | Status |
|----------|------|--------|
| 1 | File splitting | ✅ DONE |
| 2 | Type definitions | ✅ DONE |
| 3 | Error handling unification | ⚠️ PARTIAL — still uses `process.exit(3)`, could use error classes |
| 4 | Data validation layer | ⚠️ PARTIAL — basic checks exist, could add more (expenseRatio range, correlation positive-definiteness) |
| 5 | Environment variables externalization | ❌ NOT DONE |
| 6 | Test coverage | ⚠️ PARTIAL — 49 tests pass, but no dedicated market-data validation tests |

## Phase 3: Hypothesis & Testing

**Hypothesis**: "The core refactoring is done, but planned enhancements remain."

**Verification**: 
- Modular structure is in place and working (imports in `refresh_market_data.mjs` work correctly)
- Type definitions already include all new fields
- Tests pass (49/49)

## Phase 4: Implementation

### Recommended next minimal steps (YAGNI — only what's needed)

1. **Error handling** — Replace `process.exit(3)` in `refresh_market_data.mjs` with thrown errors that caller can catch (15 min)

2. **Enhance validation** — Add expenseRatio (0-1 range), yield (>=0), and totalAssets range checks to `validate.mjs` (10 min)

3. **Add env vars** — Externalize ETF API config via `.env` or environment (5 min, per REFACTORING_PLAN §5)

4. **Add market-data tests** — Write `market-data.test.ts` to validate data structure, correlation matrix, and field population (30 min)

### NOT needed (YAGNI)
- Full rewrite of working code
- Additional abstractions beyond what the plans specify
- Changing what already works well

## Summary
- **Core architectural refactoring**: ✅ COMPLETE (file splitting done)
- **Type safety**: ✅ COMPLETE (all new fields in types.ts)
- **Remaining work**: Planned enhancements (error handling, validation, env vars, tests)

The codebase has been successfully restructured. The remaining items are incremental enhancements, not fundamental refactoring.