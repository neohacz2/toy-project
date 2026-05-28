"use client";

import { memo } from "react";

import type { Rank } from "@/config/approval-clicker";
import type { RankId } from "@/types/approval-clicker";
import { formatApprovals } from "@/lib/approval-clicker/format";
import { nextRankCost } from "@/lib/approval-clicker/math";
import { cn } from "@/lib/utils";

const RANK_EMOJI: Record<RankId, string> = {
  "staff":            "🧑",
  "junior":           "🧑‍💻",
  "manager":          "👔",
  "senior-manager":   "💼",
  "director":         "📋",
  "executive":        "🎩",
  "president":        "🔑",
  "chairman":         "👑",
  "honorary-chairman":"🏆",
};

const MAX_ICONS = 10;

type IconRowProps = { owned: number; emoji: string };

function IconRow({ owned, emoji }: IconRowProps) {
  const visible = Math.min(owned, MAX_ICONS);
  const extra = owned - visible;

  return (
    <div className="flex flex-wrap gap-0.5 mt-1.5">
      {Array.from({ length: visible }, (_, i) => (
        <span
          key={i === visible - 1 ? `last-${owned}` : i}
          className={cn(
            "text-base leading-none select-none",
            i === visible - 1 && extra === 0
              ? "animate-in zoom-in-50 duration-150"
              : "",
          )}
        >
          {emoji}
        </span>
      ))}
      {extra > 0 && (
        <span
          key={`extra-${owned}`}
          className="text-xs text-muted-foreground self-center animate-in fade-in duration-150"
        >
          +{extra}
        </span>
      )}
    </div>
  );
}

type Props = {
  rank: Rank;
  owned: number;
  approvals: number;
  autoMultiplier: number;
  costMultiplier: number;
  onEmploy: () => void;
};

function WorkerCardImpl({ rank, owned, approvals, autoMultiplier, costMultiplier, onEmploy }: Props) {
  const cost = Math.ceil(nextRankCost(rank.baseCost, owned) * costMultiplier);
  const canAfford = approvals >= cost;
  const perSecond = owned * rank.basePerSecond * autoMultiplier;
  const emoji = RANK_EMOJI[rank.id];

  return (
    <div className="border rounded-md p-3 bg-card">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-sm">
            {rank.name}
            {owned > 0 && (
              <span className="text-xs text-muted-foreground ml-1.5">×{owned}</span>
            )}
          </div>
          <div className="text-xs text-muted-foreground tabular-nums">
            초당 +{perSecond.toFixed(1)}건/초
          </div>
          {owned > 0 && <IconRow owned={owned} emoji={emoji} />}
        </div>

        <div className="text-right shrink-0">
          <div className="text-xs tabular-nums">{formatApprovals(cost)}건</div>
          <button
            type="button"
            onClick={onEmploy}
            disabled={!canAfford}
            aria-label={`${rank.name} +1 고용`}
            className="mt-1 border rounded px-3 py-1 text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent"
          >
            +1 고용
          </button>
        </div>
      </div>
    </div>
  );
}

export const WorkerCard = memo(WorkerCardImpl);
