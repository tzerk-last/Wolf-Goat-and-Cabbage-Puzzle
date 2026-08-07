import { motion } from 'framer-motion';
import { LayoutGrid, Play, Star } from 'lucide-react';
import { Button } from './ui/Button';
import { GlassPanel } from './ui/GlassPanel';

interface StartScreenProps {
  totalStars: number;
  maxStars: number;
  continueLabel: string;
  onPlay: () => void;
  onOpenLevels: () => void;
}

const CAST = ['🐺', '🐑', '🐑', '🐑'];

const RULES = [
  { icon: '🚣', text: 'Tú remas siempre. La barca no cruza sin ti.' },
  { icon: '👀', text: 'Sólo protege quien está presente en la orilla.' },
  { icon: '🏁', text: 'Ganas cuando todos llegan enteros al otro lado.' },
];

export function StartScreen({
  totalStars,
  maxStars,
  continueLabel,
  onPlay,
  onOpenLevels,
}: StartScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ type: 'spring', stiffness: 180, damping: 22 }}
      className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 py-6"
    >
      <div className="flex justify-center gap-3">
        {CAST.map((glyph, index) => (
          <motion.span
            key={index}
            className="grid size-14 place-items-center rounded-3xl border border-white/70 bg-white/60 text-2xl shadow-[0_12px_26px_-14px_rgba(78,70,140,0.7)] backdrop-blur sm:size-16 sm:text-3xl"
            animate={{ y: [0, -10, 0], rotate: [-3, 3, -3] }}
            transition={{
              duration: 3 + index * 0.4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: index * 0.18,
            }}
            aria-hidden
          >
            {glyph}
          </motion.span>
        ))}
      </div>

      <header className="text-center">
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Cruce del río
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-balance text-sm leading-relaxed text-ink/60">
          Un rebaño, un lobo con hambre y una sola barca. Llévalos a la otra orilla
          sin perder a nadie por el camino.
        </p>
      </header>

      <GlassPanel className="px-5 py-4">
        <ul className="flex flex-col gap-3">
          {RULES.map((rule) => (
            <li key={rule.text} className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-white/70 text-lg" aria-hidden>
                {rule.icon}
              </span>
              <span className="text-sm text-ink/75">{rule.text}</span>
            </li>
          ))}
        </ul>
      </GlassPanel>

      <div className="flex flex-col items-center gap-3">
        <Button size="lg" onClick={onPlay} icon={<Play className="size-5" />} className="w-full max-w-xs">
          {continueLabel}
        </Button>
        <Button
          variant="secondary"
          onClick={onOpenLevels}
          icon={<LayoutGrid className="size-4" />}
          className="w-full max-w-xs"
        >
          Elegir nivel
        </Button>

        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink/50">
          <Star className="size-3.5 fill-[#ffc95e] text-[#e9a72f]" aria-hidden />
          {totalStars} de {maxStars} estrellas
        </p>
      </div>
    </motion.div>
  );
}
