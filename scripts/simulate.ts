/** Simulación headless: juega cada nivel con la ruta óptima y comprueba victoria. */
import { createGame, moveAnimal, selectAnimal } from '../src/game/engine';
import { LEVELS } from '../src/game/levels';
import { scoreFor } from '../src/game/scoring';
import { nextBestMove } from '../src/game/solver';

let failed = false;

for (const level of LEVELS) {
  let state = createGame(level);
  let guard = 0;

  while (state.status === 'playing' && guard++ < 40) {
    const move = nextBestMove(state, level);
    if (move === null) break;
    for (const token of move) state = selectAnimal(state, level, token);
    state = moveAnimal(state, level);
  }

  const score = scoreFor(level, state.moves, 12_000);
  const okStatus = state.status === 'won';
  const okStars = score.stars === 3;
  if (!okStatus || !okStars) failed = true;

  console.log(
    `${okStatus && okStars ? '✓' : '✗'} N${level.id} ${level.name.padEnd(24)} estado=${state.status} cruces=${state.moves} ★${score.stars} pts=${score.points} izq=${state.leftIsland.length} der=${state.rightIsland.length}`,
  );
}

// Comprobación de derrota: en el nivel 2 mover una oveja primero debe perder.
const lvl = LEVELS[1];
let bad = createGame(lvl);
bad = selectAnimal(bad, lvl, 'sheep#0');
bad = moveAnimal(bad, lvl);
console.log(
  bad.status === 'lost' ? `✓ derrota detectada: ${bad.violation?.message}` : '✗ debería haber perdido',
);
if (bad.status !== 'lost') failed = true;

process.exit(failed ? 1 : 0);
