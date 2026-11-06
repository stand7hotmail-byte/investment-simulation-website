from typing import Any, Dict, List, Optional
import numpy as np
from scipy.optimize import minimize
from .strategy import Strategy

class MSRStrategy(Strategy):
    def __init__(self, parameters: Optional[Dict[str, Any]] = None):
        self.parameters = parameters if parameters is not None else {}
        self.name = 'Maximum Sharpe Ratio'
        self.risk_free_rate = self.parameters.get('risk_free_rate', 0.0)

    def get_parameters(self) -> Dict[str, Any]:
        return self.parameters

    def set_parameters(self, params: Dict[str, Any]) -> None:
        self.parameters.update(params)
        if 'risk_free_rate' in params:
            self.risk_free_rate = params['risk_free_rate']

    def allocate_assets(self, assets: List[Any], market_data: Dict[str, Any]) -> np.ndarray:
        n = len(assets)
        if n == 0:
            return np.array([])

        if 'returns' not in market_data:
            return np.ones(n) / n

        returns = np.array(market_data['returns'])
        if returns.ndim == 1:
            returns = returns.reshape(1, -1)

        if returns.shape[1] < 2:
            return np.ones(n) / n

        expected_returns = np.array([
            a.expected_return if hasattr(a, 'expected_return') else np.mean(returns[i]) 
            for i, a in enumerate(assets)
        ])
        
        cov_matrix = np.cov(returns)
        if cov_matrix.ndim == 0:
             cov_matrix = np.array([[cov_matrix]])

        if cov_matrix.shape != (n, n):
             return np.ones(n) / n

        def negative_sharpe(weights):
            p_ret = np.sum(expected_returns * weights)
            p_vol = np.sqrt(weights.T @ cov_matrix @ weights)
            if p_vol < 1e-10:
                return 0.0
            return -(p_ret - self.risk_free_rate) / p_vol

        constraints = ({'type': 'eq', 'fun': lambda w: np.sum(w) - 1.0})
        bounds = tuple((0.0, 1.0) for _ in range(n))
        init_weights = np.ones(n) / n

        try:
            result = minimize(negative_sharpe, init_weights, method='SLSQP', bounds=bounds, constraints=constraints)
            if result.success:
                return result.x
            else:
                return init_weights
        except Exception:
            return init_weights
