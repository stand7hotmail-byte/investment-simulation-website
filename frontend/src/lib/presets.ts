import type { Asset } from "./types";
import { DEFAULT_ASSETS } from "./defaults";

export function getEqualWeights(assets: Asset[]): Asset[] {
  if (assets.length === 0) return [];
  const equalWeight = Math.round((100 / assets.length) * 10) / 10;
  return assets.map((a, i) => {
    // 最後の要素で端数を調整して合計100にする
    const weight =
      i === assets.length - 1
        ? Math.round((100 - equalWeight * (assets.length - 1)) * 10) / 10
        : equalWeight;
    return { ...a, weight };
  });
}

export function getStocksOnlyWeights(assets: Asset[]): Asset[] {
  const stockKeywords = ["株式", "株", "equity", "stock", "acwi", "s&p"];
  const stockIndices = assets
    .map((a, i) => (stockKeywords.some((k) => a.name.toLowerCase().includes(k)) ? i : -1))
    .filter((i) => i !== -1);

  if (stockIndices.length === 0) {
    return getEqualWeights(assets);
  }

  const weightPerStock = Math.round((100 / stockIndices.length) * 10) / 10;
  return assets.map((a, i) => {
    if (!stockIndices.includes(i)) {
      return { ...a, weight: 0 };
    }
    const isLastStock = i === stockIndices[stockIndices.length - 1];
    const weight = isLastStock
      ? Math.round((100 - weightPerStock * (stockIndices.length - 1)) * 10) / 10
      : weightPerStock;
    return { ...a, weight };
  });
}

export function getRiskParityWeights(assets: Asset[]): Asset[] {
  if (assets.length === 0) return [];
  const invVols = assets.map((a) => 1 / Math.max(a.volatility, 1e-4));
  const sumInv = invVols.reduce((s, v) => s + v, 0);

  let allocated = 0;
  return assets.map((a, i) => {
    if (i === assets.length - 1) {
      const weight = Math.round((100 - allocated) * 10) / 10;
      return { ...a, weight };
    }
    const raw = (invVols[i] / sumInv) * 100;
    const weight = Math.round(raw * 10) / 10;
    allocated += weight;
    return { ...a, weight };
  });
}

export function resetToDefaults(): Asset[] {
  return DEFAULT_ASSETS.map((a) => ({ ...a }));
}
