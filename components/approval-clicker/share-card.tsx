"use client";

import { forwardRef } from "react";
import { Stamp } from "lucide-react";

import { formatApprovals } from "@/lib/approval-clicker/format";

const WITTY_LINES = [
  "이제 결재는 남이 합니다",
  "도장 한 번에 세상이 달라졌습니다",
  "결재 중독 완치 불가",
  "당신의 엄지는 역사가 됩니다",
  "비로소 결재의 무게를 알았습니다",
  "다음 목표: 우주 결재",
  "사원 시절이 그리울 수도 있습니다",
];

type Props = {
  totalApprovals: number;
  playTimeMs: number;
};

function formatPlayTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}시간 ${m}분 ${sec}초`;
  if (m > 0) return `${m}분 ${sec}초`;
  return `${sec}초`;
}

function pickLine(approvals: number): string {
  return WITTY_LINES[approvals % WITTY_LINES.length];
}

export const ShareCard = forwardRef<HTMLDivElement, Props>(
  function ShareCard({ totalApprovals, playTimeMs }, ref) {
    return (
      <div
        ref={ref}
        className="bg-white border-2 border-gray-200 rounded-xl p-6 text-center"
        style={{ width: 320, fontFamily: "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif" }}
      >
        <div className="flex justify-center mb-3">
          <div className="size-16 rounded-full border-2 border-gray-800 flex items-center justify-center bg-gray-50">
            <Stamp className="size-8" strokeWidth={1.5} />
          </div>
        </div>
        <div className="text-xl font-bold mb-1">당신은 회장입니다</div>
        <div className="text-sm text-gray-500 mb-4">
          {formatPlayTime(playTimeMs)} 만에
        </div>
        <div className="text-base font-semibold mb-4">
          {`총 ${formatApprovals(Math.floor(totalApprovals))}건 결재`}
        </div>
        <div className="text-sm italic text-gray-600 mb-4">
          "{pickLine(Math.floor(totalApprovals))}"
        </div>
        <div className="text-xs text-gray-400 border-t pt-3 mt-2">
          결재 클릭커 · made with Claude Code
        </div>
      </div>
    );
  }
);
