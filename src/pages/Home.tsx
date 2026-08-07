import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatedBackground } from '../components/AnimatedBackground';
import { BottomControls } from '../components/BottomControls';
import { Confetti } from '../components/Confetti';
import { GameBoard } from '../components/GameBoard';
import { LevelSelect } from '../components/LevelSelect';
import { LoseModal } from '../components/LoseModal';
import { Navbar } from '../components/Navbar';
import { RulesBar } from '../components/RulesBar';
import { StartScreen } from '../components/StartScreen';
import { WinModal } from '../components/WinModal';
import { GlassPanel } from '../components/ui/GlassPanel';
import { LEVELS } from '../game/levels';
import { useGame } from '../hooks/useGame';
import { useProgress } from '../hooks/useProgress';
import { useSound } from '../hooks/useSound';

type Screen = 'start' | 'levels' | 'play';

export function Home() {
  const sound = useSound();
  const progress = useProgress();
  const [screen, setScreen] = useState<Screen>('start');

  /** Primer nivel desbloqueado sin superar: es lo que ofrece el botón principal. */
  const resumeLevelId = useMemo(() => {
    const pending = LEVELS.find(
      (level) => progress.isUnlocked(level.id) && !progress.recordFor(level.id),
    );
    return pending?.id ?? LEVELS[LEVELS.length - 1].id;
  }, [progress]);

  const game = useGame({
    initialLevelId: resumeLevelId,
    onEvent: sound.play,
    onLevelComplete: progress.submit,
  });

  const { moveAnimal, restart, undo, status } = game;

  const play = useCallback(
    (levelId: number) => {
      game.startGame(levelId);
      setScreen('play');
    },
    [game],
  );

  // Atajos de teclado: cruzar, deshacer y reiniciar sin soltar el ratón.
  useEffect(() => {
    if (screen !== 'play') return undefined;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && target !== document.body) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        moveAnimal();
      }
      if (event.key.toLowerCase() === 'z') undo();
      if (event.key.toLowerCase() === 'r') restart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, moveAnimal, undo, restart]);

  const levelIndex = LEVELS.findIndex((level) => level.id === game.level.id) + 1;
  const hasRecord = Boolean(progress.recordFor(resumeLevelId));

  return (
    <>
      <AnimatedBackground biome={game.level.biome} />

      <main className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-3 p-3 sm:p-4 md:gap-4 md:p-6">
        <AnimatePresence mode="wait">
          {screen === 'start' && (
            <StartScreen
              key="start"
              totalStars={progress.totalStars}
              maxStars={progress.maxStars}
              continueLabel={
                progress.totalStars > 0 && !hasRecord ? 'Continuar' : 'Jugar'
              }
              onPlay={() => play(resumeLevelId)}
              onOpenLevels={() => setScreen('levels')}
            />
          )}

          {screen === 'levels' && (
            <LevelSelect
              key="levels"
              isUnlocked={progress.isUnlocked}
              recordFor={progress.recordFor}
              onPick={play}
              onBack={() => setScreen('start')}
            />
          )}

          {screen === 'play' && (
            <motion.div
              key="play"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col gap-3 md:gap-4"
            >
              <Navbar
                level={game.level}
                levelIndex={levelIndex}
                totalLevels={LEVELS.length}
                moves={game.moves}
                optimal={game.optimal}
                elapsed={game.timer}
                muted={sound.muted}
                onToggleMute={sound.toggleMute}
                onOpenLevels={() => setScreen('levels')}
              />

              <GlassPanel className="px-4 py-2.5">
                <RulesBar level={game.level} />
              </GlassPanel>

              <GameBoard game={game} />

              <BottomControls game={game} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {status === 'won' && <Confetti />}

      <WinModal
        open={status === 'won'}
        level={game.level}
        score={game.score}
        moves={game.moves}
        elapsed={game.timer}
        hasNextLevel={game.hasNextLevel}
        onNextLevel={game.nextLevel}
        onRestart={game.restart}
        onOpenLevels={() => setScreen('levels')}
      />

      <LoseModal
        open={status === 'lost'}
        violation={game.violation}
        moves={game.moves}
        canUndo={game.canUndo}
        onRestart={game.restart}
        onUndo={game.undo}
        onOpenLevels={() => setScreen('levels')}
      />
    </>
  );
}
