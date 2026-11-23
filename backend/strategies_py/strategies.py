from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional

import numpy as np
from scipy.optimize import minimize

from models import Asset


class Strategy(ABC):
    name = "Base Strategy"

    @abstractmethod
    def allocate(self, assets: List[Asset], correlations=None, risk_free_rate: float = 0.0, **kwargs) -> np.ndarray:
        pass


def _prepare(assets, correlations=None):
    n = len(assets)
    mu = np.array([getattr(a, 'expected_return', getattr(a, 'expectedReturn', 0.05)) for a in assets])
    sigma = np.array([getattr(a, 'volatility', 0.1) for a in assets])

    if correlations is None:
        corr = np.eye(n)
    else:
        corr = np.array(correlations, dtype=float)
        if corr.shape != (n, n):
            raise ValueError(f"correlations must be {n}x{n}, got {corr.shape}")
        corr = (corr + corr.T) / 2
        corr = np.clip(corr, -1.0, 1.0)
        eigvals, eigvecs = np.linalg.eigh(corr)
        if eigvals.min() < 1e-10:
            eigvals = np.clip(eigvals, 1e-10, None)
            corr = eigvecs @ np.diag(eigvals) @ eigvecs.T
            scale = np.sqrt(np.diag(corr))
            corr = corr / np.outer(scale, scale)
            np.fill_diagonal(corr, 1.0)

    cov = np.outer(sigma, sigma) * corr
    return mu, sigma, cov


class RiskParityStrategy(Strategy):
    name = "Risk Parity"

    def allocate(self, assets, correlations=None, risk_free_rate: float = 0.0, **kwargs):
        mu, sigma, cov = _prepare(assets, correlations)
        inv_vol = 1.0 / np.maximum(sigma, 1e-10)
        weights = inv_vol / np.sum(inv_vol)
        return weights


class GMVStrategy(Strategy):
    name = "Global Minimum Variance"

    def allocate(self, assets, correlations=None, risk_free_rate: float = 0.0, **kwargs):
        mu, sigma, cov = _prepare(assets, correlations)
        n = len(assets)

        def portfolio_variance(weights):
            return weights.T @ cov @ weights

        constraints = ({'type': 'eq', 'fun': lambda w: np.sum(w) - 1.0})
        bounds = tuple((0.0, 1.0) for _ in range(n))
        init_weights = np.ones(n) / n

        try:
            result = minimize(portfolio_variance, init_weights, method='SLSQP', bounds=bounds, constraints=constraints)
            return result.x if result.success else init_weights
        except Exception:
            return init_weights


class MSRStrategy(Strategy):
    name = "Maximum Sharpe Ratio"

    def allocate(self, assets: List[Asset], correlations=None, risk_free_rate: float = 0.0, **kwargs):
        mu, sigma, cov = _prepare(assets, correlations)
        n = len(assets)

        def neg_sharpe(weights):
            ret = float(weights @ mu)
            var = float(weights @ cov @ weights)
            vol = float(np.sqrt(max(var, 1e-12)))
            return -(ret - risk_free_rate) / vol

        constraints = ({'type': 'eq', 'fun': lambda w: np.sum(w) - 1.0})
        bounds = tuple((0.0, 1.0) for _ in range(n))
        init_weights = np.ones(n) / n

        try:
            result = minimize(
                neg_sharpe,
                init_weights,
                method='SLSQP',
                bounds=bounds,
                constraints=constraints,
                options={'maxiter': 300, 'ftol': 1e-12}
            )
            if result.success and np.sum(result.x) > 0:
                w = np.clip(result.x, 0.0, 1.0)
                return w / np.sum(w)
            return init_weights
        except Exception:
            return init_weights
