import { useState } from 'react';
import { Crown, X } from 'lucide-react';
import { STORE_CONFIG, formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const { isVipMember, openVipModal } = useStore();

  if (dismissed) return null;

  return (
    <div className="bg-[#B03264] text-white text-xs leading-tight overflow-hidden">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-8 h-9">
        <span className="inline-block w-7 shrink-0" aria-hidden="true" />
        <div className="truncate text-center font-medium tracking-wide flex items-center justify-center gap-2 mx-auto">
          <span className="hidden md:inline">Envío gratis desde {formatPEN(STORE_CONFIG.freeShippingThreshold)} · Recojo en El Tambo</span>
          <span className="hidden md:inline text-white/50">|</span>
          {isVipMember ? (
            <button
              type="button"
              onClick={openVipModal}
              className="inline-flex items-center gap-1.5 text-[#F4D99B] hover:underline font-semibold"
            >
              <Crown className="h-3 w-3" />
              <span>Socia VIP Activa: 12% OFF y regalos en tus pedidos</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openVipModal}
              className="inline-flex items-center gap-1.5 hover:text-[#F4D99B] transition-colors"
            >
              <Crown className="h-3 w-3 text-[#F4D99B]" />
              <span>¿Estás en nuestro grupo de WhatsApp? <strong>Activa tu Pase VIP aquí</strong></span>
            </button>
          )}
        </div>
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
