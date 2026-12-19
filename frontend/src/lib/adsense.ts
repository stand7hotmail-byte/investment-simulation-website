// AdSense 発行ID。
export const ADSENSE_CLIENT_ID = "ca-pub-9630070228092061";

/** 同意フラグが localStorage にあるか判定（サーバー側でも安全に呼べるようガード） */
export function hasAdConsent(): boolean {
  if (typeof localStorage === "undefined") return false;
  return localStorage.getItem("adsenseConsent") === "true";
}