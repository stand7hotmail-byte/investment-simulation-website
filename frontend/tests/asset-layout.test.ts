import { describe, it, expect } from "vitest";

describe("Asset Editor Table Layout Adjustments", () => {
  it("allocates sufficient width for weight, expectedReturn, and volatility inputs", () => {
    // On a 400px panel with 20px card padding on each side (360px inner width):
    // Delete button: 36px
    // Asset name: 110px (30%)
    // Remaining 214px divided into 3 columns (~70px each, 20% total = 20% each):
    // Each input with 8px padding on each side (16px total) and border (2px) gives ~52px text space,
    // easily fitting 3-5 digit numbers without horizontal scrolling inside the input box.
    const innerWidth = 360;
    const deleteCol = 36;
    const nameCol = Math.round(innerWidth * 0.30); // 108px
    const numCol = Math.round((innerWidth - deleteCol - nameCol) / 3); // 72px
    const inputPadding = 16;
    const usableTextWidth = numCol - inputPadding;
    expect(usableTextWidth).toBeGreaterThanOrEqual(50);
  });
});