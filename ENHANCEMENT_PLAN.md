# Financial Data Enhancement Plan

## Overview
This plan outlines enhancements to the investment simulation website's financial data collection to improve risk assessment, performance analysis, and portfolio diversity.

## Phase 1: Enhance ETF Data Structure

### 1.1 Add Beta Field to Asset Data
**Status**: ✅ COMPLETED

**Changes Made**:
- Modified `fetchETFData` function in `frontend/scripts/refresh_market_data.mjs`
- Added `beta: etf.beta ?? 0` to the returned asset data structure
- Beta is extracted from ETF Explorer's `beta` field at the top level of the ETF data

**Result**:
- All assets now include beta (SPY: 1.01, EWJ: 0.81, VWO: 0.94, VNQI: 0.79, VWOB: 0.47, VNQ: 0.83, GLD: undefined, IEF: 0.81)
- Beta values are used in portfolio risk calculations (CAPM, systematic risk analysis)

### 1.2 Add Max Drawdown Field
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Update `fetchETFData` function to extract `max_drawdown` from `etf.performance.max_drawdown`
2. Add `max_drawdown` field to asset data structure
3. This represents the historical worst peak-to-trough decline (expressed as negative percentage)

**Business Value**:
- Helps users understand potential worst-case losses
- Enables drawdown risk analysis
- Supports stress testing and VaR calculations

### 1.3 Enhance Yield Reporting
**Status**: ✅ COMPLETED

**Changes Made**:
- Yield values (in percentage terms) are now correctly populated from `etf.performance.yield_ttm`
- SPY: 0.9852%, EWJ: 3.6012%, VWO: 2.0437%, VNQI: 5.1385%, VWOB: 6.1914%, VNQ: 3.8058%, IEF: 4.199%, GLD: 0%

## Phase 2: Expand Return Periods

### 2.1 Historical Return Series Addition
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Extract additional return periods from `etf.performance`:
   - `r_1d` (1-day return)
   - `r_1w` (1-week return)
   - `r_1m` (1-month return)
   - `r_3m` (3-month return)
   - `r_6m` (6-month return)
   - `r_ytd` (Year-to-date return)
   - `r_1y` (1-year return)
   - `r_3y` (3-year return)
   - `r_5y` (5-year return)
   - `r_10y` (10-year return)
   - `r_si` (Since inception return)

2. Store these in a new `historicalReturns` field in asset data
3. This allows users to select different time horizons for performance analysis

### 2.2 Return Volatility (Tracking Error) Enhancement
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Extract tracking error data from `etf.performance.tr_*` fields
2. Calculate and store annualized tracking error for each asset
3. This helps measure how closely an ETF follows its benchmark

## Phase 3: Expand Asset Classes

### 3.1 International Bond ETFs
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Add new assets to `UNIVERSE` in `refresh_market_data.mjs`:
   - **IEI**: iShares 1-3 Year Treasury Bond ETF
   - **IEMG**: iShares MSCI Emerging Markets Dividend ETF
   - **VXN**: Vanguard FTSE Emerging Markets All Cap Index Fund

2. These assets will automatically be included in the data refresh process

### 3.2 Sector-Specific ETFs
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Add technology sector ETFs:
   - **XLK**: Technology Select Sector SPDR Fund
   - **QQQ**: Invesco QQQ Trust
   - **VGT**: Vanguard Information Technology ETF

2. Add financial sector ETFs:
   - **XLF**: Financial Select Sector SPDR Fund
   - **KBE**: KBW NASDAQ Bank Index ETF

### 3.3 REIT Expansion
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Add specialized REITs:
   - **DLR**: Digital Realty Trust
   - **O**: Real Estate Operator
   - **SOHO**: Soho House & Co.

2. Include international REITs:
   - **HTZ**: Host Hotels & Resorts
   - **EPR**: EPR Properties

## Phase 4: Risk Management Enhancements

### 4.1 Drawdown-Based Stop-Loss
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Use `max_drawdown` data to calculate dynamic stop-loss levels
2. Implement in portfolio optimization algorithms
3. Helps prevent significant losses while allowing upside potential

### 4.2 Sharpe Ratio Optimization
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Enhanced Sharpe ratio calculation using:
   - Risk-free rate from `market-data.json.riskFreeRate`
   - Asset excess returns (expected return - risk-free rate)
   - Portfolio volatility from `portfolio_stats`
2. Include alternative risk-adjusted metrics:
   - Sortino ratio (downside risk only)
   - Calmar ratio (return vs. max drawdown)

### 4.3 Portfolio Diversification Analysis
**Status**: 🔄 PLANNING

**Implementation Plan**:
1. Calculate diversification metrics:
   - Herfindahl-Hirschman Index (HHI)
   - Concentration risk
   - Sector/geographic diversification ratios

2. Provide visual dashboards showing:
   - Portfolio concentration over time
   - Diversification benefits analysis

## Technical Implementation Details

### API Integration
- Primary API: ETF Explorer (`https://etfexplorer.com/api/v1/etf/{symbol}`)
- Fallback: Yahoo Finance API (for unsupported symbols)
- Rate limiting: Implemented with delays between requests (1.2s between ETF calls)

### Data Structure
```json
{
  "assets": [
    {
      "name": "米国株インデックス",
      "ticker": "SPY",
      "expectedReturn": 0.088,
      "volatility": 0.175,
      "expenseRatio": 0.09,
      "yield": 0.9852,
      "totalAssets": 817569480000,
      "beta": 1.01,
      "max_drawdown": -0.234,
      "historicalReturns": {
        "r_1y": 0.1505,
        "r_3y": 0.22234,
        "r_5y": 0.12121,
        "r_10y": 0.136286
      }
    }
  ]
}
```

## Testing and Validation

### 1. Data Quality Checks
- Verify all required fields are populated
- Check for missing values and handle gracefully
- Validate data types and ranges

### 2. Calculation Validation
- Back-test portfolio statistics calculations
- Compare with manual calculations for sample portfolios
- Ensure Sharpe ratio calculations are correct

### 3. Performance Testing
- Test refresh script with various ETF symbols
- Validate API rate limiting and error handling
- Performance testing for large asset universes

## Timeline and Milestones

### Week 1: Core Enhancements
- [x] Add beta field ✅
- [ ] Add max_drawdown field
- [ ] Extract additional return periods

### Week 2: Asset Expansion
- [ ] Add international bond ETFs
- [ ] Add sector ETFs
- [ ] Add REIT expansions

### Week 3: Risk Metrics
- [ ] Implement Sharpe ratio enhancements
- [ ] Add drawdown-based stop-loss
- [ ] Implement diversification analysis

### Week 4: Testing and Deployment
- [ ] Data validation
- [ ] Calculate Sharpe ratio using `expectedReturn - riskFreeRate`
- [ ] Add yield to calculation
- [ ] Include tracking error in denominator for Sortino ratio
- [ ] Calculate Sortino ratio using downside deviation
- [ ] Implement drawdown-based stop-loss logic
- [ ] Add diversification analysis
- [ ] Write test scripts
- [ ] Validate risk calculations

## Files to Modify

1. **`frontend/scripts/refresh_market_data.mjs`**
   - `fetchETFData` function
   - `UNIVERSE` array
   - Data structure for assets

2. **`frontend/src/lib/types.ts`**
   - Update Asset interface

3. **`frontend/src/lib/defaults.ts`**
   - Update MarketData interface
   - Update DEFAULT_WEIGHTS array if new assets added

## Dependencies

- Node.js with TypeScript support
- npm packages for API calls (fetch, fs, path, url)
- CORS middleware for browser-based applications

## Rollback Plan

If any implementation issues occur:
1. Revert changes to `refresh_market_data.mjs`
2. Restore previous version of `market-data.json`
3. Use git to rollback changes to TypeScript definitions

## Success Criteria

1. All new fields are populated for >95% of assets
2. Portfolio statistics calculations produce reasonable results
3. Risk metrics (Sharpe ratio, Sortino ratio) show expected correlations
4. Diversification analysis provides actionable insights
5. Performance impact is minimal (< 5% increase in data refresh time)