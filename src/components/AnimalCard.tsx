import { motion } from 'framer-motion';
import { getSpecies } from '../game/species';
import type { TokenId } from '../game/types';
import { cn } from '../lib/cn';

type CardSize = 'sm' | 'md';

interface AnimalCardProps {
  tokenId: TokenId;
  size?: CardSize;
  selected?: boolean;
  disabled?: boolean;
  hinted?: boolean;
  doomed?: boolean;
  onSelect?: (tokenId: TokenId) => void;
}

const SIZES: Record<CardSize, { box: string; glyph: string }> = {
  sm: { box: 'size-12 rounded-2xl', glyph: 'text-2xl' },
  md: { box: 'size-16 rounded-3xl sm:size-20', glyph: 'text-3xl sm:text-4xl' },
};

/**
 * `layoutId` es lo que hace que el mismo animal viaje —no desaparezca de una isla
 * y reaparezca en otra—: Framer Motion interpola su posición entre contenedores.
 */
export function AnimalCard({
  tokenId,
  size = 'md',
  selected = false,
  disabled = false,
  hinted = false,
  doomed = false,
  onSelect,
}: AnimalCardProps) {
  const species = getSpecies(tokenId);
  const dimensions = SIZES[size];
  const interactive = Boolean(onSelect) && !disabled;

  return (
    <motion.button
      type="button"
      layoutId={`token-${tokenId}`}
      layout
      disabled={!interactive}
      onClick={() => onSelect?.(tokenId)}
      aria-pressed={selected}
      aria-label={`${species.label}${selected ? ', a bordo' : ''}`}
      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      whileHover={interactive ? { scale: 1.08, y: -6 } : undefined}
      whileTap={interactive ? { scale: 0.92 } : undefined}
      animate={
        doomed
          ? { rotate: [0, -9, 9, -6, 0], transition: { duration: 0.55 } }
          : undefined
      }
      className={cn(
        'relative grid place-items-center border border-white/80 bg-gradient-to-br',
        'shadow-[0_10px_22px_-12px_rgba(78,70,140,0.6)] outline-none',
        'focus-visible:ring-4 focus-visible:ring-[#8ab6ff]/60',
        species.tile,
        dimensions.box,
        interactive ? 'cursor-pointer' : 'cursor-default',
        !interactive && !selected && 'opacity-70 saturate-[0.7]',
        selected && `ring-4 ring-offset-2 ring-offset-white/40 ${species.ring}`,
        doomed && 'ring-4 ring-[#e2718f]',
      )}
    >
      <span className={cn('drop-shadow-sm', dimensions.glyph)} aria-hidden>
        {species.glyph}
      </span>

      {hinted && !selected && (
        <motion.span
          layout={false}
          aria-hidden
          className="absolute inset-0 rounded-[inherit] ring-4 ring-[#ffc95e]"
          animate={{ opacity: [0.25, 1, 0.25], scale: [1, 1.06, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}
