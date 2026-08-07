import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { BoardOrientation } from '../hooks/useMediaQuery';
import { BIOMES } from '../game/levels';
import type { BiomeId, Side } from '../game/types';
import { cn } from '../lib/cn';

interface RiverProps {
  biome: BiomeId;
  orientation: BoardOrientation;
  boatSide: Side;
  children: ReactNode;
}

interface WaveProps {
  fill: string;
  opacity: number;
  duration: number;
  offsetY: number;
  still: boolean;
}

/** Dos copias del mismo perfil, desplazadas un ciclo exacto: la ola no salta. */
function Wave({ fill, opacity, duration, offsetY, still }: WaveProps) {
  const profile =
    'M0 20 C 30 6, 60 34, 90 20 S 150 6, 180 20 S 240 34, 270 20 V 60 H0 Z';

  return (
    <motion.g
      animate={still ? undefined : { x: [0, -270] }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
      opacity={opacity}
    >
      <path d={profile} fill={fill} transform={`translate(0 ${offsetY})`} />
      <path d={profile} fill={fill} transform={`translate(270 ${offsetY})`} />
      <path d={profile} fill={fill} transform={`translate(540 ${offsetY})`} />
    </motion.g>
  );
}

export function River({ biome, orientation, boatSide, children }: RiverProps) {
  const palette = BIOMES[biome];
  const still = useReducedMotion() ?? false;
  const horizontal = orientation === 'horizontal';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[2rem] border border-white/60',
        'shadow-[inset_0_2px_20px_rgba(29,60,110,0.28)]',
        horizontal
          ? 'h-full w-[clamp(9rem,20vw,17rem)]'
          : 'h-36 w-full sm:h-44',
      )}
      style={{
        background: `linear-gradient(180deg, ${palette.water} 0%, ${palette.deep} 100%)`,
      }}
      aria-hidden
    >
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 270 60"
        preserveAspectRatio="none"
      >
        <Wave fill="#ffffff" opacity={0.22} duration={9} offsetY={-8} still={still} />
        <Wave fill="#ffffff" opacity={0.16} duration={14} offsetY={6} still={still} />
        <Wave fill="#0d3f77" opacity={0.14} duration={20} offsetY={22} still={still} />
      </svg>

      {/* Destellos de superficie. */}
      {!still &&
        [12, 38, 64, 86].map((left, index) => (
          <motion.span
            key={left}
            className="absolute h-1 w-6 rounded-full bg-white/60"
            style={{ left: `${left}%`, top: `${18 + index * 17}%` }}
            animate={{ opacity: [0, 0.8, 0], x: [-10, 10, -10] }}
            transition={{
              duration: 4 + index,
              repeat: Infinity,
              delay: index * 0.7,
            }}
          />
        ))}

      <div
        className={cn(
          'absolute inset-0 flex p-2 sm:p-3',
          // El eje principal del flex es siempre el eje que cruza la barca.
          horizontal
            ? cn(
                'flex-row items-center',
                boatSide === 'left' ? 'justify-start' : 'justify-end',
              )
            : cn(
                'flex-col items-center',
                boatSide === 'left' ? 'justify-start' : 'justify-end',
              ),
        )}
      >
        {children}
      </div>
    </div>
  );
}
