import { describe, it, expect } from "vitest";
import { formatNumber, parseCommaNumber, formatYen, formatAxisYen } from "../src/lib/format";

describe("Number and Currency Formatting with Commas", () => {
  it("formatNumber formats integers with thousand separators", () => {
    expect(formatNumber(1000)).toBe("1,000");
    expect(formatNumber(1000000)).toBe("1,000,000");
    expect(formatNumber(50000)).toBe("50,000");
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(-25000)).toBe("-25,000");
  });

  it("parseCommaNumber correctly extracts numbers from strings with commas", () => {
    expect(parseCommaNumber("1,000,000")).toBe(1000000);
    expect(parseCommaNumber("50,000")).toBe(50000);
    expect(parseCommaNumber("abc", 100)).toBe(100);
    expect(parseCommaNumber("", 0)).toBe(0);
  });

  it("formatYen formats large amounts with comma-separated units", () => {
    expect(formatYen(125000000)).toBe("1.25億円");
    expect(formatYen(12000000)).toBe("1,200万円");
    expect(formatYen(50000)).toBe("5万円");
    expect(formatYen(1500)).toBe("1,500円");
  });

  it("formatAxisYen formats axis numbers with thousand separators", () => {
    expect(formatAxisYen(120000000)).toBe("1.2億");
    expect(formatAxisYen(12000000)).toBe("1,200万");
    expect(formatAxisYen(50000)).toBe("5万");
    expect(formatAxisYen(1200)).toBe("1,200");
  });
});
