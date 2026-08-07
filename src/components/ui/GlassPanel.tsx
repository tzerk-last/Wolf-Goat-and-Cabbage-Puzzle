import type { ElementType, ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface GlassPanelProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

/** Cristal claro: una sola definición para navbar, paneles y modales. */
export function GlassPanel({
  as: Tag = 'div',
  className,
  children,
}: GlassPanelProps) {
  return (
    <Tag
      className={cn(
        'rounded-3xl border border-white/70 bg-white/55 backdrop-blur-xl',
        'shadow-[0_18px_50px_-24px_rgba(78,70,140,0.45)]',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
