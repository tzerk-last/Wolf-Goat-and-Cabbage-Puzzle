import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameEvent } from '../game/types';

const STORAGE_KEY = 'cruce-del-rio:muted';

/**
 * Rutas relativas a `public/`. Los archivos pueden estar vacíos o no existir:
 * la reproducción falla en silencio, así que el juego funciona igual sin audio.
 * Para activarlo basta con dejar caer los .mp3 en `public/sounds/`.
 */
export const SOUND_MANIFEST: Record<GameEvent, string> = {
  select: '/sounds/select.mp3',
  deselect: '/sounds/deselect.mp3',
  cross: '/sounds/cross.mp3',
  win: '/sounds/win.mp3',
  lose: '/sounds/lose.mp3',
  restart: '/sounds/restart.mp3',
  blocked: '/sounds/blocked.mp3',
};

const VOLUMES: Partial<Record<GameEvent, number>> = {
  select: 0.35,
  deselect: 0.25,
  cross: 0.5,
  win: 0.6,
  lose: 0.5,
  restart: 0.3,
  blocked: 0.3,
};

export interface SoundApi {
  play: (event: GameEvent) => void;
  muted: boolean;
  toggleMute: () => void;
}

export function useSound(): SoundApi {
  const [muted, setMuted] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  });

  const cache = useRef(new Map<GameEvent, HTMLAudioElement>());

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(muted));
  }, [muted]);

  const play = useCallback(
    (event: GameEvent) => {
      if (muted || typeof Audio === 'undefined') return;
      let audio = cache.current.get(event);
      if (!audio) {
        audio = new Audio(SOUND_MANIFEST[event]);
        audio.volume = VOLUMES[event] ?? 0.4;
        cache.current.set(event, audio);
      }
      audio.currentTime = 0;
      // Sin archivo, sin permiso del navegador o sin códec: el juego sigue.
      void audio.play().catch(() => undefined);
    },
    [muted],
  );

  const toggleMute = useCallback(() => setMuted((value) => !value), []);

  return useMemo(() => ({ play, muted, toggleMute }), [play, muted, toggleMute]);
}
