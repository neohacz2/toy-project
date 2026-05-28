"use client";

import { useRef } from "react";

import { UPGRADES } from "@/config/approval-clicker";
import type { GameState, UpgradeId } from "@/types/approval-clicker";

import { UpgradeCard } from "./upgrade-card";

type Props = {
  approvals: number;
  upgradesPurchased: GameState["upgradesPurchased"];
  costMultiplier: number;
  onPurchase: (upgradeId: UpgradeId) => void;
};

export function UpgradeList({ approvals, upgradesPurchased, costMultiplier, onPurchase }: Props) {
  // 한번 보인 업그레이드는 결재가 줄어도 사라지지 않도록 최고치 추적
  const peakRef = useRef(0);
  peakRef.current = Math.max(peakRef.current, approvals);
  const visible = UPGRADES.filter((u) => peakRef.current >= u.unlockAt);
  if (visible.length === 0) return null;

  return (
    <section>
      <h2 className="text-xs font-bold uppercase mb-2 tracking-wide text-muted-foreground">
        업그레이드
      </h2>
      <div className="flex flex-col gap-2">
        {visible.map((upgrade) => (
          <UpgradeCard
            key={upgrade.id}
            upgrade={upgrade}
            purchased={upgradesPurchased.includes(upgrade.id)}
            approvals={approvals}
            costMultiplier={costMultiplier}
            onPurchase={() => onPurchase(upgrade.id)}
          />
        ))}
      </div>
    </section>
  );
}
