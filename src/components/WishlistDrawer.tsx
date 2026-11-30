import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Trash2, X } from 'lucide-react';
import { formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { EditorialImage } from './EditorialImage';

export function WishlistDrawer() {
  const {
    products,
    wishlistIds,
    isWishlistOpen,
    closeWishlist,
    toggleWishlist,
    addToCart,
  } = useStore();

  useEffect(() => {
    if (!isWishlistOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWishlist();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWishlistOpen, closeWishlist]);

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wishlist-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={closeWishlist}
            aria-hidden="true"
          />

          <motion.aside
            initial={{ y: '100%', opacity: 0.96 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.96 }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            className="relative z-10 flex w-full md:max-w-md flex-col bg-canvas text-ink rounded-t-2xl md:rounded-none max-h-[85dvh] md:max-h-none md:h-full border-t md:border-t-0 md:border-l border-hairline overflow-hidden pb-safe"
          >
            <div className="md:hidden pt-2.5 pb-1 flex justify-center">
              <div className="h-1 w-10 rounded-full bg-hairline" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-hairline">
              <div className="flex items-baseline gap-2">
                <h2 id="wishlist-drawer-title" className="font-serif text-2xl">
                  Favoritos
                </h2>
                <span className="text-xs text-muted tabular-nums">({wishlistProducts.length})</span>
              </div>
              <button
                type="button"
                onClick={closeWishlist}
                aria-label="Cerrar favoritos"
                className="inline-flex h-11 w-11 -mr-2 items-center justify-center text-muted hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 py-12 text-center">
                <Heart className="h-10 w-10 text-muted/40 mb-4" aria-hidden="true" />
                <p className="font-serif text-2xl">Aún no guardas favoritos</p>
                <p className="mt-2 text-sm text-muted max-w-[32ch]">
                  Toca el corazón en cualquier producto para armar tu selección personal.
                </p>
              </div>
            ) : (
              <ul className="flex-1 overflow-y-auto divide-y divide-hairline px-5 sm:px-6 overscroll-contain">
                {wishlistProducts.map((product) => {
                  const firstVariant = product.variantes[0];
                  return (
                    <li key={product.id} className="flex gap-4 py-4">
                      <Link
                        to={`/producto/${product.slug}`}
                        onClick={closeWishlist}
                        className="w-18 sm:w-20 shrink-0"
                      >
                        <EditorialImage
                          src={product.imagenes[0]?.url ?? ''}
                          alt={product.imagenes[0]?.alt ?? product.nombre}
                          className="aspect-[2/3]"
                          imgClassName={product.imagenes[0]?.focusClass ?? 'object-center'}
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/producto/${product.slug}`}
                              onClick={closeWishlist}
                              className="font-serif text-[17px] sm:text-[18px] font-medium leading-snug hover:text-accent transition-colors"
                            >
                              {product.nombre}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id)}
                              aria-label={`Quitar ${product.nombre} de favoritos`}
                              className="inline-flex h-9 w-9 -mr-2 shrink-0 items-center justify-center text-muted hover:text-sale"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="mt-1 text-sm font-semibold tabular-nums">
                            {formatPEN(product.precio)}
                          </p>
                        </div>

                        {firstVariant && (
                          <button
                            type="button"
                            onClick={() => {
                              closeWishlist();
                              addToCart(product, firstVariant, 1, true);
                            }}
                            className="mt-3 self-start border border-ink px-4 py-2 text-[11px] font-medium uppercase tracking-wider hover:bg-obsidian hover:text-ivory dark:hover:bg-ivory dark:hover:text-obsidian active:scale-95 transition-all"
                          >
                            Añadir al carrito
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
