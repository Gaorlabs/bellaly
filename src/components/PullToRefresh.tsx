import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RefreshCw } from 'lucide-react';
import { SPRING_BOUNCE } from '../config/motion';
import { useStore } from '../context/StoreContext';
import { triggerHaptic } from '../utils/haptics';

const PULL_THRESHOLD = 58; // Píxeles necesarios para activar el refresco

export function PullToRefresh() {
  const { refreshProducts } = useStore();
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);

  const startYRef = useRef(0);
  const isDraggingRef = useRef(false);
  const reachedThresholdRef = useRef(false);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      // Solo iniciar si el usuario está arriba del todo
      if (window.scrollY <= 0 && !isRefreshing) {
        startYRef.current = e.touches[0].clientY;
        isDraggingRef.current = true;
        reachedThresholdRef.current = false;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || isRefreshing) return;

      const currentY = e.touches[0].clientY;
      const rawDelta = currentY - startYRef.current;

      // Si arrastra hacia abajo desde la parte superior
      if (rawDelta > 0 && window.scrollY <= 0) {
        // Resistencia no lineal tipo iOS
        const damped = Math.min(Math.pow(rawDelta, 0.76), 84);
        setPullDistance(damped);

        if (damped >= PULL_THRESHOLD && !reachedThresholdRef.current) {
          reachedThresholdRef.current = true;
          triggerHaptic('light');
        } else if (damped < PULL_THRESHOLD && reachedThresholdRef.current) {
          reachedThresholdRef.current = false;
        }
      } else {
        setPullDistance(0);
        isDraggingRef.current = false;
      }
    };

    const handleTouchEnd = async () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;

      if (reachedThresholdRef.current && !isRefreshing) {
        setIsRefreshing(true);
        triggerHaptic('medium');
        setPullDistance(52); // Mantener pill visible mientras carga

        try {
          await refreshProducts();
          setJustRefreshed(true);
          triggerHaptic('success');
          await new Promise((resolve) => setTimeout(resolve, 650));
        } catch {
          // Fallback silencioso
        } finally {
          setIsRefreshing(false);
          setJustRefreshed(false);
          setPullDistance(0);
          reachedThresholdRef.current = false;
        }
      } else {
        setPullDistance(0);
        reachedThresholdRef.current = false;
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);
    window.addEventListener('touchcancel', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [isRefreshing, refreshProducts]);

  const showIndicator = pullDistance > 8 || isRefreshing;
  const isReady = pullDistance >= PULL_THRESHOLD;

  return (
    <AnimatePresence>
      {showIndicator && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{
            opacity: 1,
            y: pullDistance * 0.85,
            scale: 1,
          }}
          exit={{ opacity: 0, y: -15, scale: 0.9 }}
          transition={SPRING_BOUNCE}
          className="fixed top-14 inset-x-0 z-50 flex justify-center pointer-events-none px-4 app-chrome"
        >
          <div className="inline-flex items-center gap-2.5 bg-obsidian/95 dark:bg-ivory/95 text-ivory dark:text-obsidian px-4 py-2 rounded-full shadow-2xl border border-white/20 backdrop-blur-md text-xs font-medium">
            {justRefreshed ? (
              <>
                <span className="h-5 w-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                </span>
                <span>Catálogo al día</span>
              </>
            ) : isRefreshing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin text-[#DF5E90]" aria-hidden="true" />
                <span>Actualizando BELLALY...</span>
              </>
            ) : (
              <>
                <RefreshCw
                  className="h-4 w-4 transition-transform text-white/80"
                  style={{ transform: `rotate(${pullDistance * 4.2}deg)` }}
                  aria-hidden="true"
                />
                <span className="text-white/90">
                  {isReady ? 'Suelta para actualizar' : 'Desliza para actualizar'}
                </span>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
