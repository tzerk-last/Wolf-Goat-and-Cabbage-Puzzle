import { Ban, ChevronsRight, Users } from 'lucide-react';
import { describeRule } from '../game/rules';
import { SPECIES } from '../game/species';
import type { Level } from '../game/types';

interface RulesBarProps {
  level: Level;
}

/**
 * Las reglas cambian entre niveles, así que se dibujan desde la configuración en
 * lugar de escribirse en el texto: si añades una regla, aquí aparece sola.
 */
export function RulesBar({ level }: RulesBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/40">
        Nunca dejes
      </span>

      {level.rules.map((rule, index) => {
        const [a, b] =
          rule.kind === 'predation'
            ? [SPECIES[rule.predator], SPECIES[rule.prey]]
            : [SPECIES[rule.by], SPECIES[rule.threatened]];

        return (
          <span
            key={index}
            title={describeRule(rule)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-2.5 py-1"
          >
            <span aria-hidden>{a.glyph}</span>
            {rule.kind === 'predation' ? (
              <ChevronsRight className="size-3.5 text-ink/45" aria-hidden />
            ) : (
              <Users className="size-3.5 text-ink/45" aria-hidden />
            )}
            <span aria-hidden>{b.glyph}</span>
            <span className="sr-only">{describeRule(rule)}</span>
            <Ban className="size-3.5 text-[#c94f6d]" aria-hidden />
          </span>
        );
      })}

      <span className="text-[10px] font-medium text-ink/45">
        sin que estés en esa orilla
        {level.minPassengers ? ' · la barca no cruza vacía' : ''}
      </span>
    </div>
  );
}
