"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { DIFFICULTIES } from "@/config/approval-clicker";
import { formatApprovals } from "@/lib/approval-clicker/format";
import { useGame } from "@/hooks/approval-clicker/use-game";
import { useQuest } from "@/hooks/approval-clicker/use-quest";
import type { DifficultyId } from "@/types/approval-clicker";

import { MenuButton } from "./menu-button";
import { QuestPopup } from "./quest-popup";
import { ResetConfirmModal } from "./reset-confirm-modal";
import { ResultModal } from "./result-modal";
import { StampButton } from "./stamp-button";
import { StatsDisplay } from "./stats-display";
import { UpgradeList } from "./upgrade-list";
import { WorkerList } from "./worker-list";
import { YagunCounter } from "./yagun-counter";

export function GamePage() {
  const {
    state, perSecond, autoMultiplier,
    click, employ, purchaseUpgrade, addBonus, reset, setDifficulty,
  } = useGame();
  const { quest, collectQuest } = useQuest(perSecond);

  const difficultyConfig = DIFFICULTIES.find((d) => d.id === state.difficulty) ?? DIFFICULTIES[1];
  const costMultiplier = difficultyConfig.costMultiplier;

  const chairmanReached = state.chairmanReachedAt !== null;
  const chairmanReachedOnMount = useRef(chairmanReached);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalShown, setModalShown] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (chairmanReached && !modalShown && !chairmanReachedOnMount.current) {
      setModalOpen(true);
      setModalShown(true);
    }
  }, [chairmanReached, modalShown]);

  const playTimeMs = state.chairmanReachedAt
    ? state.chairmanReachedAt - state.gameStartedAt
    : Date.now() - state.gameStartedAt;

  const handleCollectQuest = useCallback(() => {
    const bonus = collectQuest();
    if (bonus > 0) {
      addBonus(bonus);
      toast.success(`📩 +${formatApprovals(Math.floor(bonus))}건 결재 완료`);
    }
  }, [collectQuest, addBonus]);

  const handleResetConfirm = useCallback(() => {
    reset();
    setResetOpen(false);
    setModalShown(false);
  }, [reset]);

  const handleDifficultyChange = useCallback((d: DifficultyId) => {
    setDifficulty(d);
  }, [setDifficulty]);

  return (
    <main className="max-w-5xl mx-auto p-6">
      <header className="flex items-center justify-between mb-4 pb-3 border-b">
        <h1 className="text-lg font-bold">결재 클릭커</h1>
        <div className="flex items-center gap-3">
          <YagunCounter gameStartedAt={state.gameStartedAt} />
          <MenuButton
            difficulty={state.difficulty}
            onDifficultyChange={handleDifficultyChange}
            onResetClick={() => setResetOpen(true)}
          />
        </div>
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
            autoMultiplier={autoMultiplier}
            costMultiplier={costMultiplier}
            onEmploy={employ}
          />
          <UpgradeList
            approvals={state.approvals}
            upgradesPurchased={state.upgradesPurchased}
            costMultiplier={costMultiplier}
            onPurchase={purchaseUpgrade}
          />
        </div>
      </div>

      <ResultModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        totalApprovals={state.approvals}
        playTimeMs={playTimeMs}
      />

      <ResetConfirmModal
        open={resetOpen}
        onConfirm={handleResetConfirm}
        onCancel={() => setResetOpen(false)}
      />

      {quest.active && (
        <QuestPopup bonus={quest.bonus} onCollect={handleCollectQuest} />
      )}
    </main>
  );
}
