import { motion } from 'framer-motion';
import { Footprints, Target, Timer } from 'lucide-react';
import { formatTime } from '../game/scoring';
import { StatPill } from './ui/StatPill';

interface HUDProps {
  moves: number;
  optimal: number;
  elapsed: number;
}

export function HUD({ moves, optimal, elapsed }: HUDProps) {
  const overPar = moves > optimal;

  return (
    <div className="flex items-center gap-2">
      <motion.div key={moves} animate={{ scale: [1.12, 1] }} transition={{ duration: 0.24 }}>
        <StatPill
          icon={Footprints}
          label="Cruces"
          value={String(moves)}
          tone={overPar ? 'warning' : 'default'}
        />
      </motion.div>

      <StatPill
        icon={Target}
        label="Perfecto"
        value={String(optimal)}
        tone="accent"
        className="hidden xs:flex"
      />

      <StatPill icon={Timer} label="Tiempo" value={formatTime(elapsed)} />
    </div>
  );
}
