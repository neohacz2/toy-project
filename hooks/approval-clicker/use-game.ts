"use client";

import { useCallback, useEffect, useMemo, useReducer } from "react";

import { RANKS } from "@/config/approval-clicker";
import { nextRankCost } from "@/lib/approval-clicker/math";
import { loadGame, saveGame } from "@/lib/approval-clicker/storage";
import type { GameState, RankId } from "@/types/approval-clicker";

type Action =
  | { type: "CLICK" }
  | { type: "EMPLOY"; rankId: RankId; cost: number }
  | { type: "TICK"; delta: number };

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

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case "CLICK":
      return { ...state, approvals: state.approvals + 1 };
    case "EMPLOY":
      return {
        ...state,
        approvals: state.approvals - action.cost,
        ranksOwned: {
          ...state.ranksOwned,
          [action.rankId]: (state.ranksOwned[action.rankId] ?? 0) + 1,
        },
      };
    case "TICK":
      return { ...state, approvals: state.approvals + action.delta };
    default:
      return state;
  }
}

function computePerSecond(ranksOwned: GameState["ranksOwned"]): number {
  let sum = 0;
  for (const rank of RANKS) {
    const owned = ranksOwned[rank.id] ?? 0;
    sum += owned * rank.basePerSecond;
  }
  return sum;
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  const perSecond = useMemo(
    () => computePerSecond(state.ranksOwned),
    [state.ranksOwned],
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
    dispatch({ type: "CLICK" });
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

  return { state, perSecond, click, employ, nextCost };
}
