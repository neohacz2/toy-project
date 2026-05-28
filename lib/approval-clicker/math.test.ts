import { describe, expect, it } from "vitest";

import { nextRankCost } from "./math";

describe("nextRankCost", () => {
  it("0번 보유 → baseCost 그대로 (반올림 후)", () => {
    expect(nextRankCost(15, 0)).toBe(15);
    expect(nextRankCost(100, 0)).toBe(100);
  });

  it("1번 보유 → baseCost × 1.15 (ceil)", () => {
    expect(nextRankCost(15, 1)).toBe(Math.ceil(15 * 1.15)); // 18
    expect(nextRankCost(100, 1)).toBe(115);
  });

  it("N번 보유 → baseCost × 1.15^N (ceil)", () => {
    expect(nextRankCost(15, 5)).toBe(Math.ceil(15 * Math.pow(1.15, 5))); // 31
    expect(nextRankCost(100, 10)).toBe(Math.ceil(100 * Math.pow(1.15, 10))); // 405
  });
});
