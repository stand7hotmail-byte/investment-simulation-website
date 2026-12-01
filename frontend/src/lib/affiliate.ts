export type AffiliateEntry = {
  id: string;
  label: string;
  href: string;
  description: string;
};

// ASP 取得後にエントリを追加する。空の間は UI に何も表示しない。
export const AFFILIATE_ENTRIES: AffiliateEntry[] = [];