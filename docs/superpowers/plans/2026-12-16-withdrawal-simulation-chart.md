# 取り崩しシミュレーショングラフ表示 実装計画書

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 取り崩しシミュレーションにおいて、将来資産シミュレーションと同様の年次残高推移グラフ（理論値およびモンテカルロ5/50/95%パーセンタイル帯）を表示する。

**Architecture:** バックエンド（FastAPI / NumPy）の `withdrawal_monte_carlo` で各年の残高パーセンタイル帯と確定的理論残高推移を計算してAPIレスポンスに含める。フロントエンド（Next.js / Recharts）でデータ変換関数 `buildWithdrawalRows` を追加し、`WithdrawalSimulationChart` コンポーネントを実装して `SimulationResults.tsx` に配置する。

**Tech Stack:** Python 3.12, NumPy, FastAPI, TypeScript, React 19, Next.js, Recharts, Vitest

**Spec:** docs/superpowers/specs/2026-12-16-withdrawal-simulation-chart-design.md

## Global Constraints
- 既存の取り崩し計算（枯渇確率・生存数・中央値枯渇月・終了時残高）の結果やインターフェースを壊さないこと。
- 残高が0以下に到達したパスは0に固定（負債にはならない）して年次残高に記録すること。
- 不要な依存パッケージを追加せず、既存の Recharts およびユーティリティを活用すること。

## Review Focus
- 取り崩し開始月（`withdrawal_start_month`）が年の途中（例: 13ヶ月目以降）に設定された場合でも理論残高とモンテカルロ推移が正しく計算されること。
- 初期投資が0または早期に枯渇して全パスが0残高になった場合でも、パーセンタイル計算でエラーにならず 0.0 が返却されること。
- 0年目の残高が初期投資額（`initial_investment`）と一致していること。
- `WithdrawalResponse` に `bands` や `theory_balance` が欠けていた場合でもフロントエンドが安全にハンドリングできること。

---

### Task 1: バックエンド計算ロジック拡張（年次バンドおよび理論残高の計算）

**Files:**
- Modify: `backend/simulation.py:245-316`
- Modify: `backend/models.py:53-73` (必要に応じて型定義)
- Test: `backend/test_simulation.py`

**Interfaces:**
- Consumes: `withdrawal_monte_carlo(expected_return, volatility, years, initial_investment, monthly_withdrawal, withdrawal_start_month, simulations, seed)`
- Produces: `years: list[int]`, `bands: dict[str, list[float]]`, `theory_balance: list[float]` in dict returned by `withdrawal_monte_carlo`

- [ ] **Step 1: Write failing test in `backend/test_simulation.py`**

```python
def test_withdrawal_monte_carlo_includes_yearly_bands_and_theory():
    res = withdrawal_monte_carlo(
        expected_return=0.06,
        volatility=0.15,
        years=10,
        initial_investment=10_000_000,
        monthly_withdrawal=50_000,
        withdrawal_start_month=1,
        simulations=500,
        seed=42,
    )
    assert "bands" in res
    assert "theory_balance" in res
    assert len(res["years"]) == 11  # 0 to 10
    assert len(res["theory_balance"]) == 11
    assert res["theory_balance"][0] == 10_000_000
    for p in ("p5", "p25", "p50", "p75", "p95"):
        assert p in res["bands"]
        assert len(res["bands"][p]) == 11
        assert res["bands"][p][0] == 10_000_000
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest backend/test_simulation.py -k test_withdrawal_monte_carlo_includes_yearly_bands_and_theory` (or python backend/test_simulation.py)
Expected: FAIL ("bands" not in res)

- [ ] **Step 3: Implement yearly tracking and theory balance calculation in `backend/simulation.py`**

In `withdrawal_monte_carlo`:
1. Track `yearly = np.zeros((simulations, years + 1))` where `yearly[:, 0] = initial_investment`.
2. In the monthly simulation loop, whenever `month % MONTHS_PER_YEAR == 0`, record `yearly[:, month // MONTHS_PER_YEAR] = np.maximum(balance, 0.0)`.
3. Compute `bands = {f"p{p}": np.percentile(yearly, p, axis=0).round(2).tolist() for p in (5, 25, 50, 75, 95)}`.
4. Compute deterministic `theory_balance`:
   ```python
   tb = [float(initial_investment)]
   t_bal = float(initial_investment)
   for yr in range(1, years + 1):
       for m in range(1, MONTHS_PER_YEAR + 1):
           curr_m = (yr - 1) * MONTHS_PER_YEAR + m
           t_bal = t_bal * (1.0 + drift)
           if curr_m >= withdrawal_start_month:
               t_bal -= monthly_withdrawal
           if t_bal < 0:
               t_bal = 0.0
       tb.append(round(t_bal, 2))
   ```
5. Include `years: list(range(years + 1))`, `bands`, `theory_balance: tb` in returned dict.

- [ ] **Step 4: Run test to verify it passes**

Run: `python backend/test_simulation.py`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add backend/simulation.py backend/test_simulation.py
git commit -m "feat(backend): add yearly bands and theoretical balance to withdrawal simulation"
```

---

### Task 2: フロントエンド型定義およびデータビルダーの実装

**Files:**
- Modify: `frontend/src/lib/types.ts:102-119`
- Modify: `frontend/src/lib/chartData.ts`
- Test: `frontend/tests/chart-data.test.ts`

**Interfaces:**
- Consumes: `WithdrawalResponse` with `bands`, `theory_balance`, `years`
- Produces: `buildWithdrawalRows(withdrawal: WithdrawalResponse): WithdrawalCombinedRow[]`

- [ ] **Step 1: Write failing test in `frontend/tests/chart-data.test.ts`**

```typescript
describe("buildWithdrawalRows", () => {
  it("formats withdrawal response into chart rows", () => {
    const mockWithdrawal: WithdrawalResponse = {
      years: [0, 1],
      months: 12,
      total_withdrawn: 600000,
      survive_count: 100,
      deplete_count: 0,
      prob_survive: 1.0,
      prob_deplete: 0.0,
      bands: {
        p5: [1000, 900],
        p25: [1000, 950],
        p50: [1000, 1000],
        p75: [1000, 1050],
        p95: [1000, 1100],
      },
      theory_balance: [1000, 980],
      terminal: { mean: 1000, median: 1000, p5: 900, p95: 1100, min: 800, max: 1200 },
    };
    const rows = buildWithdrawalRows(mockWithdrawal);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      year: 0,
      balance: 1000,
      p5: 1000,
      p25: 1000,
      p50: 1000,
      p75: 1000,
      p95: 1000,
    });
    expect(rows[1].balance).toBe(980);
    expect(rows[1].p50).toBe(1000);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm --prefix frontend test -- tests/chart-data.test.ts`
Expected: FAIL (`buildWithdrawalRows` not exported or defined)

- [ ] **Step 3: Update `types.ts` and implement `buildWithdrawalRows` in `chartData.ts`**

1. Update `WithdrawalResponse` in `frontend/src/lib/types.ts`:
   ```typescript
   export interface WithdrawalResponse {
     years: number[];
     months: number;
     total_withdrawn: number;
     survive_count: number;
     deplete_count: number;
     prob_survive: number;
     prob_deplete: number;
     median_depletion_month?: number;
     bands?: {
       p5: number[];
       p25: number[];
       p50: number[];
       p75: number[];
       p95: number[];
     };
     theory_balance?: number[];
     terminal: { ... };
   }
   ```
2. Define `WithdrawalCombinedRow` and `buildWithdrawalRows` in `frontend/src/lib/chartData.ts`:
   ```typescript
   export interface WithdrawalCombinedRow {
     year: number;
     balance: number;
     p5: number;
     p25: number;
     p50: number;
     p75: number;
     p95: number;
   }

   export function buildWithdrawalRows(withdrawal: WithdrawalResponse): WithdrawalCombinedRow[] {
     if (!withdrawal.bands || !withdrawal.theory_balance) return [];
     const bands = withdrawal.bands;
     return withdrawal.years.map((year, i) => ({
       year,
       balance: withdrawal.theory_balance?.[i] ?? 0,
       p5: bands.p5[i] ?? 0,
       p25: bands.p25[i] ?? 0,
       p50: bands.p50[i] ?? 0,
       p75: bands.p75[i] ?? 0,
       p95: bands.p95[i] ?? 0,
     }));
   }
   ```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm --prefix frontend test -- tests/chart-data.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src/lib/types.ts frontend/src/lib/chartData.ts frontend/tests/chart-data.test.ts
git commit -m "feat(frontend): add withdrawal chart types and row builder"
```

---

### Task 3: チャートコンポーネントの実装とシミュレーション結果画面への統合

**Files:**
- Modify: `frontend/src/components/Charts.tsx`
- Modify: `frontend/src/components/SimulationResults.tsx`

**Interfaces:**
- Consumes: `<WithdrawalSimulationChart withdrawal={withdrawal} />`
- Produces: Visual graph in withdrawal simulation card

- [ ] **Step 1: Implement `WithdrawalSimulationChart` in `frontend/src/components/Charts.tsx`**

Create `WithdrawalSimulationChart`:
- Uses Recharts `LineChart`, `ResponsiveContainer`, `CartesianGrid`, `XAxis`, `YAxis`, `Tooltip`, `Legend`, `ReferenceLine`, `Line`.
- Rows built via `buildWithdrawalRows(withdrawal)`.
- If rows are empty, returns null or fallback.
- Renders lines:
  - `p95`: 楽観 95% (`#15803d`, strokeDasharray: "5 4")
  - `p50`: 中央値 50% (`#7c3aed`, strokeDasharray: "6 4", strokeWidth: 2.5)
  - `p5`: 悲観 5% (`#dc2626`, strokeDasharray: "5 4")
  - `balance`: 理論残高（期待リターン想定） (`#2563eb`, strokeWidth: 3)
  - ReferenceLine at y=0 (`#94a3b8`, strokeDasharray: "3 3", label: "枯渇ライン")
- Caption with theoretical final balance and terminal stats.

- [ ] **Step 2: Integrate `WithdrawalSimulationChart` into `frontend/src/components/SimulationResults.tsx`**

In `SimulationResults.tsx`:
- Import `WithdrawalSimulationChart` from `@/components/Charts`.
- Under the hint in the withdrawal card (`showWithdrawal && withdrawal !== null`), render:
  ```tsx
  {withdrawal.bands && <WithdrawalSimulationChart withdrawal={withdrawal} />}
  ```
  before the `stat-grid`.

- [ ] **Step 3: Run full tests and build check**

Run:
`python backend/test_simulation.py`
`npm --prefix frontend test`
`npm --prefix frontend run build`
Expected: PASS with 0 errors.

- [ ] **Step 4: Commit**

```bash
git add frontend/src/components/Charts.tsx frontend/src/components/SimulationResults.tsx
git commit -m "feat(frontend): integrate WithdrawalSimulationChart into simulation results"
```
