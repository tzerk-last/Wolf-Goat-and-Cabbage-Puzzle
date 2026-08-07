import { motion, useReducedMotion } from 'framer-motion';
import { BIOMES } from '../game/levels';
import type { BiomeId } from '../game/types';
import { cn } from '../lib/cn';

interface AnimatedBackgroundProps {
  biome: BiomeId;
}

const BLOBS = [
  { size: 420, top: '-12%', left: '-10%', color: '#ffd8ea', duration: 22 },
  { size: 360, top: '55%', left: '72%', color: '#c9ecff', duration: 26 },
  { size: 300, top: '18%', left: '58%', color: '#d9f6e4', duration: 30 },
  { size: 260, top: '72%', left: '8%', color: '#ffe9c9', duration: 24 },
];

/** Cielo del bioma + manchas de color a la deriva + nubes lentas. */
export function AnimatedBackground({ biome }: AnimatedBackgroundProps) {
  const still = useReducedMotion() ?? false;

  return (
    <div
      className={cn(
        'pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br transition-colors duration-700',
        BIOMES[biome].sky,
      )}
      aria-hidden
    >
      {BLOBS.map((blob) => (
        <motion.div
          key={`${blob.top}-${blob.left}`}
          className="absolute rounded-full blur-3xl"
          style={{
            width: blob.size,
            height: blob.size,
            top: blob.top,
            left: blob.left,
            backgroundColor: blob.color,
            opacity: 0.55,
          }}
          animate={
            still
              ? undefined
              : { x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.12, 0.95, 1] }
          }
          transition={{ duration: blob.duration, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {!still &&
        [0, 1, 2].map((index) => (
          <motion.div
            key={index}
            className="absolute h-10 w-28 rounded-full bg-white/60 blur-[6px]"
            style={{ top: `${8 + index * 14}%` }}
            initial={{ x: '-20vw' }}
            animate={{ x: '120vw' }}
            transition={{
              duration: 48 + index * 16,
              repeat: Infinity,
              ease: 'linear',
              delay: index * 9,
            }}
          />
        ))}
    </div>
  );
}
