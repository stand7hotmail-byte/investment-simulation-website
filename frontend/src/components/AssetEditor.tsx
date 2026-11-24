"use client";

import { PALETTE } from "@/lib/defaults";
import { resetToDefaults } from "@/lib/presets";
import type { Asset } from "@/lib/types";

interface Props {
  assets: Asset[];
  onChange: (assets: Asset[]) => void;
  onReset?: () => void;
  activeStrategyName?: string;
}

const num = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const round2 = (v: number) => Math.round(v * 100) / 100;

export default function AssetEditor({ assets, onChange, onReset, activeStrategyName }: Props) {
  const totalWeight = assets.reduce((s, a) => s + a.weight, 0);
  const set = (i: number, patch: Partial<Asset>) =>
    onChange(assets.map((a, j) => (i === j ? { ...a, ...patch } : a)));

  return (
    <section className="card" aria-label="アセット構成">
      <header className="card-head">
        <h2>1. アセット構成</h2>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {activeStrategyName && (
            <span
              className="badge"
              style={{
                background: "rgba(59, 130, 246, 0.1)",
                color: "var(--accent)",
                borderColor: "rgba(59, 130, 246, 0.3)",
              }}
            >
              戦略連動中: {activeStrategyName}
            </span>
          )}
          <span
            className={`badge ${Math.abs(totalWeight - 100) < 0.1 ? "ok" : "warn"}`}
            aria-live="polite"
          >
            重み合計: {totalWeight.toFixed(1)}%
          </span>
          <button
            type="button"
            className="preset-btn"
            onClick={() => {
              if (onReset) {
                onReset();
              } else {
                onChange(resetToDefaults());
              }
            }}
            title="デフォルトのアセット構成に戻します"
          >
            初期値に戻す
          </button>
        </div>
      </header>
      <p className="hint">
        配分比率（%）のスライダーを動かすと「手動設定」になります。自動最適化する場合は下の「投資配分戦略」で戦略を選択してください。
      </p>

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
