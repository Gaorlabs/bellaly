import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Crown, Gift, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { STORE_CONFIG, formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { triggerHaptic } from '../utils/haptics';
import { EditorialImage } from './EditorialImage';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    remainingForFreeShipping,
    freeShippingProgress,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    isVipMember,
    openVipModal,
  } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, closeCart]);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={closeCart}
            aria-hidden="true"
          />

          {/* Bottom Sheet nativo en móvil (<md) y Drawer lateral en escritorio (md:) */}
          <motion.aside
            initial={{ y: '100%', opacity: 0.96 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.96 }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="relative z-10 flex w-full md:max-w-md flex-col bg-canvas text-ink rounded-t-2xl md:rounded-none max-h-[88dvh] md:max-h-none md:h-full border-t md:border-t-0 md:border-l border-hairline overflow-hidden"
          >
            {/* Indicador táctil de Bottom Sheet en móvil */}
            <div className="md:hidden pt-2.5 pb-1 flex justify-center">
              <div className="h-1 w-10 rounded-full bg-hairline" aria-hidden="true" />
            </div>

            {/* Cabecera del carrito */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-hairline">
              <div className="flex items-baseline gap-2">
                <h2 id="cart-drawer-title" className="font-serif text-2xl text-ink">
                  Tu Carrito
                </h2>
                <span className="text-xs text-muted tabular-nums">({cartCount})</span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Cerrar carrito"
                className="inline-flex h-11 w-11 -mr-2 items-center justify-center text-muted hover:text-ink transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Barra de progreso para envío gratis */}
            <div className="px-5 sm:px-6 py-3 bg-surface border-b border-hairline">
              <div className="flex items-center gap-2 text-xs text-ink">
                <Truck className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                {remainingForFreeShipping > 0 ? (
                  <p>
                    Te faltan{' '}
                    <strong className="font-semibold tabular-nums">
                      {formatPEN(remainingForFreeShipping)}
                    </strong>{' '}
                    para <strong className="font-semibold">envío gratis</strong> a todo el Perú.
                  </p>
                ) : (
                  <p className="font-medium text-accent">
                    Desbloqueaste envío gratis a todo el Perú en este pedido.
                  </p>
                )}
              </div>
              <div
                className="mt-2 h-1.5 w-full bg-hairline overflow-hidden"
                role="progressbar"
                aria-valuenow={freeShippingProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progreso para envío gratis"
              >
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Banner de Membresía VIP WhatsApp */}
            {isVipMember ? (
              <div className="px-5 sm:px-6 py-2.5 bg-gradient-to-r from-[#21111d] to-[#120d13] text-white border-b border-[#D4AF37]/35 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-[#F4D99B] shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-[#F4D99B]">Socia VIP Activa</span>
                    <span className="text-white/70 block sm:inline sm:ml-1 text-[11px]">· Precios con 12% OFF + muestra de perfume gratis</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openVipModal}
                  className="text-[11px] text-[#E5C378] hover:underline uppercase tracking-wider font-semibold shrink-0 ml-2"
                >
                  Ver pase
                </button>
              </div>
            ) : (
              <div className="px-5 sm:px-6 py-2 bg-[#DF5E90]/10 border-b border-hairline flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-ink">
                  <Crown className="h-4 w-4 text-[#B03264] shrink-0" aria-hidden="true" />
                  <p className="text-[11px] leading-tight">
                    ¿Perteneces al grupo de WhatsApp? <strong className="font-semibold">Activa tu Pase VIP</strong> y ahorra 12%.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    openVipModal();
                  }}
                  className="text-[11px] text-[#B03264] font-semibold hover:underline shrink-0 ml-2"
                >
                  Activar
                </button>
              </div>
            )}

            {/* Lista de productos */}
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 text-center pb-safe">
                <ShoppingBag className="h-10 w-10 text-muted/40 mb-4" aria-hidden="true" />
                <p className="font-serif text-2xl text-ink">Tu carrito está vacío</p>
                <p className="mt-2 text-sm text-muted max-w-[32ch]">
                  Explora maquillaje por tono, perfumes masculinos, carteras y relojes.
                </p>
                <Link
                  to="/maquillaje"
                  onClick={closeCart}
                  className="mt-6 inline-flex items-center justify-center bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-6 py-3.5 text-xs font-medium uppercase tracking-wider hover:bg-accent hover:text-white transition-colors active:scale-[0.98]"
                >
                  Explorar maquillaje
                </Link>
              </div>
            ) : (
              <>
                <ul
                  className="flex-1 overflow-y-auto divide-y divide-hairline px-5 sm:px-6 overscroll-contain"
                  aria-label="Productos en tu carrito"
                >
                  {cart.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantId}`}
                      className="flex gap-4 py-4"
                    >
                      <Link
                        to={`/producto/${item.slug}`}
                        onClick={closeCart}
                        className="w-18 sm:w-20 shrink-0"
                      >
                        <EditorialImage
                          src={item.imagen}
                          alt={item.imagenAlt}
                          className="aspect-[2/3]"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/producto/${item.slug}`}
                              onClick={closeCart}
                              className="font-serif text-[17px] sm:text-[18px] font-medium leading-snug text-ink hover:text-accent transition-colors line-clamp-2"
                            >
                              {item.nombre}
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                removeFromCart(item.productId, item.variantId);
                              }}
                              aria-label={`Eliminar ${item.nombre}`}
                              className="inline-flex h-9 w-9 -mr-2 shrink-0 items-center justify-center text-muted hover:text-sale transition-colors"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: item.variantHex }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.variantNombre}</span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center border border-hairline">
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                updateCartQuantity(item.productId, item.variantId, item.cantidad - 1);
                              }}
                              aria-label={`Disminuir cantidad de ${item.nombre}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-ink hover:bg-surface active:scale-90 transition-transform"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span
                              className="w-8 text-center text-xs font-medium tabular-nums"
                              aria-live="polite"
                            >
                              {item.cantidad}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                updateCartQuantity(item.productId, item.variantId, item.cantidad + 1);
                              }}
                              disabled={item.cantidad >= item.stockDisponible}
                              aria-label={`Aumentar cantidad de ${item.nombre}`}
                              className="inline-flex h-9 w-9 items-center justify-center text-ink hover:bg-surface active:scale-90 transition-transform disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-ink tabular-nums">
                            {formatPEN(item.precio * item.cantidad)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Resumen y CTA con área segura para iPhone */}
                <div className="border-t border-hairline bg-surface/60 px-5 sm:px-6 py-4 pb-safe space-y-3.5">
                  <div className="space-y-1 text-sm">
                    <div className="flex items-center justify-between text-muted">
                      <span>Subtotal</span>
                      <span className="font-semibold text-ink tabular-nums">
                        {formatPEN(cartSubtotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span>Envío o recojo en tienda</span>
                      <span className="tabular-nums">
                        {remainingForFreeShipping === 0
                          ? 'Gratis'
                          : `Recojo gratis · Envío desde ${formatPEN(STORE_CONFIG.shippingHuancayoFee)}`}
                      </span>
                    </div>
                    {isVipMember && (
                      <div className="flex items-center justify-between text-xs text-[#B03264] dark:text-[#F4D99B] font-medium pt-0.5">
                        <span className="flex items-center gap-1.5">
                          <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                          Regalo Socia VIP:
                        </span>
                        <span>Muestra de perfume gratis</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      closeCart();
                      navigate('/checkout');
                    }}
                    className="w-full bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-accent hover:text-white active:scale-[0.98] transition-all"
                  >
                    Continuar al pago · {formatPEN(cartSubtotal)}
                  </button>

                  <p className="text-center text-[11px] text-muted pb-1">
                    Pago con Yape · Recojo gratis en El Tambo, Huancayo o delivery a todo el Perú
                  </p>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
