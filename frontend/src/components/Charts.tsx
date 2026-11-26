"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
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
import { formatAxisYen, formatPercent } from "@/lib/format";
import type {
  MonteCarloResponse,
  PortfolioResponse,
  ProjectionResponse,
} from "@/lib/types";

const yenTick = {
  tickFormatter: (v: number) => formatAxisYen(v),
};

const yenTip = {
  formatter: (v: unknown) => [`${Math.round(Number(v)).toLocaleString("ja-JP")}円`],
};

export function ProjectionChart({ data }: { data: ProjectionResponse }) {
  const rows = data.years.map((year, i) => ({
    year: year,
    balance: data.balance[i],
    invested: data.invested[i],
  }));
  return (
    <figure className="card chart-figure" aria-label="積立資産推移">
      <ResponsiveContainer width="100%" height={320}>
      <LineChart data={rows} margin={{ top: 12, right: 20, bottom: 8, left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="year" unit="年" tick={{ fontSize: 11 }} />
        <YAxis {...yenTick} width={76} tick={{ fontSize: 11 }} />
        <Tooltip {...yenTip} />
        <Legend wrapperStyle={{ paddingTop: 8 }} />
        <Line
          type="monotone"
          dataKey="balance"
          name="資産残高"
          stroke="#2563eb"
          strokeWidth={2.5}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="invested"
          name="元本"
          stroke="#94a3b8"
          strokeWidth={2}
          strokeDasharray="5 4"
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
    <figcaption>期待リターン実現時の理論残高（元本比較含む）</figcaption>
    </figure>
  );
}

export function MonteCarloChart({ data }: { data: MonteCarloResponse }) {
  const rows = data.years.map((year, i) => ({
    year: year,
    p5: data.bands.p5[i],
    p25: data.bands.p25[i],
    p50: data.bands.p50[i],
    p75: data.bands.p75[i],
    p95: data.bands.p95[i],
    mean: data.mean[i],
  }));
  return (
    <ResponsiveContainer width="100%" height={340}>
      <LineChart data={rows} margin={{ top: 12, right: 20, bottom: 8, left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="year" unit="年" tick={{ fontSize: 11 }} />
        <YAxis {...yenTick} width={76} tick={{ fontSize: 11 }} />
        <Tooltip {...yenTip} />
        <Legend wrapperStyle={{ paddingTop: 8 }} />
        <Line type="monotone" dataKey="p95" name="楽観 95%" stroke="#16a34a" strokeWidth={1} dot={false} />
        <Line type="monotone" dataKey="p75" name="75%" stroke="#4ade80" strokeWidth={1} strokeDasharray="4 3" dot={false} />
        <Line type="monotone" dataKey="p50" name="中央値 50%" stroke="#2563eb" strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="p25" name="25%" stroke="#86efac" strokeWidth={1} strokeDasharray="4 3" dot={false} />
        <Line type="monotone" dataKey="p5" name="悲観 5%" stroke="#dc2626" strokeWidth={1} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function HistogramChart({ data }: { data: MonteCarloResponse }) {
  const counts = data.histogram.counts;
  const edges = data.histogram.edges;
  const rows = counts.map((c, i) => ({
    center: Math.round(((edges[i] + edges[i + 1]) / 2) / 1e4),
    count: c,
  }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ top: 12, right: 20, bottom: 8, left: 16 }}>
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
        <Bar dataKey="count" name="回数" fill="#60a5fa" radius={[2, 2, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScatterChart({ data }: { data: PortfolioResponse }) {
  const frontierData = (data.frontier || []).map((p) => ({ vol: p.volatility, ret: p.expected_return }));
  const scatterData = (data.scatter || []).map((p) => ({ vol: p.volatility, ret: p.expected_return }));

  return (
    <ResponsiveContainer width="100%" height={360}>
      <RechartsScatterChart margin={{ top: 16, right: 20, bottom: 50, left: 24 }}>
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
          name="効率的フロンティア"
          data={frontierData}
          fill="#16a34a"
          line={{ stroke: "#16a34a", strokeWidth: 2 }}
        />
        <Scatter
          name="ランダム構成"
          data={scatterData}
          fill="#93c5fd"
        />
        <Scatter
          name="現在の構成"
          data={[{ vol: data.volatility, ret: data.expected_return }]}
          fill="#f59e0b"
        />
        <ReferenceLine
          x={data.volatility}
          stroke="#f59e0b"
          strokeDasharray="5 4"
        />
        <ReferenceLine
          y={data.expected_return}
          stroke="#f59e0b"
          strokeDasharray="5 4"
          label={{ value: "現在の構成", fill: "#f59e0b", fontSize: 12, position: "top" }}
        />
      </RechartsScatterChart>
    </ResponsiveContainer>
  );
}
