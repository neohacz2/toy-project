"use client";

import { MoreVertical } from "lucide-react";

import { useGame } from "@/hooks/approval-clicker/use-game";

import { StampButton } from "./stamp-button";
import { StatsDisplay } from "./stats-display";
import { UpgradeList } from "./upgrade-list";
import { WorkerList } from "./worker-list";

export function GamePage() {
  const { state, perSecond, click, employ, purchaseUpgrade } = useGame();

  const chairmanReached = state.chairmanReachedAt !== null;

  return (
    <main className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between mb-4 pb-3 border-b">
        <h1 className="text-lg font-bold">결재 클릭커</h1>
        <button
          type="button"
          aria-label="메뉴"
          className="size-7 rounded border flex items-center justify-center"
        >
          <MoreVertical className="size-4" />
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] gap-6">
        <div className="flex flex-col items-center md:py-6">
          <StatsDisplay approvals={state.approvals} perSecond={perSecond} />
          <div className="my-4">
            <StampButton onClick={click} />
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">
            ↑ 도장 클릭 +1건
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <WorkerList
            approvals={state.approvals}
            ranksOwned={state.ranksOwned}
            chairmanReached={chairmanReached}
            onEmploy={employ}
          />
          <UpgradeList
            approvals={state.approvals}
            upgradesPurchased={state.upgradesPurchased}
            onPurchase={purchaseUpgrade}
          />
        </div>
      </div>
    </main>
  );
}
