import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react';
import {
  checkLose as engineCheckLose,
  checkWin as engineCheckWin,
  createGame,
  moveAnimal as engineMove,
  selectAnimal as engineSelect,
  shoreTokens,
} from '../game/engine';
import { LEVELS, getLevel, nextLevelId } from '../game/levels';
import { scoreFor, type Score } from '../game/scoring';
import { isStillSolvable, nextBestMove, optimalMoves } from '../game/solver';
import type {
  GameEvent,
  GameState,
  Level,
  LevelRecord,
  Side,
  TokenId,
  Validation,
  Violation,
} from '../game/types';
import { validateMove } from '../game/validator';
import { useTimer } from './useTimer';

interface Session {
  state: GameState;
  /** Pila para deshacer; se vacía al reiniciar o cambiar de nivel. */
  history: GameState[];
  hint: TokenId[] | null;
}

type Action =
  | { type: 'start'; level: Level }
  | { type: 'select'; level: Level; tokenId: TokenId }
  | { type: 'cross'; level: Level }
  | { type: 'undo' }
  | { type: 'hint'; level: Level };

function reducer(session: Session, action: Action): Session {
  switch (action.type) {
    case 'start':
      return { state: createGame(action.level), history: [], hint: null };

    case 'select':
      return {
        ...session,
        state: engineSelect(session.state, action.level, action.tokenId),
      };

    case 'cross': {
      const next = engineMove(session.state, action.level);
      if (next === session.state) return session;
      return {
        state: next,
        history: [...session.history, session.state],
        hint: null,
      };
    }

    case 'undo': {
      const previous = session.history.at(-1);
      if (!previous) return session;
      return {
        state: previous,
        history: session.history.slice(0, -1),
        hint: null,
      };
    }

    case 'hint':
      return { ...session, hint: nextBestMove(session.state, action.level) };
  }
}

export interface UseGameOptions {
  initialLevelId?: number;
  /** Efectos externos (audio, háptica) sin acoplarlos al motor. */
  onEvent?: (event: GameEvent) => void;
  onLevelComplete?: (record: LevelRecord) => void;
}

export interface UseGameApi {
  level: Level;
  state: GameState;
  levels: Level[];

  leftIsland: TokenId[];
  rightIsland: TokenId[];
  boatSide: Side;
  selectedAnimals: TokenId[];
  selectedAnimal: TokenId | null;
  moves: number;
  status: GameState['status'];
  timer: number;
  violation: Violation | null;

  optimal: number;
  score: Score | null;
  crossing: Validation;
  hint: TokenId[] | null;
  deadEnd: boolean;
  canUndo: boolean;
  hasNextLevel: boolean;

  startGame: (levelId?: number) => void;
  selectAnimal: (tokenId: TokenId) => void;
  moveAnimal: () => void;
  restart: () => void;
  nextLevel: () => void;
  undo: () => void;
  requestHint: () => void;

  validateMove: () => Validation;
  checkWin: () => boolean;
  checkLose: () => Violation | null;
}

/**
 * Todo el ciclo de vida de una partida vive aquí: los componentes sólo pintan lo
 * que este hook devuelve y llaman a sus acciones. No hay reglas en la UI.
 */
export function useGame(options: UseGameOptions = {}): UseGameApi {
  const { initialLevelId = LEVELS[0].id, onEvent, onLevelComplete } = options;

  const [session, dispatch] = useReducer(
    reducer,
    getLevel(initialLevelId),
    (level): Session => ({ state: createGame(level), history: [], hint: null }),
  );

  const level = getLevel(session.state.levelId);
  const { state } = session;

  // Se desestructura para depender de callbacks estables: si el efecto dependiera
  // del objeto completo se relanzaría en cada tic del cronómetro.
  const {
    elapsed,
    start: startTimer,
    stop: stopTimer,
    reset: resetTimer,
  } = useTimer();

  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;
  const settled = useRef<'won' | 'lost' | null>(null);

  const emit = useCallback(
    (event: GameEvent) => onEvent?.(event),
    [onEvent],
  );

  // El cronómetro arranca con la primera interacción real, no al abrir el nivel.
  const engaged = state.moves > 0 || state.selectedAnimals.length > 0;
  useEffect(() => {
    if (state.status === 'playing' && engaged) startTimer();
  }, [state.status, engaged, startTimer]);

  const score = useMemo(
    () =>
      state.status === 'won' ? scoreFor(level, state.moves, elapsed) : null,
    [state.status, state.moves, level, elapsed],
  );

  const scoreRef = useRef(score);
  scoreRef.current = score;

  useEffect(() => {
    if (state.status !== 'won' && state.status !== 'lost') {
      settled.current = null;
      return;
    }
    if (settled.current === state.status) return;
    settled.current = state.status;

    stopTimer();
    emit(state.status === 'won' ? 'win' : 'lose');

    const finalScore = scoreRef.current;
    if (state.status === 'won' && finalScore) {
      onLevelComplete?.({
        levelId: level.id,
        bestMoves: state.moves,
        bestScore: finalScore.points,
        stars: finalScore.stars,
        bestTimeMs: elapsedRef.current,
      });
    }
  }, [state.status, state.moves, level.id, stopTimer, emit, onLevelComplete]);

  const startGame = useCallback(
    (levelId?: number) => {
      resetTimer();
      settled.current = null;
      dispatch({ type: 'start', level: getLevel(levelId ?? level.id) });
    },
    [level.id, resetTimer],
  );

  const selectAnimal = useCallback(
    (tokenId: TokenId) => {
      const wasSelected = state.selectedAnimals.includes(tokenId);
      const next = engineSelect(state, level, tokenId);
      if (next === state) {
        emit('blocked');
        return;
      }
      emit(wasSelected ? 'deselect' : 'select');
      dispatch({ type: 'select', level, tokenId });
    },
    [state, level, emit],
  );

  const moveAnimal = useCallback(() => {
    if (!validateMove(state, level).ok) {
      emit('blocked');
      return;
    }
    emit('cross');
    dispatch({ type: 'cross', level });
  }, [state, level, emit]);

  const restart = useCallback(() => {
    emit('restart');
    startGame(level.id);
  }, [emit, startGame, level.id]);

  const nextLevel = useCallback(() => {
    const next = nextLevelId(level.id);
    if (next !== null) startGame(next);
  }, [level.id, startGame]);

  const undo = useCallback(() => {
    settled.current = null;
    dispatch({ type: 'undo' });
  }, []);
  const requestHint = useCallback(
    () => dispatch({ type: 'hint', level }),
    [level],
  );

  const deadEnd = useMemo(
    () =>
      state.status === 'playing' &&
      state.moves > 0 &&
      !isStillSolvable(state, level),
    [state, level],
  );

  return {
    level,
    state,
    levels: LEVELS,

    leftIsland: shoreTokens(state, 'left'),
    rightIsland: shoreTokens(state, 'right'),
    boatSide: state.boatSide,
    selectedAnimals: state.selectedAnimals,
    selectedAnimal: state.selectedAnimals[0] ?? null,
    moves: state.moves,
    status: state.status,
    timer: elapsed,
    violation: state.violation,

    optimal: optimalMoves(level),
    score,
    crossing: validateMove(state, level),
    hint: session.hint,
    deadEnd,
    canUndo: session.history.length > 0 && state.status !== 'won',
    hasNextLevel: nextLevelId(level.id) !== null,

    startGame,
    selectAnimal,
    moveAnimal,
    restart,
    nextLevel,
    undo,
    requestHint,

    validateMove: () => validateMove(state, level),
    checkWin: () => engineCheckWin(state, level),
    checkLose: () => engineCheckLose(state, level),
  };
}
