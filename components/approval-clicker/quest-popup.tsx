"use client";

import { formatApprovals } from "@/lib/approval-clicker/format";

type Props = {
  bonus: number;
  onCollect: () => void;
};

export function QuestPopup({ bonus, onCollect }: Props) {
  return (
    <button
      type="button"
      onClick={onCollect}
      className="fixed animate-bounce z-50 flex flex-col items-center gap-1 bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-bold px-4 py-3 rounded-xl shadow-lg border-2 border-yellow-500 cursor-pointer"
      style={{ top: "38%", right: "8%" }}
      aria-label="신규 안건 수령"
    >
      <span className="text-xl">📩</span>
      <span className="text-sm">신규 안건</span>
      <span className="text-xs font-normal opacity-80">
        +{formatApprovals(Math.floor(bonus))}건
      </span>
    </button>
  );
}
