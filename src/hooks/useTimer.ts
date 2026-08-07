import { useCallback, useEffect, useRef, useState } from 'react';

export interface Timer {
  elapsed: number;
  running: boolean;
  start: () => void;
  stop: () => void;
  reset: () => void;
}

/**
 * Cronómetro anclado a `Date.now()` en lugar de a un contador acumulado: no se
 * desincroniza si el navegador ralentiza los intervalos en segundo plano.
 */
export function useTimer(): Timer {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const startedAt = useRef<number | null>(null);
  const offset = useRef(0);

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      if (startedAt.current === null) return;
      setElapsed(offset.current + (Date.now() - startedAt.current));
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const start = useCallback(() => {
    setRunning((isRunning) => {
      if (isRunning) return isRunning;
      startedAt.current = Date.now();
      return true;
    });
  }, []);

  const stop = useCallback(() => {
    setRunning((isRunning) => {
      if (!isRunning || startedAt.current === null) return isRunning;
      offset.current += Date.now() - startedAt.current;
      startedAt.current = null;
      setElapsed(offset.current);
      return false;
    });
  }, []);

  const reset = useCallback(() => {
    startedAt.current = null;
    offset.current = 0;
    setElapsed(0);
    setRunning(false);
  }, []);

  return { elapsed, running, start, stop, reset };
}
