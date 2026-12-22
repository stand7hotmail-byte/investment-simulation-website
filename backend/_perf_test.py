import sys
import time

sys.path.insert(0, "backend")
from simulation import portfolio_stats, random_portfolios, efficient_frontier


class Asset:
    def __init__(self, i):
        self.expected_return = 0.05 + i * 0.001
        self.volatility = 0.1 + i * 0.01
        self.weight = 1 / 14


assets = [Asset(i) for i in range(14)]
t0 = time.time()
stats = portfolio_stats(assets, None, 0.0)
stats["_mu"] = [a.expected_return for a in assets]
print(f"portfolio_stats: {time.time()-t0:.2f}s")

t0 = time.time()
scatter = random_portfolios(stats, 300)
print(f"random_portfolios(300): {time.time()-t0:.2f}s")

t0 = time.time()
frontier = efficient_frontier(stats, 25)
print(f"efficient_frontier(25): {time.time()-t0:.2f}s")
