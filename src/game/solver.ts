import { findBrokenRule } from './rules';
import { speciesOf } from './species';
import type { GameState, Level, SpeciesId, TokenId } from './types';

/**
 * Los animales de una misma especie son intercambiables, así que el espacio de
 * búsqueda se reduce a "cuántos hay de cada especie en la orilla izquierda + dónde
 * está la barca". Con eso, un BFS encuentra el óptimo al instante y el juego puede:
 *   · calcular el par de cada nivel sin escribirlo a mano,
 *   · repartir estrellas contra el óptimo real,
 *   · sugerir la siguiente jugada perfecta como pista,
 *   · avisar en desarrollo si un nivel es imposible.
 */

type Cargo = number[];

interface Node {
  left: Cargo;
  boat: 0 | 1;
}

export interface Solution {
  solvable: boolean;
  minMoves: number;
  /** Cargas óptimas, expresadas como vector de conteos por especie. */
  path: Cargo[];
}

const keyOf = (node: Node): string => `${node.left.join(',')}|${node.boat}`;

function toCounts(
  vector: Cargo,
  order: SpeciesId[],
): Record<SpeciesId, number> {
  const counts: Record<SpeciesId, number> = {};
  order.forEach((species, index) => {
    counts[species] = vector[index];
  });
  return counts;
}

function enumerateCargo(available: Cargo, capacity: number): Cargo[] {
  const results: Cargo[] = [];

  const walk = (index: number, remaining: number, acc: Cargo): void => {
    if (index === available.length) {
      results.push([...acc]);
      return;
    }
    const max = Math.min(available[index], remaining);
    for (let take = 0; take <= max; take += 1) {
      acc.push(take);
      walk(index + 1, remaining - take, acc);
      acc.pop();
    }
  };

  walk(0, capacity, []);
  return results;
}

function solveFrom(level: Level, start: Node): Solution {
  const order = level.roster.map((entry) => entry.species);
  const totals = level.roster.map((entry) => entry.count);

  const isSafe = (vector: Cargo): boolean =>
    findBrokenRule(toCounts(vector, order), level.rules) === null;

  const isGoal = (node: Node): boolean =>
    node.boat === 1 && node.left.every((count) => count === 0);

  if (isGoal(start)) return { solvable: true, minMoves: 0, path: [] };

  const seen = new Set<string>([keyOf(start)]);
  let frontier: { node: Node; path: Cargo[] }[] = [{ node: start, path: [] }];

  while (frontier.length > 0) {
    const next: typeof frontier = [];

    for (const { node, path } of frontier) {
      const right = totals.map((total, i) => total - node.left[i]);
      const source = node.boat === 0 ? node.left : right;

      for (const cargo of enumerateCargo(source, level.boatCapacity)) {
        const size = cargo.reduce((sum, n) => sum + n, 0);
        if (size < (level.minPassengers ?? 0)) continue;

        const left =
          node.boat === 0
            ? node.left.map((count, i) => count - cargo[i])
            : node.left.map((count, i) => count + cargo[i]);
        const abandoned = node.boat === 0 ? left : totals.map((t, i) => t - left[i]);
        if (!isSafe(abandoned)) continue;

        const child: Node = { left, boat: node.boat === 0 ? 1 : 0 };
        const key = keyOf(child);
        if (seen.has(key)) continue;
        seen.add(key);

        const childPath = [...path, cargo];
        if (isGoal(child)) {
          return { solvable: true, minMoves: childPath.length, path: childPath };
        }
        next.push({ node: child, path: childPath });
      }
    }

    frontier = next;
  }

  return { solvable: false, minMoves: Infinity, path: [] };
}

function nodeFromState(state: GameState, level: Level): Node {
  const order = level.roster.map((entry) => entry.species);
  const left = order.map(
    (species) =>
      state.leftIsland.filter((token) => speciesOf(token) === species).length,
  );
  return { left, boat: state.boatSide === 'left' ? 0 : 1 };
}

const cache = new Map<number, Solution>();

/** Óptimo del nivel completo, memorizado por id. */
export function solveLevel(level: Level): Solution {
  const cached = cache.get(level.id);
  if (cached) return cached;
  const solution = solveFrom(level, {
    left: level.roster.map((entry) => entry.count),
    boat: 0,
  });
  cache.set(level.id, solution);
  return solution;
}

export const optimalMoves = (level: Level): number => solveLevel(level).minMoves;

/**
 * Pista: la siguiente carga de una solución óptima desde la posición actual.
 * Devuelve `null` si desde aquí ya no hay salida (el jugador debería reiniciar).
 */
export function nextBestMove(state: GameState, level: Level): TokenId[] | null {
  const solution = solveFrom(level, nodeFromState(state, level));
  if (!solution.solvable) return null;

  const cargo = solution.path[0];
  if (!cargo) return [];

  const order = level.roster.map((entry) => entry.species);
  const shore = state.boatSide === 'left' ? state.leftIsland : state.rightIsland;

  return order.flatMap((species, index) =>
    shore.filter((token) => speciesOf(token) === species).slice(0, cargo[index]),
  );
}

/** ¿Sigue habiendo solución desde aquí? Alimenta el aviso de "callejón sin salida". */
export function isStillSolvable(state: GameState, level: Level): boolean {
  return solveFrom(level, nodeFromState(state, level)).solvable;
}
