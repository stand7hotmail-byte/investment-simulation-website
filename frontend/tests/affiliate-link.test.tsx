import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AffiliateLink } from "../src/components/AffiliateLink";

const entry = { id: "test", label: "テスト証券", href: "https://example.com", description: "テスト" };

describe("AffiliateLink", () => {
  it("PR表記とrel=sponsoredで描画する", () => {
    const html = renderToString(<AffiliateLink entry={entry} />);
    expect(html).toContain("PR");
    expect(html).toContain("テスト証券");
    expect(html).toContain('rel="sponsored');
    expect(html).toContain('href="https://example.com"');
  });
});