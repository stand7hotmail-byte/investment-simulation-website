"use client";

interface Props {
  matrix: number[][];
  names: string[];
  onChange: (matrix: number[][]) => void;
}

export default function CorrelationMatrix({ matrix, names, onChange }: Props) {
  const set = (i: number, j: number, v: number) => {
    const next = matrix.map((r) => [...r]);
    next[i][j] = v;
    next[j][i] = v;
    onChange(next);
  };

  return (
    <details className="collapsible-card" aria-label="相関行列編集">
      <summary className="collapsible-summary">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: "1rem" }}>2. アセット間の相関係数（詳細設定）</span>
          <span className="badge" style={{ fontSize: "0.72rem", padding: "2px 8px" }}>
            開いて編集
          </span>
        </div>
        <span className="collapsible-icon" aria-hidden="true">
          ▼
        </span>
      </summary>
      <div className="collapsible-body">
        <p className="hint" style={{ marginTop: 12 }}>
          実市場データの月次収益から計算した値です。
          対角成分は常に 1、上三角の値を変更すると下三角も同期します。
        </p>
        <div className="table-scroll">
          <table className="corr-table">
            <thead>
              <tr>
                <th />
                {names.map((nm, i) => (
                  <th key={i}>{nm}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {names.map((_, i) => (
                <tr key={i}>
                  <th>{names[i]}</th>
                  {names.map((__, j) => {
                    const row = matrix[i] || [];
                    const val = row[j] ?? (i === j ? 1 : 0);
                    return (
                      <td key={j}>
                        {i === j ? (
                          <span className="corr-fixed">1.00</span>
                        ) : (
                          <input
                            type="number"
                            value={val}
                            min={-1}
                            max={1}
                            step={0.05}
                            onChange={(e) => {
                              const v = Math.max(
                                -1,
                                Math.min(1, Number(e.target.value) || 0)
                              );
                              set(i, j, v);
                            }}
                            aria-label={`${names[i]} と ${names[j]} の相関`}
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}
