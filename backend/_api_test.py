import sys
import time

sys.path.insert(0, "backend")
from main import app
from fastapi.testclient import TestClient

client = TestClient(app)
payload = {
    "assets": [
        {"name": f"Asset {i}", "weight": 1 / 14, "expected_return": 0.05 + i * 0.001, "volatility": 0.1 + i * 0.01}
        for i in range(14)
    ],
    "correlations": None,
    "riskFreeRate": 0.0,
}

start = time.time()
try:
    response = client.post("/api/portfolio", json=payload)
    print(f"Status: {response.status_code}")
    print(f"Time: {time.time() - start:.2f}s")
    if response.status_code != 200:
        print(response.text[:500])
    else:
        data = response.json()
        print(f"Keys: {list(data.keys())}")
except Exception as e:
    print(f"ERROR: {e}")
