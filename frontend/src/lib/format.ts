const fmt = (v: number, digits = 1) =>
  `${(v * 100).toFixed(digits)}%`;

export function formatPercent(v: number, digits = 1) {
  return fmt(v, digits);
}

export function formatNumber(v: number): string {
  if (!Number.isFinite(v)) return "0";
  return Math.round(v).toLocaleString("ja-JP");
}

export function parseCommaNumber(v: string, fallback = 0): number {
  if (!v) return fallback;
  const clean = v.replace(/,/g, "").trim();
  const n = Number(clean);
  return Number.isFinite(n) ? n : fallback;
}

export function formatYen(v: number) {
  const abs = Math.abs(v);
  if (abs >= 1e8) {
    const oku = v / 1e8;
    return `${oku.toFixed(2)}億円`;
  }
  if (abs >= 1e4) {
    const man = Math.round(v / 1e4);
    return `${man.toLocaleString("ja-JP")}万円`;
  }
  return `${Math.round(v).toLocaleString("ja-JP")}円`;
}

export function formatAxisYen(v: number) {
  const abs = Math.abs(v);
  if (abs >= 1e8) return `${(v / 1e8).toFixed(1)}億`;
  if (abs >= 1e4) return `${Math.round(v / 1e4).toLocaleString("ja-JP")}万`;
  return `${Math.round(v).toLocaleString("ja-JP")}`;
}
