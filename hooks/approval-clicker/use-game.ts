"use client";

import { useCallback, useReducer } from "react";

import type { GameState } from "@/types/approval-clicker";

type Action = { type: "CLICK" };

function initialState(): GameState {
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
    default:
      return state;
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  const click = useCallback(() => {
    dispatch({ type: "CLICK" });
  }, []);

  return { state, click };
}
