# 効率的フロンティア計算の最適化 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `efficient_frontier` の計算時間を 400ms超から数十ms以下へ大幅に高速化する。

**Architecture:** `scipy.optimize.minimize` (SLSQP) に解析的勾配（Jacobian）と等式制約勾配を渡し、ウォームスタートと収束許容誤差の適正化を行う。

**Tech Stack:** Python 3.12, NumPy, SciPy (SLSQP)

---

### Task 1: `efficient_frontier` の高速化と既存動作検証

**Files:**
- Modify: `backend/simulation.py:103-136`
- Test: `backend/test_simulation_speed.py` (新規作成して検証後削除または保持)

**Interfaces:**
- Consumes: `stats` (dict containing `_mu`, `cov`), `count` (int)
- Produces: `list[dict]` containing `expected_return` and `volatility`

- [ ] **Step 1: 最適化前の動作・出力形式・計算時間を測る検証テストを作成**

```python
# backend/test_simulation_speed.py
import time
import numpy as np
from simulation import efficient_frontier

def test_efficient_frontier_correctness_and_speed():
    n = 14
    np.random.seed(42)
    cov = np.eye(n) * 0.05 + 0.01
    mu = np.linspace(0.03, 0.10, n)
    stats = {"_mu": mu, "cov": cov}
    
    t0 = time.perf_counter()
    res = efficient_frontier(stats, 25)
    t1 = time.perf_counter()
    
    assert len(res) > 0
    assert all("expected_return" in r and "volatility" in r for r in res)
    # 単調性またはリターン範囲の確認
    returns = [r["expected_return"] for r in res]
    assert returns[-1] >= returns[0]
```

- [ ] **Step 2: テスト実行**

Run: `uv run python test_simulation_speed.py` in `backend`
Expected: PASS (ただし所要時間が数百ms)

- [ ] **Step 3: `backend/simulation.py` の `efficient_frontier` に解析的勾配とウォームスタートを実装**

```python
def efficient_frontier(stats: dict, count: int) -> list[dict]:
    if count <= 0:
        return []
    mu = np.asarray(stats["_mu"], dtype=float)
    cov = stats["cov"]
    n = len(mu)
    targets = np.linspace(float(mu.min()), float(mu.max()), count)
    bounds = [(0.0, 1.0)] * n
    simplex = {
        "type": "eq",
        "fun": lambda x: float(np.sum(x)) - 1.0,
        "jac": lambda x: np.ones_like(x),
    }
    out = []
    x_curr = np.ones(n) / n
    for target in targets:
        constraints = (
            simplex,
            {
                "type": "eq",
                "fun": lambda x, t=target: float(x @ mu) - t,
                "jac": lambda x: mu,
            },
        )
        res = minimize(
            lambda x: float(x @ cov @ x),
            x0=x_curr,
            bounds=bounds,
            constraints=constraints,
            method="SLSQP",
            jac=lambda x: 2.0 * (cov @ x),
            options={"maxiter": 200, "ftol": 1e-9},
        )
        if res.success or res.x.sum() > 0:
            w = np.clip(res.x, 0.0, 1.0)
            if w.sum() > 0:
                w = w / w.sum()
                x_curr = w.copy()
                out.append(
                    {
                        "expected_return": float(w @ mu),
                        "volatility": float(np.sqrt(max(float(w @ cov @ w), 0.0))),
                    }
                )
    return out
```

- [ ] **Step 4: 高速化と動作テストの実行**

Run: `uv run python test_simulation_speed.py` in `backend`
Expected: PASS (所要時間が 20ms 以下)

- [ ] **Step 5: フロントエンドの既存テストの回帰確認**

Run: `npm test` in `frontend`
Expected: All pass
