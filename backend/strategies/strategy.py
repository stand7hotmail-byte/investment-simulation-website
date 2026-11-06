from abc import ABC, abstractmethod
from typing import Any, Dict, List
import numpy as np

class Strategy(ABC):
    @abstractmethod
    def allocate_assets(self, assets: List[Any], market_data: Dict[str, Any]) -> np.ndarray:
        pass

    @abstractmethod
    def get_parameters(self) -> Dict[str, Any]:
        pass

    @abstractmethod
    def set_parameters(self, params: Dict[str, Any]) -> None:
        pass
