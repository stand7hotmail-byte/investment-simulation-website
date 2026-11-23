"use client";

import { PALETTE } from "@/lib/defaults";
import {
  getEqualWeights,
  getStocksOnlyWeights,
  getRiskParityWeights,
  resetToDefaults,
} from "@/lib/presets";
import type { Asset } from "@/lib/types";

interface Props {
  assets: Asset[];
  onChange: (assets: Asset[]) => void;
}

const num = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (v: number) => Math.round(v * 100) / 100;

export default function AssetEditor({ assets, onChange }: Props) {
  const totalWeight = assets.reduce((s, a) => s + a.weight, 0);
  const set = (i: number, patch: Partial<Asset>) =>
    onChange(assets.map((a, j) => (i === j ? { ...a, ...patch } : a)));

  return (
    <section className="card" aria-label="アセット構成">
      <header className="card-head">
        <h2>1. アセット構成</h2>
        <span
          className={`badge ${Math.abs(totalWeight - 100) < 0.1 ? "ok" : "warn"}`}
          aria-live="polite"
        >
          重みの合計: {totalWeight.toFixed(1)}%
        </span>
      </header>
      <p className="hint">
        配分比率（%）や前提リターン・リスクを調整できます。
      </p>

      <div className="preset-bar">
        <span style={{ fontSize: "0.8rem", color: "var(--muted)", marginRight: 4 }}>
          配分プリセット:
        </span>
        <button
          type="button"
          className="preset-btn"
          onClick={() => onChange(getEqualWeights(assets))}
        >
          均等配分
        </button>
        <button
          type="button"
          className="preset-btn"
          onClick={() => onChange(getRiskParityWeights(assets))}
          title="各資産のリスク（σ）の逆数に比例して配分します"
        >
          ⚖️ リスクパリティ
        </button>
        <button
          type="button"
          className="preset-btn"
          onClick={() => onChange(getStocksOnlyWeights(assets))}
        >
          株式重視 (100%)
        </button>
        <button
          type="button"
          className="preset-btn"
          onClick={() => onChange(resetToDefaults())}
        >
          初期値に戻す
        </button>
      </div>

      <div className="table-scroll">
        <table className="asset-table">
          <thead>
            <tr>
              <th style={{ width: "36%" }}>アセット</th>
              <th style={{ width: "20%" }}>重み %</th>
              <th style={{ width: "20%" }}>期待リターン %</th>
              <th style={{ width: "20%" }}>リスク %</th>
              <th style={{ width: "4%" }}></th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a, i) => (
              <tr key={i}>
                <td>
                  <span
                    className="dot"
                    style={{ background: PALETTE[i % PALETTE.length] }}
                  />
                  <input
                    value={a.name}
                    onChange={(e) => set(i, { name: e.target.value })}
                    aria-label="アセット名"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={a.weight}
                    min={0}
                    step={1}
                    onChange={(e) => set(i, { weight: num(e.target.value) })}
                    aria-label="重み"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={round2(a.expectedReturn * 100)}
                    step={0.1}
                    onChange={(e) =>
                      set(i, { expectedReturn: num(e.target.value) / 100 })
                    }
                    aria-label="期待リターン"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={round2(a.volatility * 100)}
                    step={0.1}
                    onChange={(e) =>
                      set(i, { volatility: num(e.target.value) / 100 })
                    }
                    aria-label="リスク"
                  />
                </td>
                <td>
                  <button
                    className="icon-btn"
                    disabled={assets.length <= 2}
                    onClick={() =>
                      onChange(assets.filter((_, j) => j !== i))
                    }
                    aria-label={`${a.name} を削除`}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        className="add-btn"
        onClick={() =>
          onChange([
            ...assets,
            {
              name: `アセット${assets.length + 1}`,
              weight: 10,
              expectedReturn: 0.05,
              volatility: 0.15,
            },
          ])
        }
      >
        + アセットを追加
      </button>
    </section>
  );
}
