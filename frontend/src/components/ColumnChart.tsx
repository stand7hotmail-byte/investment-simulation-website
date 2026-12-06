"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  getColumnAssetRows,
  getCorrelationData,
  getHistoricalReturnRows,
  getRadarRows,
  getRiskContributionRows,
  getScatterRows,
  getSharpeRows,
} from "@/lib/column-chart-data";

export type ColumnChartVariant =
  | "assets"
  | "risk-contribution"
  | "sharpe"
  | "scatter"
  | "heatmap"
  | "historical"
  | "radar";

const TITLES: Record<ColumnChartVariant, string> = {
  assets: "実データで比較：期待リターン・リスク・配当利回り（%）",
  "risk-contribution": "均等加重時のリスク寄与度（相関行列から試算・%）",
  sharpe: "シャープレシオ比較（(期待リターン−無リスク金利)÷リスク）",
  scatter: "全資産のリスク×リターン（期待リターン%）",
  heatmap: "資産間の相関行列（market-data.json の実データ）",
  historical: "過去1/3/5/10年リターン（%）",
  radar: "3資産の多指標比較（各指標を0-100に正規化）",
};

const FOOTNOTES: Partial<Record<ColumnChartVariant, string>> = {
  "risk-contribution": "※ 均等加重（各資産1/N）と相関行列から算出した試算値です。",
  sharpe:
    "※ 期待リターンと無リスク金利から算出した試算値です。緑=シャープ0.5以上／赤=0.5未満で、0.5から離れるほど濃く表示しています。",
  historical: "※ 各ETFの過去実績リターン（代理表示）です。将来を保証するものではありません。",
  radar: "※ 各指標を最小-最大で0-100に正規化した相対比較です。",
};

function heatColor(v: number): string {
  // 0..1 -> 薄い青〜濃い青
  const light = 92 - v * 55;
  return `hsl(221, 83%, ${light}%)`;
}

/** シャープレシオの色: 0.5以上=緑/未満=赤、0.5から遠いほど濃い */
function sharpeColor(v: number): string {
  const green = v >= 0.5;
  const dist = Math.min(Math.abs(v - 0.5) / 0.3, 1); // 0..1
  const hue = green ? 160 : 0;
  const light = 70 - dist * 32; // 70%(境界付近)→38%(遠い)
  return `hsl(${hue}, 65%, ${light}%)`;
}

export default function ColumnChart({
  variant,
  tickers = [],
  portfolioSharpe,
}: {
  variant: ColumnChartVariant;
  tickers?: string[];
  portfolioSharpe?: number;
}) {
  return (
    <figure
      className="card chart-figure"
      style={{ padding: "16px", margin: "0 0 24px" }}
      aria-label={TITLES[variant]}
    >
      <h2 style={{ fontSize: "1rem", margin: "0 0 4px" }}>{TITLES[variant]}</h2>
      <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: "0 0 12px" }}>
        当サイトのmarket-data.json（各ETFの実績データ）から自動生成
      </p>
      {renderChart(variant, tickers, portfolioSharpe)}
      {FOOTNOTES[variant] && (
        <p style={{ fontSize: "0.75rem", color: "var(--muted)", margin: "8px 0 0" }}>
          {FOOTNOTES[variant]}
        </p>
      )}
    </figure>
  );
}

function renderChart(
  variant: ColumnChartVariant,
  tickers: string[],
  portfolioSharpe?: number,
) {
  switch (variant) {
    case "assets":
      return <AssetsChart tickers={tickers} />;
    case "risk-contribution":
      return <RiskContributionChart />;
    case "sharpe":
      return <SharpeChart tickers={tickers} portfolioSharpe={portfolioSharpe} />;
    case "scatter":
      return <ScatterPlot />;
    case "heatmap":
      return <Heatmap />;
    case "historical":
      return <HistoricalChart tickers={tickers} />;
    case "radar":
      return <RadarPlot tickers={tickers} />;
  }
}

function AssetsChart({ tickers }: { tickers: string[] }) {
  const rows = getColumnAssetRows(tickers);
  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={rows} margin={{ top: 8, right: 16, bottom: 8, left: 0 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
        <YAxis unit="%" tick={{ fontSize: 11 }} width={44} />
        <Tooltip formatter={(v: unknown) => [`${v}%`]} />
        <Legend wrapperStyle={{ paddingTop: 8, fontSize: 12 }} />
        <Bar dataKey="expectedReturnPct" name="期待リターン" fill="#2563eb" />
        <Bar dataKey="volatilityPct" name="リスク（標準偏差）" fill="#dc2626" />
        <Bar dataKey="yieldPct" name="配当利回り" fill="#d97706" />
      </BarChart>
    </ResponsiveContainer>
  );
}

function RiskContributionChart() {
  const rows = getRiskContributionRows();
  return (
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 24, bottom: 8, left: 8 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
        <XAxis type="number" unit="%" tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="ticker" tick={{ fontSize: 10 }} width={48} />
        <Tooltip formatter={(v: unknown) => [`${Number(v).toFixed(1)}%`]} />
        <Bar dataKey="contribPct" name="リスク寄与度" fill="#7c3aed" />
      </BarChart>
    </ResponsiveContainer>
  );
}

function SharpeChart({
  tickers,
  portfolioSharpe,
}: {
  tickers: string[];
  portfolioSharpe?: number;
}) {
  const rows = getSharpeRows(tickers, portfolioSharpe);
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={rows} margin={{ top: 8, right: 16, bottom: 8, left: 0 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="ticker" tick={{ fontSize: 10 }} interval={0} />
        <YAxis tick={{ fontSize: 11 }} width={40} />
        <Tooltip formatter={(v: unknown) => [Number(v).toFixed(2)]} />
        <Bar dataKey="sharpe" name="シャープレシオ" fill="#059669">
          {rows.map((r) => (
            <Cell key={r.ticker} fill={sharpeColor(r.sharpe)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function ScatterPlot() {
  const rows = getScatterRows();
  return (
    <ResponsiveContainer width="100%" height={380}>
      <ScatterChart margin={{ top: 16, right: 24, bottom: 16, left: 0 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis type="number" dataKey="riskPct" name="リスク" unit="%" tick={{ fontSize: 11 }} />
        <YAxis type="number" dataKey="returnPct" name="期待リターン" unit="%" tick={{ fontSize: 11 }} width={48} />
        <ZAxis type="number" dataKey="returnPct" range={[60, 200]} />
        <Tooltip
          cursor={{ strokeDasharray: "3 3" }}
          formatter={(v: unknown) => [`${v}%`]}
          labelFormatter={(_l, payload) => (payload?.[0]?.payload as { name?: string })?.name ?? ""}
        />
        <Scatter data={rows} fill="#2563eb" />
      </ScatterChart>
    </ResponsiveContainer>
  );
}

function Heatmap() {
  const { tickers, matrix } = getCorrelationData();
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ borderCollapse: "collapse", fontSize: "10px", width: "100%" }}>
        <thead>
          <tr>
            <th />
            {tickers.map((t) => (
              <th key={t} style={{ padding: "2px 4px", color: "var(--muted)" }}>
                {t}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={tickers[i]}>
              <th style={{ padding: "2px 4px", textAlign: "right", color: "var(--muted)" }}>
                {tickers[i]}
              </th>
              {row.map((v, j) => (
                <td
                  key={j}
                  title={`${tickers[i]} × ${tickers[j]}: ${v}`}
                  style={{
                    background: heatColor(v),
                    color: v > 0.6 ? "#fff" : "#0f172a",
                    textAlign: "center",
                    padding: "3px 2px",
                    minWidth: "34px",
                  }}
                >
                  {v.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HistoricalChart({ tickers }: { tickers: string[] }) {
  const rows = getHistoricalReturnRows(tickers);
  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={rows} margin={{ top: 8, right: 16, bottom: 8, left: 0 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} />
        <YAxis unit="%" tick={{ fontSize: 11 }} width={44} />
        <Tooltip formatter={(v: unknown) => [`${v}%`]} />
        <Legend wrapperStyle={{ paddingTop: 8, fontSize: 12 }} />
        <Line type="monotone" dataKey="r1y" name="1年" stroke="#2563eb" />
        <Line type="monotone" dataKey="r3y" name="3年" stroke="#059669" />
        <Line type="monotone" dataKey="r5y" name="5年" stroke="#d97706" />
        <Line type="monotone" dataKey="r10y" name="10年" stroke="#7c3aed" />
      </LineChart>
    </ResponsiveContainer>
  );
}

function RadarPlot({ tickers }: { tickers: string[] }) {
  const rows = getRadarRows(tickers);
  const colors = ["#2563eb", "#dc2626", "#059669", "#d97706"];
  const selected = tickers.filter((t) =>
    rows.some((r) => Object.prototype.hasOwnProperty.call(r, t)),
  );
  return (
    <ResponsiveContainer width="100%" height={360}>
      <RadarChart data={rows} accessibilityLayer>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
        {selected.map((t, i) => (
          <Radar
            key={t}
            name={t}
            dataKey={t}
            stroke={colors[i % colors.length]}
            fill={colors[i % colors.length]}
            fillOpacity={0.15}
          />
        ))}
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Tooltip />
      </RadarChart>
    </ResponsiveContainer>
  );
}