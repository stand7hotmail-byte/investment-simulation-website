"use client";

import { memo, useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart as RechartsScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatAxisYen, formatPercent, formatYen } from "@/lib/format";
import { buildCombinedRows, buildWithdrawalRows } from "@/lib/chartData";
import { PALETTE } from "@/lib/defaults";
import type {
  MonteCarloResponse,
  PortfolioResponse,
  ProjectionResponse,
  WithdrawalResponse,
} from "@/lib/types";

const yenTick = {
  tickFormatter: (v: number) => formatAxisYen(v),
};

const yenTip = {
  formatter: (v: unknown) => [`${Math.round(Number(v)).toLocaleString("ja-JP")}円`],
};

export const FutureSimulationChart = memo(function FutureSimulationChart({
  projection,
  monteCarlo,
}: {
  projection: ProjectionResponse;
  monteCarlo: MonteCarloResponse;
}) {
  const rows = useMemo(() => buildCombinedRows(projection, monteCarlo), [projection, monteCarlo]);
  return (
    <figure className="card chart-figure" aria-label="将来資産シミュレーション">
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={rows} margin={{ top: 12, right: 20, bottom: 8, left: 20 }} accessibilityLayer>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="year" unit="年" tick={{ fontSize: 11 }} />
          <YAxis {...yenTick} width={76} tick={{ fontSize: 11 }} />
          <Tooltip {...yenTip} />
          <Legend wrapperStyle={{ paddingTop: 8 }} />
          <Line type="monotone" dataKey="p95" name="楽観 95%" stroke="#15803d" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
          <Line type="monotone" dataKey="p50" name="中央値 50%" stroke="#7c3aed" strokeWidth={2.5} strokeDasharray="6 4" dot={false} />
          <Line type="monotone" dataKey="p5" name="悲観 5%" stroke="#dc2626" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
          <Line type="monotone" dataKey="balance" name="理論残高（期待リターン想定）" stroke="#2563eb" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey="invested" name="元本" stroke="#64748b" strokeWidth={2} strokeDasharray="5 4" dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <figcaption>
        理論残高 {formatYen(projection.final_balance)}（青実線）／中央値 {formatYen(monteCarlo.terminal.median)}・
        悲観5% {formatYen(monteCarlo.terminal.p5)}・楽観95% {formatYen(monteCarlo.terminal.p95)}（確率帯）
      </figcaption>
    </figure>
  );
});

export const WithdrawalSimulationChart = memo(function WithdrawalSimulationChart({
  withdrawal,
}: {
  withdrawal: WithdrawalResponse;
}) {
  const rows = useMemo(() => buildWithdrawalRows(withdrawal), [withdrawal]);
  if (rows.length === 0) return null;

  const finalTheory = rows[rows.length - 1]?.balance ?? 0;

  return (
    <figure className="card chart-figure" aria-label="取り崩しシミュレーション推移">
      <ResponsiveContainer width="100%" height={340}>
        <LineChart data={rows} margin={{ top: 12, right: 20, bottom: 8, left: 20 }} accessibilityLayer>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="year" unit="年" tick={{ fontSize: 11 }} />
          <YAxis {...yenTick} width={76} tick={{ fontSize: 11 }} />
          <Tooltip {...yenTip} />
          <Legend wrapperStyle={{ paddingTop: 8 }} />
          <ReferenceLine
            y={0}
            stroke="#94a3b8"
            strokeDasharray="3 3"
            label={{ value: "0円（枯渇）", fill: "#94a3b8", fontSize: 11, position: "insideBottomLeft" }}
          />
          <Line type="monotone" dataKey="p95" name="楽観 95%" stroke="#15803d" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
          <Line type="monotone" dataKey="p50" name="中央値 50%" stroke="#7c3aed" strokeWidth={2.5} strokeDasharray="6 4" dot={false} />
          <Line type="monotone" dataKey="p5" name="悲観 5%" stroke="#dc2626" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
          <Line type="monotone" dataKey="balance" name="理論残高（期待リターン想定）" stroke="#2563eb" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <figcaption>
        理論最終残高 {formatYen(finalTheory)}（青実線）／中央値 {formatYen(withdrawal.terminal.median)}・
        悲観5% {formatYen(withdrawal.terminal.p5)}・楽観95% {formatYen(withdrawal.terminal.p95)}（確率帯）
      </figcaption>
    </figure>
  );
});

export const HistogramChart = memo(function HistogramChart({ data }: { data: MonteCarloResponse }) {
  const rows = useMemo(() => {
    const counts = data.histogram.counts;
    const edges = data.histogram.edges;
    return counts.map((c, i) => ({
      center: Math.round(((edges[i] + edges[i + 1]) / 2) / 1e4),
      count: c,
    }));
  }, [data]);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ top: 12, right: 20, bottom: 8, left: 16 }} accessibilityLayer>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="center"
          unit="万円"
          tick={{ fontSize: 11 }}
          tickFormatter={(v: number) => v.toLocaleString("ja-JP")}
        />
        <YAxis
          unit="回"
          width={60}
          tick={{ fontSize: 11 }}
          tickFormatter={(v: number) => v.toLocaleString("ja-JP")}
        />
        <Tooltip
          formatter={(v) => [`${Number(v).toLocaleString("ja-JP")}回`]}
          labelFormatter={(v) => `${Number(v).toLocaleString("ja-JP")}万円`}
        />
        <ReferenceLine
          x={Math.round(data.terminal.total_invested / 1e4)}
          stroke="#dc2626"
          strokeDasharray="5 4"
          label={{ value: "元本", fill: "#dc2626", fontSize: 12, position: "top" }}
        />
        <Bar dataKey="count" name="回数" fill="#3b82f6" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
});

export const ScatterChart = memo(function ScatterChart({ data }: { data: PortfolioResponse }) {
  const frontierData = useMemo(
    () => (data.frontier || []).map((p) => ({ vol: p.volatility, ret: p.expected_return })),
    [data.frontier]
  );
  const scatterData = useMemo(
    () => (data.scatter || []).map((p) => ({ vol: p.volatility, ret: p.expected_return })),
    [data.scatter]
  );
  const currentData = useMemo(
    () => [{ vol: data.volatility, ret: data.expected_return }],
    [data.volatility, data.expected_return]
  );
  const assetData = useMemo(
    () =>
      (data.assets || []).map((a, i) => ({
        name: a.name,
        vol: a.volatility,
        ret: a.expected_return,
        color: PALETTE[i % PALETTE.length],
      })),
    [data.assets]
  );

  return (
    <div>
      <ResponsiveContainer width="100%" height={360}>
        <RechartsScatterChart margin={{ top: 16, right: 20, bottom: 50, left: 24 }} accessibilityLayer>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            type="number"
            dataKey="vol"
            name="リスク"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(v: number) => formatPercent(v, 0)}
            tick={{ fontSize: 11 }}
            label={{ value: "リスク（年率σ）", position: "bottom", offset: 10, fontSize: 12 }}
          />
          <YAxis
            type="number"
            dataKey="ret"
            name="リターン"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(v: number) => formatPercent(v, 0)}
            tick={{ fontSize: 11 }}
            label={{
              value: "期待リターン",
              angle: -90,
              position: "insideLeft",
              offset: -10,
              style: { textAnchor: "middle" },
              fontSize: 12,
            }}
            width={72}
          />
          <Tooltip
            formatter={(v) => formatPercent(Number(v), 2)}
            cursor={{ strokeDasharray: '3 3' }}
          />
          <Legend verticalAlign="top" height={36}/>
          <Scatter
            name="ランダム構成"
            data={scatterData}
            fill="#cbd5e1"
          />
          <Scatter
            name="効率的フロンティア"
            data={frontierData}
            fill="#15803d"
            line={{ stroke: "#15803d", strokeWidth: 2 }}
          />
          <Scatter
            name="現在の構成"
            data={currentData}
            fill="#b45309"
          />
          <Scatter
            name="個別資産"
            data={assetData}
            label={(p: any) => {
              const pt = p?.payload ?? p;
              if (pt?.x == null || pt?.y == null) return null;
              return (
                <text x={pt.x} y={pt.y - 9} fill={pt.color} fontSize={10} textAnchor="middle">
                  {pt.name}
                </text>
              );
            }}
          >
            {assetData.map((a, i) => (
              <Cell key={i} fill={a.color} />
            ))}
          </Scatter>
          <ReferenceLine
            x={data.volatility}
            stroke="#b45309"
            strokeDasharray="5 4"
          />
          <ReferenceLine
            y={data.expected_return}
            stroke="#b45309"
            strokeDasharray="5 4"
            label={{ value: "現在の構成", fill: "#b45309", fontSize: 12, position: "top" }}
          />
        </RechartsScatterChart>
      </ResponsiveContainer>
      <div
        className="asset-legend"
        style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--border)" }}
      >
        {assetData.map((a) => (
          <span key={a.name} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <span
              aria-hidden="true"
              style={{ width: 10, height: 10, borderRadius: "50%", background: a.color, flexShrink: 0 }}
            />
            {a.name}
          </span>
        ))}
      </div>
    </div>
  );
});
