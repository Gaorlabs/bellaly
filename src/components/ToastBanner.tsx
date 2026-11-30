import { AnimatePresence, motion } from 'motion/react';
import { SPRING_SNAPPY } from '../config/motion';
import { useStore } from '../context/StoreContext';

export function ToastBanner() {
  const { toastMessage } = useStore();

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-18 md:bottom-6 left-1/2 z-50 -translate-x-1/2 px-4 w-full max-w-sm flex justify-center"
    >
      <AnimatePresence mode="wait">
        {toastMessage && (
          <motion.div
            key={toastMessage}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={SPRING_SNAPPY}
            className="bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-5 py-3 text-xs font-medium tracking-wide shadow-xl border border-white/10"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
