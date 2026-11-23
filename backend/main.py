from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Import models and strategies
from models import (
    MonteCarloRequest,
    PortfolioRequest,
    ProjectionRequest,
    ProjectionResponse,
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
    
    # 計算に必要なデータを追加
    stats["scatter"] = random_portfolios(stats, 300)
    stats["frontier"] = efficient_frontier(stats, 25)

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
        "correlation_matrix": stats.get("correlation").tolist() if stats.get("correlation") is not None else None,
        "scatter": stats.get("scatter"),
        "frontier": stats.get("frontier"),
    }


@app.post("/api/projection")
def projection(payload: ProjectionRequest) -> ProjectionResponse:
    try:
        stats = portfolio_stats(payload.assets, payload.correlations, payload.risk_free_rate)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    expected_return = stats["expected_return"]
    try:
        result = project(
            expected_return=expected_return,
            years=payload.years,
            initial_investment=payload.initial_investment,
            monthly_contribution=payload.monthly_contribution,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ProjectionResponse(**result)


@app.post("/api/monte-carlo")
def monte_carlo_endpoint(payload: MonteCarloRequest) -> dict:
    try:
        stats = portfolio_stats(payload.assets, payload.correlations, payload.risk_free_rate)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    expected_return = stats["expected_return"]
    volatility = stats["volatility"]
    try:
        result = monte_carlo(
            expected_return=expected_return,
            volatility=volatility,
            years=payload.years,
            initial_investment=payload.initial_investment,
            monthly_contribution=payload.monthly_contribution,
            simulations=payload.simulations,
            seed=payload.seed,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return result


@app.get("/api/strategies")
def get_strategies() -> dict:
    return {
        "strategies": [
            {"id": "risk_parity", "name": "リスクパリティ (Risk Parity)", "description": "各資産のリスク寄与度を均等にするアプローチ。"},
            {"id": "gmv", "name": "最小分散ポートフォリオ (GMV)", "description": "ポートフォリオ全体の価格変動（リスク）を最小化する。"},
            {"id": "msr", "name": "最大シャープレシオ (MSR)", "description": "リスク単位あたりのリターン（効率性）を最大化する。"},
        ]
    }


@app.post("/api/strategy/allocate")
def strategy_allocate(payload: StrategyAllocateRequest) -> dict:
    strategy_map = {
        "risk_parity": RiskParityStrategy(),
        "gmv": GMVStrategy(),
        "msr": MSRStrategy(),
    }
    strategy = strategy_map.get(payload.strategy_id)
    if not strategy:
        raise HTTPException(status_code=400, detail=f"Unknown strategy: {payload.strategy_id}")
    try:
        weights = strategy.allocate(
            assets=payload.assets,
            correlations=payload.correlations,
            risk_free_rate=payload.risk_free_rate,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"weights": [float(w) for w in weights]}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000)

