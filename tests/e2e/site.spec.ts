import { expect, test } from "@playwright/test";

const SAMPLE = "http://localhost:3100";
const LATER = "http://localhost:3101";
const EMPTY = "http://localhost:3102";

test.describe("home page (sample content, 6 Dec 2026)", () => {
  test("shows the next fixture and latest result", async ({ page }) => {
    await page.goto(SAMPLE);
    const fx = page.getByRole("region", { name: "Next fixture" });
    await expect(fx).toContainText("Northfield CC");
    await expect(fx).toContainText("Sun 13 Dec 2026");
    await expect(fx).toContainText("2:30 PM");
    await expect(fx).toContainText("Dhaka time (UTC+6)");
    await expect(page.locator(".home-about").getByRole("region", { name: "Next fixture" })).toBeVisible();
    await expect(page.getByText("Ayan Tech won by 6 runs").first()).toBeVisible();
    await expect(page.getByText("164/7").first()).toBeVisible();
  });

  test("journey: home to next match details", async ({ page }) => {
    await page.goto(SAMPLE);
    await page.getByRole("link", { name: "Match details" }).click();
    await expect(page).toHaveURL(/\/matches\/2026-12-13-northfield-cc$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ayan Tech v Northfield CC");
    await expect(page.getByText("Scheduled").first()).toBeVisible();
    await expect(page.getByRole("table")).toHaveCount(0);
  });

  test("journey: home to latest result scorecard", async ({ page }) => {
    await page.goto(SAMPLE);
    await page.getByRole("link", { name: /Full scorecard/ }).first().click();
    await expect(page).toHaveURL(/\/matches\/2026-11-29-riverside-cc$/);
    await expect(page.getByRole("table", { name: "Ayan Tech batting" })).toBeVisible();
    await expect(page.getByText("15 (b 2, lb 4, w 8, nb 1)")).toBeVisible();
    // Switch innings with the keyboard.
    await page.getByRole("tab", { name: "Ayan Tech" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Riverside CC" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("table", { name: "Riverside CC batting" })).toBeVisible();
  });

  test("journey: home to membership inquiry", async ({ page }) => {
    await page.goto(SAMPLE);
    await page.getByRole("banner").getByRole("link", { name: "Join the Club" }).click();
    await expect(page).toHaveURL(/\/join$/);
    await expect(page.getByLabel("Your name")).toBeVisible();
  });
});

test.describe("home sections", () => {
  test("about, 3D stage, team, gallery and history appear in order", async ({ page }) => {
    await page.goto(SAMPLE);
    const ids = ["about-heading", "stage-heading", "squad-heading", "gallery-heading", "history-heading", "news-heading"];
    const tops: number[] = [];
    for (const id of ids) {
      const el = page.locator(`#${id}`);
      await expect(el).toBeVisible();
      tops.push((await el.boundingBox())!.y);
    }
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    await expect(page.getByRole("heading", { name: "Team management" })).toBeVisible();
    await expect(page.locator(".history-sec").getByText("Sample", { exact: true })).toBeVisible();
  });

  test("See all squad opens the squad page", async ({ page }) => {
    await page.goto(SAMPLE);
    await expect(page.locator(".team-cards .player")).toHaveCount(15);
    await page.locator(".role-counts").getByRole("link", { name: /Bowlers/ }).click();
    await expect(page).toHaveURL(/role=bowlers/);
    await page.goto(SAMPLE);
    await page.getByRole("link", { name: /See all squad/ }).click();
    await expect(page).toHaveURL(/\/squad$/);
  });

  test("3D stage keeps a static illustration until the scene loads", async ({ page }) => {
    await page.goto(SAMPLE);
    const view = page.locator(".stage-sec .stage3d-view");
    await expect(view.getByRole("img", { name: /cricket ball hits the stumps/ })).toBeAttached();
    await expect(page.locator(".home-hero .stage3d-view").getByRole("img", { name: /batter in navy and gold kit drives the ball/ })).toBeAttached();
    await expect(page.getByRole("heading", { name: "Hit the stumps" })).toBeVisible();
    await view.scrollIntoViewIfNeeded();
    // WebGL may be unavailable in CI; either way the stage must settle on a mode.
    await expect(view).toHaveAttribute("data-mode", /live|static/);
  });

  test("reduced motion waits for an explicit play", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(SAMPLE);
    const view = page.locator(".stage-sec .stage3d-view");
    await view.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await expect(view).toHaveAttribute("data-mode", "static");
    await ctx.close();
  });
});

test("home with no fixture scheduled features the latest result", async ({ page }) => {
  await page.goto(LATER);
  await expect(page.getByRole("region", { name: "Next fixture" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Latest result" })).toContainText("Ayan Tech won by 6 runs");
  await expect(page.getByText("No upcoming fixture is scheduled yet.")).toBeVisible();
});

test.describe("matches", () => {
  test("upcoming view shows scheduled and postponed matches with labels", async ({ page }) => {
    await page.goto(`${SAMPLE}/matches`);
    await expect(page.getByRole("link", { name: "Upcoming" })).toHaveAttribute("aria-current", "page");
    const cards = page.locator(".mcard");
    await expect(cards).toHaveCount(3);
    await expect(cards.nth(2)).toContainText("Postponed");
    await expect(cards.nth(2)).toContainText("New date to be confirmed");
    await expect(page.getByText("Live")).toHaveCount(0);
  });

  test("results view is shareable and shows cancelled and abandoned matches", async ({ page }) => {
    await page.goto(`${SAMPLE}/matches/results`);
    await expect(page.getByRole("link", { name: "Results" })).toHaveAttribute("aria-current", "page");
    await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
    await expect(page.getByText("Abandoned", { exact: true })).toBeVisible();
    await expect(page.getByText("Ayan Tech won by 6 wickets (8 balls remaining)")).toBeVisible();
    await expect(page.getByText("18.4 ov")).toBeVisible();
  });

  test("cancelled match detail has no scorecard", async ({ page }) => {
    await page.goto(`${SAMPLE}/matches/2026-11-15-northfield-cc`);
    await expect(page.getByText("Cancelled", { exact: true })).toBeVisible();
    await expect(page.getByText("Cancelled: Ground unavailable")).toBeVisible();
    await expect(page.getByRole("table")).toHaveCount(0);
  });
});

test.describe("squad", () => {
  test("role filters are URL-backed", async ({ page }) => {
    await page.goto(`${SAMPLE}/squad`);
    await expect(page.locator(".player")).toHaveCount(18);
    await page.getByRole("link", { name: "Bowlers" }).click();
    await expect(page).toHaveURL(/role=bowlers/);
    await expect(page.locator(".player")).toHaveCount(6);
    await expect(page.getByRole("link", { name: "Bowlers" })).toHaveAttribute("aria-current", "true");
  });

  test("player profile with a missing photo and optional fields", async ({ page }) => {
    await page.goto(`${SAMPLE}/squad/rafi-ahmed`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rafi");
    await expect(page.getByText("No photo yet")).toBeVisible();
    await expect(page.getByText("Right-hand bat")).toBeVisible();
    await page.goto(`${SAMPLE}/squad/sajid-karim`);
    await expect(page.getByText("More about Sajid will be added soon.")).toBeVisible();
    await expect(page.getByText("Batting")).toHaveCount(0);
  });
});

test("news index links to articles and back", async ({ page }) => {
  await page.goto(`${SAMPLE}/news`);
  await page.getByRole("link", { name: "Squad named for December fixtures" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Squad named for December fixtures");
  await page.getByRole("link", { name: "Back to news" }).click();
  await expect(page).toHaveURL(/\/news$/);
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("next fixture opponent and date are visible without scrolling", async ({ page }) => {
    await page.goto(SAMPLE);
    for (const text of ["Northfield CC", "Sun 13 Dec 2026"]) {
      const box = await page.locator(".home-hero-next").getByText(text).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y + box!.height).toBeLessThan(844);
    }
  });

  test("menu works with the keyboard", async ({ page }) => {
    await page.goto(SAMPLE);
    const btn = page.getByRole("button", { name: "Open menu" });
    await btn.focus();
    await page.keyboard.press("Enter");
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
    await page.getByRole("button", { name: "Open menu" }).click();
    await menu.getByRole("link", { name: "Squad" }).click();
    await expect(page).toHaveURL(/\/squad$/);
    await expect(menu).toHaveCount(0);
  });
});

test.describe("membership form", () => {
  test("validates on the server and stays honest in preview mode", async ({ page }) => {
    await page.goto(`${SAMPLE}/join`);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please check 3 fields below.")).toBeVisible();
    await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");

    await page.getByLabel("Your name").fill("Sample Name");
    await page.getByLabel("Phone").check();
    await page.getByLabel("Phone number").fill("123");
    await page.getByLabel("Message").fill("I played school cricket.");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Enter a phone number with 8 to 15 digits")).toBeVisible();
    await expect(page.getByLabel("Your name")).toHaveValue("Sample Name");

    await page.getByLabel("Phone number").fill("+880 1712 345678");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Preview only: your message was not sent.")).toBeVisible();
    await expect(page.getByText("Message received")).toHaveCount(0);
  });
});

test.describe("membership form with a delivery endpoint", () => {
  test.describe.configure({ mode: "serial" });

  test("sends once despite repeated clicks, then confirms", async ({ page, request }) => {
    await request.post("http://127.0.0.1:3109/reset");
    await page.goto(`${EMPTY}/join`);
    await page.getByLabel("Your name").fill("Sample Name");
    await page.getByLabel("Email address").fill("name@example.com");
    await page.getByLabel("Message").fill("I would like to join the Friday nets.");
    const button = page.getByRole("button", { name: "Send message" });
    await button.click();
    await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
    await page.getByRole("button", { name: "Sending…" }).click({ force: true }).catch(() => {});
    await expect(page.getByRole("heading", { name: "Message received" })).toBeVisible();
    const { count } = await (await request.get("http://127.0.0.1:3109/count")).json();
    expect(count).toBe(1);
  });

  test("shows a failure without losing the details", async ({ page }) => {
    await page.goto(`${EMPTY}/join`);
    await page.getByLabel("Your name").fill("Sample Name");
    await page.getByLabel("Email address").fill("name@example.com");
    await page.getByLabel("Message").fill("FAIL this delivery please");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Your message was not sent.")).toBeVisible();
    await expect(page.getByText("Message received")).toHaveCount(0);
    await expect(page.getByLabel("Message")).toHaveValue("FAIL this delivery please");
    await expect(page.getByRole("button", { name: "Try again" })).toBeEnabled();
  });
});

test.describe("empty content", () => {
  test("every page has an honest empty state", async ({ page }) => {
    await page.goto(EMPTY);
    await expect(page.getByRole("heading", { name: "Season fixtures coming soon" })).toBeVisible();
    await page.goto(`${EMPTY}/matches`);
    await expect(page.getByRole("heading", { name: "No upcoming fixtures" })).toBeVisible();
    await page.goto(`${EMPTY}/matches/results`);
    await expect(page.getByRole("heading", { name: "No results yet" })).toBeVisible();
    await page.goto(`${EMPTY}/squad`);
    await expect(page.getByRole("heading", { name: "Squad coming soon" })).toBeVisible();
    await page.goto(`${EMPTY}/news`);
    await expect(page.getByRole("heading", { name: "No news yet" })).toBeVisible();
    await page.goto(`${EMPTY}/about`);
    await expect(page.getByRole("heading", { name: "Our story is coming soon" })).toBeVisible();
    await expect(page.getByText("Preview: sample data")).toHaveCount(0);
    await page.goto(EMPTY);
    for (const id of ["squad-heading", "gallery-heading", "history-heading"]) await expect(page.locator(`#${id}`)).toHaveCount(0);
    await expect(page.locator("#stage-heading")).toBeVisible();
  });
});

test.describe("brand assets", () => {
  test("sitemap uses the live address", async ({ request }) => {
    const xml = await (await request.get(`${SAMPLE}/sitemap.xml`)).text();
    expect(xml).toContain("<loc>https://ayantech-cricket.vercel.app/matches</loc>");
    expect(xml).not.toContain("localhost");
  });

  test("icons and sharing image are served", async ({ request }) => {
    for (const path of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/opengraph-image.png", "/sitemap.xml", "/robots.txt", "/manifest.webmanifest"]) {
      const res = await request.get(`${SAMPLE}${path}`);
      expect(res.status(), path).toBe(200);
    }
  });

  test("crest keeps its proportions and pages have metadata", async ({ page }) => {
    await page.goto(SAMPLE);
    const imgs = page.locator('img[src*="crest"]');
    for (let i = 0; i < (await imgs.count()); i++) {
      const box = await imgs.nth(i).boundingBox();
      if (box && box.width > 0) expect(Math.abs(box.width / box.height - 1)).toBeLessThan(0.02);
    }
    await expect(page).toHaveTitle("Ayan Tech Cricket Club");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\/ayantech-cricket\.vercel\.app\/opengraph-image\.png/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://ayantech-cricket.vercel.app");
    await page.goto(`${SAMPLE}/squad`);
    await expect(page).toHaveTitle("Squad · Ayan Tech Cricket Club");
  });
});
