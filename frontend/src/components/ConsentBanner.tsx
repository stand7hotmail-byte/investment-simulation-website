"use client";

import { useState, useEffect } from "react";
import { hasAdConsent } from "@/lib/adsense";

export function ConsentBanner({ onConsent }: { onConsent: () => void }) {
  const [consented, setConsented] = useState<boolean | null>(null);

  useEffect(() => {
    setConsented(hasAdConsent());
  }, []);

  if (consented === true) return null;

  return (
    <footer
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        background: "#fff",
        borderTop: "1px solid #ccc",
        padding: "12px 16px",
        fontSize: "0.85rem",
        color: "#333",
        zIndex: 9999,
        boxSizing: "border-box",
      }}
    >
      <p style={{ margin: "0 0 8px 0", fontSize: "0.8rem" }}>
        このサイトでは広告配信（Google AdSense）を利用しています。Cookie を使用する場合があります。
      </p>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem("adsenseConsent", "true");
          setConsented(true);
          onConsent();
        }}
        style={{
          background: "#000",
          color: "#fff",
          border: "none",
          padding: "8px 16px",
          borderRadius: "4px",
          cursor: "pointer",
          fontSize: "0.9rem",
        }}
      >
        同意する
      </button>
      <a
        href="/privacy"
        style={{
          display: "block",
          marginTop: "8px",
          fontSize: "0.8rem",
          color: "#0066cc",
          textDecoration: "underline",
        }}
      >
        プライバシーポリシーを見る
      </a>
    </footer>
  );
}
