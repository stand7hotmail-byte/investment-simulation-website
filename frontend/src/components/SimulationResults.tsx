import { ScatterChart, ProjectionChart, MonteCarloChart, HistogramChart } from "@/components/Charts";
import { formatPercent, formatYen } from "@/lib/format";
import type { PortfolioResponse, ProjectionResponse, MonteCarloResponse } from "@/lib/types";

interface SimulationResultsProps {
  portfolio: PortfolioResponse;
  projection: ProjectionResponse;
  monteCarlo: MonteCarloResponse;
  years: number;
  simulations: number;
}

export function SimulationResults({ portfolio, projection, monteCarlo, years, simulations }: SimulationResultsProps) {
  return (
    <>
      <section className="card">
        <header className="card-head">
          <h2>5. リスク・リターン散布図</h2>
        </header>
        <p className="hint">
          青点はランダムに生成した300通りの構成、緑は期待リターンを固定した
          上でリスク最小化した効率的フロンティア、橙は現在の構成です。
        </p>
        <ScatterChart data={portfolio} />
      </section>

      <section className="card">
        <header className="card-head">
          <h2>6. 積立資産推移（確定シナリオ）</h2>
          <span className="badge">{years}年後: {formatYen(projection.final_balance)}</span>
        </header>
        <p className="hint">
          期待リターン {formatPercent(portfolio.expected_return, 2)} が
          毎年実現された場合の理論上の残高です。通脹や税・手数料は含みません。
        </p>
        <ProjectionChart data={projection} />
        <div className="stat-grid" style={{ marginTop: 16 }}>
          <div className="stat">
            <div className="label">最終資産</div>
            <div className="value accent">{formatYen(projection.final_balance)}</div>
          </div>
          <div className="stat">
            <div className="label">元本合計</div>
            <div className="value">{formatYen(projection.total_invested)}</div>
          </div>
          <div className="stat">
            <div className="label">運用益</div>
            <div className="value">{formatYen(projection.final_balance - projection.total_invested)}</div>
          </div>
          <div className="stat">
            <div className="label">利益率</div>
            <div className="value">
              {formatPercent(
                (projection.final_balance - projection.total_invested) /
                  Math.max(1, projection.total_invested),
                1
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <header className="card-head">
          <h2>7. モンテカルロ・シミュレーション</h2>
          <span className="badge">{simulations.toLocaleString()}回</span>
        </header>
        <p className="hint">
          期待リターンとリスクから正規乱数を {simulations.toLocaleString()}回生成し、現実に
          可能性のある残高の分布を求めます。
        </p>
        <MonteCarloChart data={monteCarlo} />
        <div className="stat-grid" style={{ margin: "18px 0" }}>
          <div className="stat">
            <div className="label">中央値</div>
            <div className="value accent">{formatYen(monteCarlo.terminal.median)}</div>
          </div>
          <div className="stat">
            <div className="label">悲観（5%）</div>
            <div className="value">{formatYen(monteCarlo.terminal.p5)}</div>
          </div>
          <div className="stat">
            <div className="label">楽観（95%）</div>
            <div className="value">{formatYen(monteCarlo.terminal.p95)}</div>
          </div>
          <div className="stat">
            <div className="label">元本割れ確率</div>
            <div className="value">{(monteCarlo.terminal.prob_loss * 100).toFixed(1)}%</div>
          </div>
          <div className="stat">
            <div className="label">元本2倍確率</div>
            <div className="value">{(monteCarlo.terminal.prob_double * 100).toFixed(1)}%</div>
          </div>
        </div>
        <h3 style={{ fontSize: "0.95rem", margin: "0 0 6px" }}>最終資産の分布</h3>
        <HistogramChart data={monteCarlo} />
      </section>
    </>
  );
}
