import time
import numpy as np
from simulation import efficient_frontier, monte_carlo, project, withdrawal_monte_carlo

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

def test_monte_carlo_zero_vol_matches_projection():
    """ボラティリティ0のモンテカルロは確定シナリオと一致しなければならない。"""
    er, years = 0.08, 30
    init, mc = 10000.0, 50000.0
    proj = project(expected_return=er, years=years, initial_investment=init, monthly_contribution=mc)
    res = monte_carlo(
        expected_return=er,
        volatility=0.0,
        years=years,
        initial_investment=init,
        monthly_contribution=mc,
        simulations=500,
        seed=1,
    )
    det = proj["final_balance"]
    got = res["terminal"]["median"]
    # 全シミュレーションが同一値になるはず（ボラ0）
    assert abs(res["terminal"]["p5"] - res["terminal"]["p95"]) < 1.0, "ボラ0なのにばらつきがある"
    assert abs(got - det) / det < 1e-6, f"ボラ0のMC({got})が確定({det})と不一致"

def test_withdrawal_monte_carlo_basic():
    """基本的な取り崩しシミュレーションの正しさを検証。"""
    er, years = 0.08, 30
    init = 10_000_000
    mw = 50_000  # 月5万円の取り崩し
    # 取り崩し開始は12ヶ月目（1年後）から
    res = withdrawal_monte_carlo(
        expected_return=er,
        volatility=0.15,
        years=years,
        initial_investment=init,
        monthly_withdrawal=mw,
        withdrawal_start_month=12,
        simulations=2000,
        seed=42,
    )
    # 基本的な整合性チェック
    assert "prob_survive" in res, "prob_surviveが欠けている"
    assert "prob_deplete" in res, "prob_depleteが欠けている"
    assert abs(res["prob_survive"] + res["prob_deplete"] - 1.0) < 1e-6, "サバイバル確率＋枯渇確率は1に近いはず"
    assert 0 <= res["prob_survive"] <= 1, "prob_surviveは0-1の範囲"
    assert 0 <= res["prob_deplete"] <= 1, "prob_depleteは0-1の範囲"
    assert res["median_depletion_month"] is not None, "枯渇月がNone（全て枯渇しない可能性）"

    print(f"  prob_survive={res['prob_survive']:.3f}, prob_deplete={res['prob_deplete']:.3f}, "
          f"median_depletion_month={res['median_depletion_month']}")

def test_withdrawal_monte_carlo_survival_prob():
    """取り崩し期間中に全シミュレーションが枯渇する例（月額非常に高）。"""
    er, years = 0.03, 10
    init = 1_000_000
    # 月10万円の取り崩しは元本1000万円で30年では確実に枯渇
    res = withdrawal_monte_carlo(
        expected_return=er,
        volatility=0.10,
        years=years,
        initial_investment=init,
        monthly_withdrawal=100_000,
        withdrawal_start_month=1,
        simulations=1000,
        seed=123,
    )
    # 10年で月10万円 × 120ヶ月 = 1200万円の取り崩し × 1000回シミュレーション
    # リターンが3%なので枯渇の確率は極めて高いはず
    assert res["prob_deplete"] > 0.9, f"prob_deplete should be > 0.9, got {res['prob_deplete']}"
    print(f"High withdrawal test: prob_deplete={res['prob_deplete']:.3f}")

def test_withdrawal_monte_carlo_includes_yearly_bands_and_theory():
    res = withdrawal_monte_carlo(
        expected_return=0.06,
        volatility=0.15,
        years=10,
        initial_investment=10_000_000,
        monthly_withdrawal=50_000,
        withdrawal_start_month=1,
        simulations=500,
        seed=42,
    )
    assert "bands" in res, "bandsが欠けている"
    assert "theory_balance" in res, "theory_balanceが欠けている"
    assert len(res["years"]) == 11, f"years長不一致: {len(res['years'])}"
    assert len(res["theory_balance"]) == 11
    assert res["theory_balance"][0] == 10_000_000
    for p in ("p5", "p25", "p50", "p75", "p95"):
        assert p in res["bands"]
        assert len(res["bands"][p]) == 11
        assert res["bands"][p][0] == 10_000_000

def test_withdrawal_monte_carlo_total_depletion_bands():
    res = withdrawal_monte_carlo(
        expected_return=0.01,
        volatility=0.05,
        years=5,
        initial_investment=100_000,
        monthly_withdrawal=100_000,
        withdrawal_start_month=1,
        simulations=100,
        seed=1,
    )
    assert res["prob_deplete"] == 1.0
    assert res["bands"]["p5"][-1] == 0.0
    assert res["bands"]["p95"][-1] == 0.0
    assert res["theory_balance"][-1] == 0.0

def test_withdrawal_monte_carlo_start_month_and_zero_initial():
    # withdrawal_start_month=13 (Year 1 is pure growth, Year 2 onwards withdrawal)
    res = withdrawal_monte_carlo(
        expected_return=0.10,
        volatility=0.0,
        years=2,
        initial_investment=1_000_000,
        monthly_withdrawal=50_000,
        withdrawal_start_month=13,
        simulations=10,
        seed=1,
    )
    # 1年目は成長のみで取り崩しなし
    assert res["theory_balance"][1] > 1_000_000
    assert res["bands"]["p50"][1] > 1_000_000
    # 2年目は取り崩しで減る
    assert res["theory_balance"][2] < res["theory_balance"][1]

    # initial_investment = 0
    res_zero = withdrawal_monte_carlo(
        expected_return=0.05,
        volatility=0.10,
        years=3,
        initial_investment=0,
        monthly_withdrawal=10_000,
        withdrawal_start_month=1,
        simulations=50,
        seed=1,
    )
    assert res_zero["prob_deplete"] == 1.0
    assert all(b == 0.0 for b in res_zero["theory_balance"])
    assert all(res_zero["bands"]["p50"][i] == 0.0 for i in range(4))

def test_withdrawal_request_initial_investment_upper_bound():
    """WithdrawalRequest が 100000000 (1億円) まで受け入れられるか検証"""
    from models import WithdrawalRequest, Asset
    # 資産を1つ用意
    asset = Asset(name="テスト資産", weight=1.0, expectedReturn=0.08, volatility=0.15)
    # 2000万円（20,000,000）までの値は問題なく生成できる
    wr_20m = WithdrawalRequest(
        assets=[asset],
        initial_investment=20_000_000,
        monthly_withdrawal=100_000,
        withdrawal_start_month=1,
        simulations=1000,
        seed=123
    )
    assert wr_20m.initial_investment == 20_000_000
    # 100億円までの値も問題なく生成できる
    wr_100m = WithdrawalRequest(
        assets=[asset],
        initial_investment=100_000_000,
        monthly_withdrawal=100_000,
        withdrawal_start_month=1,
        simulations=1000,
        seed=123
    )
    assert wr_100m.initial_investment == 100_000_000
    print("WithdrawalRequest upper bound test passed")

if __name__ == "__main__":
    test_efficient_frontier_correctness_and_speed()
    test_monte_carlo_zero_vol_matches_projection()
    test_withdrawal_monte_carlo_basic()
    test_withdrawal_monte_carlo_survival_prob()
    test_withdrawal_monte_carlo_includes_yearly_bands_and_theory()
    test_withdrawal_monte_carlo_total_depletion_bands()
    test_withdrawal_monte_carlo_start_month_and_zero_initial()
    test_withdrawal_request_initial_investment_upper_bound()
    print("ALL TESTS PASSED")