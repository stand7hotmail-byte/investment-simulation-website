from typing import Any, Dict, List, Optional
import numpy as np
from .strategy import Strategy

class RiskParityStrategy(Strategy):
    def __init__(self, parameters: Optional[Dict[str, Any]] = None):
        self.parameters = parameters if parameters is not None else {}
        self.name = 'Risk Parity'

    def get_parameters(self) -> Dict[str, Any]:
        return self.parameters

    def set_parameters(self, params: Dict[str, Any]) -> None:
        self.parameters.update(params)

    def allocate_assets(self, assets: List[Any], market_data: Dict[str, Any]) -> np.ndarray:
        if 'returns' not in market_data:
            return np.ones(len(assets)) / len(assets) if len(assets) > 0 else np.array([])
        
        returns = np.array(market_data['returns'])
        n = len(assets)

        if n == 0:
            return np.array([])

        if returns.ndim == 1:
            returns = returns.reshape(1, -1)

        volatilities = np.std(returns, axis=1)
        volatilities[volatilities < 1e-10] = 1e-10

        inverse_vol = 1.0 / volatilities
        weights = inverse_vol / np.sum(inverse_vol)

        return weights
