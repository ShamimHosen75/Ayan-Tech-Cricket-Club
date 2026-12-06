import { expect, test } from "@playwright/test";

const PAGES = [
  "http://localhost:3100/",
  "http://localhost:3100/matches",
  "http://localhost:3100/matches/results",
  "http://localhost:3100/matches/2026-12-13-northfield-cc",
  "http://localhost:3100/matches/2026-11-29-riverside-cc",
  "http://localhost:3100/squad",
  "http://localhost:3100/squad/rafi-ahmed",
  "http://localhost:3100/news",
  "http://localhost:3100/news/six-run-win-over-riverside",
  "http://localhost:3100/about",
  "http://localhost:3100/join",
  "http://localhost:3101/",
  "http://localhost:3102/",
  "http://localhost:3102/squad",
];
const WIDTHS = [360, 390, 768, 1024, 1440];

for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const url of PAGES) {
      await page.goto(url);
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        const wide = [...document.querySelectorAll("body *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.right > doc.clientWidth + 1 && getComputedStyle(el).position !== "fixed" && !el.closest(".seam, .table-wrap, .hp, .gallery, .team-cards");
          })
          .slice(0, 3)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
        return { scroll: doc.scrollWidth, client: doc.clientWidth, wide };
      });
      expect(overflow.scroll, `${url} scrollWidth`).toBeLessThanOrEqual(overflow.client);
      expect(overflow.wide, `${url} elements past the right edge`).toEqual([]);
    }
  });
}
