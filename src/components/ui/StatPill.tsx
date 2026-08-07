import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

interface StatPillProps {
  icon: LucideIcon;
  label: string;
  value: string;
  tone?: 'default' | 'accent' | 'warning';
  className?: string;
}

const TONES = {
  default: 'text-ink/70',
  accent: 'text-[#3f7fd8]',
  warning: 'text-[#d9694f]',
} as const;

export function StatPill({
  icon: Icon,
  label,
  value,
  tone = 'default',
  className,
}: StatPillProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-2xl bg-white/60 px-3 py-1.5',
        'border border-white/70',
        className,
      )}
    >
      <Icon className={cn('size-4 shrink-0', TONES[tone])} aria-hidden />
      <div className="leading-none">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-ink/45">
          {label}
        </div>
        <div className="font-display text-sm font-semibold tabular-nums text-ink">
          {value}
        </div>
      </div>
    </div>
  );
}
