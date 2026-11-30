import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AnnouncementBar } from './components/AnnouncementBar';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAMobileFloatingBanner } from './components/PWAInstallButton';
import { PullToRefresh } from './components/PullToRefresh';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchModal } from './components/SearchModal';
import { SplashIntro } from './components/SplashIntro';
import { ToastBanner } from './components/ToastBanner';
import { VipMemberModal } from './components/VipMemberModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { EDITORIAL_EASE } from './config/motion';
import { StoreProvider } from './context/StoreContext';

// Código dividido por rutas para carga óptima en dispositivos móviles
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const OrderConfirmationPage = lazy(() =>
  import('./pages/OrderConfirmationPage').then((m) => ({
    default: m.OrderConfirmationPage,
  }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function PageLoader() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-16 animate-pulse space-y-6">
      <div className="h-10 w-64 bg-surface" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[2/3] bg-surface" />
        ))}
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">Error 404</p>
      <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-ink">
        Página no encontrada
      </h1>
      <p className="mt-3 text-sm text-muted">
        El enlace que buscaste no existe o fue movido dentro de nuestra boutique.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em]"
      >
        Ir al inicio
      </Link>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
      >
        <Suspense fallback={<PageLoader />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/novedades" element={<CategoryPage mode="novedades" />} />
            <Route path="/hombre" element={<CategoryPage mode="hombre" />} />
            <Route path="/mujer" element={<CategoryPage mode="mujer" />} />
            <Route path="/maquillaje" element={<CategoryPage mode="maquillaje" />} />
            <Route path="/ofertas" element={<CategoryPage mode="ofertas" />} />
            <Route path="/producto/:slug" element={<ProductDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/pedido/:id" element={<OrderConfirmationPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <StoreProvider>
          <div className="min-h-screen flex flex-col bg-canvas text-ink w-full max-w-full overflow-x-hidden">
            <a
              href="#contenido-principal"
              className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-obsidian text-ivory px-4 py-2 text-xs"
            >
              Saltar al contenido principal
            </a>

            <AnnouncementBar />
            <Header />
            <PullToRefresh />
            <SplashIntro />

            <main id="contenido-principal" className="flex-1 w-full max-w-full overflow-x-hidden">
              <AnimatedRoutes />
            </main>

            <Footer />

            {/* Navegación móvil tipo app nativa + banner flotante de instalación PWA + overlays globales */}
            <PWAMobileFloatingBanner />
            <MobileBottomNav />
            <OfflineIndicator />
            <CartDrawer />
            <WishlistDrawer />
            <QuickViewModal />
            <SearchModal />
            <ToastBanner />
            <VipMemberModal />
          </div>
        </StoreProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
