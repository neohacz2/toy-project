"use client";

import { formatApprovalDisplay } from "@/lib/approval-clicker/format";

type Props = {
  approvals: number;
  perSecond: number;
};

export function StatsDisplay({ approvals, perSecond }: Props) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold tabular-nums">
        {`${formatApprovalDisplay(approvals)}건`}
      </div>
      <div className="text-xs text-muted-foreground mt-1 tabular-nums">
        초당 자동 결재 {perSecond.toFixed(1)}건/초
      </div>
    </div>
  );
}
