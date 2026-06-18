import { expect, test } from "@playwright/test";
import { loginUser, registerUser, uniqueEmail } from "./helpers";

test.describe("authentication", () => {
  test("shows an error for invalid credentials", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill("missing@example.com");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "Invalid email or password" }),
    ).toBeVisible();
    await expect(page).toHaveURL("/login");
  });

  test("registers a new account and lands on the dashboard", async ({ page }) => {
    const email = uniqueEmail();

    await registerUser(page, {
      name: "E2E User",
      email,
      password: "password12345",
    });

    await expect(page.getByRole("heading", { name: "Your links" })).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
  });

  test("logs in with the demo seed user", async ({ page }) => {
    const email = process.env.SEED_DEMO_EMAIL ?? "demo@linkvault.dev";
    const password = process.env.SEED_DEMO_PASSWORD ?? "demopassword123";

    await loginUser(page, { email, password });

    await expect(page.getByRole("heading", { name: "Your links" })).toBeVisible();
  });
});
