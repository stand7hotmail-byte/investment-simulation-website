import type { Metadata } from "next";
import Script from "next/script";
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
      <head>
        <Script
          id="adsense-verify"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9630070228092061"
          strategy="beforeInteractive"
          crossOrigin="anonymous"
        />
        <meta name="google-adsense-account" content="ca-pub-9630070228092061" />
      </head>
      <body>
        {children}
        <AdSenseScript />
        <Analytics />
      </body>
    </html>
  );
}