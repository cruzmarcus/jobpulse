import { expect, test } from "@playwright/test";

test("displays live HealthService.Check status from Go ConnectRPC server with Signal Studio tokens", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Workspace Foundation" })).toBeVisible();
  await expect(page.getByTestId("health-status-badge")).toContainText("Connected — Serving");
  await expect(page.getByTestId("health-service-name")).toHaveText("jobpulse-api");

  const initialTimestamp = (await page.getByTestId("health-timestamp").textContent()) ?? "";
  expect(initialTimestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);

  // Verify Signal Studio Figma Page 2 tokens and shadcn/ui semantic bridges are active.
  const tokens = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    return {
      rail: styles.getPropertyValue("--color-bg-rail").trim().toLowerCase(),
      canvas: styles.getPropertyValue("--color-bg-canvas").trim().toLowerCase(),
      brand: styles.getPropertyValue("--color-brand-primary").trim().toLowerCase(),
      fitHighFg: styles.getPropertyValue("--color-fit-high-fg").trim().toLowerCase(),
      radiusLg: styles.getPropertyValue("--radius-lg").trim().toLowerCase(),
      shadcnBackground: styles.getPropertyValue("--background").trim().toLowerCase(),
      shadcnPrimary: styles.getPropertyValue("--primary").trim().toLowerCase(),
      shadcnBorder: styles.getPropertyValue("--border").trim().toLowerCase(),
    };
  });
  expect(tokens).toEqual({
    rail: "#0f172a",
    canvas: "#f3f5f8",
    brand: "#2563eb",
    fitHighFg: "#047857",
    radiusLg: "8px",
    shadcnBackground: "#f3f5f8",
    shadcnPrimary: "#2563eb",
    shadcnBorder: "#dde3ec",
  });

  // Trigger a live Recheck RPC and verify the network call succeeds and refreshes the timestamp.
  const [recheckResponse] = await Promise.all([
    page.waitForResponse(
      (res) =>
        res.url().endsWith("/jobpulse.v1.HealthService/Check") &&
        res.request().method() === "POST",
    ),
    page.getByRole("button", { name: "Recheck" }).click(),
  ]);
  expect(recheckResponse.status()).toBe(200);

  await expect(page.getByTestId("health-timestamp")).not.toHaveText(initialTimestamp);
  await expect(page.getByTestId("health-status-badge")).toContainText("Connected — Serving");
});
