"use client";

import { Stamp } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  onClick: () => void;
};

export function StampButton({ onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="도장 클릭"
      className={cn(
        "size-40 rounded-full border-4 border-foreground bg-muted",
        "flex items-center justify-center",
        "transition-transform active:scale-95 hover:bg-background",
        "cursor-pointer",
      )}
    >
      <Stamp className="size-16" strokeWidth={1.5} />
    </button>
  );
}
