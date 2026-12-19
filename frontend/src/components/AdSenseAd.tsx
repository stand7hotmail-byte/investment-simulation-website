"use client";

import { useState, useEffect } from "react";
import { ADSENSE_CLIENT_ID, hasAdConsent } from "@/lib/adsense";

export function AdSenseAd({ slot }: { slot: string }) {
  const [consented, setConsented] = useState<boolean | null>(null);

  useEffect(() => {
    setConsented(hasAdConsent());
  }, []);

  if (!consented) return null;

  return (
    <div
      data-testid="adsense-ad"
      className="ad-unit"
      data-ad-client={ADSENSE_CLIENT_ID}
      data-ad-slot={slot}
      style={{ margin: "24px 0", minHeight: "280px" }}
    />
  );
}