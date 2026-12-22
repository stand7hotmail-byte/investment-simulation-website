from __future__ import annotations

import os
import time

from fastapi import FastAPI, HTTPException, status, Request
from fastapi.responses import JSONResponse
from collections import defaultdict, deque
from starlette.middleware.base import BaseHTTPMiddleware

from fastapi.middleware.cors import CORSMiddleware

# Import models and strategies
from models import (
    MonteCarloRequest,
    PortfolioRequest,
    ProjectionRequest,
    ProjectionResponse,
    StrategyAllocateRequest,
    WithdrawalRequest,
)
from strategies import (
    RiskParityStrategy,
    GMVStrategy,
    MSRStrategy,
    EqualWeightStrategy,
    MDPStrategy,
    HRPStrategy,
)
import numpy as np
from simulation import (
    efficient_frontier,
    monte_carlo,
    portfolio_stats,
    project,
    random_portfolios,
    withdrawal_monte_carlo,
)

app = FastAPI(title="Portfolio Simulator API", version="1.0.0")

# 認証なしのシミュレーション API。
# CORS 許可オリジンは CORS_ORIGINS 環境変数で指定（カンマ区切り）。
# 未設定時は localhost のみを許可し、運用時は明示的に設定してください。
_cors_origins = os.getenv("CORS_ORIGINS", "")
if _cors_origins:
    allow_origins = [o.strip() for o in _cors_origins.split(",") if o.strip()]
else:
    allow_origins = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_methods=["POST", "GET", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_requests: int = 100, time_window: float = 60):
        super().__init__(app)
        self.max_requests = max_requests
        self.time_window = time_window
        self.requests = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        client = getattr(request, "client", None)
        client_ip = client.host if client else "unknown"
        now = time.time()
        queue = self.requests[client_ip]
        while queue and now - queue[0] > self.time_window:
            queue.popleft()
        if len(queue) >= self.max_requests:
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded"},
            )
        queue.append(now)
        return await call_next(request)

app.add_middleware(RateLimitMiddleware, max_requests=100, time_window=60)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        return response


app.add_middleware(SecurityHeadersMiddleware)


def _stats(payload, risk_free_rate: float = 0.0) -> dict:
    try:
        stats = portfolio_stats(
            payload.assets, payload.correlations, risk_free_rate
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    stats["_mu"] = [a.expected_return for a in payload.assets]
    return stats

@app.post("/api/withdrawal")
def withdrawal_endpoint(payload: WithdrawalRequest) -> dict:
    try:
        stats = portfolio_stats(payload.assets, payload.correlations, payload.risk_free_rate)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    expected_return = stats["expected_return"]
    volatility = stats["volatility"]
    try:
        result = withdrawal_monte_carlo(
            expected_return=expected_return,
            volatility=volatility,
            years=payload.years,
            initial_investment=payload.initial_investment,
            monthly_withdrawal=payload.monthly_withdrawal,
            withdrawal_start_month=payload.withdrawal_start_month,
            simulations=payload.simulations,
            seed=payload.seed,
            withdrawal_type=payload.withdrawal_type,
            withdrawal_percentage=payload.withdrawal_percentage,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return result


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
            {
                "id": "risk_parity",
                "name": "リスクパリティ (Risk Parity)",
                "description": "各資産のボラティリティ逆数比でリスク寄与度を均等化するアプローチ。",
            },
            {
                "id": "hrp",
                "name": "階層的リスクパリティ (HRP)",
                "description": "相関クラスタリングにより逆行列を使わず堅牢にリスク分散する現代クオンツ手法。",
            },
            {
                "id": "mdp",
                "name": "最大分散化ポートフォリオ (MDP)",
                "description": "資産間の相関の低さを活かし分散効果（Diversification Ratio）を極大化する。",
            },
            {
                "id": "gmv",
                "name": "最小分散ポートフォリオ (GMV)",
                "description": "ポートフォリオ全体の価格変動（リスク）を最小化するフロンティアの最左端点。",
            },
            {
                "id": "msr",
                "name": "最大シャープレシオ (MSR)",
                "description": "リスク単位あたりのリターン効率を極大化する接線ポートフォリオ。",
            },
            {
                "id": "equal_weight",
                "name": "均等加重 (1/N)",
                "description": "全資産に均等配分。推計誤差やモデルの過学習を完全に排除するベンチマーク。",
            },
        ]
    }


@app.post("/api/strategy/allocate")
def strategy_allocate(payload: StrategyAllocateRequest) -> dict:
    strategy_map = {
        "risk_parity": RiskParityStrategy(),
        "hrp": HRPStrategy(),
        "mdp": MDPStrategy(),
        "gmv": GMVStrategy(),
        "msr": MSRStrategy(),
        "equal_weight": EqualWeightStrategy(),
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

