import { optimalMoves } from './solver';
import type { Level } from './types';

export const MAX_STARS = 3;

export interface Score {
  stars: number;
  points: number;
  optimal: number;
  extraMoves: number;
}

/**
 * Las estrellas se miden contra la solución óptima que calcula el BFS, no contra
 * un número escrito a mano: un nivel nuevo puntúa bien desde el primer minuto.
 */
export function starsFor(moves: number, optimal: number): number {
  if (moves <= optimal) return 3;
  if (moves <= optimal + 2) return 2;
  return 1;
}

export function scoreFor(level: Level, moves: number, elapsedMs: number): Score {
  const optimal = optimalMoves(level);
  const stars = starsFor(moves, optimal);
  const extraMoves = Math.max(0, moves - optimal);
  const seconds = Math.floor(elapsedMs / 1000);

  const base = 600 + optimal * 60;
  const movePenalty = extraMoves * 45;
  const timePenalty = Math.min(200, Math.max(0, seconds - optimal * 6) * 2);
  const starBonus = stars * 100;

  return {
    stars,
    points: Math.max(120, Math.round(base - movePenalty - timePenalty + starBonus)),
    optimal,
    extraMoves,
  };
}

export function formatTime(ms: number): string {
  const total = Math.floor(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
