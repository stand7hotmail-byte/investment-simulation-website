import time
import numpy as np
from simulation import efficient_frontier

def test_efficient_frontier_correctness_and_speed():
    n = 14
    np.random.seed(42)
    cov = np.eye(n) * 0.05 + 0.01
    mu = np.linspace(0.03, 0.10, n)
    stats = {"_mu": mu, "cov": cov}

    t0 = time.perf_counter()
    res = efficient_frontier(stats, 25)
    t1 = time.perf_counter()
    elapsed = t1 - t0

    assert len(res) > 0, "結果が空です"
    assert all("expected_return" in r and "volatility" in r for r in res), "必須キーが欠けています"
    returns = [r["expected_return"] for r in res]
    assert returns[-1] >= returns[0], "リターンが昇順になっていません"

    print(f"Elapsed: {elapsed*1000:.2f}ms")
    # 高速化目標: 14資産25点で 50ms 未満 (最適化前は約70~400ms以上かかり失敗する)
    assert elapsed < 0.05, f"計算が遅すぎます: {elapsed*1000:.2f}ms >= 50ms"

if __name__ == "__main__":
    test_efficient_frontier_correctness_and_speed()
    print("ALL TESTS PASSED")
