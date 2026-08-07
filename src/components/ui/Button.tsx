import { motion, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

/**
 * El relieve inferior sólido (no `box-shadow` difuso) es lo que da la sensación
 * de tecla física: al pulsar, el botón baja exactamente lo que mide el relieve.
 */
const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-[#ffc08a] via-[#ff9b86] to-[#ff85a8] text-white shadow-[0_6px_0_0_#e26f8c] hover:brightness-105',
  secondary:
    'bg-white/80 text-ink shadow-[0_6px_0_0_rgba(140,130,190,0.28)] hover:bg-white',
  ghost:
    'bg-white/40 text-ink/80 shadow-[0_4px_0_0_rgba(140,130,190,0.18)] hover:bg-white/70',
  danger:
    'bg-gradient-to-b from-[#ffb4c4] via-[#f88fa8] to-[#e2718f] text-white shadow-[0_6px_0_0_#bf5b78]',
};

const SIZES: Record<Size, string> = {
  sm: 'h-10 px-4 text-sm gap-1.5',
  md: 'h-12 px-5 text-base gap-2',
  lg: 'h-14 px-7 text-lg gap-2.5',
};

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  children?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { y: 6, transition: { duration: 0.05 } }}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-2xl font-display font-semibold',
        'outline-none transition-[filter,background-color] focus-visible:ring-4 focus-visible:ring-[#8ab6ff]/60',
        'disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-[0_4px_0_0_rgba(140,130,190,0.2)]',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </motion.button>
  );
}
