/**
 * Feedback háptico ligero para dispositivos móviles compatibles (Android / PWA).
 * Falla de forma silenciosa en navegadores sin soporte (ej. iOS Safari / desktop).
 */
export function triggerHaptic(pattern: 'light' | 'medium' | 'success' = 'light'): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    if (pattern === 'light') {
      navigator.vibrate(8);
    } else if (pattern === 'medium') {
      navigator.vibrate(16);
    } else {
      navigator.vibrate([10, 35, 12]);
    }
  } catch {
    // Ignorar si el navegador bloquea la vibración
  }
}
