"use client";

import { UPGRADES } from "@/config/approval-clicker";
import type { GameState, UpgradeId } from "@/types/approval-clicker";

import { UpgradeCard } from "./upgrade-card";

type Props = {
  approvals: number;
  upgradesPurchased: GameState["upgradesPurchased"];
  onPurchase: (upgradeId: UpgradeId) => void;
};

export function UpgradeList({ approvals, upgradesPurchased, onPurchase }: Props) {
  const visible = UPGRADES.filter((u) => approvals >= u.unlockAt);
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
            onPurchase={() => onPurchase(upgrade.id)}
          />
        ))}
      </div>
    </section>
  );
}
