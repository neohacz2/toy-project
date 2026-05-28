import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { useQuest } from "./use-quest";

const EXPIRE_MS = 10_000;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0); // delay = MIN_INTERVAL_MS = 30000ms
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    value: "visible",
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useQuest — Task 6: 신규 안건 팝업", () => {
  it("마운트 직후 안건 없음", () => {
    const { result } = renderHook(() => useQuest(10));
    expect(result.current.quest.active).toBe(false);
  });

  it("30~90초 후 안건 등장 (30초 후 확인)", () => {
    const { result } = renderHook(() => useQuest(10));
    act(() => {
      vi.advanceTimersByTime(30_001);
    });
    expect(result.current.quest.active).toBe(true);
  });

  it("안건 보너스 = perSecond × 30~90초", () => {
    const { result } = renderHook(() => useQuest(5));
    act(() => {
      vi.advanceTimersByTime(30_001);
    });
    if (result.current.quest.active) {
      expect(result.current.quest.bonus).toBeGreaterThanOrEqual(5 * 30);
      expect(result.current.quest.bonus).toBeLessThanOrEqual(5 * 90);
    }
  });

  it("10초 동안 수령 없으면 자동 만료", () => {
    const { result } = renderHook(() => useQuest(10));
    act(() => {
      vi.advanceTimersByTime(30_001);
    });
    expect(result.current.quest.active).toBe(true);

    act(() => {
      vi.advanceTimersByTime(EXPIRE_MS + 1);
    });
    expect(result.current.quest.active).toBe(false);
  });

  it("collectQuest() → active false + bonus 반환", () => {
    const { result } = renderHook(() => useQuest(10));
    act(() => {
      vi.advanceTimersByTime(30_001);
    });
    expect(result.current.quest.active).toBe(true);

    let bonus!: number;
    act(() => {
      bonus = result.current.collectQuest();
    });
    expect(typeof bonus).toBe("number");
    expect(result.current.quest.active).toBe(false);
  });

  it("탭 hidden 시 안건 없음", () => {
    const { result } = renderHook(() => useQuest(10));

    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    act(() => {
      vi.advanceTimersByTime(90_001);
    });
    expect(result.current.quest.active).toBe(false);
  });
});
