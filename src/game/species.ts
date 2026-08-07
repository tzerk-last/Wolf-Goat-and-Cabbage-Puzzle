import type { Species, SpeciesId } from './types';

export const SPECIES: Record<SpeciesId, Species> = {
  wolf: {
    id: 'wolf',
    label: 'lobo',
    plural: 'lobos',
    glyph: '🐺',
    tile: 'from-indigo-200 via-slate-100 to-violet-200',
    ring: 'ring-indigo-400/70',
    dot: '#8b8ce0',
  },
  sheep: {
    id: 'sheep',
    label: 'oveja',
    plural: 'ovejas',
    glyph: '🐑',
    tile: 'from-rose-100 via-white to-amber-100',
    ring: 'ring-rose-400/70',
    dot: '#f6a5b8',
  },
  cabbage: {
    id: 'cabbage',
    label: 'col',
    plural: 'coles',
    glyph: '🥬',
    tile: 'from-emerald-100 via-lime-50 to-teal-100',
    ring: 'ring-emerald-400/70',
    dot: '#8fd8a8',
  },
  chick: {
    id: 'chick',
    label: 'pollito',
    plural: 'pollitos',
    glyph: '🐤',
    tile: 'from-amber-100 via-yellow-50 to-orange-100',
    ring: 'ring-amber-400/70',
    dot: '#f9cf7a',
  },
  fox: {
    id: 'fox',
    label: 'zorro',
    plural: 'zorros',
    glyph: '🦊',
    tile: 'from-orange-200 via-amber-50 to-rose-200',
    ring: 'ring-orange-400/70',
    dot: '#f5a06a',
  },
};

export function speciesOf(tokenId: string): SpeciesId {
  const cut = tokenId.indexOf('#');
  return cut === -1 ? tokenId : tokenId.slice(0, cut);
}

export function getSpecies(tokenId: string): Species {
  return SPECIES[speciesOf(tokenId)];
}

/** "3 ovejas", "1 lobo" — usado en textos de reglas y modales. */
export function pluralize(speciesId: SpeciesId, count: number): string {
  const species = SPECIES[speciesId];
  return `${count} ${count === 1 ? species.label : species.plural}`;
}
