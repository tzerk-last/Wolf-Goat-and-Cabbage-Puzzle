import type {
  GameState,
  Level,
  TokenId,
  Validation,
  ValidationCode,
} from './types';

const ok: Validation = { ok: true, code: 'ok', message: '' };

const fail = (code: ValidationCode, message: string): Validation => ({
  ok: false,
  code,
  message,
});

function currentShore(state: GameState): TokenId[] {
  return state.boatSide === 'left' ? state.leftIsland : state.rightIsland;
}

/** ¿Puede este animal subir a la barca ahora mismo? */
export function validateSelection(
  state: GameState,
  level: Level,
  tokenId: TokenId,
): Validation {
  if (state.status !== 'playing') {
    return fail('not-playing', 'La partida ya terminó.');
  }
  if (!currentShore(state).includes(tokenId)) {
    return fail('wrong-side', 'Ese animal está en la otra orilla.');
  }
  if (state.selectedAnimals.length >= level.boatCapacity) {
    return fail(
      'boat-full',
      level.boatCapacity === 1
        ? 'La barca sólo lleva un animal por viaje.'
        : `La barca lleva ${level.boatCapacity} animales como máximo.`,
    );
  }
  return ok;
}

/**
 * El jugador rema siempre, así que cruzar de vacío es legal por defecto —y a
 * veces obligatorio. Los niveles con `minPassengers` cierran esa puerta.
 */
export function validateMove(state: GameState, level: Level): Validation {
  if (state.status !== 'playing') {
    return fail('already-finished', 'La partida ya terminó.');
  }
  if (state.selectedAnimals.length > level.boatCapacity) {
    return fail('boat-full', 'Hay más animales de los que caben en la barca.');
  }
  if (state.selectedAnimals.length < (level.minPassengers ?? 0)) {
    return fail(
      'needs-passenger',
      'En este nivel la corriente es fuerte: necesitas al menos un animal a bordo para cruzar.',
    );
  }
  return ok;
}

/** Texto del botón «Cruzar» según lo que haya embarcado. */
export function crossingLabel(state: GameState): string {
  if (state.selectedAnimals.length === 0) return 'Cruzar solo';
  return state.selectedAnimals.length === 1 ? 'Cruzar' : 'Cruzar con los dos';
}
