import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { useGame } from "./use-game";

describe("useGame — Task 1: clicks", () => {
  it("starts with 0 approvals", () => {
    const { result } = renderHook(() => useGame());
    expect(result.current.state.approvals).toBe(0);
  });

  it("starts with no ranks owned", () => {
    const { result } = renderHook(() => useGame());
    expect(result.current.state.ranksOwned).toEqual({});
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
