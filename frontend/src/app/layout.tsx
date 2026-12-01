import type { Metadata } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import { ADSENSE_CLIENT_ID } from "@/lib/adsense";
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
        <Script
          id="adsense"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
        <Analytics />
      </body>
    </html>
  );
}