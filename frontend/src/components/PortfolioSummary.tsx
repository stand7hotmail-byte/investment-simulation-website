import { formatPercent, formatYen } from "@/lib/format";
import type { PortfolioResponse } from "@/lib/types";
import { MARKET } from "@/lib/defaults";

export function PortfolioSummary({ data }: { data: PortfolioResponse }) {
  return (
    <section className="card">
      <header className="card-head">
        <h2>4. ポートフォリオの性質</h2>
      </header>
      <div className="stat-grid">
        <div className="stat">
          <div className="label">期待リターン（年率）</div>
          <div className="value accent">{formatPercent(data.expected_return, 2)}</div>
        </div>
        <div className="stat">
          <div className="label">リスク（年率σ）</div>
          <div className="value">{formatPercent(data.volatility, 2)}</div>
        </div>
        <div className="stat">
          <div className="label">シャープレシオ</div>
          <div className="value">{data.sharpe === null ? "—" : data.sharpe.toFixed(2)}</div>
          <div className="sub">無リスク{MARKET.riskFreeRate * 100}%基準</div>
        </div>
        <div className="stat">
          <div className="label">分散効果</div>
          <div className="value">{data.diversification_ratio === null ? "—" : data.diversification_ratio.toFixed(2)}</div>
          <div className="sub">加重平均リスク ÷ 実リスク</div>
        </div>
      </div>
      <div className="table-scroll" style={{ marginTop: 18 }}>
        <table>
          <thead>
            <tr><th>アセット</th><th>構成比</th><th>リスク寄与度</th></tr>
          </thead>
          <tbody>
            {data.assets.map((a, i) => (
              <tr key={i}>
                <td>{a.name}</td>
                <td>{formatPercent(a.weight / 100, 1)}</td>
                <td>{formatPercent(data.risk_contributions[i], 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
