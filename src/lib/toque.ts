/** Vibração curtíssima ao selecionar (Android). Silencioso onde não há suporte. */
export function toque() {
  try {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(8);
  } catch {
    /* sem suporte */
  }
}
