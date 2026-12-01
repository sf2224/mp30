import { test, expect, type Page } from "@playwright/test";

/** /map is a static page: URL parameters apply after hydration. */
async function openMap(page: Page, query = "") {
  await page.goto("/map/" + query);
  await page.locator('.explorer[data-ready="true"]').waitFor();
}

test("home is two links: the Map and the White List", async ({ page }) => {
  await page.goto("/");
  const map = page.locator(".duo__pill--map");
  await expect(map).toBeVisible();
  await expect(page.getByRole("link", { name: /Список прозорих та відповідальних медіа/ })).toHaveAttribute("target", "_blank");
  await map.click();
  await expect(page).toHaveURL(/\/map\/$/);
});

test("map: counts, region via URL, filters, empty state", async ({ page, isMobile }) => {
  await openMap(page);
  await expect(page.locator("#results-h .sr-only")).toHaveText(/317 рекомендованих медіа/);
  await openMap(page, "?region=donetska");
  await expect(page.locator("#results-h .sr-only")).toHaveText("16 медіа у Донецькій області");
  await openMap(page, "?region=donetska&type=radio");
  await expect(page.locator("#results-h .sr-only")).not.toHaveText(/^16/);
  await openMap(page, "?q=zzzqqq");
  await expect(page.getByText("За вашими фільтрами медіа не знайдено")).toBeVisible();
});

test("map: keyboard selects a region and updates the URL", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard path tested on desktop");
  await openMap(page);
  const region = page.locator('[data-region="volynska"]');
  await region.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/region=volynska/);
  await expect(page.locator("#results-h .sr-only")).toHaveText(/32 медіа у Волинській області/);
  await page.getByRole("button", { name: "Усі регіони" }).first().click();
  await expect(page).not.toHaveURL(/region=/);
});

test("map: region list is an equal alternative to the SVG", async ({ page }) => {
  await openMap(page);
  await page.getByText("Усі області списком").click();
  await page.locator(".region-list").getByRole("button", { name: /^Одеська область/ }).click();
  await expect(page).toHaveURL(/region=odeska/);
});

test("profile drawer opens, traps Escape and returns focus", async ({ page, isMobile }) => {
  await openMap(page, "?region=volynska");
  // phones: choosing a region opens the list under the map without any extra tap
  if (isMobile) await expect(page.locator(".explorer__mobile-switch")).toHaveCount(0);
  const btn = page.getByRole("button", { name: "Докладніше" }).first();
  await btn.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Історія участі в Мапі")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(btn).toBeFocused();
});

test("media page works by direct URL", async ({ page }) => {
  await page.goto("/media/nv/");
  await expect(page.getByRole("heading", { level: 1, name: "NV" })).toBeVisible();
  await expect(page.locator("main").getByText("Білий список ІМІ").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Історія участі в Мапі" })).toBeVisible();
});

test("no horizontal overflow", async ({ page }) => {
  for (const path of ["/", "/map/", "/media/suspilne-movlennya/", "/methodology/", "/about/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("workspace is not linked publicly and asks for a token", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator('a[href*="_workspace"]').count()).toBe(0);
  await page.goto("/_workspace/velora-7c2f/");
  await expect(page.getByRole("heading", { name: "Вхід до робочого простору" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
