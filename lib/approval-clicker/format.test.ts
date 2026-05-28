import { describe, expect, it } from "vitest";

import { formatApprovalDisplay, formatApprovals } from "./format";

describe("formatApprovalDisplay — 화면 카운터 노이즈 차단", () => {
  it("0 → '0'", () => {
    expect(formatApprovalDisplay(0)).toBe("0");
  });

  it("0 < n < 1 → 1자리 소수 (floor)", () => {
    expect(formatApprovalDisplay(0.1)).toBe("0.1");
    expect(formatApprovalDisplay(0.39)).toBe("0.3");
    expect(formatApprovalDisplay(0.9999)).toBe("0.9");
  });

  it("n ≥ 1 → 정수 (floor + formatApprovals 적용)", () => {
    expect(formatApprovalDisplay(1)).toBe("1");
    expect(formatApprovalDisplay(1.5)).toBe("1");
    expect(formatApprovalDisplay(1234)).toBe("1,234");
    expect(formatApprovalDisplay(10_000)).toBe("1만");
  });

  it("부동소수점 누적 노이즈 차단 — 0.1 * 3 ≈ 0.30000000000000004 → '0.3'", () => {
    expect(formatApprovalDisplay(0.1 + 0.1 + 0.1)).toBe("0.3");
  });
});

describe("formatApprovals — 불변 규칙 '한국어 표시'", () => {
  it("9,999 이하는 쉼표 구분", () => {
    expect(formatApprovals(0)).toBe("0");
    expect(formatApprovals(1)).toBe("1");
    expect(formatApprovals(1234)).toBe("1,234");
    expect(formatApprovals(9999)).toBe("9,999");
  });

  it("10,000 이상은 한국어 단위 만", () => {
    expect(formatApprovals(10_000)).toBe("1만");
    expect(formatApprovals(12_340)).toBe("1.23만");
    expect(formatApprovals(99_999_999)).toBe("9999.99만");
  });

  it("억 단위", () => {
    expect(formatApprovals(100_000_000)).toBe("1억");
    expect(formatApprovals(123_000_000)).toBe("1.23억");
  });

  it("조 단위", () => {
    expect(formatApprovals(1_000_000_000_000)).toBe("1조");
    expect(formatApprovals(1_230_000_000_000)).toBe("1.23조");
  });
});
