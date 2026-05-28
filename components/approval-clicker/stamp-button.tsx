"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Stamp } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  onClick: () => void;
};

const COMBO_RESET_MS = 1500;

function getComboTier(combo: number): 0 | 1 | 2 | 3 | 4 {
  if (combo >= 50) return 4;
  if (combo >= 20) return 3;
  if (combo >= 10) return 2;
  if (combo >= 5)  return 1;
  return 0;
}

function getComboLabel(combo: number): string {
  if (combo >= 50) return `×${combo} FEVER!!`;
  if (combo >= 20) return `×${combo} COMBO!!`;
  if (combo >= 10) return `×${combo} COMBO`;
  return `×${combo}`;
}

const tierColors: Record<number, string> = {
  1: "text-yellow-600 dark:text-yellow-400",
  2: "text-orange-500",
  3: "text-red-500",
  4: "text-red-600 font-extrabold animate-pulse",
};

const tierGlow: Record<number, string> = {
  0: "",
  1: "shadow-[0_0_8px_2px_rgba(234,179,8,0.3)]",
  2: "shadow-[0_0_12px_4px_rgba(249,115,22,0.4)]",
  3: "shadow-[0_0_18px_6px_rgba(239,68,68,0.5)]",
  4: "shadow-[0_0_28px_10px_rgba(239,68,68,0.65)]",
};

export function StampButton({ onClick }: Props) {
  const [combo, setCombo] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleClick = useCallback(() => {
    onClick();
    setCombo((c) => c + 1);
    setAnimKey((k) => k + 1);

    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => setCombo(0), COMBO_RESET_MS);
  }, [onClick]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const tier = getComboTier(combo);
  const shakeClass = tier > 0 ? `stamp-combo-${tier}` : "";

  return (
    <div className="relative flex flex-col items-center">
      {combo >= 5 && (
        <div
          key={`label-${Math.floor(combo / 5)}`}
          className={cn(
            "mb-2 text-sm font-bold tabular-nums transition-all",
            "animate-in fade-in zoom-in-75 duration-150",
            tierColors[tier] ?? "text-foreground",
          )}
        >
          {getComboLabel(combo)}
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        aria-label="도장 클릭"
        className={cn(
          "size-40 rounded-full border-4 border-foreground bg-muted",
          "flex items-center justify-center",
          "transition-[box-shadow] active:scale-95 hover:bg-background",
          "cursor-pointer",
          tierGlow[tier],
        )}
      >
        {/* key 변경으로 shake 애니메이션 재실행 — 버튼은 유지 */}
        <span key={animKey} className={shakeClass}>
          <Stamp className="size-16" strokeWidth={1.5} />
        </span>
      </button>
    </div>
  );
}
