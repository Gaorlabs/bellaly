import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Crown, ExternalLink, Gift, LogOut, MessageCircle, ShieldCheck, Sparkles, Star, X } from 'lucide-react';
import { SPRING_BOUNCE, SPRING_SHEET } from '../config/motion';
import { STORE_CONFIG } from '../config/store';
import { useStore } from '../context/StoreContext';
import { triggerHaptic } from '../utils/haptics';

export function VipMemberModal() {
  const {
    isVipModalOpen,
    closeVipModal,
    isVipMember,
    vipMemberPhone,
    activateVip,
    deactivateVip,
  } = useStore();

  const [inputVal, setInputVal] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successAnim, setSuccessAnim] = useState(false);

  useEffect(() => {
    if (isVipModalOpen) {
      setErrorMsg(null);
      setInputVal('');
      setSuccessAnim(false);
    }
  }, [isVipModalOpen]);

  useEffect(() => {
    if (!isVipModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeVipModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVipModalOpen, closeVipModal]);

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const success = activateVip(inputVal);
    if (success) {
      setSuccessAnim(true);
      window.setTimeout(() => {
        closeVipModal();
      }, 1200);
    } else {
      setErrorMsg('Ingresa tu celular de 9 dígitos registrado en el grupo o el código BELLALY-VIP.');
      triggerHaptic('medium');
    }
  };

  const handleUseDemoCode = () => {
    setInputVal(STORE_CONFIG.vipClub.secretCode);
    activateVip(STORE_CONFIG.vipClub.secretCode);
    setSuccessAnim(true);
    window.setTimeout(() => {
      closeVipModal();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isVipModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vip-modal-title"
        >
          {/* Backdrop con desenfoque de lujo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-[4px]"
            onClick={closeVipModal}
            aria-hidden="true"
          />

          {/* Tarjeta del modal con borde sutil dorado/frambuesa */}
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={SPRING_SHEET}
            className="relative z-10 w-full sm:max-w-lg bg-[#0e0e11] text-[#f7f5f2] rounded-t-2xl sm:rounded-2xl border border-[#D4AF37]/30 shadow-2xl overflow-hidden max-h-[92dvh] overflow-y-auto pb-safe"
          >
            {/* Cabecera visual con brillo estelar */}
            <div className="relative bg-gradient-to-br from-[#1a131b] via-[#21111d] to-[#0e0e11] p-6 sm:p-7 border-b border-[#D4AF37]/20">
              <div className="absolute top-0 right-0 w-36 h-36 bg-[#B03264]/20 rounded-full blur-3xl pointer-events-none" />

              <button
                type="button"
                onClick={closeVipModal}
                aria-label="Cerrar modal VIP"
                className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 hover:text-white hover:bg-white/20 transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2 text-[#E5C378] text-xs font-semibold tracking-[0.2em] uppercase">
                <Crown className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Club Privado WhatsApp</span>
              </div>

              <h2 id="vip-modal-title" className="mt-2 font-serif text-2xl sm:text-3xl text-white">
                Socia VIP BELLALY
              </h2>
              <p className="mt-1 text-xs text-white/70 max-w-sm">
                Exclusivo para la comunidad de nuestro grupo de WhatsApp en Huancayo y todo el Perú.
              </p>
            </div>

            {/* Contenido según estado: Activo vs No activo */}
            <div className="p-6 sm:p-7 space-y-6">
              {isVipMember ? (
                /* Estado ACTIVO: Tarjeta de socia digital */
                <div className="space-y-6">
                  <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#2a1727] via-[#1a131b] to-[#120d13] p-5 sm:p-6 border border-[#D4AF37]/40 shadow-inner">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-[0.22em] text-[#E5C378] font-semibold">
                          Membresía Exclusiva
                        </span>
                        <h3 className="font-serif text-2xl text-white tracking-wider mt-0.5">
                          BELLALY VIP
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F4D99B] text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        <Check className="h-3 w-3" />
                        Activa
                      </span>
                    </div>

                    <div className="mt-6 flex items-end justify-between text-xs">
                      <div>
                        <p className="text-[10px] text-white/50 uppercase tracking-wider">Identificador</p>
                        <p className="font-mono text-sm text-white font-medium mt-0.5">
                          {vipMemberPhone ?? 'Comunidad WhatsApp'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-white/50 uppercase tracking-wider">Beneficio</p>
                        <p className="font-semibold text-[#E5C378] text-sm mt-0.5">
                          12% OFF en catálogo
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs uppercase tracking-[0.14em] text-[#E5C378] font-semibold">
                      Tus beneficios activos hoy:
                    </h4>
                    <ul className="grid grid-cols-1 gap-2.5 text-xs text-white/80">
                      <li className="flex items-center gap-2.5">
                        <Star className="h-4 w-4 text-[#E5C378] shrink-0" />
                        <span>Precios preferenciales recalculados automáticamente en toda la app.</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Sparkles className="h-4 w-4 text-[#E5C378] shrink-0" />
                        <span>Acceso anticipado a primicias y preventas antes del lanzamiento general.</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Gift className="h-4 w-4 text-[#E5C378] shrink-0" />
                        <span>Muestra de perfume de lujo importado incluida en cada pedido.</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <ShieldCheck className="h-4 w-4 text-[#E5C378] shrink-0" />
                        <span>Atención directa y recojo prioritario en Jr. Santa Isabel 1075, El Tambo.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-2 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={closeVipModal}
                      className="w-full bg-[#B03264] hover:bg-[#c23b71] text-white py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                    >
                      Explorar tienda con precios VIP
                    </button>

                    <a
                      href={STORE_CONFIG.vipClub.whatsappGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full border border-white/20 hover:border-white/40 text-white/90 py-3 text-xs tracking-wide transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-emerald-400" />
                      <span>Ir al Grupo de WhatsApp BELLALY</span>
                      <ExternalLink className="h-3.5 w-3.5 text-white/40" />
                    </a>

                    <button
                      type="button"
                      onClick={deactivateVip}
                      className="inline-flex items-center justify-center gap-1.5 text-xs text-white/40 hover:text-white/70 py-2 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Desactivar modo VIP en este dispositivo</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Estado NO ACTIVO: Opciones para socios existentes o nuevos */
                <div className="space-y-6">
                  {/* Opción 1: Activar con celular o código */}
                  <form onSubmit={handleActivate} className="space-y-3.5">
                    <div>
                      <label htmlFor="vip-input" className="block text-xs font-medium text-white mb-1.5">
                        ¿Ya estás en el grupo de WhatsApp? Activa tu pase aquí:
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="vip-input"
                          type="text"
                          value={inputVal}
                          onChange={(e) => {
                            setInputVal(e.target.value);
                            setErrorMsg(null);
                          }}
                          placeholder="Tu celular (9 dígitos) o BELLALY-VIP"
                          className="flex-1 border border-white/20 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#D4AF37]"
                        />
                        <button
                          type="submit"
                          className="bg-[#B03264] hover:bg-[#c23b71] text-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider shrink-0 transition-colors"
                        >
                          {successAnim ? (
                            <motion.span
                              initial={{ scale: 0.5 }}
                              animate={{ scale: 1 }}
                              transition={SPRING_BOUNCE}
                              className="inline-flex items-center gap-1"
                            >
                              <Check className="h-4 w-4" /> ¡Listo!
                            </motion.span>
                          ) : (
                            'Activar'
                          )}
                        </button>
                      </div>
                      {errorMsg && (
                        <p className="mt-1.5 text-xs text-rose-400">{errorMsg}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-white/50">
                      <span>Código de cortesía de lanzamiento:</span>
                      <button
                        type="button"
                        onClick={handleUseDemoCode}
                        className="text-[#E5C378] hover:underline font-medium"
                      >
                        Usar {STORE_CONFIG.vipClub.secretCode}
                      </button>
                    </div>
                  </form>

                  {/* Separador */}
                  <div className="relative flex items-center justify-center">
                    <div className="border-t border-white/10 w-full" />
                    <span className="bg-[#0e0e11] px-3 text-[10px] uppercase tracking-widest text-white/40 absolute">
                      O únete hoy mismo
                    </span>
                  </div>

                  {/* Opción 2: Unirme al Grupo VIP de WhatsApp */}
                  <div className="bg-gradient-to-br from-[#1b1f1c] to-[#121613] p-5 rounded-xl border border-emerald-500/30 space-y-3.5">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <MessageCircle className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">
                          ¿Aún no perteneces al Grupo VIP?
                        </h4>
                        <p className="text-xs text-white/70 mt-0.5 leading-relaxed">
                          Únete a nuestra comunidad exclusiva de WhatsApp para enterarte de primicias antes de que salgan en redes y disfrutar de un 12% OFF.
                        </p>
                      </div>
                    </div>

                    <a
                      href={STORE_CONFIG.vipClub.whatsappGroupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => triggerHaptic('light')}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-black font-semibold py-3 px-5 text-xs uppercase tracking-wider rounded transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Unirme al Grupo VIP de WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  {/* 4 Beneficios de las socias */}
                  <div className="pt-1 space-y-2.5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#E5C378] font-semibold">
                      Beneficios exclusivos del Club:
                    </p>
                    <div className="grid grid-cols-2 gap-3 text-xs text-white/75">
                      <div className="border border-white/10 p-3 bg-white/[0.02]">
                        <p className="font-semibold text-white">12% Descuento</p>
                        <p className="text-[11px] text-white/60 mt-0.5">En perfumes, maquillaje y carteras.</p>
                      </div>
                      <div className="border border-white/10 p-3 bg-white/[0.02]">
                        <p className="font-semibold text-white">Primicias 48h</p>
                        <p className="text-[11px] text-white/60 mt-0.5">Preventas antes de redes sociales.</p>
                      </div>
                      <div className="border border-white/10 p-3 bg-white/[0.02]">
                        <p className="font-semibold text-white">Muestra de Perfume</p>
                        <p className="text-[11px] text-white/60 mt-0.5">De regalo en cada uno de tus pedidos.</p>
                      </div>
                      <div className="border border-white/10 p-3 bg-white/[0.02]">
                        <p className="font-semibold text-white">Recojo Prioritario</p>
                        <p className="text-[11px] text-white/60 mt-0.5">En Jr. Santa Isabel 1075, El Tambo.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
