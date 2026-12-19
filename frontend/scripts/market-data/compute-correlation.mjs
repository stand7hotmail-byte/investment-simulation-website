// compute-correlation.mjs — Pearson on common month-end window
export function monthEndCloses(rows) {
  const byMonth = new Map();
  for (const r of rows) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(r.date);
    if (!m) throw new Error(`bad date: ${r.date}`);
    const ym = `${m[3]}-${m[1]}`;
    const close = Number(r.close);
    if (!Number.isFinite(close) || close <= 0) continue;
    if (!byMonth.has(ym)) byMonth.set(ym, close);
  }
  return byMonth;
}

export function logReturns(closes) {
  const months = [...closes.keys()].sort();
  const rets = new Map();
  for (let i = 1; i < months.length; i++) {
    const a = closes.get(months[i - 1]);
    const b = closes.get(months[i]);
    if (a > 0 && b > 0) rets.set(months[i], Math.log(b / a));
  }
  return rets;
}

export function pearson(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  const d = Math.sqrt(sxx * syy);
  return d === 0 ? 0 : sxy / d;
}

export function commonMonths(series) {
  let common = null;
  for (const r of series.values()) {
    const keys = new Set(r.keys());
    common = common === null ? keys : new Set([...common].filter((k) => keys.has(k)));
  }
  return [...common].sort();
}

export function buildCorrelationMatrix(series) {
  const keys = [...series.keys()];
  if (!keys.length) throw new Error("no series to correlate");
  const months = commonMonths(series);
  if (months.length < 36) {
    throw new Error(`overlap too short: ${months.length} months`);
  }
  const matrix = keys.map((_, i) =>
    keys.map((__, j) => {
      if (i === j) return 1;
      const xs = months.map((k) => series.get(keys[i]).get(k));
      const ys = months.map((k) => series.get(keys[j]).get(k));
      return Number(pearson(xs, ys).toFixed(3));
    })
  );
  return { matrix, months };
}