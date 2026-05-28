import type { DifficultyId, GameState } from "@/types/approval-clicker";

const STORAGE_KEY = "approval-clicker:v1";

// difficulty는 신규 필드라 구버전 저장 데이터에 없을 수 있음
type StoredGameState = Omit<GameState, "difficulty"> & { difficulty?: DifficultyId };

export function saveGame(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage 쓰기 실패 (시크릿 모드 등) — 무시
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidGameState(parsed)) return null;
    return { difficulty: "medium", ...parsed };
  } catch {
    return null;
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

function isValidGameState(v: unknown): v is StoredGameState {
  if (typeof v !== "object" || v === null) return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.approvals === "number" &&
    typeof s.ranksOwned === "object" &&
    s.ranksOwned !== null &&
    Array.isArray(s.upgradesPurchased) &&
    (s.chairmanReachedAt === null || typeof s.chairmanReachedAt === "number") &&
    typeof s.gameStartedAt === "number"
  );
}
