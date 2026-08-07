import { useSyncExternalStore } from 'react';

/**
 * Suscripción directa a `matchMedia` con `useSyncExternalStore`: sin estado
 * duplicado y sin desajuste entre el primer render y el navegador.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = (onChange: () => void): (() => void) => {
    const list = window.matchMedia(query);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  };

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export type BoardOrientation = 'horizontal' | 'vertical';

/** Escritorio: islas enfrentadas. Móvil: islas apiladas y río horizontal. */
export const useBoardOrientation = (): BoardOrientation =>
  useMediaQuery('(min-width: 768px)') ? 'horizontal' : 'vertical';
