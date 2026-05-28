export type RankId =
  | "staff"
  | "junior"
  | "manager"
  | "senior-manager"
  | "director"
  | "executive"
  | "president"
  | "chairman"
  | "honorary-chairman";

export type UpgradeId =
  | "stamp-pen"
  | "e-approval"
  | "fast-track"
  | "remote-work";

export type GameState = {
  approvals: number;
  ranksOwned: Partial<Record<RankId, number>>;
  upgradesPurchased: UpgradeId[];
  chairmanReachedAt: number | null;
  gameStartedAt: number;
};
