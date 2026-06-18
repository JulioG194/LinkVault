import { expect, test } from "@playwright/test";
import { registerUser, uniqueEmail } from "./helpers";

test.describe("public collections", () => {
  test("creates a public collection and renders the share page", async ({
    page,
  }) => {
    const email = uniqueEmail();
    const collectionName = `E2E Collection ${Date.now()}`;
    const linkUrl = "https://example.com/docs";

    await registerUser(page, {
      name: "Collection Tester",
      email,
      password: "password12345",
    });

    await page.getByLabel("URL").fill(linkUrl);
    await page.getByLabel("Title").fill("Example Docs");
    await page.getByRole("button", { name: "Save link" }).click();
    await expect(page.getByRole("link", { name: "Example Docs" })).toBeVisible();

    await page.getByRole("link", { name: "Collections" }).click();
    await page.getByRole("link", { name: "New collection" }).click();

    await page.getByLabel("Name").fill(collectionName);
    await page.getByLabel("Description").fill("Shared during Playwright e2e.");
    await page.getByLabel("Make this collection public").check();
    await page.getByRole("button", { name: "Create collection" }).click();

    await expect(
      page.getByRole("heading", { name: collectionName }),
    ).toBeVisible();

    await page.getByLabel("Add a saved link").selectOption({ label: "Example Docs" });
    await page.getByRole("button", { name: "Add link" }).click();
    await expect(page.getByRole("link", { name: "Example Docs" })).toBeVisible();

    const shareInput = page.getByLabel("Shareable collection URL");
    await expect(shareInput).toBeVisible();
    const shareUrl = await shareInput.inputValue();

    const publicPage = await page.context().newPage();
    await publicPage.goto(shareUrl);

    await expect(
      publicPage.getByRole("heading", { name: collectionName }),
    ).toBeVisible();
    await expect(
      publicPage.getByRole("link", { name: "Example Docs" }),
    ).toBeVisible();

    await publicPage.close();
  });

  test("renders the seeded public reading list", async ({ page }) => {
    await page.goto("/c/reading-list");

    await expect(page.getByRole("heading", { name: "Reading List" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Next.js" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Drizzle ORM" })).toBeVisible();
  });
});
