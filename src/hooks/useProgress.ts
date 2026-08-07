import { useCallback, useEffect, useMemo, useState } from 'react';
import { LEVELS } from '../game/levels';
import type { LevelRecord } from '../game/types';

const STORAGE_KEY = 'cruce-del-rio:progress';

type Progress = Record<number, LevelRecord>;

function read(): Progress {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Progress) : {};
  } catch {
    return {};
  }
}

export interface ProgressApi {
  records: Progress;
  totalStars: number;
  maxStars: number;
  isUnlocked: (levelId: number) => boolean;
  recordFor: (levelId: number) => LevelRecord | undefined;
  /** Guarda sólo si mejora la marca anterior. */
  submit: (record: LevelRecord) => void;
  reset: () => void;
}

export function useProgress(): ProgressApi {
  const [records, setRecords] = useState<Progress>(read);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const submit = useCallback((record: LevelRecord) => {
    setRecords((current) => {
      const previous = current[record.levelId];
      if (previous && previous.bestScore >= record.bestScore) {
        return {
          ...current,
          [record.levelId]: {
            ...previous,
            stars: Math.max(previous.stars, record.stars),
            bestMoves: Math.min(previous.bestMoves, record.bestMoves),
            bestTimeMs: Math.min(previous.bestTimeMs, record.bestTimeMs),
          },
        };
      }
      return { ...current, [record.levelId]: record };
    });
  }, []);

  const isUnlocked = useCallback(
    (levelId: number) => {
      const index = LEVELS.findIndex((level) => level.id === levelId);
      if (index <= 0) return true;
      return Boolean(records[LEVELS[index - 1].id]);
    },
    [records],
  );

  const totalStars = useMemo(
    () => Object.values(records).reduce((sum, record) => sum + record.stars, 0),
    [records],
  );

  const reset = useCallback(() => setRecords({}), []);

  return {
    records,
    totalStars,
    maxStars: LEVELS.length * 3,
    isUnlocked,
    recordFor: (levelId: number) => records[levelId],
    submit,
    reset,
  };
}
