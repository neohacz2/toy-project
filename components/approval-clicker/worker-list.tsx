"use client";

import { Lock } from "lucide-react";

import { LOCKED_RANK_NAMES, RANKS } from "@/config/approval-clicker";
import type { GameState, RankId } from "@/types/approval-clicker";

import { WorkerCard } from "./worker-card";

type Props = {
  approvals: number;
  ranksOwned: GameState["ranksOwned"];
  onEmploy: (rankId: RankId) => void;
};

export function WorkerList({ approvals, ranksOwned, onEmploy }: Props) {
  return (
    <section>
      <h2 className="text-xs font-bold uppercase mb-2 tracking-wide text-muted-foreground">
        자동 결재자
      </h2>
      <div className="flex flex-col gap-2">
        {RANKS.map((rank) => (
          <WorkerCard
            key={rank.id}
            rank={rank}
            owned={ranksOwned[rank.id] ?? 0}
            approvals={approvals}
            onEmploy={() => onEmploy(rank.id)}
          />
        ))}
        {LOCKED_RANK_NAMES.map((name) => (
          <div
            key={name}
            className="border rounded-md p-3 opacity-50 bg-muted flex items-center gap-1.5"
          >
            <Lock className="size-3" />
            <span className="text-sm font-semibold">{name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
