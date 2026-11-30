import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, PlusSquare, Share, Sparkles, X } from 'lucide-react';
import { SPRING_BOUNCE, SPRING_SHEET } from '../config/motion';
import { STORE_CONFIG } from '../config/store';
import { useStore } from '../context/StoreContext';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { triggerHaptic } from '../utils/haptics';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'header-pill' | 'drawer' | 'footer' | 'card';
  onActionDone?: () => void;
}

export function PWAInstallButton({
  variant = 'compact',
  onActionDone,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { showToast } = useStore();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Ocultar si ya corre como app instalada (modo standalone)
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    triggerHaptic('light');
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        showToast(`${STORE_CONFIG.brandName} instalada en tu pantalla de inicio`);
        onActionDone?.();
      }
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'header-pill' ? (
        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => void handleClick()}
          aria-label={`Instalar app ${STORE_CONFIG.brandName} en tu celular`}
          className="relative inline-flex items-center gap-1.5 bg-gradient-to-r from-[#B03264] to-[#C9487A] text-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold shadow-md border border-white/20 whitespace-nowrap active:scale-95 transition-all"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
          </span>
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Instalar App</span>
        </motion.button>
      ) : variant === 'drawer' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          aria-label={`Instalar app ${STORE_CONFIG.brandName}`}
          className="flex w-full items-center justify-between gap-3 border border-[#B03264]/40 bg-[#B03264]/15 px-4 py-3 text-left text-ivory hover:bg-[#B03264]/25 transition-colors active:scale-[0.99] rounded-sm"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-[#B03264] flex items-center justify-center shrink-0 shadow-sm">
              <Download className="h-4 w-4 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
                <span>Instalar App {STORE_CONFIG.brandName}</span>
                <span className="px-1.5 py-0.5 rounded-full bg-[#B03264] text-[9px] font-bold text-white uppercase">
                  Recomendado
                </span>
              </p>
              <p className="text-[11px] text-ivory/70 truncate">
                Compra en 1 toque desde tu pantalla de inicio
              </p>
            </div>
          </div>
          <Download className="h-4 w-4 text-ivory/80 shrink-0" aria-hidden="true" />
        </button>
      ) : variant === 'card' ? (
        <div className="relative overflow-hidden rounded-xl border border-hairline bg-surface/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <img
              src="/pwa-192x192.png"
              alt="Logo BELLALY"
              className="h-12 w-12 rounded-xl border border-hairline shadow-sm shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <p className="font-serif text-lg text-ink font-medium">App Móvil {STORE_CONFIG.brandName}</p>
                <span className="px-2 py-0.5 rounded-full bg-[#B03264] text-white text-[10px] font-bold uppercase">
                  Gratis
                </span>
              </div>
              <p className="text-xs text-muted mt-0.5 max-w-[42ch]">
                Instálala en tu pantalla de inicio para una experiencia más rápida, fluida y con pago directo por Yape.
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => void handleClick()}
            className="inline-flex items-center justify-center gap-2 bg-[#B03264] hover:bg-[#C9487A] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg shadow-sm whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Instalar en tu celular</span>
          </motion.button>
        </div>
      ) : variant === 'footer' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          aria-label={`Instalar app ${STORE_CONFIG.brandName}`}
          className="inline-flex items-center gap-2 bg-[#B03264] text-white px-4 py-2.5 text-xs font-semibold tracking-wide rounded-md hover:bg-[#C9487A] transition-colors whitespace-nowrap shadow-sm"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Instalar App en tu celular</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          aria-label={`Instalar app ${STORE_CONFIG.brandName}`}
          className="inline-flex h-10 items-center gap-1.5 px-2.5 text-xs font-medium text-ivory/90 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Instalar App</span>
        </button>
      )}

      {/* Guía visual de instalación para iOS Safari / navegadores sin prompt nativo */}
      <AnimatePresence>
        {showGuideModal && (
          <div
            className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-[3px]"
              onClick={() => setShowGuideModal(false)}
              aria-hidden="true"
            />

            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_SHEET}
              className="relative z-10 w-full sm:max-w-md bg-canvas text-ink border-t sm:border border-hairline rounded-t-2xl sm:rounded-2xl p-6 pb-8 sm:p-7 pb-safe shadow-2xl"
            >
              {/* Indicador visual tipo bottom-sheet en móvil */}
              <div className="w-10 h-1 bg-hairline mx-auto mb-5 sm:hidden rounded-full" aria-hidden="true" />

              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt={`Ícono de ${STORE_CONFIG.brandName}`}
                    className="h-12 w-12 rounded-xl border border-hairline shrink-0 shadow-sm"
                  />
                  <div>
                    <h3 id="pwa-guide-title" className="font-serif text-2xl leading-tight text-ink">
                      Instala {STORE_CONFIG.brandName}
                    </h3>
                    <p className="text-xs text-muted flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-accent" aria-hidden="true" />
                      <span>Como app nativa en tu pantalla de inicio</span>
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label="Cerrar instrucciones de instalación"
                  className="inline-flex h-10 w-10 items-center justify-center text-muted hover:text-ink active:scale-90 transition-transform"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {isIOS ? (
                <div className="mt-6 space-y-4 text-sm text-ink bg-surface/50 p-4 rounded-xl border border-hairline">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-2">
                    Pasos sencillos en iPhone / Safari:
                  </p>
                  <ol className="space-y-3.5">
                    <li className="flex items-start gap-3">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian text-xs font-bold rounded-full tabular-nums">
                        1
                      </span>
                      <p className="leading-snug">
                        Toca el botón <strong className="inline-flex items-center gap-1 font-semibold text-accent"><Share className="h-3.5 w-3.5 inline" aria-hidden="true" /> Compartir</strong> en la barra inferior de Safari.
                      </p>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian text-xs font-bold rounded-full tabular-nums">
                        2
                      </span>
                      <p className="leading-snug">
                        Desliza hacia abajo y pulsa{' '}
                        <strong className="inline-flex items-center gap-1 font-semibold text-accent">
                          <PlusSquare className="h-3.5 w-3.5 inline" aria-hidden="true" /> Agregar a inicio
                        </strong>.
                      </p>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian text-xs font-bold rounded-full tabular-nums">
                        3
                      </span>
                      <p className="leading-snug">
                        Toca <strong>Agregar</strong> en la esquina superior derecha. ¡Listo, ya tienes el ícono de BELLALY!
                      </p>
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="mt-6 space-y-3.5 text-sm text-ink bg-surface/50 p-4 rounded-xl border border-hairline">
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-2">
                    Pasos en Android / Chrome:
                  </p>
                  <ol className="space-y-3">
                    <li className="flex items-start gap-3">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian text-xs font-bold rounded-full tabular-nums">
                        1
                      </span>
                      <p className="leading-snug">
                        Abre esta tienda directamente en <strong>Google Chrome</strong>.
                      </p>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian text-xs font-bold rounded-full tabular-nums">
                        2
                      </span>
                      <p className="leading-snug">
                        Toca el menú del navegador (<strong>⋮</strong> arriba a la derecha) y elige{' '}
                        <strong className="text-accent">“Instalar aplicación”</strong> o <strong>“Agregar a pantalla principal”</strong>.
                      </p>
                    </li>
                  </ol>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="mt-6 w-full bg-[#B03264] hover:bg-[#C9487A] text-white py-3.5 text-xs font-semibold uppercase tracking-[0.14em] rounded-lg shadow-md active:scale-[0.98] transition-all"
              >
                Entendido
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/**
 * Banner flotante ultra visible para celulares.
 * Aparece en la parte inferior de la pantalla (justo arriba del menú inferior)
 * con diseño de alta conversión para que el cliente instale la App de BELLALY.
 */
export function PWAMobileFloatingBanner() {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { showToast } = useStore();
  const [dismissed, setDismissed] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);

  // No mostrar si ya está instalada o si el usuario cerró el banner en la sesión
  if (isInstalled || dismissed) {
    return null;
  }

  const handleInstallClick = async () => {
    triggerHaptic('light');
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        showToast(`${STORE_CONFIG.brandName} instalada en tu pantalla de inicio`);
        setDismissed(true);
      }
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <motion.aside
        aria-label="Instalar app móvil BELLALY"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={SPRING_BOUNCE}
        className="fixed bottom-[58px] inset-x-3 z-30 md:hidden pb-safe app-chrome"
      >
        <div className="bg-[#111114]/95 text-white backdrop-blur-lg border border-white/20 p-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Logo BELLALY"
              className="h-10 w-10 rounded-xl border border-white/20 shrink-0 shadow-sm"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-sm font-medium tracking-wide text-white truncate">
                  BELLALY App
                </span>
                <span className="px-1.5 py-0.2 rounded-full bg-[#B03264] text-[9px] font-bold uppercase tracking-wider text-white">
                  Instalar
                </span>
              </div>
              <p className="text-[11px] text-white/75 truncate">
                Compra más rápido en tu celular
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => void handleInstallClick()}
              className="bg-gradient-to-r from-[#B03264] to-[#C9487A] text-white px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-md flex items-center gap-1.5 whitespace-nowrap active:scale-95"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Instalar</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Cerrar aviso de instalación"
              className="inline-flex h-8 w-8 items-center justify-center text-white/60 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Reutiliza el modal guía si se pulsa en Safari/iOS */}
      {showGuideModal && (
        <PWAInstallButton variant="compact" />
      )}
    </>
  );
}
