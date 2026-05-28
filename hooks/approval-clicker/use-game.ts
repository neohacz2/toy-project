"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";

import { RANKS, UPGRADES } from "@/config/approval-clicker";
import { nextRankCost } from "@/lib/approval-clicker/math";
import { loadGame, saveGame } from "@/lib/approval-clicker/storage";
import type { GameState, RankId, UpgradeId } from "@/types/approval-clicker";

type Action =
  | { type: "CLICK"; amount: number }
  | { type: "EMPLOY"; rankId: RankId; cost: number }
  | { type: "TICK"; delta: number }
  | { type: "PURCHASE_UPGRADE"; upgradeId: UpgradeId; cost: number }
  | { type: "RESET" };

function initialState(): GameState {
  // lazyInit: 마운트 시 localStorage에서 이전 진행 복원
  const saved = typeof window !== "undefined" ? loadGame() : null;
  if (saved) return saved;
  return {
    approvals: 0,
    ranksOwned: {},
    upgradesPurchased: [],
    chairmanReachedAt: null,
    gameStartedAt: Date.now(),
  };
}

export function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "CLICK":
      return { ...state, approvals: state.approvals + action.amount };
    case "EMPLOY": {
      const newOwned = (state.ranksOwned[action.rankId] ?? 0) + 1;
      const isFirstChairman =
        action.rankId === "chairman" &&
        state.chairmanReachedAt === null &&
        newOwned === 1;
      return {
        ...state,
        approvals: state.approvals - action.cost,
        ranksOwned: { ...state.ranksOwned, [action.rankId]: newOwned },
        chairmanReachedAt: isFirstChairman ? Date.now() : state.chairmanReachedAt,
      };
    }
    case "TICK":
      return { ...state, approvals: state.approvals + action.delta };
    case "PURCHASE_UPGRADE":
      return {
        ...state,
        approvals: state.approvals - action.cost,
        upgradesPurchased: [...state.upgradesPurchased, action.upgradeId],
      };
    case "RESET":
      return {
        approvals: 0,
        ranksOwned: {},
        upgradesPurchased: [],
        chairmanReachedAt: null,
        gameStartedAt: Date.now(),
      };
    default:
      return state;
  }
}

function computeMultipliers(purchased: GameState["upgradesPurchased"]): {
  clickMultiplier: number;
  autoMultiplier: number;
} {
  let clickMultiplier = 1;
  let autoMultiplier = 1;
  for (const id of purchased) {
    const upg = UPGRADES.find((u) => u.id === id);
    if (!upg) continue;
    if (upg.effect.type === "click-multiplier") clickMultiplier *= upg.effect.value;
    if (upg.effect.type === "auto-multiplier") autoMultiplier *= upg.effect.value;
  }
  return { clickMultiplier, autoMultiplier };
}

function computePerSecond(
  ranksOwned: GameState["ranksOwned"],
  autoMultiplier: number,
): number {
  let sum = 0;
  for (const rank of RANKS) {
    const owned = ranksOwned[rank.id] ?? 0;
    sum += owned * rank.basePerSecond;
  }
  return sum * autoMultiplier;
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  const { clickMultiplier, autoMultiplier } = useMemo(
    () => computeMultipliers(state.upgradesPurchased),
    [state.upgradesPurchased],
  );

  const perSecond = useMemo(
    () => computePerSecond(state.ranksOwned, autoMultiplier),
    [state.ranksOwned, autoMultiplier],
  );

  const nextCost = useCallback(
    (rankId: RankId) => {
      const rank = RANKS.find((r) => r.id === rankId);
      if (!rank) return Infinity;
      const owned = state.ranksOwned[rankId] ?? 0;
      return nextRankCost(rank.baseCost, owned);
    },
    [state.ranksOwned],
  );

  const click = useCallback(() => {
    dispatch({ type: "CLICK", amount: clickMultiplier });
  }, [clickMultiplier]);

  const purchaseUpgrade = useCallback(
    (upgradeId: UpgradeId) => {
      const upg = UPGRADES.find((u) => u.id === upgradeId);
      if (!upg) return;
      if (state.upgradesPurchased.includes(upgradeId)) return;
      if (state.approvals < upg.cost) return;
      dispatch({ type: "PURCHASE_UPGRADE", upgradeId, cost: upg.cost });
    },
    [state.approvals, state.upgradesPurchased],
  );

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  const addBonus = useCallback((amount: number) => {
    dispatch({ type: "TICK", delta: amount });
  }, []);

  const employ = useCallback(
    (rankId: RankId) => {
      const rank = RANKS.find((r) => r.id === rankId);
      if (!rank) return;
      const owned = state.ranksOwned[rankId] ?? 0;
      const cost = nextRankCost(rank.baseCost, owned);
      if (state.approvals < cost) return;
      dispatch({ type: "EMPLOY", rankId, cost });
    },
    [state.approvals, state.ranksOwned],
  );

  // dispatch마다 저장 — 불변 규칙 "데이터 일관성"
  useEffect(() => {
    saveGame(state);
  }, [state]);

  // 1Hz tick — 활성 탭일 때만. ranksOwned 변경 시 재시작 (perSecond 갱신).
  useEffect(() => {
    if (perSecond <= 0) return;
    if (typeof document === "undefined") return;

    let intervalId: ReturnType<typeof setInterval> | null = null;

    function startTick() {
      if (intervalId !== null) return;
      intervalId = setInterval(() => {
        dispatch({ type: "TICK", delta: perSecond });
      }, 1000);
    }

    function stopTick() {
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        startTick();
      } else {
        stopTick();
      }
    }

    if (document.visibilityState === "visible") {
      startTick();
    }
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopTick();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [perSecond]);

  return {
    state,
    perSecond,
    clickMultiplier,
    autoMultiplier,
    click,
    employ,
    purchaseUpgrade,
    reset,
    addBonus,
    nextCost,
  };
}
