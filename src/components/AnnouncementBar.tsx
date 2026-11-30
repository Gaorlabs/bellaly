import { useState } from 'react';
import { X } from 'lucide-react';
import { STORE_CONFIG, formatPEN } from '../config/store';

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-[#B03264] text-white text-xs leading-tight">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 h-9">
        <span className="hidden sm:inline-block w-6" aria-hidden="true" />
        <p className="truncate text-center font-medium tracking-wide">
          Envío gratis desde {formatPEN(STORE_CONFIG.freeShippingThreshold)} · Recojo en El Tambo
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Cerrar anuncio"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center opacity-80 hover:opacity-100 transition-opacity"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
