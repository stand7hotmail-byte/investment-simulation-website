import type { Metadata } from "next";
import Link from "next/link";
import { getAllColumns } from "@/lib/columns";

export const metadata: Metadata = {
  title: "投資コラム一覧 | ポートフォリオ・資産運用の基礎知識",
  description:
    "分散投資、相関係数、アセットアロケーションの考え方など、投資シミュレーションをより深く活用するための解説記事です。",
};

export default function ColumnsPage() {
  const columns = getAllColumns();

  return (
    <main className="page">
      <nav style={{ marginBottom: "20px", fontSize: "0.85rem", color: "var(--muted)" }}>
        <Link href="/" style={{ color: "var(--accent)", textDecoration: "none" }}>
          ← シミュレーターに戻る
        </Link>
      </nav>

      <header className="hero">
        <h1>投資コラム</h1>
        <p>
          資産運用の理論やポートフォリオの組み方、シミュレーション結果の見方を解説します。
        </p>
      </header>

      {columns.length === 0 ? (
        <div className="card">
          <p style={{ color: "var(--muted)" }}>現在準備中の記事はありません。</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {columns.map((col) => (
            <article key={col.slug} className="card" style={{ marginBottom: 0 }}>
              <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{col.date}</span>
              <h2 style={{ fontSize: "1.25rem", margin: "6px 0 8px" }}>
                <Link
                  href={`/columns/${col.slug}`}
                  style={{ color: "var(--text)", textDecoration: "none" }}
                >
                  {col.title}
                </Link>
              </h2>
              <p style={{ margin: "0 0 12px", color: "var(--muted)", fontSize: "0.95rem" }}>
                {col.description}
              </p>
              <Link
                href={`/columns/${col.slug}`}
                style={{
                  color: "var(--accent)",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                記事を読む →
              </Link>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
