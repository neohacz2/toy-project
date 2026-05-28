"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type QuestState = {
  active: boolean;
  bonus: number;
};

const MIN_INTERVAL_MS = 30_000;
const MAX_INTERVAL_MS = 90_000;
const EXPIRE_MS = 10_000;

function randBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function useQuest(perSecond: number) {
  const [quest, setQuest] = useState<QuestState>({ active: false, bonus: 0 });
  const perSecondRef = useRef(perSecond);
  const currentBonusRef = useRef(0);
  const expireTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    perSecondRef.current = perSecond;
  }, [perSecond]);

  const clearExpire = () => {
    if (expireTimerRef.current !== null) {
      clearTimeout(expireTimerRef.current);
      expireTimerRef.current = null;
    }
  };

  const scheduleNext = () => {
    if (scheduleTimerRef.current !== null) {
      clearTimeout(scheduleTimerRef.current);
    }
    const delay = randBetween(MIN_INTERVAL_MS, MAX_INTERVAL_MS);
    scheduleTimerRef.current = setTimeout(() => {
      if (document.visibilityState !== "visible") return;
      if (perSecondRef.current <= 0) { scheduleNext(); return; }
      const bonusSec = randBetween(30, 90);
      const bonus = perSecondRef.current * bonusSec;
      currentBonusRef.current = bonus;
      setQuest({ active: true, bonus });
      expireTimerRef.current = setTimeout(() => {
        currentBonusRef.current = 0;
        setQuest({ active: false, bonus: 0 });
        scheduleNext();
      }, EXPIRE_MS);
    }, delay);
  };

  const collectQuest = useCallback((): number => {
    clearExpire();
    const bonus = currentBonusRef.current;
    currentBonusRef.current = 0;
    setQuest({ active: false, bonus: 0 });
    scheduleNext();
    return bonus;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === "hidden") {
        clearExpire();
        if (scheduleTimerRef.current !== null) {
          clearTimeout(scheduleTimerRef.current);
          scheduleTimerRef.current = null;
        }
        currentBonusRef.current = 0;
        setQuest({ active: false, bonus: 0 });
      } else {
        scheduleNext();
      }
    }

    document.addEventListener("visibilitychange", handleVisibility);
    scheduleNext();

    return () => {
      clearExpire();
      if (scheduleTimerRef.current !== null) clearTimeout(scheduleTimerRef.current);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { quest, collectQuest };
}
