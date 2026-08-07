import { SPECIES, pluralize, speciesOf } from './species';
import type { Rule, SpeciesId, TokenId } from './types';

export type SpeciesCount = Readonly<Record<SpeciesId, number>>;

export function countBySpecies(tokens: readonly TokenId[]): SpeciesCount {
  const counts: Record<SpeciesId, number> = {};
  for (const token of tokens) {
    const species = speciesOf(token);
    counts[species] = (counts[species] ?? 0) + 1;
  }
  return counts;
}

/**
 * Una regla se rompe cuando el grupo queda sin supervisión y cumple su condición.
 * Cada `kind` es una función de un recuento de especies a booleano: añadir un tipo
 * de regla nuevo sólo requiere un caso más aquí.
 */
export function isRuleBroken(counts: SpeciesCount, rule: Rule): boolean {
  switch (rule.kind) {
    case 'predation':
      return (counts[rule.predator] ?? 0) > 0 && (counts[rule.prey] ?? 0) > 0;
    case 'outnumbered': {
      const threatened = counts[rule.threatened] ?? 0;
      return threatened > 0 && (counts[rule.by] ?? 0) > threatened;
    }
  }
}

export function findBrokenRule(
  counts: SpeciesCount,
  rules: readonly Rule[],
): Rule | null {
  return rules.find((rule) => isRuleBroken(counts, rule)) ?? null;
}

export function isGroupSafe(
  tokens: readonly TokenId[],
  rules: readonly Rule[],
): boolean {
  return findBrokenRule(countBySpecies(tokens), rules) === null;
}

/** Tokens implicados en la regla rota, para poder resaltarlos en la UI. */
export function tokensInvolvedIn(
  rule: Rule,
  tokens: readonly TokenId[],
): TokenId[] {
  const involved: SpeciesId[] =
    rule.kind === 'predation'
      ? [rule.predator, rule.prey]
      : [rule.threatened, rule.by];
  return tokens.filter((token) => involved.includes(speciesOf(token)));
}

/** Texto de la regla en el panel de instrucciones ("cómo se pierde"). */
export function describeRule(rule: Rule): string {
  if (rule.kind === 'predation') {
    const predator = SPECIES[rule.predator];
    const prey = SPECIES[rule.prey];
    return `Si dejas ${predator.label === 'col' ? 'la' : 'al'} ${predator.label} a solas con ${prey.plural}, se ${prey.plural === 'coles' ? 'las come' : 'las come'}.`;
  }
  const threatened = SPECIES[rule.threatened];
  const by = SPECIES[rule.by];
  return `Si en una orilla hay más ${by.plural} que ${threatened.plural} sin tu vigilancia, los ${by.plural} se imponen.`;
}

/** Texto del modal de derrota, ya con los números concretos de la partida. */
export function describeViolation(rule: Rule, counts: SpeciesCount): string {
  if (rule.kind === 'predation') {
    return `Dejaste ${pluralize(rule.predator, counts[rule.predator] ?? 0)} a solas con ${pluralize(rule.prey, counts[rule.prey] ?? 0)}.`;
  }
  return `${pluralize(rule.by, counts[rule.by] ?? 0)} contra ${pluralize(rule.threatened, counts[rule.threatened] ?? 0)}: la orilla se quedó sin equilibrio.`;
}
