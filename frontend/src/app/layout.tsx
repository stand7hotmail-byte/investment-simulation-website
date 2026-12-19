import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { AdSenseScript } from "@/components/AdSenseScript";
import "./globals.css";

export const metadata: Metadata = {
  title: "投資シミュレーション | ポートフォリオ資産推移・リスク分析",
  description:
    "株式・不動産・金・債券のポートフォリオについて、積立資産推移とリスク・リターンをシミュレーションします。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>
        {children}
        <AdSenseScript />
        <Analytics />
      </body>
    </html>
  );
}