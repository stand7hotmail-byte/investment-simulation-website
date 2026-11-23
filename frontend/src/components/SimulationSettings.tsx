"use client";

export interface SimSettings {
  initialInvestment: number;
  monthlyContribution: number;
  years: number;
  simulations: number;
  strategyId?: string;
}

interface Props {
  value: SimSettings;
  onChange: (v: SimSettings) => void;
  strategies?: { id: string; name: string }[];
}

const num = (v: string, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

export default function SimulationSettings({ value, onChange, strategies = [] }: Props) {
  const set = <K extends keyof SimSettings>(k: K, v: SimSettings[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <section className="card" aria-label="積立条件設定">
      <header className="card-head">
        <h2>3. 積立シミュレーション条件</h2>
      </header>
      <div className="field-grid">
        <label>
          <span>初期投資額（円）</span>
          <input
            type="number"
            min={0}
            step={100000}
            value={value.initialInvestment}
            onChange={(e) =>
              set("initialInvestment", Math.max(0, num(e.target.value)))
            }
          />
        </label>
        <label>
          <span>毎月の積立額（円）</span>
          <input
            type="number"
            min={0}
            step={10000}
            value={value.monthlyContribution}
            onChange={(e) =>
              set("monthlyContribution", Math.max(0, num(e.target.value)))
            }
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
          <input
            type="number"
            min={100}
            max={20000}
            step={500}
            value={value.simulations}
            onChange={(e) =>
              set("simulations", Math.min(20000, Math.max(100, num(e.target.value, 2000))))
            }
          />
        </label>
        {strategies.length > 0 && (
          <label>
            <span>投資戦略</span>
            <select
              value={value.strategyId ?? ""}
              onChange={(e) => set("strategyId", e.target.value || undefined)}
            >
              <option value="">カスタム（手動ウェイト）</option>
              {strategies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}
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
  );
}
