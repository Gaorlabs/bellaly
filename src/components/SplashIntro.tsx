import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { playCinematicIntroSound } from '../utils/cinematicSound';
import { triggerHaptic } from '../utils/haptics';

const BRAND_LETTERS = ['B', 'E', 'L', 'L', 'A', 'L', 'Y'] as const;
const INTRO_DURATION_MS = 3800; // Majestuoso para la obra orquestal
const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;
const TEXT_EASE = [0.22, 1, 0.36, 1] as const;

// Constelación de partículas de polvo de estrellas con brillo sutil y deriva suave
const STARDUST_PARTICLES = [
  { id: 1, top: '42%', left: '22%', size: 2.2, color: '#FAD3E2', driftX: 12, driftY: -45, duration: 2.8, delay: 0.3, scale: [0, 1.2, 0.4], opacity: [0, 0.75, 0.85, 0] },
  { id: 2, top: '38%', left: '35%', size: 1.8, color: '#FFFFFF', driftX: -10, driftY: -55, duration: 3.1, delay: 0.6, scale: [0, 1.4, 0.5], opacity: [0, 0.9, 0.9, 0] },
  { id: 3, top: '34%', left: '48%', size: 3.0, color: '#FDE4ED', driftX: 8, driftY: -60, duration: 2.9, delay: 0.4, scale: [0, 1.6, 0.6], opacity: [0, 0.85, 1, 0] },
  { id: 4, top: '36%', left: '62%', size: 2.0, color: '#FAD3E2', driftX: -14, driftY: -48, duration: 3.3, delay: 0.7, scale: [0, 1.3, 0.3], opacity: [0, 0.7, 0.8, 0] },
  { id: 5, top: '44%', left: '76%', size: 2.4, color: '#FFFFFF', driftX: 16, driftY: -52, duration: 2.7, delay: 0.5, scale: [0, 1.5, 0.4], opacity: [0, 0.8, 0.85, 0] },
  { id: 6, top: '50%', left: '28%', size: 1.6, color: '#F8B4CB', driftX: -8, driftY: -40, duration: 3.0, delay: 0.8, scale: [0, 1.1, 0.2], opacity: [0, 0.6, 0.7, 0] },
  { id: 7, top: '54%', left: '42%', size: 2.6, color: '#FFFFFF', driftX: 10, driftY: -58, duration: 2.9, delay: 0.6, scale: [0, 1.4, 0.5], opacity: [0, 0.85, 0.9, 0] },
  { id: 8, top: '52%', left: '56%', size: 2.0, color: '#FAD3E2', driftX: -12, driftY: -50, duration: 3.2, delay: 0.9, scale: [0, 1.3, 0.3], opacity: [0, 0.75, 0.8, 0] },
  { id: 9, top: '48%', left: '70%', size: 2.8, color: '#FDE4ED', driftX: 6, driftY: -65, duration: 2.8, delay: 0.5, scale: [0, 1.5, 0.4], opacity: [0, 0.9, 0.95, 0] },
  { id: 10, top: '28%', left: '40%', size: 1.5, color: '#FFFFFF', driftX: -15, driftY: -45, duration: 3.0, delay: 0.4, scale: [0, 1.2, 0.3], opacity: [0, 0.65, 0.75, 0] },
  { id: 11, top: '26%', left: '58%', size: 2.2, color: '#FAD3E2', driftX: 14, driftY: -50, duration: 2.7, delay: 0.7, scale: [0, 1.4, 0.5], opacity: [0, 0.8, 0.85, 0] },
  { id: 12, top: '62%', left: '33%', size: 2.4, color: '#FDE4ED', driftX: -10, driftY: -42, duration: 2.9, delay: 1.0, scale: [0, 1.3, 0.4], opacity: [0, 0.7, 0.8, 0] },
  { id: 13, top: '60%', left: '50%', size: 1.8, color: '#FFFFFF', driftX: 8, driftY: -54, duration: 3.2, delay: 0.8, scale: [0, 1.2, 0.3], opacity: [0, 0.75, 0.8, 0] },
  { id: 14, top: '64%', left: '66%', size: 2.0, color: '#F8B4CB', driftX: -8, driftY: -46, duration: 3.0, delay: 1.1, scale: [0, 1.4, 0.4], opacity: [0, 0.65, 0.75, 0] },
  { id: 15, top: '32%', left: '26%', size: 2.5, color: '#FAD3E2', driftX: 12, driftY: -48, duration: 2.8, delay: 0.5, scale: [0, 1.5, 0.5], opacity: [0, 0.8, 0.85, 0] },
  { id: 16, top: '30%', left: '72%', size: 1.6, color: '#FFFFFF', driftX: -14, driftY: -44, duration: 3.1, delay: 0.9, scale: [0, 1.1, 0.3], opacity: [0, 0.7, 0.75, 0] },
  { id: 17, top: '56%', left: '20%', size: 1.8, color: '#FDE4ED', driftX: 10, driftY: -38, duration: 2.7, delay: 1.0, scale: [0, 1.2, 0.4], opacity: [0, 0.6, 0.7, 0] },
  { id: 18, top: '58%', left: '80%', size: 2.2, color: '#FAD3E2', driftX: -12, driftY: -40, duration: 3.0, delay: 0.6, scale: [0, 1.3, 0.3], opacity: [0, 0.75, 0.8, 0] },
  { id: 19, top: '40%', left: '50%', size: 3.2, color: '#FFFFFF', driftX: 0, driftY: -60, duration: 2.6, delay: 0.85, scale: [0, 1.8, 0.5], opacity: [0, 1, 0.9, 0] },
  { id: 20, top: '46%', left: '38%', size: 1.7, color: '#F8B4CB', driftX: -6, driftY: -48, duration: 3.2, delay: 0.75, scale: [0, 1.2, 0.3], opacity: [0, 0.7, 0.8, 0] },
  { id: 21, top: '45%', left: '64%', size: 2.1, color: '#FDE4ED', driftX: 9, driftY: -52, duration: 2.9, delay: 1.05, scale: [0, 1.4, 0.4], opacity: [0, 0.8, 0.85, 0] },
  { id: 22, top: '24%', left: '46%', size: 1.9, color: '#FFFFFF', driftX: -8, driftY: -40, duration: 2.8, delay: 0.6, scale: [0, 1.3, 0.3], opacity: [0, 0.75, 0.8, 0] },
] as const;

function shouldShowSplash(): boolean {
  if (typeof window === 'undefined') return false;
  // Respeta prefers-reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  // No interrumpir accesos directos a checkout, seguimiento de pedido o admin
  const path = window.location.pathname;
  if (
    path.startsWith('/checkout') ||
    path.startsWith('/pedido') ||
    path.startsWith('/admin')
  ) {
    return false;
  }
  return true;
}

export function SplashIntro() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowSplash());
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const stopAudioRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Reproduce la orquestación cinematográfica
    if (!isMuted) {
      stopAudioRef.current = playCinematicIntroSound();
    }

    const timer = window.setTimeout(() => {
      triggerHaptic('light');
      setVisible(false);
    }, INTRO_DURATION_MS);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        stopAudioRef.current?.();
        setVisible(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      stopAudioRef.current?.();
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, isMuted]);

  const handleSkip = () => {
    stopAudioRef.current?.();
    triggerHaptic('light');
    setVisible(false);
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isMuted) {
      setIsMuted(false);
      stopAudioRef.current = playCinematicIntroSound();
    } else {
      setIsMuted(true);
      stopAudioRef.current?.();
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="bellaly-splash-curtain"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 1.05, ease: CURTAIN_EASE }}
          onClick={handleSkip}
          role="presentation"
          aria-label="Bienvenida a BELLALY Huancayo Perú"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#111114] text-[#FAF8F8] select-none cursor-pointer"
        >
          {/* Botón discreto de control de audio en la esquina superior */}
          <div className="absolute top-6 right-6 z-20 pt-safe pr-safe">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? 'Activar sonido cinematográfico' : 'Silenciar sonido'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 text-[11px] text-white/80 active:scale-95 transition-all"
            >
              {isMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-white/60" aria-hidden="true" />
                  <span className="hidden sm:inline">Silenciado</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#F2A4C1]" aria-hidden="true" />
                  <span className="hidden sm:inline">Sonido de cine</span>
                </>
              )}
            </button>
          </div>

          {/* Halo ambiental frambuesa-malva profundo estilo cine */}
          <motion.div
            initial={{ opacity: 0, scale: 0.55 }}
            animate={{ opacity: [0, 0.65, 0.42], scale: [0.55, 1.25, 1.1] }}
            transition={{ duration: 3.6, ease: TEXT_EASE }}
            aria-hidden="true"
            className="pointer-events-none absolute h-[500px] w-[500px] sm:h-[680px] sm:w-[680px] rounded-full blur-[130px]"
            style={{
              background:
                'radial-gradient(circle, rgba(176,50,100,0.56) 0%, rgba(154,91,115,0.24) 45%, rgba(17,17,20,0) 75%)',
            }}
          />

          {/* Destello diagonal cruzando el escenario con ritmo pausado */}
          <motion.div
            initial={{ x: '-150%', opacity: 0 }}
            animate={{ x: '150%', opacity: [0, 0.42, 0] }}
            transition={{ duration: 2.3, delay: 0.35, ease: TEXT_EASE }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(223,94,144,0.3) 50%, transparent 100%)',
            }}
          />

          {/* Constelación de partículas de polvo de estrellas flotantes (Stardust) */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            {STARDUST_PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                initial={{
                  x: 0,
                  y: 0,
                  opacity: 0,
                  scale: 0,
                }}
                animate={{
                  x: [0, p.driftX * 0.5, p.driftX],
                  y: [0, p.driftY * 0.5, p.driftY],
                  opacity: [...p.opacity],
                  scale: [...p.scale],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute rounded-full"
                style={{
                  top: p.top,
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  boxShadow: `0 0 ${p.size * 2.5}px ${p.color}, 0 0 ${p.size * 5}px rgba(223, 94, 144, 0.45)`,
                }}
              />
            ))}
          </div>

          {/* Bloque central: Arco luminoso + Monograma/Wordmark BELLALY perfectamente centrado */}
          <motion.div
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ duration: 3.2, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center justify-center w-full max-w-full px-4 text-center overflow-hidden"
          >
            {/* Arco de luz delicado estilo Disney+ en degradado frambuesa */}
            <svg
              viewBox="0 0 280 54"
              fill="none"
              aria-hidden="true"
              className="w-48 sm:w-64 md:w-76 h-10 sm:h-14 -mb-2 overflow-hidden mx-auto"
            >
              <defs>
                <linearGradient id="bellaly-arc-grad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#B03264" stopOpacity="0" />
                  <stop offset="50%" stopColor="#F2A4C1" stopOpacity="1" />
                  <stop offset="100%" stopColor="#B03264" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path
                d="M 12 46 Q 140 -6 268 46"
                stroke="url(#bellaly-arc-grad)"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 0.9] }}
                transition={{ duration: 1.6, delay: 0.2, ease: TEXT_EASE }}
              />
              {/* Punto luminoso en el vértice del arco */}
              <motion.circle
                cx="140"
                cy="20"
                r="3.2"
                fill="#FAD3E2"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 2.2, 1], opacity: [0, 1, 0.9] }}
                transition={{ duration: 1.0, delay: 0.95, ease: TEXT_EASE }}
              />
            </svg>

            {/* Letras B E L L A L Y perfectamente centradas con 1 punto más de tamaño */}
            <div className="flex items-center justify-center overflow-hidden py-1 mr-[-0.16em] sm:mr-[-0.22em]">
              {BRAND_LETTERS.map((letter, idx) => (
                <motion.span
                  key={`${letter}-${idx}`}
                  initial={{ y: '125%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    delay: 0.5 + idx * 0.1,
                    duration: 0.85,
                    ease: TEXT_EASE,
                  }}
                  className="font-serif text-[2.45rem] sm:text-[3.25rem] md:text-6xl lg:text-7xl font-medium tracking-[0.16em] sm:tracking-[0.22em] text-[#FAF8F8]"
                >
                  {letter}
                </motion.span>
              ))}
            </div>

            {/* Sub-marca BOUTIQUE perfectamente centrada */}
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 0.95, y: 0 }}
              transition={{ delay: 1.35, duration: 0.85, ease: TEXT_EASE }}
              className="mt-1 text-[11px] sm:text-xs font-sans font-light uppercase tracking-[0.44em] sm:tracking-[0.52em] mr-[-0.44em] sm:mr-[-0.52em] text-[#E5C378] text-center w-full"
            >
              BOUTIQUE
            </motion.p>

            {/* Línea de firma en frambuesa expandiéndose desde el centro */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ delay: 1.6, duration: 0.95, ease: TEXT_EASE }}
              className="mt-3.5 h-[1.5px] w-40 sm:w-56 bg-gradient-to-r from-transparent via-[#DF5E90] to-transparent mx-auto"
            />

            {/* Subtítulo: HUANCAYO · PERÚ perfectamente centrado */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.9, y: 0 }}
              transition={{ delay: 1.95, duration: 0.85, ease: TEXT_EASE }}
              className="mt-3 text-[10.5px] sm:text-xs font-medium uppercase tracking-[0.38em] sm:tracking-[0.46em] mr-[-0.38em] sm:mr-[-0.46em] text-[#FAF8F8]/90 text-center w-full"
            >
              HUANCAYO · PERÚ
            </motion.p>
          </motion.div>

          {/* Indicación ultra discreta para saltar con un toque */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 2.1, duration: 0.6 }}
            className="absolute bottom-8 pb-safe text-[10px] uppercase tracking-[0.22em] text-white/50"
          >
            Toca para entrar
          </motion.span>

          {/* Borde luminoso inferior del telón al elevarse */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-transparent via-[#DF5E90] to-transparent"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
