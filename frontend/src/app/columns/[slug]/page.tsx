import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllColumns, getColumnBySlug } from "@/lib/columns";
import ColumnChart, { type ColumnChartVariant } from "@/components/ColumnChart";

// slug → データ連動グラフの種別。実データが無い概念コラムは含めない（静的SVG維持）。
const CHART_VARIANTS: Record<
  string,
  { variant: ColumnChartVariant; tickers?: string[]; portfolioSharpe?: number }
> = {
  "risk-contribution": { variant: "risk-contribution" },
  "efficient-frontier": { variant: "scatter" },
  "dividend-vs-growth": { variant: "assets", tickers: ["VYM", "SPY", "VNQ"] },
  "correlation-and-diversification": { variant: "heatmap" },
  "sharpe-ratio-basics": { variant: "sharpe", tickers: ["SPY", "BND", "GLD", "VNQ"] },
  "max-drawdown-and-risk": { variant: "historical", tickers: ["SPY", "BND"] },
  "all-country-vs-sp500": { variant: "historical", tickers: ["VT", "SPY"] },
  "gold-in-portfolio": { variant: "assets", tickers: ["GLD", "SPY", "BND"] },
  "reit-vs-stock-bond": { variant: "radar", tickers: ["VNQ", "SPY", "IEF"] },
  "bond-usefulness": { variant: "assets", tickers: ["IEF", "SPY", "GLD"] },
  "reit-in-portfolio": { variant: "assets", tickers: ["VNQ", "VNQI", "SPY", "GLD"] },
  "max-sharpe-vs-sp500": {
    variant: "sharpe",
    tickers: ["BND", "VWOB", "VYM", "BTC", "GLD", "SPY"],
    portfolioSharpe: 0.738,
  },
};

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const columns = getAllColumns();
  return columns.map((col) => ({
    slug: col.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const col = await getColumnBySlug(slug);
  if (!col) return {};

  return {
    title: `${col.title} | 投資ポートフォリオ コラム`,
    description: col.description,
    openGraph: {
      title: col.title,
      description: col.description,
      type: "article",
    },
  };
}

export default async function ColumnDetailPage({ params }: Props) {
  const { slug } = await params;
  const col = await getColumnBySlug(slug);

  if (!col) {
    notFound();
  }

  return (
    <main className="page" style={{ maxWidth: "800px" }}>
      <nav style={{ marginBottom: "20px", fontSize: "0.85rem", color: "var(--muted)" }}>
        <Link href="/" style={{ color: "var(--accent)", textDecoration: "none" }}>
          シミュレーター
        </Link>
        {" > "}
        <Link href="/columns" style={{ color: "var(--accent)", textDecoration: "none" }}>
          コラム一覧
        </Link>
      </nav>

      <article className="card" style={{ padding: "32px 24px" }}>
        <header style={{ marginBottom: "24px", borderBottom: "1px solid var(--border)", paddingBottom: "16px" }}>
          <time style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{col.date}</time>
          <h1 style={{ fontSize: "1.7rem", lineHeight: 1.35, margin: "8px 0 12px" }}>
            {col.title}
          </h1>
          {col.description && (
            <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.95rem" }}>
              {col.description}
            </p>
          )}
        </header>

        {CHART_VARIANTS[slug] && (
          <ColumnChart
            variant={CHART_VARIANTS[slug].variant}
            tickers={CHART_VARIANTS[slug].tickers}
            portfolioSharpe={CHART_VARIANTS[slug].portfolioSharpe}
          />
        )}

        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: col.contentHtml || "" }}
        />

        <div
          style={{
            marginTop: "40px",
            padding: "20px",
            background: "var(--bg)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: "1.1rem", margin: "0 0 8px" }}>
            自分の資産配分で計算してみませんか？
          </h2>
          <p style={{ margin: "0 0 16px", fontSize: "0.9rem", color: "var(--muted)" }}>
            実際の相関データとモンテカルロ法で、将来推移やリスクを検証できます。
          </p>
          <Link
            href="/"
            style={{
              display: "inline-block",
              padding: "10px 20px",
              background: "var(--accent)",
              color: "#fff",
              borderRadius: "6px",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "0.95rem",
            }}
          >
            シミュレーターを使ってみる
          </Link>
        </div>
      </article>
    </main>
  );
}
