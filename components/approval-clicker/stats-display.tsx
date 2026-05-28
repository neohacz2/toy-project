"use client";

type Props = {
  approvals: number;
  perSecond: number;
};

export function StatsDisplay({ approvals, perSecond }: Props) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold tabular-nums">
        {approvals.toLocaleString("ko-KR")}건
      </div>
      <div className="text-xs text-muted-foreground mt-1 tabular-nums">
        초당 +{perSecond.toFixed(1)}건/초
      </div>
    </div>
  );
}
