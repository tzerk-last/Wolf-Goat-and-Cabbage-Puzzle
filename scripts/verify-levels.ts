/**
 * Guardia de diseño: falla si algún nivel configurado no tiene solución.
 * Se ejecuta con `npm run verify:levels` (útil en CI antes de publicar niveles).
 */
import { LEVELS } from '../src/game/levels';
import { solveLevel } from '../src/game/solver';
import { starsFor } from '../src/game/scoring';

let failed = false;

for (const level of LEVELS) {
  const solution = solveLevel(level);
  if (!solution.solvable) {
    failed = true;
    console.error(`✗ Nivel ${level.id} «${level.name}» no tiene solución.`);
    continue;
  }
  const roster = level.roster.map((r) => `${r.count} ${r.species}`).join(' + ');
  console.log(
    `✓ Nivel ${level.id} «${level.name}» — ${roster}, barca ${level.boatCapacity} → óptimo ${solution.minMoves} cruces (3★ ≤ ${solution.minMoves}, 2★ ≤ ${solution.minMoves + 2})`,
  );
  console.log(`   ruta: ${solution.path.map((c) => `[${c.join('/')}]`).join(' ')}`);
  if (starsFor(solution.minMoves, solution.minMoves) !== 3) failed = true;
}

process.exit(failed ? 1 : 0);
