import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { previewDanger } from '../game/engine';
import type { UseGameApi } from '../hooks/useGame';
import { useBoardOrientation } from '../hooks/useMediaQuery';
import { cn } from '../lib/cn';
import { Boat } from './Boat';
import { Island } from './Island';
import { River } from './River';

interface GameBoardProps {
  game: UseGameApi;
}

export function GameBoard({ game }: GameBoardProps) {
  const orientation = useBoardOrientation();
  const { level, state, hint } = game;

  const danger = previewDanger(state, level);
  const doomed = state.violation?.tokens ?? [];
  const playing = state.status === 'playing';

  return (
    <div className="relative flex w-full flex-1 flex-col gap-3 md:flex-row md:items-stretch md:gap-4">
      <Island
        side="left"
        title="Orilla de partida"
        biome={level.biome}
        tokens={game.leftIsland}
        hostsPlayer={state.boatSide === 'left'}
        safe={danger !== 'left'}
        hintedTokens={state.boatSide === 'left' ? (hint ?? []) : []}
        doomedTokens={state.violation?.side === 'left' ? doomed : []}
        onSelect={game.selectAnimal}
        selectable={playing}
      />

      <River
        biome={level.biome}
        orientation={orientation}
        boatSide={state.boatSide}
      >
        <Boat
          cargo={state.selectedAnimals}
          capacity={level.boatCapacity}
          onUnload={game.selectAnimal}
          interactive={playing}
        />
      </River>

      <Island
        side="right"
        title="Orilla segura"
        biome={level.biome}
        tokens={game.rightIsland}
        hostsPlayer={state.boatSide === 'right'}
        isGoal
        safe={danger !== 'right'}
        hintedTokens={state.boatSide === 'right' ? (hint ?? []) : []}
        doomedTokens={state.violation?.side === 'right' ? doomed : []}
        onSelect={game.selectAnimal}
        selectable={playing}
      />

      <AnimatePresence>
        {danger && playing && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            className={cn(
              'pointer-events-none absolute inset-x-0 top-1/2 z-20 mx-auto w-fit -translate-y-1/2',
              'flex items-center gap-2 rounded-2xl border border-white/70 bg-[#fff3f0]/95 px-4 py-2',
              'shadow-[0_16px_40px_-18px_rgba(200,80,90,0.6)] backdrop-blur',
            )}
            role="status"
          >
            <AlertTriangle className="size-4 text-[#d9694f]" aria-hidden />
            <span className="font-display text-xs font-semibold text-[#a33f52]">
              Si cruzas ahora, dejas atrás un problema
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
