"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { ADSENSE_CLIENT_ID } from "@/lib/adsense";

export function AdSenseScript() {
  const [consented, setConsented] = useState<boolean | null>(null);

  useEffect(() => {
    setConsented(localStorage.getItem("adsenseConsent") === "true");
  }, []);

  if (consented !== true) return null;

  return (
    <Script
      id="adsense"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}