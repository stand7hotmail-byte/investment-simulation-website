import unittest
import numpy as np
from strategies.risk_parity_strategy import RiskParityStrategy
from strategies.gmv_strategy import GMVStrategy
from strategies.msr_strategy import MSRStrategy

class MockAsset:
    def __init__(self, name, expected_return, volatility):
        self.name = name
        self.expected_return = expected_return
        self.volatility = volatility

class TestInvestmentStrategies(unittest.TestCase):

    def setUp(self):
        self.assets = [
            MockAsset("Asset1", 0.08, 0.15),
            MockAsset("Asset2", 0.12, 0.25),
            MockAsset("Asset3", 0.10, 0.20),
        ]
        np.random.seed(42)
        self.market_data = {
            "returns": np.random.normal(0.01, 0.05, (3, 10))
        }

    def test_risk_parity_strategy(self):
        strategy = RiskParityStrategy()
        weights = strategy.allocate_assets(self.assets, self.market_data)
        
        self.assertEqual(len(weights), 3)
        self.assertAlmostEqual(np.sum(weights), 1.0)
        self.assertTrue(np.all(weights >= 0))
        self.assertEqual(strategy.get_parameters(), {})
        
        strategy.set_parameters({"test_param": 123})
        self.assertEqual(strategy.get_parameters(), {"test_param": 123})

    def test_gmv_strategy(self):
        strategy = GMVStrategy()
        weights = strategy.allocate_assets(self.assets, self.market_data)
        
        self.assertEqual(len(weights), 3)
        self.assertAlmostEqual(np.sum(weights), 1.0)
        self.assertTrue(np.all(weights >= 0))
        self.assertEqual(strategy.name, "Global Minimum Variance")

    def test_msr_strategy(self):
        strategy = MSRStrategy()
        weights = strategy.allocate_assets(self.assets, self.market_data)
        
        self.assertEqual(len(weights), 3)
        self.assertAlmostEqual(np.sum(weights), 1.0)
        self.assertTrue(np.all(weights >= 0))
        self.assertEqual(strategy.name, "Maximum Sharpe Ratio")
        
        strategy.set_parameters({"risk_free_rate": 0.02})
        self.assertEqual(strategy.risk_free_rate, 0.02)

if __name__ == '__main__':
    unittest.main()
