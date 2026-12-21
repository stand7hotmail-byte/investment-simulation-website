from __future__ import annotations

import numpy as np
from scipy.optimize import minimize

MONTHS_PER_YEAR = 12


def prepare_correlation(raw, n: int) -> np.ndarray:
    if raw is None:
        return np.eye(n)
    corr = np.asarray(raw, dtype=float)
    if corr.shape != (n, n):
        raise ValueError(f"correlations must be {n}x{n}, got {corr.shape}")
    corr = (corr + corr.T) / 2.0
    corr = np.clip(corr, -1.0, 1.0)
    eigvals, eigvecs = np.linalg.eigh(corr)
    if eigvals.min() < 1e-10:
        eigvals = np.clip(eigvals, 1e-10, None)
        corr = eigvecs @ np.diag(eigvals) @ eigvecs.T
        scale = np.sqrt(np.diag(corr))
        corr = corr / np.outer(scale, scale)
        np.fill_diagonal(corr, 1.0)
    return corr


def normalize_weights(assets) -> np.ndarray:
    w = np.array([a.weight for a in assets], dtype=float)
    total = w.sum()
    if total <= 0:
        return np.ones_like(w) / len(w)
    return w / total


def portfolio_stats(assets, correlations=None, risk_free_rate: float = 0.0) -> dict:
    n = len(assets)
    w = normalize_weights(assets)
    mu = np.array([a.expected_return for a in assets], dtype=float)
    sigma = np.array([a.volatility for a in assets], dtype=float)
    corr = prepare_correlation(correlations, n)
    cov = np.outer(sigma, sigma) * corr

    variance = float(w @ cov @ w)
    
    # 数値的安全性チェック：非常に小さな分散の場合、ボラティリティを0.0に設定
    if variance <= 1e-20:
        volatility = 0.0
        expected_return = float(w @ mu)
        sharpe = 0.0 if risk_free_rate == expected_return else None
    else:
        volatility = float(np.sqrt(variance))
        expected_return = float(w @ mu)
        sharpe = (
            (expected_return - risk_free_rate) / volatility
            if volatility > 1e-12
            else None
        )

    weighted_avg_vol = float(w @ sigma)
    if volatility > 1e-12:
        marginal = (cov @ w) / volatility
        risk_contrib = w * marginal
    else:
        risk_contrib = np.zeros(n)
    contrib_total = float(risk_contrib.sum())

    return {
        "weights": w,
        "cov": cov,
        "correlation": corr,
        "expected_return": expected_return,
        "volatility": volatility,
        "sharpe": sharpe,
        "diversification_ratio": (
            weighted_avg_vol / volatility if volatility > 1e-12 else None
        ),
        "risk_contributions": (
            (risk_contrib / contrib_total).tolist()
            if contrib_total > 1e-12
            else w.tolist()
        ),
    }


def _stats(w, mu, cov) -> tuple[float, float]:
    return float(w @ mu), float(np.sqrt(max(float(w @ cov @ w), 0.0)))


def random_portfolios(stats: dict, count: int, seed: int = 7) -> list[dict]:
    if count <= 0:
        return []
    mu = np.asarray(stats["_mu"], dtype=float)
    cov = stats["cov"]
    n = len(mu)
    rng = np.random.default_rng(seed)
    out = []
    for w in rng.dirichlet(np.ones(n), size=count):
        ret, vol = _stats(w, mu, cov)
        out.append({"expected_return": ret, "volatility": vol, "is_target": False})
    return out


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


def monthly_growth_rate(annual_return: float) -> float:
    if annual_return <= -1.0:
        return -1.0 / MONTHS_PER_YEAR
    return (1.0 + annual_return) ** (1.0 / MONTHS_PER_YEAR) - 1.0


def project(
    expected_return: float,
    years: int,
    initial_investment: float,
    monthly_contribution: float,
    volatility: float = 0.0,
) -> dict:
    growth = monthly_growth_rate(expected_return)
    balance = float(initial_investment)
    invested = float(initial_investment)
    rows = [{"year": 0, "balance": balance, "invested": invested, "gain": 0.0}]
    for year in range(1, years + 1):
        for _ in range(MONTHS_PER_YEAR):
            balance = balance * (1.0 + growth) + monthly_contribution
            invested += monthly_contribution
        rows.append(
            {"year": year, "balance": balance, "invested": invested, "gain": balance - invested}
        )
    return {
        "years": list(range(years + 1)),
        "balance": [round(r["balance"], 2) for r in rows],
        "invested": [round(r["invested"], 2) for r in rows],
        "gain": [round(r["gain"], 2) for r in rows],
        "total_invested": round(invested, 2),
        "final_balance": round(balance, 2),
    }


def monte_carlo(
    expected_return: float,
    volatility: float,
    years: int,
    initial_investment: float,
    monthly_contribution: float,
    simulations: int,
    seed: int | None = None,
    chunk: int = 2000,
) -> dict:
    months = years * MONTHS_PER_YEAR
    rng = np.random.default_rng(seed)
    drift = monthly_growth_rate(expected_return)
    sigma_monthly = volatility / np.sqrt(MONTHS_PER_YEAR)

    yearly = np.empty((simulations, years + 1), dtype=float)
    yearly[:, 0] = initial_investment
    done = 0
    while done < simulations:
        size = min(chunk, simulations - done)
        shocks = rng.standard_normal((size, months))
        growth = np.cumprod(1.0 + drift + sigma_monthly * shocks, axis=1)
        # 各月の積立額は「その月以降の成長率」で複利運用される:
        # balance_t = initial * G_t + monthly * sum_{k=1..t} G_t / G_k
        #           = initial * G_t + monthly * G_t * cumsum(1 / G_k)
        balance = initial_investment * growth + monthly_contribution * growth * np.cumsum(
            1.0 / growth, axis=1
        )
        yearly[done : done + size, 1:] = balance[:, MONTHS_PER_YEAR - 1 :: MONTHS_PER_YEAR]
        done += size

    percentiles = {
        f"p{p}": np.percentile(yearly, p, axis=0).round(2).tolist()
        for p in (5, 25, 50, 75, 95)
    }
    mean_line = yearly.mean(axis=0).round(2).tolist()
    terminal = yearly[:, -1]
    invested = initial_investment + monthly_contribution * months
    counts, edges = np.histogram(terminal, bins=50)
    return {
        "years": list(range(years + 1)),
        "bands": percentiles,
        "mean": mean_line,
        "histogram": {
            "counts": counts.tolist(),
            "edges": edges.round(2).tolist(),
        },
        "terminal": {
            "mean": round(float(terminal.mean()), 2),
            "median": round(float(np.median(terminal)), 2),
            "p5": round(float(np.percentile(terminal, 5)), 2),
            "p95": round(float(np.percentile(terminal, 95)), 2),
            "min": round(float(terminal.min()), 2),
            "max": round(float(terminal.max()), 2),
            "total_invested": round(float(invested), 2),
            "prob_loss": round(float((terminal < invested).mean()), 4),
            "prob_double": round(float((terminal >= invested * 2).mean()), 4),
        },
    }


def withdrawal_monte_carlo(
    expected_return: float,
    volatility: float,
    years: int,
    initial_investment: float,
    monthly_withdrawal: float,
    withdrawal_start_month: int,
    simulations: int,
    seed: int | None = None,
    chunk: int = 2000,
    withdrawal_type: str = "fixed",
    withdrawal_percentage: float | None = None,
) -> dict:
    """毎月の固定額取り崩しシミュレーション。

    各月: balance = balance * (1 + monthly_return) - (monthly_withdrawal if t >= start_month else 0)
    残高が0未満になったパスを「枯渇」として記録し、残りの月は追跡を打ち切る。
    """
    months = years * MONTHS_PER_YEAR
    rng = np.random.default_rng(seed)
    drift = monthly_growth_rate(expected_return)
    sigma_monthly = volatility / np.sqrt(MONTHS_PER_YEAR)

    # 各パスの残高（行：シミュレーション、列：月の末月末残高）
    balance = np.full((simulations,), float(initial_investment), dtype=float)
    # 最初の枯渇月（-1 = 枯渇しない）
    depletion_month = np.full((simulations,), -1, dtype=int)
    active = np.ones((simulations,), dtype=bool)
    total_wd = 0.0  # 累計取崩額（定率でも実引き出し額を累積）

    yearly = np.zeros((simulations, years + 1), dtype=float)
    yearly[:, 0] = initial_investment

    for month in range(1, months + 1):
        if active.any():
            shocks = rng.standard_normal(active.sum())
            monthly_ret = drift + sigma_monthly * shocks
            balance[active] = balance[active] * (1.0 + monthly_ret)
            if month >= withdrawal_start_month:
                if withdrawal_type == "percentage":
                    if withdrawal_percentage is None:
                        raise ValueError(
                            "withdrawal_percentage must be set when withdrawal_type='percentage'"
                        )
                    wd = balance[active] * (withdrawal_percentage / 100.0)
                else:
                    wd = np.minimum(monthly_withdrawal, balance[active])
                balance[active] -= wd
                total_wd += float(wd.sum())
            depleted = active & (balance <= 0)
            if depleted.any():
                depletion_month[depleted] = month
                balance[depleted] = 0.0
            active = active & ~depleted

        if month % MONTHS_PER_YEAR == 0:
            yr = month // MONTHS_PER_YEAR
            yearly[:, yr] = np.maximum(balance, 0.0)

    # 理論残高（期待リターン複利想定、毎月取り崩し）
    t_bal = float(initial_investment)
    tb = [round(t_bal, 2)]
    for yr in range(1, years + 1):
        for m in range(1, MONTHS_PER_YEAR + 1):
            curr_m = (yr - 1) * MONTHS_PER_YEAR + m
            if t_bal > 0:
                t_bal = t_bal * (1.0 + drift)
                if curr_m >= withdrawal_start_month:
                    if withdrawal_type == "percentage":
                        if withdrawal_percentage is None:
                            raise ValueError(
                                "withdrawal_percentage must be set when withdrawal_type='percentage'"
                            )
                        t_bal -= t_bal * (withdrawal_percentage / 100.0)
                    else:
                        t_bal -= monthly_withdrawal
                if t_bal < 0:
                    t_bal = 0.0
        tb.append(round(t_bal, 2))

    bands = {
        f"p{p}": np.percentile(yearly, p, axis=0).round(2).tolist()
        for p in (5, 25, 50, 75, 95)
    }

    # 残高の概略（analytical 毎月の残高集計は終了時点のみ）
    terminal = balance[active] if active.any() else np.array([0.0])
    depleted_count = int(np.count_nonzero(depletion_month >= 0))
    survive_count = simulations - depleted_count

    return {
        "years": list(range(years + 1)),
        "months": months,
        "total_withdrawn": round(float(total_wd), 2),
        "survive_count": survive_count,
        "deplete_count": depleted_count,
        "prob_survive": round(float(survive_count / simulations), 4),
        "prob_deplete": round(float(depleted_count / simulations), 4),
        "median_depletion_month": (
            int(np.median(depletion_month[depletion_month >= 0])) if depleted_count > 0 else None
        ),
        "bands": bands,
        "theory_balance": tb,
        "terminal": {
            "mean": round(float(terminal.mean()), 2),
            "median": round(float(np.median(terminal)), 2),
            "p5": round(float(np.percentile(terminal, 5)), 2),
            "p95": round(float(np.percentile(terminal, 95)), 2),
            "min": round(float(terminal.min()), 2),
            "max": round(float(terminal.max()), 2),
        } if active.any() else {
            "mean": 0.0,
            "median": 0.0,
            "p5": 0.0,
            "p95": 0.0,
            "min": 0.0,
            "max": 0.0,
        },
    }

