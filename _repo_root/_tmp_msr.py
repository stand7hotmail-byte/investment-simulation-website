import json, sys, os
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "backend"))
from strategies.strategies import MSRStrategy
from models import Asset

# Load market data
with open(os.path.join(os.path.dirname(__file__), "frontend/src/lib/market-data.json"), encoding="utf-8") as f:
    raw = json.load(f)

assets = [Asset(
    name=a["name"],
    weight=0,  # will be set by optimizer
    expected_return=a["expectedReturn"],
    volatility=a["volatility"]
) for a in raw["assets"]]

corr = raw["correlation"]
rf = raw["riskFreeRate"]

w = MSRStrategy().allocate(assets, corr, rf)
mu = np.array([a.expected_return for a in assets])
sig = np.array([a.volatility for a in assets])
cov = np.outer(sig, sig) * np.array(corr)
ret = float(w @ mu); vol = float(np.sqrt(w @ cov @ w)); sharpe = (ret - rf)/vol

print("=== MAX SHARPE (long-only) ===")
for a, wi in sorted(zip(assets, w), key=lambda x: -x[1]):
    if wi > 0.001:
        print(f"{a.ticker:5} {wi*100:6.2f}%")

print(f"\nret={ret*100:.2f}% vol={vol*100:.2f}% sharpe={sharpe:.3f}")

# SPY only
i = [a.ticker for a in assets].index("SPY")
print(f"\n=== SPY 100% ===")
print(f"ret={mu[i]*100:.2f}% vol={sig[i]*100:.2f}% sharpe={(mu[i]-rf)/sig[i]:.3f}")

# equal weight
we = [1.0/len(assets)] * len(assets)
rete = float(np.dot(we, mu)); vole = float(np.sqrt(np.dot(we, np.dot(cov, we))))
print(f"\n=== EQUAL WEIGHT ===")
print(f"ret={rete*100:.2f}% vol={vole*100:.2f}% sharpe={(rete-rf)/vole:.3f}")