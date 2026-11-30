import { useEffect, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const [updateCallback, setUpdateCallback] = useState<(() => Promise<void>) | null>(null);

  useEffect(() => {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        setUpdateCallback(() => () => updateSW(true));
      },
      onOfflineReady() {
        // Catálogo y activos principales listos para navegación sin conexión
      },
    });
  }, []);

  if (isOnline && !updateCallback) {
    return null;
  }

  return (
    <div
      className="fixed bottom-18 md:bottom-5 left-4 right-4 sm:right-auto z-50 flex flex-col gap-2 max-w-sm"
      role="status"
      aria-live="polite"
    >
      {!isOnline && (
        <div className="flex items-center gap-2.5 bg-obsidian text-ivory border border-white/15 px-4 py-3 text-xs shadow-lg">
          <WifiOff className="h-4 w-4 text-[#E89BA5] shrink-0" aria-hidden="true" />
          <span>Modo sin conexión — Sigues navegando el catálogo guardado.</span>
        </div>
      )}

      {updateCallback && (
        <div className="flex items-center justify-between gap-3 bg-accent text-accent-ink px-4 py-3 text-xs shadow-lg">
          <span>Hay una nueva versión disponible.</span>
          <button
            type="button"
            onClick={() => void updateCallback()}
            className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Actualizar</span>
          </button>
        </div>
      )}
    </div>
  );
}
