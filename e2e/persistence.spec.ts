import { expect, test } from "@playwright/test";

test.describe("Scenario 6 — 재방문 자동 이어하기", () => {
  test("새로고침 후 누적 결재 + 사원 보유 수 복원", async ({ page }) => {
    await page.addInitScript(() => window.localStorage.clear());
    await page.goto("/");

    const stamp = page.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 15; i++) await stamp.click();
    await page.getByRole("button", { name: "사원 +1 고용" }).click();

    await page.reload();

    // 사원 1명 보유 복원
    await expect(page.getByText("×1")).toBeVisible();
    // 누적 결재 0건 복원 (15건 - 15건 비용 = 0)
    await expect(page.getByText("0건")).toBeVisible();
  });

  test("탭 닫고 재진입해도 오프라인 결재 적립 없음 (온라인 전용)", async ({
    page,
    context,
  }) => {
    await page.addInitScript(() => window.localStorage.clear());
    await page.goto("/");

    const stamp = page.getByRole("button", { name: "도장 클릭" });
    for (let i = 0; i < 20; i++) await stamp.click();

    const approvalsBefore = await page
      .getByText(/건$/)
      .first()
      .textContent();

    // 새 페이지에서 재진입 (탭 닫기 시뮬레이션)
    const newPage = await context.newPage();
    await newPage.goto("/");

    const approvalsAfter = await newPage
      .getByText(/건$/)
      .first()
      .textContent();

    expect(approvalsAfter).toBe(approvalsBefore);
  });
});
