import { PRICE_GROWTH } from "@/config/approval-clicker";

/**
 * Cookie Clicker 표준 공식. n번째 추가 구매 가격 = ceil(baseCost × growth^owned).
 */
export function nextRankCost(baseCost: number, owned: number): number {
  return Math.ceil(baseCost * Math.pow(PRICE_GROWTH, owned));
}
