import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";

import { formatElapsed, YagunCounter } from "./yagun-counter";

describe("formatElapsed", () => {
  it("0ms → 00:00:00", () => {
    expect(formatElapsed(0)).toBe("00:00:00");
  });

  it("90초 → 00:01:30", () => {
    expect(formatElapsed(90_000)).toBe("00:01:30");
  });

  it("1시간 2분 3초 → 01:02:03", () => {
    expect(formatElapsed((3600 + 123) * 1000)).toBe("01:02:03");
  });
});

describe("YagunCounter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("'오늘 야근' 텍스트와 시간 표시", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    render(<YagunCounter gameStartedAt={now - 65_000} />);
    expect(screen.getByText(/오늘 야근 00:01:05/)).toBeInTheDocument();
  });

  it("1초마다 갱신", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    render(<YagunCounter gameStartedAt={now} />);
    expect(screen.getByText(/00:00:00/)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText(/00:00:03/)).toBeInTheDocument();
  });
});
