# Cruce del río

Rompecabezas de travesía (lobo y ovejas) construido como videojuego, no como
formulario. React 19 + TypeScript estricto + Vite + Tailwind v4 + Framer Motion.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # tsc -b && vite build
npm run verify:levels  # falla si algún nivel configurado es irresoluble
```

---

## Lo primero: el escenario de 1 lobo + 3 ovejas con barca de 1 no tiene solución

No es dificultad, es imposibilidad. Con la regla estricta *«el lobo a solas con
una o más ovejas = derrota»*, sólo hay **cinco estados alcanzables** y todos
cierran:

| # | Estado (izquierda / derecha, ▲ = jugador)   | Salidas |
| - | ------------------------------------------- | ------- |
| 0 | `W S S S ▲` / `—`                           | Sólo cruzar el lobo. Llevar una oveja deja `W S S`; cruzar solo deja `W S S S`. |
| 1 | `S S S` / `W ▲`                             | Sólo volver de vacío. |
| 2 | `S S S ▲` / `W`                             | Sólo cruzar una oveja. |
| 3 | `S S` / `W S ▲`                             | Sólo devolver el lobo. Volver de vacío deja `W S`. |
| 4 | `W S S ▲` / `S`                             | **Sin salida**: oveja → `W S`; solo → `W S S`; lobo → vuelve al estado 3. |

`solveLevel()` lo confirma en el código: devuelve `solvable: false`.

**Qué se hizo con eso.** El escenario que pediste se conserva íntegro en dos
variantes, ambas verificadas:

- **Nivel 2 «El rebaño»** — 1 lobo + 3 ovejas, `boatCapacity: 2`, regla de
  depredación. Óptimo: **5 cruces**.
- **Nivel 5 «Rebaño vigilado»** — 1 lobo + 3 ovejas, `boatCapacity: 1`, regla
  `outnumbered` (el lobo sólo ataca si supera en número al rebaño).
  Óptimo: **7 cruces**.

Si prefieres la regla estricta con barca de 1, la configuración más grande que sí
funciona es lobo + oveja + col (nivel 4, el clásico de 7 cruces).

---

## Arquitectura

La UI no conoce ni una regla. Todo el dominio vive en `src/game/`, es puro,
serializable y no importa React.

```
src/
├─ game/                 dominio puro — sin React
│  ├─ types.ts           contratos (GameState, Level, Rule, Violation…)
│  ├─ species.ts         catálogo de especies (datos)
│  ├─ rules.ts           evaluación de reglas sobre un grupo
│  ├─ engine.ts          transiciones: createGame, selectAnimal, moveAnimal, checkWin, checkLose
│  ├─ validator.ts       ¿es legal esta acción y por qué no?
│  ├─ solver.ts          BFS: óptimo, pistas, detección de callejón sin salida
│  ├─ scoring.ts         estrellas y puntos
│  └─ levels.ts          TODO el contenido del juego
├─ hooks/
│  ├─ useGame.ts         orquestador: estado + cronómetro + eventos + deshacer
│  ├─ useTimer.ts        cronómetro anclado a Date.now()
│  ├─ useSound.ts        audio opcional, falla en silencio
│  ├─ useProgress.ts     récords y desbloqueos en localStorage
│  └─ useMediaQuery.ts   orientación del tablero
├─ components/           sólo pintan y llaman acciones
│  ├─ ui/                Button · GlassPanel · Modal · StarRating · StatPill
│  ├─ Navbar · HUD · RulesBar
│  ├─ GameBoard · Island · AnimalCard · River · Boat
│  ├─ BottomControls · WinModal · LoseModal
│  └─ StartScreen · LevelSelect · Confetti · AnimatedBackground
└─ pages/Home.tsx        compone pantallas (inicio / niveles / partida)
```

**Regla de oro:** si un componente necesitara saber quién se come a quién, la
lógica está en el sitio equivocado. `GameBoard` pregunta `previewDanger(state,
level)`; no cuenta lobos.

### Estado

```ts
interface GameState {
  levelId: number;
  leftIsland: TokenId[];
  rightIsland: TokenId[];
  boatSide: 'left' | 'right';
  selectedAnimals: TokenId[];   // selección == carga de la barca
  moves: number;
  status: 'idle' | 'playing' | 'won' | 'lost';
  violation: Violation | null;
}
```

Dos desviaciones deliberadas de la especificación original, ambas por una razón:

1. **`selectedAnimals` en plural.** Con `boatCapacity > 1` haría falta un array
   igualmente; tener `selectedAnimal` *y* `boat` sería duplicar la fuente de
   verdad. `useGame()` expone `selectedAnimal` derivado (`selectedAnimals[0]`)
   para la UI que sólo necesita uno.
2. **`timer` fuera del estado del motor.** El cronómetro no forma parte del
   rompecabezas: si viviera dentro, `GameState` dejaría de ser comparable y
   serializable, y la pila de deshacer restauraría tiempos. Vive en `useTimer()`
   y `useGame()` lo expone como `timer`.

### Las reglas son datos

```ts
type Rule =
  | { kind: 'predation';   predator: SpeciesId; prey: SpeciesId }
  | { kind: 'outnumbered'; threatened: SpeciesId; by: SpeciesId };
```

Un nivel entero es configuración:

```ts
{
  id: 2,
  name: 'El rebaño',
  boatCapacity: 2,
  minPassengers: 0,               // >0 = la barca no puede cruzar vacía
  roster: [
    { species: 'wolf',  count: 1 },
    { species: 'sheep', count: 3 },
  ],
  rules: [{ kind: 'predation', predator: 'wolf', prey: 'sheep' }],
  biome: 'meadow',
}
```

Añadir un nivel = añadir un objeto a `LEVELS`. Añadir un tipo de regla = un caso
más en `isRuleBroken()`; el `switch` es exhaustivo, así que TypeScript señala
todos los sitios que hay que tocar. Añadir una especie = una entrada en
`SPECIES` (glifo, colores y nombre en singular/plural).

`RulesBar` dibuja las reglas del nivel leyéndolas de la configuración, así que
una regla nueva aparece en pantalla sin tocar la UI.

---

## El solucionador es la pieza que más trabajo ahorra

Como los animales de una misma especie son intercambiables, el espacio de estados
se reduce a *«cuántos hay de cada especie a la izquierda + dónde está la barca»*.
Un BFS lo recorre entero en microsegundos, y de ahí salen cuatro funciones del
juego sin escribir nada a mano:

- **Par de cada nivel** — `optimalMoves(level)`, memorizado por id.
- **Estrellas** — 3★ si `moves ≤ óptimo`, 2★ si `≤ óptimo + 2`, 1★ el resto.
  Nunca hay que actualizar un umbral al retocar un nivel.
- **Pista** — `nextBestMove()` resuelve *desde la posición actual* y devuelve la
  siguiente jugada perfecta, ya traducida a tokens concretos.
- **Callejón sin salida** — `isStillSolvable()` avisa cuando la partida ya no
  tiene arreglo, en lugar de dejar al jugador dando vueltas.

Y `npm run verify:levels` falla si configuras un nivel imposible. Salida actual:

```
✓ N1 La primera travesía   1 lobo + 1 oveja            barca 1 → 3 cruces
✓ N2 El rebaño             1 lobo + 3 ovejas           barca 2 → 5 cruces
✓ N3 Dos manadas           2 lobos + 2 ovejas          barca 2 → 5 cruces
✓ N4 El clásico            lobo + oveja + col          barca 1 → 7 cruces
✓ N5 Rebaño vigilado       1 lobo + 3 ovejas           barca 1 → 7 cruces
✓ N6 Gallinero abierto     zorro + pollito + col       barca 1 → 7 cruces
✓ N7 Marea alta            1 lobo + 5 ovejas           barca 2 → 9 cruces
✓ N8 El paso del crepúsculo 3 lobos + 3 ovejas         barca 2 → 9 cruces
```

`npm run verify:levels` y `scripts/simulate.ts` (juega cada nivel por la ruta
óptima y comprueba victoria + 3★) sirven como suite de humo sin añadir un runner
de tests al proyecto.

---

## Diseño

**Tipografía.** Fredoka para display —redonda, con la energía de un juego casual—
y Nunito para texto. El par se declara en `@theme` como `--font-display` /
`--font-sans`.

**Color por bioma.** Cada nivel declara `biome: 'meadow' | 'lagoon' | 'dusk'` y de
ahí salen el cielo, la isla, la orilla y las dos capas del agua. Cambiar la
paleta de un nivel es cambiar una palabra.

**Elemento firma: los animales viajan de verdad.** Cada `AnimalCard` lleva
`layoutId={'token-' + id}`. Cuando un animal pasa de la isla a la barca y de la
barca a la otra orilla, Framer Motion interpola su posición entre contenedores
distintos: no desaparece de un sitio para reaparecer en otro. Es lo que hace que
el tablero se lea como una escena y no como dos listas.

**Botones con relieve.** El realce inferior es un `box-shadow` sólido, no difuso,
y al pulsar el botón baja exactamente lo que mide el relieve (`whileTap={{ y: 6 }}`).

**Responsive.** En escritorio las islas se enfrentan con el río en medio; en móvil
se apilan y el río gira a banda horizontal. Es el mismo componente `River`:
sólo cambia el eje del flex, y la barca se recoloca con `layout` (FLIP), así que
la travesía se anima igual en las dos orientaciones sin medir píxeles.

**Movimiento reducido.** `useReducedMotion()` apaga olas, nubes, balanceo y
confeti; el juego sigue siendo jugable y legible.

---

## Detalles de juego

- **Aviso preventivo, no spoiler.** Si la carga actual dejaría atrás un problema,
  la isla se marca y aparece «Si cruzas ahora, dejas atrás un problema». Dice
  *que* hay riesgo, nunca *qué* hacer.
- **Deshacer**, incluido después de perder: `useGame` guarda una pila de estados
  y el motor sigue siendo puro.
- **Teclado:** `Enter`/`Espacio` cruzar, `Z` deshacer, `R` reiniciar.
- **Sin `alert()`** en ninguna parte. Modales con `role="dialog"`, `aria-modal`,
  cierre con `Escape` y foco visible en todos los controles.
- **Progreso** en `localStorage` (`cruce-del-rio:progress`): récords de cruces,
  tiempo, puntos y estrellas; el nivel `n+1` se desbloquea al superar el `n`.
- **Audio opcional:** los `.mp3` de `public/sounds/` están vacíos a propósito.
  Sin archivos, `play()` falla en silencio. Detalles en `public/sounds/README.md`.

---

## Stack verificado

React 19.2.8 · Vite 6.4.3 · TypeScript 5.9.3 · Tailwind 4.3.3 · Framer Motion
12.43 · lucide-react 0.460 · clsx + tailwind-merge.

Tailwind v4 **no usa `tailwind.config.js`**: la configuración vive en `@theme`
dentro de `src/index.css` y el plugin es `@tailwindcss/vite`.

`tsc -b` en estricto (con `noUnusedLocals`, `noUnusedParameters`,
`noUncheckedSideEffectImports`): 0 errores. Build: 2011 módulos, 399 kB / 127 kB
gzip.
# Wolf-Goat-and-Cabbage-Puzzle
