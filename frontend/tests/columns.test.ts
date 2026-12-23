import { describe, test, expect } from "vitest";
import fs from "fs";
import path from "path";
import { getAllColumns, getColumnBySlug } from "../src/lib/columns";

describe("columns content integrity", () => {
  test("getAllColumns returns all columns with valid metadata", () => {
    const columns = getAllColumns();
    expect(columns.length).toBeGreaterThanOrEqual(6);

    for (const col of columns) {
      expect(col.slug).toBeTruthy();
      expect(col.title).toBeTruthy();
      expect(col.title).not.toBe(col.slug); // should have real title
      expect(col.description).toBeTruthy();
      expect(col.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test("all columns can be fetched by slug with HTML content and existing images", async () => {
    const columns = getAllColumns();

    for (const col of columns) {
      const full = await getColumnBySlug(col.slug);
      expect(full).not.toBeNull();
      expect(full?.contentHtml).toBeTruthy();

      // Find all image sources in contentHtml: /images/...
      const imgRegex = /src="(\/images\/[^"]+)"/g;
      let match;
      while ((match = imgRegex.exec(full?.contentHtml || "")) !== null) {
        const imagePath = match[1];
        // Remove leading / and check in frontend/public
        const localPath = path.join(process.cwd(), "public", imagePath.replace(/^\//, ""));
        expect(
          fs.existsSync(localPath),
          `Referenced image does not exist: ${imagePath} in column ${col.slug}`
        ).toBe(true);
      }
    }
  });

  test("includes the 5 new expected columns", () => {
    const columns = getAllColumns();
    const slugs = columns.map((c) => c.slug);
    const expectedNewSlugs = [
      "rebalancing-benefits",
      "sharpe-ratio-basics",
      "max-drawdown-and-risk",
      "all-country-vs-sp500",
      "gold-in-portfolio",
      "max-sharpe-vs-sp500",
      "sequence-of-returns-risk",
    ];

    for (const slug of expectedNewSlugs) {
      expect(slugs).toContain(slug);
    }
  });
});
