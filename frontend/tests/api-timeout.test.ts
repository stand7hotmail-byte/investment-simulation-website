import { describe, it, expect } from "vitest";
import { REQUEST_TIMEOUT_MS } from "../src/lib/api";

describe("API request timeout", () => {
  it("accommodates Render free-tier cold start (>= 60s)", () => {
    // Render 無料枠のコールドスタートが 30s を超えると結果が表示されなくなるため、
    // タイムアウトは 60 秒以上を維持する（回帰防止）。
    expect(REQUEST_TIMEOUT_MS).toBeGreaterThanOrEqual(60_000);
  });
});