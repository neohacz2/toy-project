"use client";

import { memo } from "react";

import type { Rank } from "@/config/approval-clicker";
import { formatApprovals } from "@/lib/approval-clicker/format";
import { nextRankCost } from "@/lib/approval-clicker/math";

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

  return (
    <div className="border rounded-md p-3 bg-card flex items-center justify-between">
      <div>
        <div className="font-semibold text-sm">
          {rank.name}
          {owned > 0 && (
            <span className="text-xs text-muted-foreground ml-1.5">×{owned}</span>
          )}
        </div>
        <div className="text-xs text-muted-foreground mt-0.5 tabular-nums">
          초당 +{perSecond.toFixed(1)}건/초
        </div>
      </div>
      <div className="text-right">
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
  );
}

export const WorkerCard = memo(WorkerCardImpl);
