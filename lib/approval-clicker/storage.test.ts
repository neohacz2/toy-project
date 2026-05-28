import { afterEach, describe, expect, it } from "vitest";

import type { GameState } from "@/types/approval-clicker";

import { clearGame, loadGame, saveGame } from "./storage";

const VALID_STATE: GameState = {
  approvals: 1234,
  ranksOwned: { staff: 3 },
  upgradesPurchased: [],
  chairmanReachedAt: null,
  gameStartedAt: 1000000,
  difficulty: "medium",
};

afterEach(() => {
  localStorage.clear();
});

describe("storage — save / load 라운드트립", () => {
  it("저장 후 로드하면 동일 상태 반환", () => {
    saveGame(VALID_STATE);
    const loaded = loadGame();
    expect(loaded).toEqual(VALID_STATE);
  });

  it("localStorage 키가 'approval-clicker:v1'로 저장됨", () => {
    saveGame(VALID_STATE);
    expect(localStorage.getItem("approval-clicker:v1")).not.toBeNull();
  });

  it("저장 내용 없으면 null 반환", () => {
    expect(loadGame()).toBeNull();
  });

  it("손상된 JSON이면 null 반환 (앱 크래시 없음)", () => {
    localStorage.setItem("approval-clicker:v1", "{ bad json ]]");
    expect(loadGame()).toBeNull();
  });

  it("필수 필드 누락 객체면 null 반환", () => {
    localStorage.setItem("approval-clicker:v1", JSON.stringify({ approvals: 1 }));
    expect(loadGame()).toBeNull();
  });

  it("clearGame() 후 loadGame() → null", () => {
    saveGame(VALID_STATE);
    clearGame();
    expect(loadGame()).toBeNull();
  });
});

describe("storage — 불변 규칙 '데이터 일관성': 저장값 동기화", () => {
  it("saveGame 직후 localStorage 값이 state.approvals와 일치", () => {
    const state = { ...VALID_STATE, approvals: 999 };
    saveGame(state);
    const raw = JSON.parse(localStorage.getItem("approval-clicker:v1") ?? "{}") as Record<string, unknown>;
    expect(raw.approvals).toBe(999);
  });
});
