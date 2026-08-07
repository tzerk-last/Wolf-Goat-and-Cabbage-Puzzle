import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { MAX_STARS } from '../../game/scoring';
import { cn } from '../../lib/cn';

interface StarRatingProps {
  value: number;
  size?: number;
  animate?: boolean;
  className?: string;
}

export function StarRating({
  value,
  size = 28,
  animate = false,
  className,
}: StarRatingProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)} role="img"
      aria-label={`${value} de ${MAX_STARS} estrellas`}>
      {Array.from({ length: MAX_STARS }, (_, index) => {
        const earned = index < value;
        return (
          <motion.span
            key={index}
            initial={animate ? { scale: 0, rotate: -40 } : false}
            animate={animate ? { scale: 1, rotate: 0 } : undefined}
            transition={{
              delay: 0.18 + index * 0.16,
              type: 'spring',
              stiffness: 320,
              damping: 12,
            }}
            className="inline-flex"
          >
            <Star
              style={{ width: size, height: size }}
              strokeWidth={2}
              className={cn(
                earned
                  ? 'fill-[#ffc95e] text-[#e9a72f] drop-shadow-[0_4px_10px_rgba(233,167,47,0.45)]'
                  : 'fill-white/40 text-ink/20',
              )}
              aria-hidden
            />
          </motion.span>
        );
      })}
    </div>
  );
}
