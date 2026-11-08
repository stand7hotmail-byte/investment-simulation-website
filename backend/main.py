from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Import models and strategies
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
                "weight": a.weight,
                "expected_return": a.expected_return,
                "volatility": a.volatility,
            }
            for a in payload.assets
        ],
        "expected_return": stats["expected_return"],
        "volatility": stats["volatility"],
        "sharpe": stats.get("sharpe"),
        "diversification_ratio": stats.get("diversification_ratio"),
        "risk_contributions": stats.get("risk_contributions"),
        "correlation_matrix": stats.get("correlation_matrix"),
        "scatter": stats.get("scatter"),
        "frontier": stats.get("frontier"),
    }

# Additional endpoints would follow...