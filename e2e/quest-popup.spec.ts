import { expect, test } from "@playwright/test";

test.describe("Scenario 4 — 신규 안건 팝업", () => {
  test("30초 후 안건 팝업 등장", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");

    // 안건이 등장할 만큼 시간을 빠르게 진행
    await page.clock.fastForward(31_000);

    await expect(page.getByRole("button", { name: "신규 안건 수령" })).toBeVisible({
      timeout: 3000,
    });
  });

  test("안건 클릭 → 버튼 사라짐 + 토스트 표시", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await page.clock.fastForward(31_000);

    const questBtn = page.getByRole("button", { name: "신규 안건 수령" });
    await expect(questBtn).toBeVisible({ timeout: 3000 });

    await questBtn.click();

    // 클릭 후 버튼 사라짐
    await expect(questBtn).not.toBeVisible();
    // 토스트 등장
    await expect(page.getByText(/📩.*건 결재 완료/)).toBeVisible({ timeout: 2000 });
  });

  test("10초 방치 시 안건 자동 만료", async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
    await page.clock.fastForward(31_000);

    await expect(
      page.getByRole("button", { name: "신규 안건 수령" }),
    ).toBeVisible({ timeout: 3000 });

    // 10초 추가 진행 → 자동 만료
    await page.clock.fastForward(11_000);

    await expect(
      page.getByRole("button", { name: "신규 안건 수령" }),
    ).not.toBeVisible();
  });
});
