"use client";

import { Check } from "lucide-react";
import { memo } from "react";

import type { Upgrade } from "@/config/approval-clicker";
import { formatApprovals } from "@/lib/approval-clicker/format";

type Props = {
  upgrade: Upgrade;
  purchased: boolean;
  approvals: number;
  costMultiplier: number;
  onPurchase: () => void;
};

function UpgradeCardImpl({ upgrade, purchased, approvals, costMultiplier, onPurchase }: Props) {
  if (purchased) {
    return (
      <div className="border rounded-md p-3 bg-muted flex items-center gap-2">
        <Check className="size-4 shrink-0 text-muted-foreground" />
        <div>
          <div className="font-semibold text-sm">{upgrade.name}</div>
          <div className="text-xs text-muted-foreground">{upgrade.description} (구매됨)</div>
        </div>
      </div>
    );
  }

  const cost = Math.ceil(upgrade.cost * costMultiplier);
  const canAfford = approvals >= cost;

  return (
    <div className="border rounded-md p-3 bg-card flex items-center justify-between">
      <div>
        <div className="font-semibold text-sm">{upgrade.name}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{upgrade.description}</div>
      </div>
      <div className="text-right">
        <div className="text-xs tabular-nums">{formatApprovals(cost)}건</div>
        <button
          type="button"
          onClick={onPurchase}
          disabled={!canAfford}
          aria-label={`${upgrade.name} 구매`}
          className="mt-1 border rounded px-3 py-1 text-xs disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent"
        >
          구매
        </button>
      </div>
    </div>
  );
}

export const UpgradeCard = memo(UpgradeCardImpl);
