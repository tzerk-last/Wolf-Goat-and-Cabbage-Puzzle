import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface ModalProps {
  open: boolean;
  onClose?: () => void;
  tone?: 'light' | 'dark';
  labelledBy: string;
  className?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  tone = 'light',
  labelledBy,
  className,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open || !onClose) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className={cn(
              'absolute inset-0 backdrop-blur-md',
              tone === 'dark' ? 'bg-[#1c1630]/80' : 'bg-[#3b2e5a]/30',
            )}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            initial={{ opacity: 0, scale: 0.82, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className={cn(
              'relative w-full max-w-md overflow-hidden rounded-[2rem] p-7 text-center',
              tone === 'dark'
                ? 'border border-white/10 bg-[#241d3d]/95 text-white shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)]'
                : 'border border-white/70 bg-white/85 text-ink shadow-[0_40px_90px_-30px_rgba(78,70,140,0.6)]',
              'backdrop-blur-2xl',
              className,
            )}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
