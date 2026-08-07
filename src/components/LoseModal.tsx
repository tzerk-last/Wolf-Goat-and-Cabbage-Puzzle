import { motion } from 'framer-motion';
import { LayoutGrid, RotateCcw, Undo2 } from 'lucide-react';
import type { Violation } from '../game/types';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';

interface LoseModalProps {
  open: boolean;
  violation: Violation | null;
  moves: number;
  canUndo: boolean;
  onRestart: () => void;
  onUndo: () => void;
  onOpenLevels: () => void;
}

export function LoseModal({
  open,
  violation,
  moves,
  canUndo,
  onRestart,
  onUndo,
  onOpenLevels,
}: LoseModalProps) {
  const where =
    violation?.side === 'left' ? 'la orilla de partida' : 'la orilla segura';

  return (
    <Modal open={open} tone="dark" labelledBy="lose-title">
      <motion.div
        initial={{ scale: 0.5 }}
        animate={{ scale: 1, rotate: [0, -8, 8, 0] }}
        transition={{ duration: 0.6 }}
        className="mx-auto mb-4 grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-[#4b3d6e] to-[#2a2145] text-3xl ring-1 ring-white/15"
      >
        🌙
      </motion.div>

      <h2 id="lose-title" className="font-display text-2xl font-bold text-white">
        Se te fue de las manos
      </h2>

      <p className="mt-3 text-sm leading-relaxed text-white/70">
        {violation?.message ?? 'Alguien se quedó sin vigilancia.'}
        <br />
        Ocurrió en {where}, en el cruce {moves}.
      </p>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40">
          Recuerda
        </p>
        <p className="mt-1 text-sm text-white/75">
          Sólo protege quien está presente. Antes de cruzar, mira qué dejas atrás.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <Button size="lg" variant="danger" onClick={onRestart} icon={<RotateCcw className="size-5" />}>
          Intentar de nuevo
        </Button>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            className="flex-1 bg-white/10 text-white shadow-[0_4px_0_0_rgba(255,255,255,0.12)] hover:bg-white/20"
            onClick={onUndo}
            disabled={!canUndo}
            icon={<Undo2 className="size-4" />}
          >
            Deshacer
          </Button>
          <Button
            variant="ghost"
            className="flex-1 bg-white/10 text-white shadow-[0_4px_0_0_rgba(255,255,255,0.12)] hover:bg-white/20"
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
