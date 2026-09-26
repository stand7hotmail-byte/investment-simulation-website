const fmt = (v: number, digits = 1) =>
  `${(v * 100).toFixed(digits)}%`;

const yen = (v: number) => `${Math.round(v).toLocaleString("ja-JP")}円`;

export function formatPercent(v: number, digits = 1) {
  return fmt(v, digits);
}

export function formatYen(v: number) {
  if (Math.abs(v) >= 1e8) return `${(v / 1e8).toFixed(2)}億円`;
  if (Math.abs(v) >= 1e4) return `${(v / 1e4).toFixed(1)}万円`;
  return yen(v);
}

export function formatAxisYen(v: number) {
  if (Math.abs(v) >= 1e8) return `${(v / 1e8).toFixed(1)}億`;
  if (Math.abs(v) >= 1e4) return `${Math.round(v / 1e4)}万`;
  return `${Math.round(v)}`;
}
