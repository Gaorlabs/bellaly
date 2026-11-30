import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, Crown, Heart, MapPin, Menu, Moon, Search, ShoppingBag, Sun, X } from 'lucide-react';
import { EDITORIAL_EASE, SPRING_BOUNCE, SPRING_SHEET, SPRING_SNAPPY } from '../config/motion';
import { STORE_CONFIG } from '../config/store';
import { useStore } from '../context/StoreContext';
import { triggerHaptic } from '../utils/haptics';
import { PWAInstallButton } from './PWAInstallButton';

const NAV_ITEMS = [
  { to: '/novedades', label: 'Novedades' },
  { to: '/hombre', label: 'Hombre' },
  { to: '/mujer', label: 'Mujer' },
  { to: '/maquillaje', label: 'Maquillaje' },
  { to: '/ofertas', label: 'Ofertas' },
] as const;

function getMobileRouteTitle(pathname: string): string | null {
  if (pathname === '/') return null;
  if (pathname === '/maquillaje') return 'Maquillaje';
  if (pathname === '/hombre') return 'Hombre y Perfumes';
  if (pathname === '/mujer') return 'Mujer';
  if (pathname === '/novedades') return 'Novedades';
  if (pathname === '/ofertas') return 'Ofertas';
  if (pathname === '/checkout') return 'Finalizar pedido';
  if (pathname === '/admin') return 'Administración';
  if (pathname.startsWith('/producto/')) return 'Detalle';
  if (pathname.startsWith('/pedido/')) return 'Mi pedido';
  return null;
}

export function Header() {
  const {
    cartCount,
    wishlistIds,
    openCart,
    openWishlist,
    openSearch,
    theme,
    toggleTheme,
    isVipMember,
    openVipModal,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const mobileTitle = getMobileRouteTitle(pathname);
  const isSubPage = pathname !== '/';

  const handleBack = () => {
    triggerHaptic('light');
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-obsidian text-ivory border-b border-white/10 pt-safe app-chrome">
      <div className="mx-auto flex h-13 sm:h-16 max-w-[1440px] items-center justify-between gap-2 lg:gap-8 px-3 sm:px-8">
        {/* Zona 1: En móvil muestra Atrás (subpáginas) o Menú (inicio); en desktop muestra marca */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
          {isSubPage ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={handleBack}
              aria-label="Volver atrás"
              className="inline-flex md:hidden h-11 w-11 -ml-1.5 items-center justify-center text-ivory"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.88 }}
              onClick={() => {
                triggerHaptic('light');
                setMobileMenuOpen(true);
              }}
              aria-label="Abrir menú de navegación"
              aria-expanded={mobileMenuOpen}
              className="inline-flex lg:hidden h-11 w-11 -ml-1.5 items-center justify-center text-ivory/90 hover:text-white"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </motion.button>
          )}

          {isSubPage && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú de navegación"
              className="hidden md:inline-flex lg:hidden h-10 w-10 items-center justify-center text-ivory/90 hover:text-white"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </motion.button>
          )}

          {mobileTitle ? (
            <>
              <motion.span
                key={mobileTitle}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                className="md:hidden font-serif text-xl tracking-wide text-ivory truncate max-w-[185px]"
              >
                {mobileTitle}
              </motion.span>
              <Link
                to="/"
                className="hidden md:flex flex-col items-start justify-center leading-none py-0.5 group shrink-0"
              >
                <span className="font-serif text-2xl sm:text-[26px] font-medium tracking-[0.18em] text-ivory whitespace-nowrap group-hover:text-white transition-colors">
                  {STORE_CONFIG.brandName}
                </span>
                <span className="text-[8.5px] sm:text-[9.5px] font-sans font-light tracking-[0.36em] uppercase text-[#E5C378]/90 pl-[0.14em] -mt-0.5">
                  Boutique
                </span>
              </Link>
            </>
          ) : (
            <Link
              to="/"
              className="flex flex-col items-start justify-center leading-none py-0.5 group shrink-0"
            >
              <span className="font-serif text-[23px] sm:text-[26px] font-medium tracking-[0.18em] text-ivory whitespace-nowrap group-hover:text-white transition-colors">
                {STORE_CONFIG.brandName}
              </span>
              <span className="text-[8.5px] sm:text-[9.5px] font-sans font-light tracking-[0.36em] uppercase text-[#E5C378]/90 pl-[0.14em] -mt-0.5">
                Boutique
              </span>
            </Link>
          )}
        </div>

        {/* Zona 2: Navegación principal escritorio con subrayado deslizante tipo spring */}
        <nav
          aria-label="Navegación principal"
          className="hidden lg:flex items-center gap-7 text-sm font-normal text-ivory/80"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-white ${
                  isActive ? 'text-white font-medium' : ''
                } ${item.to === '/ofertas' ? 'text-[#F09BB7] hover:text-white' : ''}`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={SPRING_SNAPPY}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#DF5E90]"
                    aria-hidden="true"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Zona 3: Instalar app, buscador, tema, favoritos y carrito */}
        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
          <div className="hidden sm:block shrink-0">
            <PWAInstallButton variant="header-pill" />
          </div>

          {/* Botón de Acceso Socio VIP WhatsApp */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              triggerHaptic('light');
              openVipModal();
            }}
            aria-label={isVipMember ? 'Ver membresía de Socia VIP' : 'Abrir Club de Socios VIP WhatsApp'}
            className={`inline-flex h-8 sm:h-9 items-center gap-1.5 px-2 sm:px-2.5 text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
              isVipMember
                ? 'bg-gradient-to-r from-[#B03264] to-[#751c40] text-white border border-[#E5C378]/60 shadow-[0_0_12px_rgba(229,195,120,0.25)]'
                : 'text-[#F2A4C1] hover:text-white border border-[#DF5E90]/40 hover:border-[#DF5E90] bg-[#DF5E90]/10'
            }`}
          >
            <Crown className={`h-3.5 w-3.5 ${isVipMember ? 'text-[#F4D99B]' : 'text-[#E5C378]'}`} aria-hidden="true" />
            <span className="hidden sm:inline">{isVipMember ? 'Socia VIP' : 'Pase VIP'}</span>
            <span className="sm:hidden">{isVipMember ? 'VIP' : 'VIP'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              triggerHaptic('light');
              openSearch();
            }}
            aria-label="Buscar productos"
            className="hidden sm:inline-flex h-11 md:h-10 items-center gap-2 px-2.5 text-ivory/85 hover:text-white whitespace-nowrap shrink-0"
          >
            <Search className="h-[19px] w-[19px]" aria-hidden="true" />
            <span className="hidden xl:inline text-xs tracking-wide text-ivory/70">Buscar</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85, rotate: 20 }}
            onClick={() => {
              triggerHaptic('light');
              toggleTheme();
            }}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="hidden sm:inline-flex h-11 w-11 md:h-10 md:w-10 items-center justify-center text-ivory/80 hover:text-white shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={openWishlist}
            aria-label={`Favoritos (${wishlistIds.length})`}
            className="relative hidden md:inline-flex h-10 w-10 items-center justify-center text-ivory/85 hover:text-white transition-colors shrink-0"
          >
            <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
            <AnimatePresence>
              {wishlistIds.length > 0 && (
                <motion.span
                  key={wishlistIds.length}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={SPRING_BOUNCE}
                  className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 flex items-center justify-center bg-[#B03264] text-[10px] font-semibold text-white tabular-nums leading-none"
                >
                  {wishlistIds.length}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              triggerHaptic('light');
              openCart();
            }}
            aria-label={`Abrir carrito (${cartCount} productos)`}
            className="relative inline-flex h-11 md:h-10 items-center gap-1.5 pl-2 pr-1.5 text-ivory hover:text-white whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-[19px] w-[19px]" aria-hidden="true" />
            <motion.span
              key={cartCount}
              initial={{ scale: 0.65 }}
              animate={{ scale: 1 }}
              transition={SPRING_BOUNCE}
              className="text-xs font-medium tabular-nums"
            >
              {cartCount}
            </motion.span>
          </motion.button>
        </div>
      </div>

      {/* Menú móvil deslizable con física de resorte y enlaces escalonados */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Menú de navegación"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 bg-black/65 backdrop-blur-[3px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={SPRING_SHEET}
              className="relative z-10 flex w-[84%] max-w-xs flex-col bg-obsidian text-ivory h-full p-6 pb-safe justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-white/10">
                  <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex flex-col items-start leading-none py-1"
                  >
                    <span className="font-serif text-2xl tracking-[0.18em] text-ivory">
                      {STORE_CONFIG.brandName}
                    </span>
                    <span className="text-[8.5px] font-sans font-light tracking-[0.36em] uppercase text-[#E5C378]/90 pl-[0.14em] mt-0.5">
                      Boutique
                    </span>
                  </Link>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.85 }}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Cerrar menú"
                    className="inline-flex h-11 w-11 items-center justify-center text-ivory/80 hover:text-white"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </motion.button>
                </div>

                <nav className="mt-5 flex flex-col divide-y divide-white/10">
                  {NAV_ITEMS.map((item, idx) => (
                    <motion.div
                      key={item.to}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.05 + idx * 0.045,
                        duration: 0.28,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      <NavLink
                        to={item.to}
                        onClick={() => {
                          triggerHaptic('light');
                          setMobileMenuOpen(false);
                        }}
                        className={({ isActive }) =>
                          `block py-4 font-serif text-2xl tracking-wide transition-colors ${
                            isActive ? 'text-[#F09BB7]' : 'text-ivory/85 hover:text-white'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    </motion.div>
                  ))}
                </nav>
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3 text-xs text-ivory/70">
                {/* Banner Club VIP WhatsApp */}
                <div className="rounded-lg bg-gradient-to-br from-[#2a1727] to-[#120d13] p-3 border border-[#D4AF37]/35 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[#E5C378] font-semibold text-[11px] uppercase tracking-wider">
                      <Crown className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      Club VIP WhatsApp
                    </span>
                    {isVipMember && (
                      <span className="bg-[#D4AF37]/20 text-[#F4D99B] text-[9px] font-bold px-1.5 py-0.5 rounded">
                        ACTIVA
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-white/70 leading-snug">
                    {isVipMember
                      ? 'Tienes 12% OFF en catálogo y muestras gratis.'
                      : 'Activa tu pase para 12% OFF y primicias exclusivas.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openVipModal();
                    }}
                    className="mt-2.5 w-full bg-[#B03264] hover:bg-[#c23b71] text-white py-2 text-[11px] font-semibold uppercase tracking-wider transition-colors"
                  >
                    {isVipMember ? 'Ver mi tarjeta VIP' : 'Activar Pase VIP'}
                  </button>
                </div>

                <PWAInstallButton
                  variant="drawer"
                  onActionDone={() => setMobileMenuOpen(false)}
                />
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-1.5 text-ivory/60 hover:text-ivory"
                >
                  Panel de administración
                </Link>
                <p className="pt-1 flex items-start gap-1.5 text-[11px] text-ivory/55 leading-snug">
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-ivory/50" aria-hidden="true" />
                  <span>{STORE_CONFIG.stores[0].address}</span>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
