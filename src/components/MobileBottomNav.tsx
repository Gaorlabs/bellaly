import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Home, Search, ShoppingBag, Sparkles } from 'lucide-react';
import { SPRING_BOUNCE, SPRING_SNAPPY } from '../config/motion';
import { useStore } from '../context/StoreContext';
import { triggerHaptic } from '../utils/haptics';

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const { cartCount, wishlistIds, openCart, openWishlist, openSearch } = useStore();

  // Ocultar en ficha de producto (donde vive la barra de compra) y en checkout
  if (pathname.startsWith('/producto/') || pathname === '/checkout') {
    return null;
  }

  const isHome = pathname === '/';
  const isMakeup = pathname === '/maquillaje';

  return (
    <nav
      aria-label="Navegación rápida móvil"
      className="fixed inset-x-0 bottom-0 z-40 md:hidden bg-canvas/95 backdrop-blur-md border-t border-hairline pb-safe app-chrome"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        <Link
          to="/"
          onClick={() => triggerHaptic('light')}
          aria-current={isHome ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center min-h-[44px] h-full gap-0.5 transition-colors ${
            isHome ? 'text-accent font-semibold' : 'text-muted'
          }`}
        >
          {isHome && (
            <motion.span
              layoutId="mobile-bottom-indicator"
              transition={SPRING_SNAPPY}
              className="absolute top-0 inset-x-4 h-[2.5px] bg-accent"
              aria-hidden="true"
            />
          )}
          <motion.span whileTap={{ scale: 0.84 }} className="flex flex-col items-center gap-0.5">
            <Home className="h-[20px] w-[20px]" aria-hidden="true" />
            <span className="text-[10px] leading-none">Inicio</span>
          </motion.span>
        </Link>

        <Link
          to="/maquillaje"
          onClick={() => triggerHaptic('light')}
          aria-current={isMakeup ? 'page' : undefined}
          className={`relative flex flex-col items-center justify-center min-h-[44px] h-full gap-0.5 transition-colors ${
            isMakeup ? 'text-accent font-semibold' : 'text-muted'
          }`}
        >
          {isMakeup && (
            <motion.span
              layoutId="mobile-bottom-indicator"
              transition={SPRING_SNAPPY}
              className="absolute top-0 inset-x-4 h-[2.5px] bg-accent"
              aria-hidden="true"
            />
          )}
          <motion.span whileTap={{ scale: 0.84 }} className="flex flex-col items-center gap-0.5">
            <Sparkles className="h-[20px] w-[20px]" aria-hidden="true" />
            <span className="text-[10px] leading-none">Maquillaje</span>
          </motion.span>
        </Link>

        <motion.button
          type="button"
          whileTap={{ scale: 0.86 }}
          onClick={() => {
            triggerHaptic('light');
            openSearch();
          }}
          className="flex flex-col items-center justify-center min-h-[44px] h-full gap-0.5 text-muted hover:text-ink transition-colors"
        >
          <Search className="h-[20px] w-[20px]" aria-hidden="true" />
          <span className="text-[10px] leading-none">Buscar</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.86 }}
          onClick={() => {
            triggerHaptic('light');
            openWishlist();
          }}
          aria-label={`Favoritos (${wishlistIds.length})`}
          className="relative flex flex-col items-center justify-center min-h-[44px] h-full gap-0.5 text-muted hover:text-ink transition-colors"
        >
          <span className="relative">
            <Heart className="h-[20px] w-[20px]" aria-hidden="true" />
            <AnimatePresence>
              {wishlistIds.length > 0 && (
                <motion.span
                  key={wishlistIds.length}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={SPRING_BOUNCE}
                  className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 flex items-center justify-center bg-accent text-[9px] font-semibold text-white tabular-nums leading-none"
                >
                  {wishlistIds.length}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <span className="text-[10px] leading-none">Favoritos</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.86 }}
          onClick={() => {
            triggerHaptic('light');
            openCart();
          }}
          aria-label={`Carrito (${cartCount})`}
          className="relative flex flex-col items-center justify-center min-h-[44px] h-full gap-0.5 text-ink font-medium transition-colors"
        >
          <span className="relative">
            <ShoppingBag className="h-[20px] w-[20px]" aria-hidden="true" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.35, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.35, opacity: 0 }}
                  transition={SPRING_BOUNCE}
                  className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 flex items-center justify-center bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian text-[9px] font-bold tabular-nums leading-none"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
          <span className="text-[10px] leading-none">Carrito</span>
        </motion.button>
      </div>
    </nav>
  );
}
