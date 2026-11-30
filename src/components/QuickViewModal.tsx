import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Crown, Heart, Minus, Plus, X } from 'lucide-react';
import { formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { EditorialImage } from './EditorialImage';

export function QuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
    isVipMember,
  } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedIdx(0);
    setQuantity(1);
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickView();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, closeQuickView]);

  const variant = quickViewProduct
    ? quickViewProduct.variantes[selectedIdx] ?? quickViewProduct.variantes[0]
    : null;
  const wishlisted = quickViewProduct ? isWishlisted(quickViewProduct.id) : false;

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={closeQuickView}
            aria-hidden="true"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 360 }}
            className="relative z-10 grid w-full md:max-w-3xl grid-cols-1 md:grid-cols-2 bg-canvas text-ink rounded-t-2xl md:rounded-none border-t md:border border-hairline max-h-[90dvh] overflow-y-auto pb-safe"
          >
            <div className="md:hidden pt-2.5 pb-1 flex justify-center">
              <div className="h-1 w-10 rounded-full bg-hairline" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={closeQuickView}
              aria-label="Cerrar vista rápida"
              className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center bg-canvas/90 text-ink hover:bg-surface transition-colors"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="bg-surface">
              <EditorialImage
                src={quickViewProduct.imagenes[0]?.url ?? ''}
                alt={quickViewProduct.imagenes[0]?.alt ?? quickViewProduct.nombre}
                className="aspect-[4/3] md:h-full md:aspect-auto"
                imgClassName={quickViewProduct.imagenes[0]?.focusClass ?? 'object-center'}
              />
            </div>

            <div className="flex flex-col justify-between p-5 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-muted">
                    {quickViewProduct.marca} · <span className="capitalize">{quickViewProduct.subcategoria}</span>
                  </p>
                  {quickViewProduct.esPrimicia && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider uppercase bg-[#1a131b] text-[#F4D99B] border border-[#D4AF37]/50 px-2 py-0.5">
                      <Crown className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                      Primicia VIP
                    </span>
                  )}
                </div>

                <h2 id="quick-view-title" className="mt-1.5 font-serif text-[28px] sm:text-[32px] font-medium leading-tight">
                  {quickViewProduct.nombre}
                </h2>

                {/* Precios: estándar vs Socio VIP */}
                {isVipMember && quickViewProduct.precioSocio ? (
                  <div className="mt-3 flex flex-wrap items-baseline gap-2.5 tabular-nums">
                    <span className="text-2xl font-bold text-[#B03264] dark:text-[#F2A4C1]">
                      {formatPEN(quickViewProduct.precioSocio)}
                    </span>
                    <span className="text-sm text-muted line-through">
                      {formatPEN(quickViewProduct.precio)}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#8f711b] dark:text-[#F4D99B] text-[11px] font-semibold px-2 py-0.5">
                      <Crown className="h-3 w-3" />
                      Socia VIP (-12%)
                    </span>
                  </div>
                ) : (
                  <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                    <span className="text-xl font-semibold">
                      {formatPEN(quickViewProduct.precio)}
                    </span>
                    {quickViewProduct.precioAnterior && (
                      <span className="text-sm text-muted line-through">
                        {formatPEN(quickViewProduct.precioAnterior)}
                      </span>
                    )}
                  </div>
                )}

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {quickViewProduct.descripcion}
                </p>

                {variant && (
                  <div className="mt-5">
                    <p className="text-xs text-muted">
                      {quickViewProduct.subcategoria === 'perfumes' ? 'Presentación:' : 'Tono / Color:'}{' '}
                      <strong className="font-medium text-ink">{variant.nombre}</strong>
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2.5">
                      {quickViewProduct.variantes.map((v, idx) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedIdx(idx)}
                          aria-label={`Seleccionar ${v.nombre}`}
                          aria-pressed={idx === selectedIdx}
                          className={`h-8 w-8 rounded-full border transition-transform ${
                            idx === selectedIdx
                              ? 'ring-2 ring-ink ring-offset-2 ring-offset-canvas scale-105 border-black/20'
                              : 'border-black/20 hover:scale-105'
                          }`}
                          style={{ backgroundColor: v.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex items-center gap-3">
                  <div className="inline-flex items-center border border-hairline">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Reducir cantidad"
                      className="inline-flex h-11 w-10 items-center justify-center hover:bg-surface"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-9 text-center text-sm font-medium tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(variant?.stock ?? 10, q + 1))
                      }
                      aria-label="Aumentar cantidad"
                      className="inline-flex h-11 w-10 items-center justify-center hover:bg-surface"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!variant || variant.stock === 0}
                    onClick={() => {
                      if (!variant) return;
                      closeQuickView();
                      addToCart(quickViewProduct, variant, quantity, true);
                    }}
                    className="flex-1 bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian h-11 px-5 text-xs font-semibold uppercase tracking-[0.12em] hover:bg-accent hover:text-white active:scale-[0.98] transition-all disabled:opacity-40 whitespace-nowrap"
                  >
                    Añadir al carrito
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct.id)}
                    aria-label={wishlisted ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-hairline hover:bg-surface transition-colors"
                  >
                    <Heart
                      className={`h-4 w-4 ${wishlisted ? 'fill-accent text-accent' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              <Link
                to={`/producto/${quickViewProduct.slug}`}
                onClick={closeQuickView}
                className="mt-6 pt-4 border-t border-hairline inline-flex items-center justify-between text-xs font-medium uppercase tracking-wider text-ink hover:text-accent transition-colors"
              >
                <span>Ver ficha completa</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
