import type { DifficultyId, RankId, UpgradeId } from "@/types/approval-clicker";

export type Difficulty = {
  id: DifficultyId;
  name: string;
  prodMultiplier: number;  // 자동결재 초당 생산량 배율
  costMultiplier: number;  // 직급·업그레이드 비용 배율
};

export const DIFFICULTIES: Difficulty[] = [
  { id: "easy",   name: "쉬움",   prodMultiplier: 2,    costMultiplier: 0.5 },
  { id: "medium", name: "보통",   prodMultiplier: 1,    costMultiplier: 1   },
  { id: "hard",   name: "어려움", prodMultiplier: 0.5,  costMultiplier: 2   },
  { id: "hell",   name: "지옥",   prodMultiplier: 0.25, costMultiplier: 4   },
];

export type Rank = {
  id: RankId;
  name: string;
  baseCost: number;
  basePerSecond: number;
  /** 이 직급 카드가 잠금 해제되는 누적 결재 임계값 (= 다음 직급 baseCost × 0.5) */
  unlockAt: number;
};

export type Upgrade = {
  id: UpgradeId;
  name: string;
  description: string;
  cost: number;
  effect: { type: "click-multiplier" | "auto-multiplier"; value: number };
  /** 이 업그레이드가 나타나는 누적 결재 임계값 */
  unlockAt: number;
};

// 8단계 직급 + 명예회장 (Task 5에서 chairmanReachedAt 플래그로 잠금 해제)
// baseCost, basePerSecond: 회장 도달 목표 ~35분 기준 밸런싱.
// 잠금 해제 임계값: 다음 직급 baseCost × 0.5.
export const RANKS: Rank[] = [
  { id: "staff",            name: "사원",   baseCost: 15,          basePerSecond: 0.1,   unlockAt: 0 },
  { id: "junior",           name: "대리",   baseCost: 100,         basePerSecond: 0.5,   unlockAt: 50 },
  { id: "manager",          name: "과장",   baseCost: 1_100,       basePerSecond: 4,     unlockAt: 550 },
  { id: "senior-manager",   name: "차장",   baseCost: 12_000,      basePerSecond: 20,    unlockAt: 6_000 },
  { id: "director",         name: "부장",   baseCost: 130_000,     basePerSecond: 100,   unlockAt: 65_000 },
  { id: "executive",        name: "임원",   baseCost: 1_400_000,   basePerSecond: 400,   unlockAt: 700_000 },
  { id: "president",        name: "사장",   baseCost: 20_000_000,  basePerSecond: 2_000, unlockAt: 10_000_000 },
  { id: "chairman",         name: "회장",   baseCost: 330_000_000, basePerSecond: 10_000, unlockAt: 165_000_000 },
  // 명예회장은 chairmanReachedAt !== null 일 때 Task 5에서 잠금 해제
  {
    id: "honorary-chairman",
    name: "명예회장",
    baseCost: 330_000_000 * 15, // 회장 baseCost × 15 (plan.md 미결정 → (A) 선택)
    basePerSecond: 100_000,
    unlockAt: Infinity,         // chairmanReachedAt 플래그로 제어 (Task 5)
  },
];

export const UPGRADES: Upgrade[] = [
  {
    id: "stamp-pen",
    name: "결재 펜 업그레이드",
    description: "클릭당 결재 ×2",
    cost: 100,
    effect: { type: "click-multiplier", value: 2 },
    unlockAt: 100,
  },
  {
    id: "e-approval",
    name: "전자결재 시스템",
    description: "자동 결재 효율 ×2",
    cost: 500,
    effect: { type: "auto-multiplier", value: 2 },
    unlockAt: 500,
  },
  {
    id: "fast-track",
    name: "패스트트랙",
    description: "자동 결재 효율 ×1.5 추가",
    cost: 50_000,
    effect: { type: "auto-multiplier", value: 1.5 },
    unlockAt: 50_000,
  },
  {
    id: "remote-work",
    name: "재택근무 도입",
    description: "자동 결재 효율 ×2 추가",
    cost: 1_000_000,
    effect: { type: "auto-multiplier", value: 2 },
    unlockAt: 1_000_000,
  },
];

export const PRICE_GROWTH = 1.15;
