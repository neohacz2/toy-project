"use client";

import { Lock } from "lucide-react";

const LOCKED_RANKS = ["대리", "과장", "차장", "부장", "임원", "사장", "회장"];

export function WorkerListPlaceholder() {
  return (
    <section>
      <h2 className="text-xs font-bold uppercase mb-2 tracking-wide text-muted-foreground">
        자동 결재자
      </h2>
      <div className="flex flex-col gap-2">
        <div className="border rounded-md p-3 bg-card flex items-center justify-between">
          <div>
            <div className="font-semibold text-sm">사원</div>
            <div className="text-xs text-muted-foreground">초당 +0.1건/초</div>
          </div>
          <div className="text-right">
            <div className="text-xs">15건</div>
            <button
              type="button"
              disabled
              className="mt-1 border rounded px-3 py-1 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              +1 고용
            </button>
          </div>
        </div>
        {LOCKED_RANKS.map((name) => (
          <div
            key={name}
            className="border rounded-md p-3 opacity-50 bg-muted flex items-center gap-1.5"
          >
            <Lock className="size-3" />
            <span className="text-sm font-semibold">{name}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
