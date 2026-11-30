/**
 * Física y curvas de movimiento centralizadas — BELLALY
 * Todas las animaciones operan exclusivamente en GPU (transform y opacity)
 * y respetan automáticamente prefers-reduced-motion vía <MotionConfig>.
 */

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const SPRING_BOUNCE = {
  type: 'spring' as const,
  stiffness: 500,
  damping: 22,
};

export const SPRING_SHEET = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 36,
  mass: 0.9,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.14 as const,
};
