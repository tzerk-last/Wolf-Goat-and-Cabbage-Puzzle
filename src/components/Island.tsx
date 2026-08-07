import { motion } from 'framer-motion';
import { Flag, ShieldAlert, ShieldCheck } from 'lucide-react';
import { BIOMES } from '../game/levels';
import type { BiomeId, Side, TokenId } from '../game/types';
import { cn } from '../lib/cn';
import { AnimalCard } from './AnimalCard';

interface IslandProps {
  side: Side;
  title: string;
  biome: BiomeId;
  tokens: TokenId[];
  hostsPlayer: boolean;
  isGoal?: boolean;
  safe: boolean;
  hintedTokens: TokenId[];
  doomedTokens: TokenId[];
  onSelect: (tokenId: TokenId) => void;
  selectable: boolean;
}

export function Island({
  side,
  title,
  biome,
  tokens,
  hostsPlayer,
  isGoal = false,
  safe,
  hintedTokens,
  doomedTokens,
  onSelect,
  selectable,
}: IslandProps) {
  const palette = BIOMES[biome];

  return (
    <section
      aria-label={title}
      className={cn(
        'relative flex min-h-[9.5rem] flex-1 flex-col overflow-hidden rounded-[2rem] md:min-h-0',
        'border border-white/70 shadow-[0_24px_60px_-30px_rgba(78,70,140,0.65)]',
        'bg-gradient-to-br',
        palette.island,
        !safe && 'ring-4 ring-[#e2718f]/70',
      )}
    >
      {/* Orilla de arena orientada hacia el río. */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute opacity-70 blur-[1px]',
          side === 'left'
            ? 'inset-y-0 right-0 w-8 md:w-10'
            : 'inset-y-0 left-0 w-8 md:w-10',
        )}
        style={{
          background: `linear-gradient(${side === 'left' ? '90deg' : '270deg'}, transparent, ${palette.shore})`,
        }}
      />

      <header className="flex items-center justify-between gap-2 px-4 pt-3">
        <h2 className="font-display text-sm font-semibold text-ink/75">
          {title}
        </h2>
        <div className="flex items-center gap-1.5">
          {isGoal && (
            <Flag className="size-4 text-[#3f7fd8]" aria-hidden />
          )}
          {hostsPlayer ? (
            <ShieldCheck className="size-4 text-[#2f8f6a]" aria-label="Vigilada" />
          ) : safe ? (
            <ShieldCheck className="size-4 text-ink/35" aria-label="Sin riesgo" />
          ) : (
            <ShieldAlert className="size-4 text-[#c94f6d]" aria-label="En peligro" />
          )}
        </div>
      </header>

      <div className="flex flex-1 flex-wrap content-center items-center justify-center gap-2 p-3 sm:gap-3">
        {tokens.map((tokenId) => (
          <AnimalCard
            key={tokenId}
            tokenId={tokenId}
            selected={false}
            disabled={!selectable || !hostsPlayer}
            hinted={hintedTokens.includes(tokenId)}
            doomed={doomedTokens.includes(tokenId)}
            onSelect={onSelect}
          />
        ))}

        {tokens.length === 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-display text-xs text-ink/40"
          >
            {isGoal ? 'Trae aquí a todos' : 'Orilla despejada'}
          </motion.p>
        )}
      </div>
    </section>
  );
}
