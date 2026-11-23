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


class EqualWeightStrategy(Strategy):
    name = "Equal Weight (1/N)"

    def allocate(self, assets: List[Asset], correlations=None, risk_free_rate: float = 0.0, **kwargs):
        n = len(assets)
        if n == 0:
            return np.array([])
        return np.ones(n) / n


class MDPStrategy(Strategy):
    name = "Most Diversified Portfolio"

    def allocate(self, assets: List[Asset], correlations=None, risk_free_rate: float = 0.0, **kwargs):
        mu, sigma, cov = _prepare(assets, correlations)
        n = len(assets)

        def neg_diversification_ratio(weights):
            weighted_vol = float(weights @ sigma)
            port_vol = float(np.sqrt(max(float(weights @ cov @ weights), 1e-12)))
            return -(weighted_vol / port_vol)

        constraints = ({'type': 'eq', 'fun': lambda w: np.sum(w) - 1.0})
        bounds = tuple((0.0, 1.0) for _ in range(n))
        init_weights = np.ones(n) / n

        try:
            result = minimize(
                neg_diversification_ratio,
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


class HRPStrategy(Strategy):
    name = "Hierarchical Risk Parity"

    def allocate(self, assets: List[Asset], correlations=None, risk_free_rate: float = 0.0, **kwargs):
        import scipy.cluster.hierarchy as sch
        from scipy.spatial.distance import squareform

        mu, sigma, cov = _prepare(assets, correlations)
        n = len(assets)
        if n <= 1:
            return np.ones(n)

        # 相関距離行列 D = sqrt((1 - rho) / 2)
        corr = prepare_corr_for_dist = np.clip(cov / np.outer(sigma, sigma), -1.0, 1.0)
        np.fill_diagonal(prepare_corr_for_dist, 1.0)
        dist = np.sqrt(np.clip((1.0 - prepare_corr_for_dist) / 2.0, 0.0, 1.0))
        np.fill_diagonal(dist, 0.0)

        try:
            condensed = squareform(dist, checks=False)
            link = sch.linkage(condensed, method='single')
            order = sch.leaves_list(link)

            def get_cluster_var(items):
                sub = cov[np.ix_(items, items)]
                inv_diag = 1.0 / np.maximum(np.diag(sub), 1e-10)
                w = inv_diag / np.sum(inv_diag)
                return float(w @ sub @ w)

            weights = np.ones(n)
            clusters = [list(order)]
            while len(clusters) > 0:
                c = clusters.pop(0)
                if len(c) > 1:
                    mid = len(c) // 2
                    c1, c2 = c[:mid], c[mid:]
                    v1 = get_cluster_var(c1)
                    v2 = get_cluster_var(c2)
                    alpha = 1.0 - v1 / max(v1 + v2, 1e-12)
                    weights[c1] *= alpha
                    weights[c2] *= (1.0 - alpha)
                    clusters.append(c1)
                    clusters.append(c2)

            return weights / np.sum(weights)
        except Exception:
            inv_vol = 1.0 / np.maximum(sigma, 1e-10)
            return inv_vol / np.sum(inv_vol)

