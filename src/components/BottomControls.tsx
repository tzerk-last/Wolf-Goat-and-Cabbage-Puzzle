import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Lightbulb,
  RotateCcw,
  TriangleAlert,
  Undo2,
} from 'lucide-react';
import { getSpecies } from '../game/species';
import { crossingLabel } from '../game/validator';
import type { UseGameApi } from '../hooks/useGame';
import { Button } from './ui/Button';
import { GlassPanel } from './ui/GlassPanel';

interface BottomControlsProps {
  game: UseGameApi;
}

export function BottomControls({ game }: BottomControlsProps) {
  const { state, level, crossing, selectedAnimals, deadEnd } = game;
  const playing = state.status === 'playing';

  return (
    <GlassPanel as="footer" className="flex flex-col gap-3 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/45">
              A bordo · {selectedAnimals.length}/{level.boatCapacity}
            </p>
            <div className="flex h-7 items-center gap-1.5">
              <AnimatePresence mode="popLayout" initial={false}>
                {selectedAnimals.length === 0 ? (
                  <motion.span
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="font-display text-sm text-ink/50"
                  >
                    Toca un animal de tu orilla
                  </motion.span>
                ) : (
                  selectedAnimals.map((tokenId) => {
                    const species = getSpecies(tokenId);
                    return (
                      <motion.span
                        key={tokenId}
                        layout
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/70 py-0.5 pl-1.5 pr-2.5"
                      >
                        <span aria-hidden>{species.glyph}</span>
                        <span className="font-display text-xs font-semibold text-ink/75">
                          {species.label}
                        </span>
                      </motion.span>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<Lightbulb className="size-4" />}
            onClick={game.requestHint}
            disabled={!playing}
          >
            Pista
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Undo2 className="size-4" />}
            onClick={game.undo}
            disabled={!game.canUndo}
          >
            Deshacer
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<RotateCcw className="size-4" />}
            onClick={game.restart}
          >
            Reiniciar
          </Button>
          <Button
            size="md"
            icon={<ArrowLeftRight className="size-5" />}
            onClick={game.moveAnimal}
            disabled={!playing || !crossing.ok}
            className="min-w-[8.5rem]"
          >
            {crossingLabel(state)}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {playing && (!crossing.ok || deadEnd) && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 text-xs font-medium text-[#a33f52]"
            role="status"
          >
            <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
            {crossing.ok
              ? 'Desde aquí ya no hay salida. Deshaz el último cruce o reinicia.'
              : crossing.message}
          </motion.p>
        )}
      </AnimatePresence>
    </GlassPanel>
  );
}
