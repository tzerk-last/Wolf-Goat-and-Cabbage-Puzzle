import { LayoutGrid, Volume2, VolumeX, Waves } from 'lucide-react';
import type { Level } from '../game/types';
import { GlassPanel } from './ui/GlassPanel';
import { HUD } from './HUD';

interface NavbarProps {
  level: Level;
  levelIndex: number;
  totalLevels: number;
  moves: number;
  optimal: number;
  elapsed: number;
  muted: boolean;
  onToggleMute: () => void;
  onOpenLevels: () => void;
}

export function Navbar({
  level,
  levelIndex,
  totalLevels,
  moves,
  optimal,
  elapsed,
  muted,
  onToggleMute,
  onOpenLevels,
}: NavbarProps) {
  return (
    <GlassPanel as="header" className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#8fd9d6] to-[#4f9fd8] text-white shadow-[0_8px_18px_-8px_rgba(60,120,200,0.9)]">
          <Waves className="size-5" aria-hidden />
        </span>

        <div className="min-w-0">
          <h1 className="truncate font-display text-lg font-semibold leading-tight text-ink">
            Cruce del río
          </h1>
          <p className="truncate text-xs text-ink/55">
            Nivel {levelIndex} de {totalLevels} · {level.name}
          </p>
        </div>
      </div>

      <HUD moves={moves} optimal={optimal} elapsed={elapsed} />

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          className="grid size-10 place-items-center rounded-2xl border border-white/70 bg-white/60 text-ink/60 transition hover:bg-white focus-visible:ring-4 focus-visible:ring-[#8ab6ff]/60"
        >
          {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        </button>
        <button
          type="button"
          onClick={onOpenLevels}
          aria-label="Elegir nivel"
          className="grid size-10 place-items-center rounded-2xl border border-white/70 bg-white/60 text-ink/60 transition hover:bg-white focus-visible:ring-4 focus-visible:ring-[#8ab6ff]/60"
        >
          <LayoutGrid className="size-4" />
        </button>
      </div>
    </GlassPanel>
  );
}
