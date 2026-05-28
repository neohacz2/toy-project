import type { RankId } from "@/types/approval-clicker";

export type Rank = {
  id: RankId;
  name: string;
  baseCost: number;
  basePerSecond: number;
};

// Task 2: 사원만 정확한 시작 값. 나머지는 Task 4에서 확정 + 밸런싱.
export const RANKS: Rank[] = [
  { id: "staff", name: "사원", baseCost: 15, basePerSecond: 0.1 },
];

// Task 4에서 잠금 해제 트리거를 갖춘 정식 카드로 전환될 직급들.
export const LOCKED_RANK_NAMES = [
  "대리",
  "과장",
  "차장",
  "부장",
  "임원",
  "사장",
  "회장",
];

// Cookie Clicker 표준 가격 성장 계수.
export const PRICE_GROWTH = 1.15;
