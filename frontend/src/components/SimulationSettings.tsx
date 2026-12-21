"use client";

import { DEFAULT_STRATEGIES } from "@/lib/defaults";
import { formatYen } from "@/lib/format";
import { CommaNumberInput } from "@/components/CommaNumberInput";

export interface SimSettings {
  initialInvestment: number;
  monthlyContribution: number;
  withdrawalInitialAsset: number;
  monthlyWithdrawal: number;
  withdrawalYears: number;
  years: number;
  simulations: number;
  strategyId?: string;
  withdrawalType: "fixed" | "percentage";
  withdrawalPercentage: number;
}

interface Props {
  value: SimSettings;
  onChange: (v: SimSettings) => void;
  strategies?: { id: string; name: string }[];
  monteCarlo?: import("@/lib/types").MonteCarloResponse | null;
}

const num = (v: string, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export default function SimulationSettings({ value, onChange, strategies = [], monteCarlo }: Props) {
  const set = <K extends keyof SimSettings>(k: K, v: SimSettings[K]) =>
    onChange({ ...value, [k]: v });

  const availableStrategies =
    strategies.length > 0 ? strategies : DEFAULT_STRATEGIES;

  return (
    <>
      {/* Section 3: 積立シミュレーション条件 */}
      <section className="card" aria-label="積立シミュレーション条件">
        <header className="card-head">
          <h2>3. 積立シミュレーション条件</h2>
        </header>
        <div className="field-grid">
          <label>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>初期投資額（円）</span>
              <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                {formatYen(value.initialInvestment)}
              </span>
            </div>
            <CommaNumberInput
              min={0}
              value={value.initialInvestment}
              onChange={(val) => set("initialInvestment", val)}
              ariaLabel="初期投資額"
            />
          </label>
          <label>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>毎月の積立額（円）</span>
              <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                {formatYen(value.monthlyContribution)}
              </span>
            </div>
            <CommaNumberInput
              min={0}
              value={value.monthlyContribution}
              onChange={(val) => set("monthlyContribution", val)}
              ariaLabel="毎月の積立額"
            />
          </label>
          <label>
            <span>積立期間（年）</span>
            <input
              type="number"
              min={1}
              max={80}
              value={value.years}
              onChange={(e) =>
                set("years", Math.min(80, Math.max(1, num(e.target.value, 1))))
              }
            />
          </label>
          <label>
            <span>モンテカルロ回数</span>
            <CommaNumberInput
              min={100}
              max={20000}
              value={value.simulations}
              onChange={(val) => set("simulations", val)}
              ariaLabel="モンテカルロ試行回数"
            />
          </label>
          <label style={{ gridColumn: "1 / -1" }}>
            <span>投資配分戦略（自動最適化）</span>
            <select
              value={value.strategyId ?? ""}
              onChange={(e) => set("strategyId", e.target.value || undefined)}
              style={{
                fontWeight: value.strategyId ? 600 : "normal",
                color: value.strategyId ? "var(--accent)" : "inherit",
              }}
            >
              <option value="">カスタム（上記アセット構成の手動ウェイトを使用）</option>
              {availableStrategies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {value.strategyId && (
              <span
                style={{
                  display: "block",
                  fontSize: "0.78rem",
                  color: "var(--accent)",
                  marginTop: 6,
                  lineHeight: 1.4,
                }}
              >
                <strong>
                  {availableStrategies.find((s) => s.id === value.strategyId)?.name}:
                </strong>{" "}
                {
                  (availableStrategies.find((s) => s.id === value.strategyId) as {
                    description?: string;
                  })?.description ?? "最適化した配分でシミュレーションを実行します。"
                }
              </span>
            )}
          </label>
        </div>
        <div className="quick-row" style={{ marginTop: 14 }}>
          <span style={{ fontWeight: 600 }}>積立額クイック:</span>
          {[0, 30000, 50000, 100000, 200000].map((v) => (
            <button
              type="button"
              className="preset-btn"
              key={v}
              onClick={() => set("monthlyContribution", v)}
            >
              {v === 0 ? "0円" : `${v / 10000}万円`}
            </button>
          ))}
        </div>
        <div className="quick-row" style={{ marginTop: 8 }}>
          <span style={{ fontWeight: 600 }}>積立期間:</span>
          {[10, 20, 30, 40].map((v) => (
            <button
              type="button"
              className="preset-btn"
              key={v}
              onClick={() => set("years", v)}
            >
              {v}年
            </button>
          ))}
        </div>
      </section>

      {/* Section 4: 取り崩しシミュレーション条件 */}
      <section className="card" aria-label="取り崩しシミュレーション条件" style={{ marginTop: 16 }}>
        <header className="card-head">
          <h2>4. 取り崩しシミュレーション条件</h2>
        </header>
        <div className="field-grid">
          <label style={{ gridColumn: "1 / -1" }}>
            <span>初期取り崩し資産（円）</span>
            {monteCarlo && (
              <div className="quick-row" style={{ marginTop: 4, flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.75rem", color: "var(--muted)", marginRight: 8 }}>
                  将来資産シミュレーションの最終結果から選択：
                </span>
                {[monteCarlo.terminal.p5, monteCarlo.terminal.median, monteCarlo.terminal.p95].map(
                  (v) => (
                    <button
                      key={v}
                      type="button"
                      className="preset-btn"
                      style={{
                        fontSize: "0.78rem",
                        fontWeight:
                          value.withdrawalInitialAsset === v ? 600 : "normal",
                        border:
                          value.withdrawalInitialAsset === v
                            ? "1px solid var(--accent)"
                            : "1px solid var(--border)",
                        color:
                          value.withdrawalInitialAsset === v
                            ? "var(--accent)"
                            : "inherit",
                      }}
                      onClick={() => set("withdrawalInitialAsset", v)}
                    >
                      {v === monteCarlo.terminal.p5 ? "悲観値" : v === monteCarlo.terminal.median ? "中央値" : "楽観値"} （¥{formatYen(v)}）
                    </button>
                  )
                )}
              </div>
            )}
            <CommaNumberInput
              min={0}
              value={value.withdrawalInitialAsset}
              onChange={(val) => set("withdrawalInitialAsset", val)}
              ariaLabel="初期取り崩し資産"
            />
          </label>
          <label style={{ gridColumn: "1 / -1" }}>
            <span>取り崩し方式</span>
            <select
              value={value.withdrawalType}
              onChange={(e) =>
                set("withdrawalType", e.target.value as SimSettings["withdrawalType"])
              }
            >
              <option value="fixed">毎月定額</option>
              <option value="percentage">定率（％）</option>
            </select>
          </label>
          {value.withdrawalType === "fixed" ? (
            <label>
              <span>毎月の取り崩し額（円）</span>
              <CommaNumberInput
                min={0}
                value={value.monthlyWithdrawal}
                onChange={(val) => set("monthlyWithdrawal", val)}
                ariaLabel="毎月の取り崩し額"
              />
            </label>
          ) : (
            <label>
              <span>毎月の取り崩し率（％）</span>
              <input
                type="number"
                step="0.1"
                min={0}
                max={100}
                value={value.withdrawalPercentage}
                onChange={(e) =>
                  set("withdrawalPercentage", Math.min(100, Math.max(0, num(e.target.value))))
                }
                aria-label="毎月の取り崩し率"
              />
            </label>
          )}
          <label>
            <span>取崩期間（年）</span>
            <input
              type="number"
              min={1}
              max={80}
              value={value.withdrawalYears}
              onChange={(e) =>
                set("withdrawalYears", Math.min(80, Math.max(1, num(e.target.value, 1))))
              }
            />
          </label>
        </div>
        <div className="quick-row" style={{ marginTop: 14 }}>
          <span style={{ fontWeight: 600 }}>取崩額クイック:</span>
          {[0, 50000, 100000, 150000, 200000].map((v) => (
            <button
              type="button"
              className="preset-btn"
              key={v}
              onClick={() => set("monthlyWithdrawal", v)}
            >
              {v === 0 ? "0円" : `${v / 10000}万円`}
            </button>
          ))}
        </div>
        <div className="quick-row" style={{ marginTop: 8 }}>
          <span style={{ fontWeight: 600 }}>取崩期間:</span>
          {[15, 20, 25, 30].map((v) => (
            <button
              type="button"
              className="preset-btn"
              key={v}
              onClick={() => set("withdrawalYears", v)}
            >
              {v}年
            </button>
          ))}
        </div>
      </section>
    </>
  );
}