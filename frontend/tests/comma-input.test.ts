import { describe, it, expect } from "vitest";
import { formatNumber, parseCommaNumber } from "../src/lib/format";

describe("Comma input formatting logic", () => {
  it("formats user raw digits into comma separated string", () => {
    const input = "1000000";
    const parsed = parseCommaNumber(input, 0);
    expect(parsed).toBe(1000000);
    expect(formatNumber(parsed)).toBe("1,000,000");
  });

  it("handles input already containing commas", () => {
    const input = "1,000,000";
    const parsed = parseCommaNumber(input, 0);
    expect(parsed).toBe(1000000);
  });

  it("filters non-digit characters correctly", () => {
    const raw = "100,000abc";
    const cleaned = raw.replace(/[^\d]/g, "");
    expect(cleaned).toBe("100000");
    const parsed = parseCommaNumber(cleaned, 0);
    expect(parsed).toBe(100000);
    expect(formatNumber(parsed)).toBe("100,000");
  });
});
