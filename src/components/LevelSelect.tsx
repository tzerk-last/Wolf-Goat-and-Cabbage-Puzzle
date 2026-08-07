import { motion } from 'framer-motion';
import { ArrowLeft, Lock } from 'lucide-react';
import { BIOMES, LEVELS } from '../game/levels';
import { optimalMoves } from '../game/solver';
import { SPECIES } from '../game/species';
import type { LevelRecord } from '../game/types';
import { cn } from '../lib/cn';
import { Button } from './ui/Button';
import { StarRating } from './ui/StarRating';

interface LevelSelectProps {
  isUnlocked: (levelId: number) => boolean;
  recordFor: (levelId: number) => LevelRecord | undefined;
  onPick: (levelId: number) => void;
  onBack: () => void;
}

export function LevelSelect({
  isUnlocked,
  recordFor,
  onPick,
  onBack,
}: LevelSelectProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ type: 'spring', stiffness: 180, damping: 22 }}
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 py-4"
    >
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          icon={<ArrowLeft className="size-4" />}
        >
          Volver
        </Button>
        <h2 className="font-display text-xl font-bold text-ink">Niveles</h2>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {LEVELS.map((level, index) => {
          const unlocked = isUnlocked(level.id);
          const record = recordFor(level.id);
          const palette = BIOMES[level.biome];

          return (
            <motion.li
              key={level.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <motion.button
                type="button"
                disabled={!unlocked}
                onClick={() => onPick(level.id)}
                whileHover={unlocked ? { y: -4, scale: 1.015 } : undefined}
                whileTap={unlocked ? { scale: 0.98 } : undefined}
                className={cn(
                  'group flex w-full items-center gap-4 rounded-3xl border border-white/70 p-4 text-left',
                  'bg-gradient-to-br shadow-[0_18px_40px_-24px_rgba(78,70,140,0.7)]',
                  'outline-none focus-visible:ring-4 focus-visible:ring-[#8ab6ff]/60',
                  palette.island,
                  !unlocked && 'cursor-not-allowed opacity-55 saturate-[0.5]',
                )}
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/75 font-display text-lg font-bold text-ink/80">
                  {unlocked ? level.id : <Lock className="size-5 text-ink/45" />}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-base font-semibold text-ink">
                    {level.name}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-ink/60">
                    {level.tagline}
                  </span>

                  <span className="mt-2 flex items-center gap-2">
                    <span className="flex -space-x-1" aria-hidden>
                      {level.roster.flatMap((entry) =>
                        Array.from({ length: Math.min(entry.count, 4) }, (_, i) => (
                          <span
                            key={`${entry.species}-${i}`}
                            className="grid size-6 place-items-center rounded-full bg-white/80 text-[11px] ring-1 ring-white"
                          >
                            {SPECIES[entry.species].glyph}
                          </span>
                        )),
                      )}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-ink/45">
                      {optimalMoves(level)} cruces perfectos
                    </span>
                  </span>
                </span>

                <span className="flex shrink-0 flex-col items-end gap-1">
                  <StarRating value={record?.stars ?? 0} size={16} />
                  {record && (
                    <span className="font-display text-xs font-semibold tabular-nums text-ink/55">
                      {record.bestScore} pts
                    </span>
                  )}
                </span>
              </motion.button>
            </motion.li>
          );
        })}
      </ul>
    </motion.div>
  );
}
