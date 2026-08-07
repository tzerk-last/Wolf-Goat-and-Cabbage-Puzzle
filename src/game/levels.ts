import type { BiomeId, Level } from './types';

/**
 * Un nivel nuevo no necesita una sola línea de código: basta con añadir un objeto
 * a esta lista. El motor lee `roster`, `rules`, `boatCapacity` y `minPassengers`;
 * el solucionador calcula el óptimo y de ahí salen las estrellas.
 * `npm run verify:levels` falla si alguno resulta imposible.
 */
export const LEVELS: Level[] = [
  {
    id: 1,
    name: 'La primera travesía',
    tagline: 'Un lobo, una oveja, una barca',
    hint: 'Sólo importa quién se queda solo en la orilla que abandonas.',
    boatCapacity: 1,
    roster: [
      { species: 'wolf', count: 1 },
      { species: 'sheep', count: 1 },
    ],
    rules: [{ kind: 'predation', predator: 'wolf', prey: 'sheep' }],
    biome: 'meadow',
  },
  {
    id: 2,
    name: 'El rebaño',
    tagline: '1 lobo · 3 ovejas · barca para dos',
    hint: 'Saca al lobo acompañado y devuelve a quien haga falta: la barca no tiene por qué volver llena.',
    boatCapacity: 2,
    roster: [
      { species: 'wolf', count: 1 },
      { species: 'sheep', count: 3 },
    ],
    rules: [{ kind: 'predation', predator: 'wolf', prey: 'sheep' }],
    biome: 'meadow',
  },
  {
    id: 3,
    name: 'Dos manadas',
    tagline: '2 lobos · 2 ovejas · nadie rema de vacío',
    hint: 'Ya no basta con separarlos: las ovejas aguantan mientras no las superen en número.',
    boatCapacity: 2,
    minPassengers: 1,
    roster: [
      { species: 'wolf', count: 2 },
      { species: 'sheep', count: 2 },
    ],
    rules: [{ kind: 'outnumbered', threatened: 'sheep', by: 'wolf' }],
    biome: 'lagoon',
  },
  {
    id: 4,
    name: 'El clásico',
    tagline: 'Lobo, oveja y col',
    hint: 'La oveja estorba en las dos direcciones. Empieza y termina por ella.',
    boatCapacity: 1,
    roster: [
      { species: 'wolf', count: 1 },
      { species: 'sheep', count: 1 },
      { species: 'cabbage', count: 1 },
    ],
    rules: [
      { kind: 'predation', predator: 'wolf', prey: 'sheep' },
      { kind: 'predation', predator: 'sheep', prey: 'cabbage' },
    ],
    biome: 'lagoon',
  },
  {
    id: 5,
    name: 'Rebaño vigilado',
    tagline: '1 lobo · 3 ovejas · barca para uno',
    hint: 'Un rebaño unido se defiende solo. El lobo únicamente ataca si es mayoría.',
    boatCapacity: 1,
    roster: [
      { species: 'wolf', count: 1 },
      { species: 'sheep', count: 3 },
    ],
    rules: [{ kind: 'outnumbered', threatened: 'sheep', by: 'wolf' }],
    biome: 'lagoon',
  },
  {
    id: 6,
    name: 'Gallinero abierto',
    tagline: 'Zorro, pollito y col',
    hint: 'Otra cadena, la misma trampa: el del medio nunca se queda tranquilo.',
    boatCapacity: 1,
    roster: [
      { species: 'fox', count: 1 },
      { species: 'chick', count: 1 },
      { species: 'cabbage', count: 1 },
    ],
    rules: [
      { kind: 'predation', predator: 'fox', prey: 'chick' },
      { kind: 'predation', predator: 'chick', prey: 'cabbage' },
    ],
    biome: 'meadow',
  },
  {
    id: 7,
    name: 'Marea alta',
    tagline: '1 lobo · 5 ovejas',
    hint: 'El lobo viajará más veces de las que crees.',
    boatCapacity: 2,
    roster: [
      { species: 'wolf', count: 1 },
      { species: 'sheep', count: 5 },
    ],
    rules: [{ kind: 'predation', predator: 'wolf', prey: 'sheep' }],
    biome: 'dusk',
  },
  {
    id: 8,
    name: 'El paso del crepúsculo',
    tagline: '3 lobos · 3 ovejas · nadie rema de vacío',
    hint: 'Los viajes de vuelta cuestan igual que los de ida. Planifica dos por delante.',
    boatCapacity: 2,
    minPassengers: 1,
    roster: [
      { species: 'wolf', count: 3 },
      { species: 'sheep', count: 3 },
    ],
    rules: [{ kind: 'outnumbered', threatened: 'sheep', by: 'wolf' }],
    biome: 'dusk',
  },
];

export const getLevel = (id: number): Level =>
  LEVELS.find((level) => level.id === id) ?? LEVELS[0];

export const nextLevelId = (id: number): number | null => {
  const index = LEVELS.findIndex((level) => level.id === id);
  return index >= 0 && index < LEVELS.length - 1 ? LEVELS[index + 1].id : null;
};

/** Paletas por bioma: cambian el cielo, la isla y el agua sin tocar componentes. */
export const BIOMES: Record<
  BiomeId,
  { sky: string; island: string; shore: string; water: string; deep: string }
> = {
  meadow: {
    sky: 'from-[#f8f2ff] via-[#eaf5ff] to-[#e3f8ef]',
    island: 'from-[#dcf4c1] via-[#c1e9a6] to-[#a9dc92]',
    shore: '#f6e2b8',
    water: '#8fd9d6',
    deep: '#4f9fd8',
  },
  lagoon: {
    sky: 'from-[#eff4ff] via-[#e6f8fb] to-[#fdeef6]',
    island: 'from-[#cdf0e2] via-[#a9e2cf] to-[#8fd6c2]',
    shore: '#ffe6c4',
    water: '#7fd0e8',
    deep: '#4483cf',
  },
  dusk: {
    sky: 'from-[#f5edff] via-[#eceaff] to-[#ffeef1]',
    island: 'from-[#ded8f8] via-[#c5bef1] to-[#b0a8ea]',
    shore: '#ffdcc4',
    water: '#9aa8ea',
    deep: '#6462c4',
  },
};
