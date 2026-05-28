import { expect, test } from "@playwright/test";

import type { GameState } from "@/types/approval-clicker";
import { RANKS } from "@/config/approval-clicker";

// 회장 baseCost를 localStorage에 직접 세팅해 빠르게 시뮬레이션
function chairmanSaveState(): GameState {
  const chairman = RANKS.find((r) => r.id === "chairman")!;
  return {
    approvals: chairman.baseCost + 1000,
    ranksOwned: {},
    upgradesPurchased: [],
    chairmanReachedAt: null,
    gameStartedAt: Date.now() - 5000,
  };
}

test.describe("Scenario 5 — 회장 도달 모달 + 공유 카드", () => {
  test("회장 고용 직후 '회장 달성!' 모달 등장", async ({ page }) => {
    await page.addInitScript((state) => {
      window.localStorage.setItem("approval-clicker:v1", JSON.stringify(state));
    }, chairmanSaveState());

    await page.goto("/");

    // 회장 카드 잠금 해제 대기
    await expect(
      page.getByRole("button", { name: "회장 +1 고용" }),
    ).toBeEnabled({ timeout: 5000 });

    await page.getByRole("button", { name: "회장 +1 고용" }).click();

    await expect(page.getByText("🎉 회장 달성!")).toBeVisible({ timeout: 5000 });
  });

  test("모달에 공유 카드 요소들 표시", async ({ page }) => {
    await page.addInitScript((state) => {
      window.localStorage.setItem("approval-clicker:v1", JSON.stringify(state));
    }, chairmanSaveState());

    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "회장 +1 고용" }),
    ).toBeEnabled({ timeout: 5000 });
    await page.getByRole("button", { name: "회장 +1 고용" }).click();

    await expect(page.getByText("당신은 회장입니다")).toBeVisible();
    await expect(page.getByText(/만에/)).toBeVisible();
    await expect(page.getByText(/만건 결재|억건 결재|건 결재/)).toBeVisible();
    await expect(page.getByText(/made with Claude Code/)).toBeVisible();
  });

  test("모달 [확인] 클릭 후 명예회장 카드 등장", async ({ page }) => {
    await page.addInitScript((state) => {
      window.localStorage.setItem("approval-clicker:v1", JSON.stringify(state));
    }, chairmanSaveState());

    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "회장 +1 고용" }),
    ).toBeEnabled({ timeout: 5000 });
    await page.getByRole("button", { name: "회장 +1 고용" }).click();
    await expect(page.getByText("🎉 회장 달성!")).toBeVisible();

    await page.getByRole("button", { name: "확인" }).click();

    await expect(page.getByText("명예회장")).toBeVisible();
  });

  test("재방문 시 모달 재등장 없음", async ({ page }) => {
    const reachedState: GameState = {
      ...chairmanSaveState(),
      chairmanReachedAt: Date.now() - 10000,
      ranksOwned: { chairman: 1 },
    };
    await page.addInitScript((state) => {
      window.localStorage.setItem("approval-clicker:v1", JSON.stringify(state));
    }, reachedState);

    await page.goto("/");

    await expect(page.getByText("🎉 회장 달성!")).not.toBeVisible({ timeout: 2000 }).catch(() => {});
    // 모달이 없으면 패스
    const modal = page.getByText("🎉 회장 달성!");
    const count = await modal.count();
    expect(count).toBe(0);
  });
});
