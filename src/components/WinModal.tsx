import { motion } from 'framer-motion';
import { ArrowRight, LayoutGrid, RotateCcw } from 'lucide-react';
import { formatTime } from '../game/scoring';
import type { Score } from '../game/scoring';
import type { Level } from '../game/types';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';
import { StarRating } from './ui/StarRating';

interface WinModalProps {
  open: boolean;
  level: Level;
  score: Score | null;
  moves: number;
  elapsed: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRestart: () => void;
  onOpenLevels: () => void;
}

const PRAISE = ['¡Todos a salvo!', '¡Travesía limpia!', '¡Perfecto!'] as const;

export function WinModal({
  open,
  level,
  score,
  moves,
  elapsed,
  hasNextLevel,
  onNextLevel,
  onRestart,
  onOpenLevels,
}: WinModalProps) {
  const stars = score?.stars ?? 0;

  return (
    <Modal open={open} labelledBy="win-title">
      <motion.div
        initial={{ scale: 0.4, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.05 }}
        className="mx-auto mb-3 grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-[#a9e2cf] to-[#4f9fd8] text-3xl shadow-[0_16px_32px_-14px_rgba(60,140,190,0.8)]"
      >
        🎉
      </motion.div>

      <h2 id="win-title" className="font-display text-2xl font-bold text-ink">
        {PRAISE[Math.max(0, stars - 1)]}
      </h2>
      <p className="mt-1 text-sm text-ink/60">{level.name}</p>

      <StarRating value={stars} animate size={38} className="mt-5 justify-center" />

      <dl className="mt-6 grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Cruces', value: `${moves}` },
          { label: 'Perfecto', value: `${score?.optimal ?? '—'}` },
          { label: 'Tiempo', value: formatTime(elapsed) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white/70 px-2 py-3">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-ink/45">
              {stat.label}
            </dt>
            <dd className="font-display text-lg font-semibold tabular-nums text-ink">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-4 font-display text-3xl font-bold text-[#3f7fd8] tabular-nums"
      >
        {score?.points ?? 0}
        <span className="ml-1 text-sm font-semibold text-ink/40">puntos</span>
      </motion.p>

      {stars < 3 && score && (
        <p className="mt-2 text-xs text-ink/55">
          Con {score.optimal} cruces conseguirías las tres estrellas.
        </p>
      )}

      <div className="mt-6 flex flex-col gap-2">
        {hasNextLevel ? (
          <Button size="lg" onClick={onNextLevel} icon={<ArrowRight className="size-5" />}>
            Siguiente nivel
          </Button>
        ) : (
          <Button size="lg" onClick={onOpenLevels} icon={<LayoutGrid className="size-5" />}>
            Terminaste todos los niveles
          </Button>
        )}
        <div className="flex gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={onRestart}
            icon={<RotateCcw className="size-4" />}
          >
            Repetir
          </Button>
          <Button
            variant="ghost"
            className="flex-1"
            onClick={onOpenLevels}
            icon={<LayoutGrid className="size-4" />}
          >
            Niveles
          </Button>
        </div>
      </div>
    </Modal>
  );
}
