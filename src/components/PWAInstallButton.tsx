import { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useStore } from '../context/StoreContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'drawer' | 'footer';
  onActionDone?: () => void;
}

export function PWAInstallButton({
  variant = 'compact',
  onActionDone,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { showToast } = useStore();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Ocultar automáticamente si ya corre como app instalada (modo standalone)
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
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

  const buttonClass =
    variant === 'drawer'
      ? 'flex w-full items-center justify-between gap-3 border border-white/20 bg-white/5 px-4 py-3 text-left text-ivory hover:bg-white/10 transition-colors active:scale-[0.99]'
      : variant === 'footer'
        ? 'inline-flex items-center gap-2.5 border border-white/25 px-4 py-2.5 text-xs font-medium tracking-wide text-ivory hover:bg-white/10 transition-colors whitespace-nowrap'
        : 'inline-flex h-10 items-center gap-1.5 px-2.5 text-xs font-medium text-ivory/90 hover:text-white transition-colors whitespace-nowrap shrink-0';

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label={`Instalar app ${STORE_CONFIG.brandName}`}
        className={buttonClass}
      >
        {variant === 'drawer' ? (
          <>
            <div className="flex items-center gap-3 min-w-0">
              <Smartphone className="h-5 w-5 text-[#E89BA5] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-ivory">
                  Instalar App {STORE_CONFIG.brandName}
                </p>
                <p className="text-[11px] text-ivory/65 truncate">
                  Compra más rápido desde tu pantalla de inicio
                </p>
              </div>
            </div>
            <Download className="h-4 w-4 text-ivory/80 shrink-0" aria-hidden="true" />
          </>
        ) : (
          <>
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{variant === 'footer' ? 'Instalar App en tu celular' : 'Instalar App'}</span>
          </>
        )}
      </button>

      {/* Guía visual de instalación para iOS Safari / navegadores sin prompt nativo */}
      {showGuideModal && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[2px]"
            onClick={() => setShowGuideModal(false)}
            aria-hidden="true"
          />

          <div className="relative z-10 w-full sm:max-w-sm bg-canvas text-ink border-t sm:border border-hairline p-6 pb-8 sm:p-7 pb-safe">
            {/* Indicador visual tipo bottom-sheet en móvil */}
            <div className="w-10 h-1 bg-hairline mx-auto mb-5 sm:hidden" aria-hidden="true" />

            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt={`Ícono de ${STORE_CONFIG.brandName}`}
                  className="h-12 w-12 border border-hairline shrink-0"
                />
                <div>
                  <h3 id="pwa-guide-title" className="font-serif text-2xl leading-tight text-ink">
                    Instala {STORE_CONFIG.brandName}
                  </h3>
                  <p className="text-xs text-muted">
                    Úsala como app nativa en tu celular
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Cerrar instrucciones de instalación"
                className="inline-flex h-10 w-10 items-center justify-center text-muted hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-6 space-y-4 text-sm text-ink">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-surface text-xs font-semibold tabular-nums">
                    1
                  </span>
                  <p className="leading-snug">
                    Toca el botón <strong className="inline-flex items-center gap-1 font-semibold"><Share className="h-3.5 w-3.5 inline" aria-hidden="true" /> Compartir</strong> en la barra inferior de Safari.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-surface text-xs font-semibold tabular-nums">
                    2
                  </span>
                  <p className="leading-snug">
                    Desliza hacia abajo y selecciona{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold">
                      <PlusSquare className="h-3.5 w-3.5 inline" aria-hidden="true" /> Agregar a inicio
                    </strong>.
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-surface text-xs font-semibold tabular-nums">
                    3
                  </span>
                  <p className="leading-snug">
                    Toca <strong>Agregar</strong> arriba a la derecha. ¡Listo!
                  </p>
                </li>
              </ol>
            ) : (
              <ol className="mt-6 space-y-3.5 text-sm text-ink">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-surface text-xs font-semibold tabular-nums">
                    1
                  </span>
                  <p className="leading-snug">
                    Abre esta tienda directamente en <strong>Chrome</strong> (Android) o <strong>Safari</strong> (iPhone).
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center bg-surface text-xs font-semibold tabular-nums">
                    2
                  </span>
                  <p className="leading-snug">
                    Toca el menú del navegador (<strong>⋮</strong>) y elige{' '}
                    <strong>“Instalar aplicación”</strong> o <strong>“Agregar a pantalla principal”</strong>.
                  </p>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-7 w-full bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian py-3 text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
