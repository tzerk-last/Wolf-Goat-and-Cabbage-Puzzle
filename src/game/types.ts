/**
 * Contratos del dominio. Ningún componente de UI define reglas: todas viven aquí,
 * en `engine.ts`, `rules.ts` y `validator.ts`.
 */

export type Side = 'left' | 'right';

export type SpeciesId = string;

/** Un token es una instancia concreta de una especie ("oveja #2"). */
export type TokenId = string;

export interface Species {
  id: SpeciesId;
  label: string;
  plural: string;
  glyph: string;
  /** Gradiente de la ficha (clases Tailwind). */
  tile: string;
  /** Anillo de selección (clases Tailwind). */
  ring: string;
  /** Color sólido para estelas y partículas. */
  dot: string;
}

/**
 * Las reglas son datos, no código. Añadir un nivel nuevo = añadir configuración,
 * nunca tocar el motor.
 */
export type Rule =
  | { kind: 'predation'; predator: SpeciesId; prey: SpeciesId }
  | { kind: 'outnumbered'; threatened: SpeciesId; by: SpeciesId };

export interface RosterEntry {
  species: SpeciesId;
  count: number;
}

export type BiomeId = 'meadow' | 'lagoon' | 'dusk';

export interface Level {
  id: number;
  name: string;
  tagline: string;
  hint: string;
  boatCapacity: number;
  /** Pasajeros mínimos por viaje. 0 = el jugador puede remar solo. */
  minPassengers?: number;
  roster: RosterEntry[];
  rules: Rule[];
  biome: BiomeId;
}

export interface Token {
  id: TokenId;
  species: SpeciesId;
}

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export interface Violation {
  side: Side;
  rule: Rule;
  /** Tokens implicados, para poder señalarlos en pantalla. */
  tokens: TokenId[];
  message: string;
}

/**
 * Estado puro y serializable del rompecabezas.
 * `selectedAnimals` es a la vez la selección del jugador y la carga de la barca:
 * una sola fuente de verdad para ambas cosas.
 */
export interface GameState {
  levelId: number;
  leftIsland: TokenId[];
  rightIsland: TokenId[];
  boatSide: Side;
  selectedAnimals: TokenId[];
  moves: number;
  status: GameStatus;
  violation: Violation | null;
}

export type ValidationCode =
  | 'ok'
  | 'not-playing'
  | 'boat-full'
  | 'wrong-side'
  | 'needs-passenger'
  | 'already-finished';

export interface Validation {
  ok: boolean;
  code: ValidationCode;
  message: string;
}

export interface LevelRecord {
  levelId: number;
  bestMoves: number;
  bestScore: number;
  stars: number;
  bestTimeMs: number;
}

export type GameEvent =
  | 'select'
  | 'deselect'
  | 'cross'
  | 'win'
  | 'lose'
  | 'restart'
  | 'blocked';
