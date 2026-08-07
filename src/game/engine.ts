import {
  countBySpecies,
  describeViolation,
  findBrokenRule,
  tokensInvolvedIn,
} from './rules';
import { speciesOf } from './species';
import type {
  GameState,
  Level,
  Side,
  Token,
  TokenId,
  Violation,
} from './types';
import { validateMove, validateSelection } from './validator';

export const opposite = (side: Side): Side =>
  side === 'left' ? 'right' : 'left';

/**
 * Los ids se derivan del roster de forma determinista (`sheep#0`), así el estado
 * es serializable y no necesita una tabla de tokens en memoria.
 */
export function buildTokens(level: Level): Token[] {
  return level.roster.flatMap(({ species, count }) =>
    Array.from({ length: count }, (_, index) => ({
      id: `${species}#${index}`,
      species,
    })),
  );
}

export function totalAnimals(level: Level): number {
  return level.roster.reduce((sum, entry) => sum + entry.count, 0);
}

export function createGame(level: Level): GameState {
  return {
    levelId: level.id,
    leftIsland: buildTokens(level).map((token) => token.id),
    rightIsland: [],
    boatSide: 'left',
    selectedAnimals: [],
    moves: 0,
    status: 'playing',
    violation: null,
  };
}

export const restart = createGame;

export function islandOf(state: GameState, side: Side): TokenId[] {
  return side === 'left' ? state.leftIsland : state.rightIsland;
}

/** Animales visibles en tierra: los embarcados se dibujan dentro de la barca. */
export function shoreTokens(state: GameState, side: Side): TokenId[] {
  return islandOf(state, side).filter(
    (token) => !state.selectedAnimals.includes(token),
  );
}

export function selectAnimal(
  state: GameState,
  level: Level,
  tokenId: TokenId,
): GameState {
  if (state.selectedAnimals.includes(tokenId)) {
    return {
      ...state,
      selectedAnimals: state.selectedAnimals.filter((id) => id !== tokenId),
    };
  }
  if (!validateSelection(state, level, tokenId).ok) return state;
  return { ...state, selectedAnimals: [...state.selectedAnimals, tokenId] };
}

export function clearSelection(state: GameState): GameState {
  return { ...state, selectedAnimals: [] };
}

export function checkWin(state: GameState, level: Level): boolean {
  return state.rightIsland.length === totalAnimals(level);
}

/**
 * Sólo puede romperse una regla en la orilla que el jugador acaba de abandonar:
 * donde él está, vigila.
 */
export function checkLose(state: GameState, level: Level): Violation | null {
  const abandoned = opposite(state.boatSide);
  const tokens = islandOf(state, abandoned);
  const counts = countBySpecies(tokens);
  const rule = findBrokenRule(counts, level.rules);
  if (!rule) return null;
  return {
    side: abandoned,
    rule,
    tokens: tokensInvolvedIn(rule, tokens),
    message: describeViolation(rule, counts),
  };
}

/**
 * `moveAnimal`: única transición que consume un movimiento. Embarca la selección,
 * cruza, y sólo entonces resuelve victoria o derrota.
 */
export function moveAnimal(state: GameState, level: Level): GameState {
  if (!validateMove(state, level).ok) return state;

  const target = opposite(state.boatSide);
  const cargo = state.selectedAnimals;

  const leaving = (tokens: TokenId[]) =>
    tokens.filter((token) => !cargo.includes(token));

  const crossed: GameState = {
    ...state,
    leftIsland:
      target === 'left'
        ? [...state.leftIsland, ...cargo]
        : leaving(state.leftIsland),
    rightIsland:
      target === 'right'
        ? [...state.rightIsland, ...cargo]
        : leaving(state.rightIsland),
    boatSide: target,
    selectedAnimals: [],
    moves: state.moves + 1,
  };

  if (checkWin(crossed, level)) return { ...crossed, status: 'won' };

  const violation = checkLose(crossed, level);
  if (violation) return { ...crossed, status: 'lost', violation };

  return crossed;
}

/**
 * ¿Qué orilla quedaría en peligro si el jugador cruzara ahora mismo con la carga
 * embarcada? Alimenta el aviso preventivo del tablero sin revelar la solución.
 */
export function previewDanger(state: GameState, level: Level): Side | null {
  if (state.status !== 'playing') return null;
  const abandoned = state.boatSide;
  const remaining = shoreTokens(state, abandoned);
  const rule = findBrokenRule(countBySpecies(remaining), level.rules);
  return rule ? abandoned : null;
}

/** Deshacer se implementa en el hook con una pila de estados; el motor es puro. */
export function isTokenSelectable(
  state: GameState,
  level: Level,
  tokenId: TokenId,
): boolean {
  return (
    state.selectedAnimals.includes(tokenId) ||
    validateSelection(state, level, tokenId).ok
  );
}

export function sideOfToken(state: GameState, tokenId: TokenId): Side {
  return state.leftIsland.includes(tokenId) ? 'left' : 'right';
}

export function speciesSummary(tokens: readonly TokenId[]): string[] {
  const counts = countBySpecies(tokens);
  return Object.keys(counts).map((species) => `${counts[species]}× ${species}`);
}

export { speciesOf };
