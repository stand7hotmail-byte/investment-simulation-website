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
const round1 = (v: number) => Math.round(v * 10) / 10;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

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
              <th style={{ width: "30%" }}>アセット</th>
              <th style={{ width: "20%", textAlign: "center" }}>重み %</th>
              <th style={{ width: "20%", textAlign: "center" }}>リターン %</th>
              <th style={{ width: "20%", textAlign: "center" }}>リスク %</th>
              <th style={{ width: "10%", textAlign: "center" }}></th>
            </tr>
          </thead>
          <tbody>
            {assets.map((a, i) => (
              <tr key={i}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span
                      className="dot"
                      style={{ background: PALETTE[i % PALETTE.length], flexShrink: 0 }}
                    />
                    <input
                      value={a.name}
                      onChange={(e) => set(i, { name: e.target.value })}
                      aria-label="アセット名"
                    />
                  </div>
                </td>
                <td>
                  <div style={{ position: "relative" }}>
                    <input
                      type="number"
                      value={a.weight}
                      min={0}
                      max={100}
                      step={0.1}
                      onChange={(e) =>
                        set(i, { weight: round1(clamp(num(e.target.value), 0, 100)) })
                      }
                      aria-label="重み"
                      style={{ paddingLeft: 6, paddingRight: 4, textAlign: "center", fontSize: "0.88rem" }}
                    />
                  </div>
                </td>
                <td>
                  <input
                    type="number"
                    value={round2(a.expectedReturn * 100)}
                    min={-50}
                    max={100}
                    step={0.1}
                    onChange={(e) =>
                      set(i, {
                        expectedReturn: clamp(num(e.target.value), -50, 100) / 100,
                      })
                    }
                    aria-label="期待リターン"
                    style={{ paddingLeft: 6, paddingRight: 4, textAlign: "center", fontSize: "0.88rem" }}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={round2(a.volatility * 100)}
                    min={0}
                    max={200}
                    step={0.1}
                    onChange={(e) =>
                      set(i, {
                        volatility: clamp(num(e.target.value), 0, 200) / 100,
                      })
                    }
                    aria-label="リスク"
                    style={{ paddingLeft: 6, paddingRight: 4, textAlign: "center", fontSize: "0.88rem" }}
                  />
                </td>
                <td style={{ textAlign: "center" }}>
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
