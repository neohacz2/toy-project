import { expect, test } from "@playwright/test";

test.describe("Scenario 2 — 사원 고용 + 자동 결재 틱", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
  });

  test("도장 15회 클릭 → 사원 고용 → 다음 가격 18건 + 사원 ×1", async ({
    page,
  }) => {
    await page.goto("/");

    const stamp = page.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 15; i++) await stamp.click();

    const employ = page.getByRole("button", { name: "사원 +1 고용" });
    await expect(employ).toBeEnabled();
    await employ.click();

    await expect(page.getByText(/0건$/).first()).toBeVisible();
    await expect(page.getByText("×1")).toBeVisible();
    await expect(page.getByText("18건")).toBeVisible();
  });

  test("사원 1명 보유 후 1초 → 누적 결재 0.1건 증가", async ({ page }) => {
    await page.goto("/");

    const stamp = page.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 15; i++) await stamp.click();
    await page.getByRole("button", { name: "사원 +1 고용" }).click();

    // 1.2초 대기 (tick 1회 발생 보장)
    await page.waitForTimeout(1200);

    // 0.1건 누적되어 헤더 "0.1건" 표시 (Math 그대로)
    await expect(page.getByText("0.1건")).toBeVisible();
    await expect(page.getByText("초당 자동 결재 0.1건/초")).toBeVisible();
  });
});
