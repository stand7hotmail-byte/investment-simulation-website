from __future__ import annotations

from pydantic import BaseModel, Field
from typing import Literal


class Asset(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    weight: float = Field(ge=0, le=100)
    expected_return: float = Field(alias="expectedReturn", ge=-1, le=100)
    volatility: float = Field(ge=0, le=1000)

    model_config = {"populate_by_name": True}


class PortfolioRequest(BaseModel):
    assets: list[Asset] = Field(min_length=1, max_length=30)
    correlations: list[list[float]] | None = None
    risk_free_rate: float = Field(default=0.0, alias="riskFreeRate", ge=-1, le=1)
    scatter_points: int = Field(default=150, ge=0, le=2000, alias="scatterPoints")
    frontier_points: int = Field(default=30, ge=0, le=200, alias="frontierPoints")

    model_config = {"populate_by_name": True}


class StrategyAllocateRequest(BaseModel):
    strategy_id: str = Field(alias="strategyId")
    assets: list[Asset] = Field(min_length=1, max_length=30)
    correlations: list[list[float]] | None = None
    risk_free_rate: float = Field(default=0.0, alias="riskFreeRate", ge=-1, le=1)

    model_config = {"populate_by_name": True}


class ProjectionRequest(BaseModel):
    model_config = {"populate_by_name": True}
    assets: list[Asset] = Field(min_length=1, max_length=30)
    correlations: list[list[float]] | None = None
    risk_free_rate: float = Field(default=0.0, alias="riskFreeRate", ge=-1, le=1)
    initial_investment: float = Field(default=0, ge=0, alias="initialInvestment", le=1_000_000_000)
    monthly_contribution: float = Field(default=0, ge=0, alias="monthlyContribution", le=100_000)
    years: int = Field(default=20, ge=1, le=80)


class MonteCarloRequest(ProjectionRequest):
    simulations: int = Field(default=2000, ge=100, le=20000)
    seed: int | None = None


class WithdrawalRequest(ProjectionRequest):
    initial_investment: float = Field(default=0, ge=0, alias="initialInvestment", le=1_000_000_000)
    monthly_withdrawal: float = Field(default=0, ge=0, alias="monthlyWithdrawal")
    withdrawal_start_month: int = Field(default=1, ge=1, alias="withdrawalStartMonth")
    simulations: int = Field(default=2000, ge=100, le=20000)
    seed: int | None = None
    withdrawal_type: Literal["fixed", "percentage"] = Field(default="fixed", alias="withdrawalType")
    withdrawal_percentage: float | None = Field(default=None, ge=0, le=100, alias="withdrawalPercentage")


class ProjectionResponse(BaseModel):
    years: list[int]
    balance: list[float]
    invested: list[float]
    gain: list[float]
    total_invested: float
    final_balance: float
