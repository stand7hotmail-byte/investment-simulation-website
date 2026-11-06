from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import (
    MonteCarloRequest,
    PortfolioRequest,
    ProjectionRequest,
    StrategyAllocateRequest,
)
from strategies_py.strategies import RiskParityStrategy, GMVStrategy, MSRStrategy
import numpy as np
from simulation import (
    efficient_frontier,
    monte_carlo,
    portfolio_stats,
    project,
    random_portfolios,
)

app = FastAPI(title="Portfolio Simulator API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _stats(payload, risk_free_rate: float = 0.0) -> dict:
    try:
        stats = portfolio_stats(
            payload.assets, payload.correlations, risk_free_rate
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    stats["_mu"] = [a.expected_return for a in payload.assets]
    return stats


@app.get("/api/debug-log")
def debug_log() -> dict:
    import os
    lines = []
    for p in ['/tmp/api_error.log', '/tmp/api_debug.log']:
        if os.path.exists(p):
            with open(p) as f:
                lines.extend(f.read().splitlines()[-10:])
    return {"logs": lines[-20:]}

@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/api/portfolio")
def portfolio(payload: PortfolioRequest) -> dict:
    stats = _stats(payload, payload.risk_free_rate)
    n = len(payload.assets)
    return {
        "assets": [
            {
                "name": a.name,
                "expected_return": a.expected_return,
                "volatility": a.volatility,
                "weight": round(float(w), 6),
            }
            for a, w in zip(payload.assets, stats["weights"])
        ],
        "expected_return": round(stats["expected_return"], 6),
        "volatility": round(stats["volatility"], 6),
        "sharpe": round(stats["sharpe"], 4) if stats["sharpe"] is not None else None,
        "diversification_ratio": (
            round(stats["diversification_ratio"], 4)
            if stats["diversification_ratio"] is not None
            else None
        ),
        "risk_contributions": [
            round(v, 6) for v in stats["risk_contributions"]
        ],
        "correlation_matrix": stats["correlation"].round(6).tolist(),
        "scatter": random_portfolios(stats, payload.scatter_points),
        "frontier": efficient_frontier(stats, payload.frontier_points),
    }


@app.post("/api/projection")
def projection(payload: ProjectionRequest) -> dict:
    stats = _stats(payload)
    init_inv = payload.initial_investment
    mon_con = payload.monthly_contribution
    return project(
        expected_return=stats["expected_return"],
        volatility=stats["volatility"],
        years=payload.years,
        initial_investment=init_inv,
        monthly_contribution=mon_con,
    )


@app.post("/api/monte-carlo")
def monte_carlo_endpoint(payload: MonteCarloRequest) -> dict:
    stats = _stats(payload)
    return monte_carlo(
        expected_return=stats["expected_return"],
        volatility=stats["volatility"],
        years=payload.years,
        initial_investment=payload.initial_investment,
        monthly_contribution=payload.monthly_contribution,
        simulations=payload.simulations,
        seed=payload.seed,
    )


STRATEGIES = {
    "risk_parity": RiskParityStrategy(),
    "gmv": GMVStrategy(),
    "msr": MSRStrategy(),
}

@app.get("/api/strategies")
def get_strategies() -> dict:
    return {"strategies": [{"id": k, "name": v.name} for k, v in STRATEGIES.items()]}

@app.post("/api/strategy/allocate")
def allocate_strategy(payload: StrategyAllocateRequest) -> dict:
    strategy_id = payload.strategy_id
    if strategy_id not in STRATEGIES:
        raise HTTPException(status_code=400, detail="Invalid strategy")

    try:
        weights = STRATEGIES[strategy_id].allocate(
            payload.assets,
            correlations=payload.correlations,
            risk_free_rate=payload.risk_free_rate,
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

    return {"weights": weights.tolist()}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)

