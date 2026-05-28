import { expect, test } from "@playwright/test";

test.describe("Scenario 3 — 잠금 해제 + 업그레이드", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => window.localStorage.clear());
  });

  test("대리 직급은 50건 누적 전 잠금, 이후 해제", async ({ page }) => {
    await page.goto("/");

    // 초기: 사원만 열려있고 대리는 잠금
    const juniourLockedEl = page.locator(".opacity-40").filter({ hasText: "대리" });
    await expect(juniourLockedEl).toBeVisible();

    // 50건 누적
    const stamp = page.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 50; i++) await stamp.click();

    // 대리 잠금 해제 확인 (opacity-40 클래스 사라짐)
    await expect(juniourLockedEl).not.toBeVisible();
    await expect(page.getByRole("button", { name: "대리 +1 고용" })).toBeVisible();
  });

  test("결재 펜 업그레이드 잠금 해제 → 구매 → 구매됨 표시", async ({
    page,
  }) => {
    await page.goto("/");

    // 100건 누적 → stamp-pen 잠금 해제
    const stamp = page.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 100; i++) await stamp.click();

    // 업그레이드 카드 노출
    await expect(page.getByText("결재 펜 업그레이드")).toBeVisible();

    // 구매
    await page.getByRole("button", { name: "결재 펜 업그레이드 구매" }).click();

    // 구매됨 표시
    await expect(page.getByText(/구매됨/)).toBeVisible();
  });
});
