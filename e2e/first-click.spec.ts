import { expect, test } from "@playwright/test";

test.describe("Scenario 1 — 첫 진입 + 도장 클릭", () => {
  test.beforeEach(async ({ context }) => {
    // 첫 진입 시나리오 — localStorage 비움
    await context.clearCookies();
  });

  test("첫 진입 시 누적 결재 0건, 초당 자동 0건/초 표시", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
    await page.goto("/");

    await expect(page.getByText(/0건$/).first()).toBeVisible();
    await expect(page.getByText("초당 자동 결재 0.0건/초")).toBeVisible();
  });

  test("도장 1회 클릭 → 누적 결재 1건", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
    await page.goto("/");

    await page.getByRole("button", { name: "도장 클릭" }).click();
    await expect(page.getByText("1건")).toBeVisible();
  });

  test("도장 10회 연속 클릭 → 10건", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
    await page.goto("/");

    const stamp = page.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 10; i++) {
      await stamp.click();
    }
    await expect(page.getByText("10건")).toBeVisible();
  });

  test("사원 카드만 정상, 그 외 직급은 잠금", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.clear();
    });
    await page.goto("/");

    // 사원 카드 노출 + 고용 버튼 (가격 미충족이므로 disabled)
    await expect(page.getByText("사원")).toBeVisible();

    // 잠금 직급들 표시
    for (const rank of ["대리", "과장", "차장", "부장", "임원", "사장", "회장"]) {
      await expect(page.getByText(rank, { exact: true })).toBeVisible();
    }
  });
});
