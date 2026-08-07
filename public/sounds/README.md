# Sonidos

`useSound()` busca estos archivos por ruta. **No hace falta que existan**: si falta
uno, la reproducción falla en silencio y el juego funciona igual. Para activar el
audio, deja aquí los `.mp3` con estos nombres exactos.

| Archivo         | Se dispara cuando…                          | Volumen |
| --------------- | ------------------------------------------- | ------- |
| `select.mp3`    | un animal sube a la barca                   | 0.35    |
| `deselect.mp3`  | un animal baja de la barca                  | 0.25    |
| `cross.mp3`     | la barca cruza el río                       | 0.50    |
| `win.mp3`       | se completa el nivel                        | 0.60    |
| `lose.mp3`      | se rompe una regla                          | 0.50    |
| `restart.mp3`   | se reinicia el nivel                        | 0.30    |
| `blocked.mp3`   | se intenta una jugada no permitida          | 0.30    |

El manifiesto y los volúmenes están en `src/hooks/useSound.ts` (`SOUND_MANIFEST`).
Para añadir un evento nuevo: amplía `GameEvent` en `src/game/types.ts` y el
manifiesto lo exige por tipo, así no se te olvida ninguno.
