"use client";

import { Lock } from "lucide-react";

import { RANKS } from "@/config/approval-clicker";
import type { GameState, RankId } from "@/types/approval-clicker";

import { WorkerCard } from "./worker-card";

type Props = {
  approvals: number;
  ranksOwned: GameState["ranksOwned"];
  chairmanReached: boolean;
  autoMultiplier: number;
  onEmploy: (rankId: RankId) => void;
};

export function WorkerList({ approvals, ranksOwned, chairmanReached, autoMultiplier, onEmploy }: Props) {
  return (
    <section>
      <h2 className="text-xs font-bold uppercase mb-2 tracking-wide text-muted-foreground">
        자동 결재자
      </h2>
      <div className="flex flex-col gap-2">
        {RANKS.map((rank) => {
          // 명예회장은 chairmanReached 플래그로 별도 잠금 해제
          const isHonorary = rank.id === "honorary-chairman";
          const unlocked = isHonorary ? chairmanReached : approvals >= rank.unlockAt;

          if (!unlocked) {
            return (
              <div
                key={rank.id}
                className="border rounded-md p-3 opacity-40 bg-muted flex items-center gap-1.5"
              >
                <Lock className="size-3" />
                <span className="text-sm font-semibold">{rank.name}</span>
              </div>
            );
          }

          return (
            <WorkerCard
              key={rank.id}
              rank={rank}
              owned={ranksOwned[rank.id] ?? 0}
              approvals={approvals}
              autoMultiplier={autoMultiplier}
              onEmploy={() => onEmploy(rank.id)}
            />
          );
        })}
      </div>
    </section>
  );
}
