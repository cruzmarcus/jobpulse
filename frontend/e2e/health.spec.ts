import { expect, test } from "@playwright/test";

test("displays live HealthService.Check status from Go ConnectRPC server with Signal Studio tokens", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Workspace Foundation" })).toBeVisible();
  await expect(page.getByTestId("health-status-badge")).toContainText("Connected — Serving");
  await expect(page.getByTestId("health-service-name")).toHaveText("jobpulse-api");

  const timestampText = await page.getByTestId("health-timestamp").textContent();
  expect(timestampText).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);

  // Verify Signal Studio design tokens are active in the rendered document.
  const tokens = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    return {
      rail: styles.getPropertyValue("--color-bg-rail").trim().toLowerCase(),
      canvas: styles.getPropertyValue("--color-bg-canvas").trim().toLowerCase(),
      brand: styles.getPropertyValue("--color-brand-primary").trim().toLowerCase(),
    };
  });
  expect(tokens).toEqual({
    rail: "#0f172a",
    canvas: "#f3f5f8",
    brand: "#2563eb",
  });

  // Trigger a live recheck RPC and confirm healthy status persists.
  await page.getByRole("button", { name: "Recheck" }).click();
  await expect(page.getByTestId("health-status-badge")).toContainText("Connected — Serving");
});
