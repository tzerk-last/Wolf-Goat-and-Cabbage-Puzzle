import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

const COLORS = ['#ffc95e', '#ff9b86', '#8fd9d6', '#c3bdf0', '#a9e2cf', '#ff85a8'];

interface ConfettiProps {
  pieces?: number;
}

/** Confeti propio: 60 divs animados pesan menos que una dependencia entera. */
export function Confetti({ pieces = 64 }: ConfettiProps) {
  const still = useReducedMotion() ?? false;

  const shards = useMemo(
    () =>
      Array.from({ length: pieces }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 2.4 + Math.random() * 1.8,
        size: 6 + Math.random() * 8,
        rotate: Math.random() * 360,
        color: COLORS[index % COLORS.length],
        round: Math.random() > 0.6,
      })),
    [pieces],
  );

  if (still) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden>
      {shards.map((shard) => (
        <motion.span
          key={shard.id}
          className="absolute top-[-8%]"
          style={{
            left: `${shard.left}%`,
            width: shard.size,
            height: shard.size * (shard.round ? 1 : 1.7),
            backgroundColor: shard.color,
            borderRadius: shard.round ? '9999px' : '2px',
          }}
          initial={{ y: '-10vh', opacity: 0, rotate: shard.rotate }}
          animate={{ y: '110vh', opacity: [0, 1, 1, 0], rotate: shard.rotate + 540 }}
          transition={{
            duration: shard.duration,
            delay: shard.delay,
            ease: 'easeIn',
          }}
        />
      ))}
    </div>
  );
}
