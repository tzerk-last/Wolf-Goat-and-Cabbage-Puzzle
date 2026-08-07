import { motion, useReducedMotion } from 'framer-motion';
import type { TokenId } from '../game/types';
import { cn } from '../lib/cn';
import { AnimalCard } from './AnimalCard';

interface BoatProps {
  cargo: TokenId[];
  capacity: number;
  onUnload: (tokenId: TokenId) => void;
  interactive: boolean;
}

/**
 * La barca no anima su posición: la mueve `layout` desde `River`. Aquí sólo vive
 * el balanceo y el contenido, así el cruce sigue funcionando si cambia el layout.
 */
export function Boat({ cargo, capacity, onUnload, interactive }: BoatProps) {
  const still = useReducedMotion() ?? false;

  return (
    <motion.div
      layout
      transition={{ type: 'spring', stiffness: 90, damping: 16, mass: 0.9 }}
      className="relative z-10"
    >
      <motion.div
        animate={still ? undefined : { y: [0, -5, 0], rotate: [-1.4, 1.4, -1.4] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        {/* Mástil y banderín. */}
        <div className="absolute -top-9 left-1/2 h-9 w-1 -translate-x-1/2 rounded-full bg-[#a9713f]" aria-hidden>
          <motion.div
            animate={still ? undefined : { scaleX: [1, 0.72, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            style={{ transformOrigin: 'left center' }}
            className="absolute left-1 top-0 h-3.5 w-6 rounded-r-md bg-gradient-to-r from-[#ff9b86] to-[#ff85a8]"
          />
        </div>

        <div
          className={cn(
            'flex items-center gap-1.5 border-4 border-[#a9713f]/70 px-2.5 pb-3 pt-2',
            'bg-gradient-to-b from-[#f6d7ac] via-[#e2b076] to-[#bd8449]',
            'shadow-[0_14px_28px_-14px_rgba(38,25,10,0.8)]',
          )}
          style={{ borderRadius: '16px 16px 58% 58% / 16px 16px 42px 42px' }}
        >
          <span className="text-xl sm:text-2xl" aria-label="Pastor" role="img">
            🧑‍🌾
          </span>

          {Array.from({ length: capacity }, (_, slot) => {
            const tokenId = cargo[slot];
            return (
              <div
                key={slot}
                className={cn(
                  'grid size-12 place-items-center rounded-2xl',
                  !tokenId &&
                    'border-2 border-dashed border-[#a9713f]/45 bg-[#f3dcb8]/60',
                )}
              >
                {tokenId && (
                  <AnimalCard
                    tokenId={tokenId}
                    size="sm"
                    selected
                    disabled={!interactive}
                    onSelect={interactive ? onUnload : undefined}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Estela. */}
        {!still && (
          <motion.div
            aria-hidden
            className="absolute -bottom-1 left-1/2 h-2 w-[85%] -translate-x-1/2 rounded-full bg-white/55 blur-[2px]"
            animate={{ opacity: [0.3, 0.7, 0.3], scaleX: [0.85, 1.05, 0.85] }}
            transition={{ duration: 2.6, repeat: Infinity }}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
