"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getColumnAssetRows } from "@/lib/column-chart-data";

const TICKERS = ["VNQ", "VNQI", "SPY", "GLD"];

export default function ColumnAssetChart() {
  const rows = getColumnAssetRows(TICKERS);

  return (
    <figure className="card chart-figure" style={{ padding: "16px", margin: "0 0 24px" }} aria-label="REIT・株式・金のデータ比較">
      <h2 style={{ fontSize: "1rem", margin: "0 0 4px" }}>
        実データで比較：期待リターン・リスク・配当利回り（%）
      </h2>
      <p style={{ fontSize: "0.8rem", color: "var(--muted)", margin: "0 0 12px" }}>
        当サイトのmarket-data.json（各ETFの実績データ）から自動生成
      </p>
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
    </figure>
  );
}