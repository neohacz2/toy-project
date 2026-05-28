"use client";

import { useEffect, useState } from "react";

type Props = {
  gameStartedAt: number;
};

function formatElapsed(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((total % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export { formatElapsed };

export function YagunCounter({ gameStartedAt }: Props) {
  const [elapsed, setElapsed] = useState(() => Date.now() - gameStartedAt);

  useEffect(() => {
    setElapsed(Date.now() - gameStartedAt);
    const id = setInterval(() => {
      setElapsed(Date.now() - gameStartedAt);
    }, 1000);
    return () => clearInterval(id);
  }, [gameStartedAt]);

  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      오늘 야근 {formatElapsed(elapsed)}
    </span>
  );
}
