import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { saveGame } from "@/lib/approval-clicker/storage";
import type { GameState } from "@/types/approval-clicker";
import { act, renderHook } from "@testing-library/react";
import { RANKS } from "@/config/approval-clicker";
import { reducer, useGame } from "./use-game";

// localStorage는 jsdom에서 전 테스트 공유됨 — 각 테스트 전 비움
beforeEach(() => {
  localStorage.clear();
});

describe("useGame — Task 1: clicks", () => {
  it("starts with 0 approvals", () => {
    const { result } = renderHook(() => useGame());
    expect(result.current.state.approvals).toBe(0);
  });

  it("starts with no ranks owned", () => {
    const { result } = renderHook(() => useGame());
    expect(result.current.state.ranksOwned).toEqual({});
  });

  it("starts with perSecond 0", () => {
    const { result } = renderHook(() => useGame());
    expect(result.current.perSecond).toBe(0);
  });

  it("increments approvals by 1 on click", () => {
    const { result } = renderHook(() => useGame());
    act(() => result.current.click());
    expect(result.current.state.approvals).toBe(1);
  });

  it("counts N consecutive clicks without loss", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 50; i++) result.current.click();
    });
    expect(result.current.state.approvals).toBe(50);
  });
});

describe("useGame — Task 2: employment", () => {
  it("가격 미충족 시 employ는 no-op", () => {
    const { result } = renderHook(() => useGame());
    act(() => result.current.employ("staff"));
    expect(result.current.state.ranksOwned.staff).toBeUndefined();
    expect(result.current.state.approvals).toBe(0);
  });

  it("가격 충족 시 사원 고용 → 보유 +1, 결재 정확히 차감", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 15; i++) result.current.click();
    });
    expect(result.current.state.approvals).toBe(15);
    act(() => result.current.employ("staff"));
    expect(result.current.state.ranksOwned.staff).toBe(1);
    expect(result.current.state.approvals).toBe(0);
  });

  it("다음 사원 고용 가격은 ×1.15 (ceil)", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 100; i++) result.current.click();
    });
    expect(result.current.nextCost("staff")).toBe(15);

    act(() => result.current.employ("staff"));
    expect(result.current.nextCost("staff")).toBe(Math.ceil(15 * 1.15)); // 18

    act(() => result.current.employ("staff"));
    expect(result.current.nextCost("staff")).toBe(Math.ceil(15 * 1.15 * 1.15)); // 20
  });

  it("사원 고용 후 perSecond = 사원 효율 합계", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 100; i++) result.current.click();
    });
    act(() => result.current.employ("staff"));
    expect(result.current.perSecond).toBeCloseTo(0.1, 5);

    act(() => result.current.employ("staff"));
    expect(result.current.perSecond).toBeCloseTo(0.2, 5);
  });
});

describe("reducer — Task 5: 회장 도달 chairmanReachedAt", () => {
  const chairmanRank = RANKS.find((r) => r.id === "chairman")!;
  const baseState: GameState = {
    approvals: chairmanRank.baseCost,
    ranksOwned: {},
    upgradesPurchased: [],
    chairmanReachedAt: null,
    gameStartedAt: 1000,
  };

  it("회장 첫 고용 → chairmanReachedAt 설정됨 (null → timestamp)", () => {
    const next = reducer(baseState, {
      type: "EMPLOY",
      rankId: "chairman",
      cost: chairmanRank.baseCost,
    });
    expect(next.chairmanReachedAt).not.toBeNull();
    expect(typeof next.chairmanReachedAt).toBe("number");
  });

  it("회장 두 번째 고용 → chairmanReachedAt 변경 없음 (1회 한정)", () => {
    const after1 = reducer(baseState, {
      type: "EMPLOY",
      rankId: "chairman",
      cost: chairmanRank.baseCost,
    });
    const after2 = reducer(
      { ...after1, approvals: chairmanRank.baseCost * 2 },
      { type: "EMPLOY", rankId: "chairman", cost: chairmanRank.baseCost },
    );
    expect(after2.chairmanReachedAt).toBe(after1.chairmanReachedAt);
  });
});

describe("useGame — Task 4: 업그레이드 효과", () => {
  it("stamp-pen 구매 후 clickMultiplier = 2", () => {
    const { result } = renderHook(() => useGame());
    // stamp-pen 비용 = 100건
    act(() => {
      for (let i = 0; i < 100; i++) result.current.click();
    });
    act(() => result.current.purchaseUpgrade("stamp-pen"));
    expect(result.current.clickMultiplier).toBe(2);
    expect(result.current.state.upgradesPurchased).toContain("stamp-pen");
    expect(result.current.state.approvals).toBe(0);
  });

  it("stamp-pen 구매 후 클릭 1회 → approvals +2", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 100; i++) result.current.click();
    });
    act(() => result.current.purchaseUpgrade("stamp-pen"));
    act(() => result.current.click());
    expect(result.current.state.approvals).toBe(2);
  });

  it("e-approval 구매 후 perSecond = 사원효율 × 2", () => {
    const { result } = renderHook(() => useGame());
    // 사원 고용 + e-approval 비용 합계 확보
    act(() => {
      for (let i = 0; i < 600; i++) result.current.click();
    });
    act(() => result.current.employ("staff"));
    act(() => result.current.purchaseUpgrade("e-approval"));
    // 사원 1명 × 0.1 × autoMultiplier(2) = 0.2
    expect(result.current.perSecond).toBeCloseTo(0.2, 5);
  });

  it("이미 구매한 업그레이드 재구매는 no-op", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 300; i++) result.current.click();
    });
    act(() => result.current.purchaseUpgrade("stamp-pen"));
    const approvalsAfterFirst = result.current.state.approvals;
    act(() => result.current.purchaseUpgrade("stamp-pen"));
    expect(result.current.state.approvals).toBe(approvalsAfterFirst);
    expect(result.current.state.upgradesPurchased.filter((id) => id === "stamp-pen")).toHaveLength(1);
  });
});

describe("useGame — Task 3: localStorage 영속화", () => {

  it("마운트 시 localStorage에 저장된 상태 복원", () => {
    const saved: GameState = {
      approvals: 500,
      ranksOwned: { staff: 2 },
      upgradesPurchased: [],
      chairmanReachedAt: null,
      gameStartedAt: 1000000,
    };
    saveGame(saved);
    const { result } = renderHook(() => useGame());
    expect(result.current.state.approvals).toBe(500);
    expect(result.current.state.ranksOwned.staff).toBe(2);
  });

  it("CLICK dispatch 후 localStorage approvals가 상태와 일치 (1초 이내 동기화)", async () => {
    const { result } = renderHook(() => useGame());
    act(() => result.current.click());
    const raw = JSON.parse(
      localStorage.getItem("approval-clicker:v1") ?? "{}",
    ) as Record<string, unknown>;
    expect(raw.approvals).toBe(result.current.state.approvals);
  });
});

describe("useGame — Task 2: 1Hz tick + visibility", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("사원 1명 보유 + 1초 → perSecond만큼 누적 결재 증가", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 15; i++) result.current.click();
    });
    act(() => result.current.employ("staff"));
    expect(result.current.state.approvals).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.state.approvals).toBeCloseTo(0.1, 5);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.state.approvals).toBeCloseTo(0.3, 5);
  });

  it("탭이 hidden일 때 tick 정지", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 15; i++) result.current.click();
    });
    act(() => result.current.employ("staff"));

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    const before = result.current.state.approvals;
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.state.approvals).toBe(before);
  });

  it("hidden → visible 복귀 시 tick 재개", () => {
    const { result } = renderHook(() => useGame());
    act(() => {
      for (let i = 0; i < 15; i++) result.current.click();
    });
    act(() => result.current.employ("staff"));

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const before = result.current.state.approvals;
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.state.approvals).toBeCloseTo(before + 0.1, 5);
  });
});

describe("useGame — Task 7: RESET 액션", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("reset() 호출 후 state가 초기값으로 돌아옴", () => {
    const { result } = renderHook(() => useGame());
    act(() => result.current.click());
    act(() => result.current.click());
    expect(result.current.state.approvals).toBe(2);

    act(() => result.current.reset());
    expect(result.current.state.approvals).toBe(0);
    expect(result.current.state.ranksOwned).toEqual({});
  });

  it("reset() 후 localStorage도 초기 상태로 덮어씌워짐", () => {
    const { result } = renderHook(() => useGame());
    act(() => result.current.click());
    act(() => result.current.reset());

    const raw = JSON.parse(
      localStorage.getItem("approval-clicker:v1") ?? "{}",
    ) as Record<string, unknown>;
    expect(raw.approvals).toBe(0);
  });
});
