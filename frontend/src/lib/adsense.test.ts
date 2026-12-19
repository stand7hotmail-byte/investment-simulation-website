import { describe, it, expect, beforeEach } from "vitest";
import { hasAdConsent } from "./adsense";

describe("hasAdConsent", () => {
  beforeEach(() => {
    // Mock localStorage
    Object.defineProperty(global, "localStorage", {
      value: {
        getItem: (key) => {
          if (key === "adsenseConsent") {
            return "true";
          }
          return null;
        },
      },
      writable: true,
    });
  });

  it("returns true when consent is given", () => {
    expect(hasAdConsent()).toBe(true);
  });

  it("returns false when consent is not given", () => {
    Object.defineProperty(global, "localStorage", {
      value: {
        getItem: (key) => {
          if (key === "adsenseConsent") {
            return "false";
          }
          return null;
        },
      },
      writable: true,
    });
    
    expect(hasAdConsent()).toBe(false);
  });

  it("returns false when localStorage is not available", () => {
    Object.defineProperty(global, "localStorage", {
      value: undefined,
      writable: true,
    });
    
    expect(hasAdConsent()).toBe(false);
  });
});
