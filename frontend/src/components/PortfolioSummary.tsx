import { memo } from "react";
import { formatPercent, formatYen } from "@/lib/format";
import type { PortfolioResponse } from "@/lib/types";
import { MARKET } from "@/lib/defaults";

export const PortfolioSummary = memo(function PortfolioSummary({ data }: { data: PortfolioResponse }) {
  return (
    <section className="card" aria-label="ポートフォリオの性質">
      <header className="card-head">
        <h2>ポートフォリオ概要</h2>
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

      <details style={{ marginTop: 14 }}>
        <summary
          style={{
            cursor: "pointer",
            fontSize: "0.85rem",
            color: "var(--accent)",
            fontWeight: 600,
            padding: "4px 0",
          }}
        >
          各アセットの構成比・リスク寄与度内訳を表示
        </summary>
        <div className="table-scroll" style={{ marginTop: 8, maxHeight: 220, overflowY: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>アセット</th>
                <th>構成比</th>
                <th>リスク寄与度</th>
              </tr>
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
      </details>
    </section>
  );
});
