import numpy as np


class Strategy:
    name = "Base Strategy"

    def allocate(self, assets, correlations=None, risk_free_rate=0.0, **kwargs):
        raise NotImplementedError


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

    def allocate(self, assets, correlations=None, risk_free_rate=0.0, **kwargs):
        mu, sigma, cov = _prepare(assets, correlations)
        inv_vol = 1.0 / np.maximum(sigma, 1e-10)
        weights = inv_vol / np.sum(inv_vol)
        return weights


class GMVStrategy(Strategy):
    name = "Global Minimum Variance"

    def allocate(self, assets, correlations=None, risk_free_rate=0.0, **kwargs):
        from scipy.optimize import minimize

        mu, sigma, cov = _prepare(assets, correlations)
        n = len(assets)

        def variance(w):
            return float(w.T @ cov @ w)

        cons = ({'type': 'eq', 'fun': lambda w: np.sum(w) - 1})
        bnds = tuple((0, 1) for _ in range(n))

        res = minimize(variance, np.ones(n) / n, bounds=bnds, constraints=cons)
        return res.x


class MSRStrategy(Strategy):
    name = "Maximum Sharpe Ratio"

    def allocate(self, assets, correlations=None, risk_free_rate=0.0, **kwargs):
        from scipy.optimize import minimize

        mu, sigma, cov = _prepare(assets, correlations)
        n = len(assets)

        def neg_sharpe(w):
            port_ret = float(w.T @ mu)
            port_vol = float(np.sqrt(w.T @ cov @ w))
            if port_vol == 0:
                return 0.0
            return -(port_ret - risk_free_rate) / port_vol

        cons = ({'type': 'eq', 'fun': lambda w: np.sum(w) - 1})
        bnds = tuple((0, 1) for _ in range(n))

        res = minimize(neg_sharpe, np.ones(n) / n, bounds=bnds, constraints=cons)
        return res.x
