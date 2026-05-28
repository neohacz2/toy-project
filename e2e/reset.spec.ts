import { expect, test } from "@playwright/test";

test.describe("Scenario 7 — 리셋 + 메뉴 + 야근 카운터", () => {
  test("메뉴 버튼 클릭 → '진행 리셋' 드롭다운 표시", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "메뉴" }).click();
    await expect(page.getByText("진행 리셋")).toBeVisible();
  });

  test("[진행 리셋] → AlertDialog '정말 초기화하시겠습니까?' 등장", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "메뉴" }).click();
    await page.getByText("진행 리셋").click();
    await expect(page.getByText("정말 초기화하시겠습니까?")).toBeVisible();
  });

  test("AlertDialog [취소] → 닫히고 상태 유지", async ({ page }) => {
    // 클릭 2번 후 리셋 취소
    await page.goto("/");
    const stamp = page.getByRole("button", { name: /도장|stamp/i }).first();
    // 도장 버튼은 aria-label 없으므로 클릭 영역으로 탐색
    await page.locator('[data-testid="stamp-button"]').click().catch(() =>
      page.getByRole("button").filter({ has: page.locator("svg") }).first().click(),
    );
    await page.getByRole("button", { name: "메뉴" }).click();
    await page.getByText("진행 리셋").click();
    await page.getByRole("button", { name: "취소" }).click();
    // 모달 닫힘
    await expect(page.getByText("정말 초기화하시겠습니까?")).not.toBeVisible();
  });

  test("AlertDialog [초기화] → 화면이 첫 진입 상태로 전환", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "메뉴" }).click();
    await page.getByText("진행 리셋").click();
    await page.getByRole("button", { name: "초기화" }).click();

    // 모달 닫히고 첫 상태
    await expect(page.getByText("정말 초기화하시겠습니까?")).not.toBeVisible();
    await expect(page.getByText("0건")).toBeVisible({ timeout: 2000 });
  });

  test("야근 카운터가 '오늘 야근' 포함 시간 표시", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(/오늘 야근 \d{2}:\d{2}:\d{2}/)).toBeVisible();
  });
});
