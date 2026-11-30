import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { MEDIA_ASSETS, SOCIAL_GALLERY } from '../config/media';
import { EDITORIAL_EASE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../config/motion';
import { STORE_CONFIG } from '../config/store';
import { useStore } from '../context/StoreContext';
import { CUSTOMER_REVIEWS } from '../data/products';
import { useSeo } from '../hooks/useSeo';
import type { ShadeFamily } from '../types/store';
import { EditorialImage } from '../components/EditorialImage';
import { ProductCard } from '../components/ProductCard';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { triggerHaptic } from '../utils/haptics';

interface HeroSlide {
  id: string;
  gender: 'mujer' | 'hombre';
  kicker: string;
  title: string;
  ctaLabel: string;
  to: string;
  image: string;
  alt: string;
  objectPosition: string;
}

const SLIDE_DURATION_MS = 5200;

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'mujer-maquillaje',
    gender: 'mujer',
    kicker: 'Mujer · Maquillaje',
    title: 'Maquillaje Velvet',
    ctaLabel: 'Explorar',
    to: '/maquillaje',
    image: MEDIA_ASSETS.heroCampaign,
    alt: 'BELLALY Mujer — Maquillaje editorial',
    objectPosition: 'object-[65%_16%] sm:object-[68%_18%]',
  },
  {
    id: 'hombre-perfumes',
    gender: 'hombre',
    kicker: 'Hombre · Perfumes',
    title: 'Perfumes de Autor',
    ctaLabel: 'Ver perfumes',
    to: '/hombre?sub=perfumes',
    image: MEDIA_ASSETS.perfumeHombre,
    alt: 'BELLALY Hombre — Perfumes masculinos de larga fijación',
    objectPosition: 'object-center',
  },
  {
    id: 'mujer-carteras',
    gender: 'mujer',
    kicker: 'Mujer · Accesorios',
    title: 'Carteras y Relojes',
    ctaLabel: 'Ver colección',
    to: '/mujer',
    image: MEDIA_ASSETS.categoryMujer,
    alt: 'BELLALY Mujer — Carteras y relojes de temporada',
    objectPosition: 'object-center',
  },
  {
    id: 'hombre-accesorios',
    gender: 'hombre',
    kicker: 'Hombre · Cuero y Relojes',
    title: 'Esenciales Hombre',
    ctaLabel: 'Ver colección',
    to: '/hombre',
    image: MEDIA_ASSETS.categoryHombre,
    alt: 'BELLALY Hombre — Relojes, billeteras y cinturones de cuero',
    objectPosition: 'object-center',
  },
];

const MOBILE_SHORTCUTS = [
  { label: 'Maquillaje', to: '/maquillaje', image: MEDIA_ASSETS.categoryMaquillaje, focus: 'object-center' },
  { label: 'Perfumes', to: '/hombre?sub=perfumes', image: MEDIA_ASSETS.perfumeHombre, focus: 'object-center' },
  { label: 'Mujer', to: '/mujer', image: MEDIA_ASSETS.categoryMujer, focus: 'object-right' },
  { label: 'Hombre', to: '/hombre', image: MEDIA_ASSETS.categoryHombre, focus: 'object-center' },
  { label: 'Novedades', to: '/novedades', image: MEDIA_ASSETS.studioMakeupClose, focus: 'object-left' },
  { label: 'Ofertas', to: '/ofertas', image: MEDIA_ASSETS.offerBanner, focus: 'object-right' },
] as const;

const SHADE_GROUPS: {
  id: ShadeFamily;
  label: string;
  swatches: string[];
}[] = [
  {
    id: 'claro',
    label: 'Claros',
    swatches: ['#EAD3BE', '#D99B97', '#B97A75'],
  },
  {
    id: 'medio',
    label: 'Medios',
    swatches: ['#D8B494', '#B96B5E', '#9E5647'],
  },
  {
    id: 'oliva',
    label: 'Oliva',
    swatches: ['#BE926C', '#8C4952', '#D47B6A'],
  },
  {
    id: 'profundo',
    label: 'Profundos',
    swatches: ['#8F6041', '#6B2D3E', '#4B1D2A'],
  },
];

export function HomePage() {
  const { products } = useStore();
  const [selectedShade, setSelectedShade] = useState<ShadeFamily>('medio');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  useSeo({
    title: `${STORE_CONFIG.brandFullName} — Maquillaje, Perfumes y Accesorios`,
    description:
      'Boutique online en Huancayo y Perú de maquillaje, perfumes para hombre, carteras y relojes. Pago con Yape y envío a todo el Perú.',
  });

  // Auto-avance sincronizado con las barras de progreso
  useEffect(() => {
    if (isPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goToSlide = (index: number) => {
    triggerHaptic('light');
    const total = HERO_SLIDES.length;
    setActiveSlide(((index % total) + total) % total);
  };

  const jumpToGender = (gender: 'mujer' | 'hombre') => {
    const idx = HERO_SLIDES.findIndex((s) => s.gender === gender);
    if (idx !== -1) goToSlide(idx);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    if (startX !== null && endX !== null) {
      const delta = startX - endX;
      if (Math.abs(delta) > 38) {
        goToSlide(delta > 0 ? activeSlide + 1 : activeSlide - 1);
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  const novedades = useMemo(
    () => products.filter((p) => p.esNovedad).slice(0, 8),
    [products]
  );

  const makeupByShade = useMemo(() => {
    const makeup = products.filter((p) => p.categoria === 'maquillaje');
    const matched = makeup.filter((p) =>
      p.variantes.some((v) => v.tonoPiel === selectedShade || v.tonoPiel === 'universal')
    );
    return (matched.length >= 4 ? matched : makeup).slice(0, 4);
  }, [products, selectedShade]);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const node = carouselRef.current;
    if (!node) return;
    const distance = Math.max(node.clientWidth * 0.78, 280);
    node.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <div>
      {/* 0. ACCESOS RÁPIDOS VISUALES EN MÓVIL (entrada escalonada + rebote táctil) */}
      <nav
        aria-label="Accesos rápidos por categoría"
        className="md:hidden border-b border-hairline bg-canvas px-4 py-3"
      >
        <div className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x">
          {MOBILE_SHORTCUTS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.045, duration: 0.32, ease: EDITORIAL_EASE }}
              whileTap={{ scale: 0.9 }}
              className="shrink-0 snap-start w-[62px]"
            >
              <Link
                to={item.to}
                onClick={() => triggerHaptic('light')}
                className="flex flex-col items-center gap-1.5"
              >
                <span className="h-[56px] w-[56px] rounded-full p-[2px] border border-accent/65 overflow-hidden bg-surface">
                  <img
                    src={item.image}
                    alt={item.label}
                    loading="eager"
                    referrerPolicy="no-referrer"
                    className={`h-full w-full rounded-full object-cover ${item.focus}`}
                  />
                </span>
                <span className="text-[11px] font-medium text-ink truncate w-full text-center">
                  {item.label}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </nav>

      {/* 1. HERO DIAPOSITIVA CINEMATOGRÁFICA — MUJER & HOMBRE */}
      <section
        aria-roledescription="carousel"
        aria-label="Campañas destacadas Mujer y Hombre"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative w-full h-[72vh] min-h-[480px] max-h-[760px] sm:h-[82vh] lg:h-[86vh] overflow-hidden bg-obsidian text-ivory select-none"
      >
        {/* Selector rápido Mujer / Hombre con indicador deslizante spring */}
        <div className="absolute top-4 sm:top-7 inset-x-0 z-20 mx-auto max-w-[1440px] px-4 sm:px-8 flex items-center justify-between">
          <div
            role="tablist"
            aria-label="Cambiar diapositiva entre Mujer y Hombre"
            className="relative inline-flex items-center bg-obsidian/45 backdrop-blur-md p-1 border border-white/15"
          >
            {(['mujer', 'hombre'] as const).map((gender) => {
              const selected = currentSlide.gender === gender;
              return (
                <button
                  key={gender}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => jumpToGender(gender)}
                  className={`relative z-10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    selected ? 'text-obsidian' : 'text-ivory/85 hover:text-ivory'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="hero-gender-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 -z-10 bg-ivory"
                      aria-hidden="true"
                    />
                  )}
                  {gender === 'mujer' ? 'Mujer' : 'Hombre'}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] tracking-[0.2em] uppercase text-ivory/85 bg-obsidian/35 backdrop-blur-md px-2.5 py-1 tabular-nums">
            0{activeSlide + 1} / 0{HERO_SLIDES.length}
          </span>
        </div>

        {/* Fotografía con zoom Ken Burns lento */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0.2 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="absolute inset-0"
          >
            <motion.img
              src={currentSlide.image}
              alt={currentSlide.alt}
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              initial={{ scale: 1.07 }}
              animate={{ scale: 1 }}
              transition={{ duration: 5.4, ease: 'easeOut' }}
              className={`h-full w-full object-cover ${currentSlide.objectPosition}`}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-obsidian/88 via-obsidian/30 to-transparent"
              aria-hidden="true"
            />
          </motion.div>
        </AnimatePresence>

        {/* Flechas en escritorio */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => goToSlide(activeSlide - 1)}
          aria-label="Diapositiva anterior"
          className="hidden sm:inline-flex absolute left-6 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center bg-obsidian/35 backdrop-blur-md border border-white/15 text-ivory hover:bg-obsidian/70 transition-colors"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </motion.button>
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => goToSlide(activeSlide + 1)}
          aria-label="Siguiente diapositiva"
          className="hidden sm:inline-flex absolute right-6 top-1/2 -translate-y-1/2 z-20 h-11 w-11 items-center justify-center bg-obsidian/35 backdrop-blur-md border border-white/15 text-ivory hover:bg-obsidian/70 transition-colors"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </motion.button>

        {/* Contenido cinético sincronizado por diapositiva */}
        <div className="relative z-10 flex h-full flex-col justify-end mx-auto w-full max-w-[1440px] px-4 sm:px-8 pb-6 sm:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-8"
            >
              <div>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06, duration: 0.35, ease: EDITORIAL_EASE }}
                  className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#F2A4C1]"
                >
                  {currentSlide.kicker}
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12, duration: 0.44, ease: EDITORIAL_EASE }}
                  className="mt-1.5 font-serif text-4xl sm:text-6xl lg:text-[4.25rem] font-normal leading-[1.02] tracking-tight text-ivory"
                >
                  {currentSlide.title}
                </motion.h1>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.36, ease: EDITORIAL_EASE }}
                whileTap={{ scale: 0.96 }}
                className="w-fit"
              >
                <Link
                  to={currentSlide.to}
                  onClick={() => triggerHaptic('light')}
                  className="group inline-flex items-center gap-3 bg-ivory text-obsidian px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B03264] hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Barras de progreso animadas en tiempo real estilo Stories */}
          <div className="mt-6 grid grid-cols-4 gap-2" role="tablist" aria-label="Elegir diapositiva">
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              const isPast = idx < activeSlide;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Ver ${slide.kicker}: ${slide.title}`}
                  onClick={() => goToSlide(idx)}
                  className="group py-2 text-left"
                >
                  <span className="block h-[2.5px] w-full bg-white/25 overflow-hidden">
                    {isActive ? (
                      <motion.span
                        key={`${slide.id}-${isPaused ? 'paused' : 'play'}`}
                        initial={{ scaleX: isPaused ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: isPaused ? 0.2 : SLIDE_DURATION_MS / 1000,
                          ease: 'linear',
                        }}
                        style={{ transformOrigin: 'left' }}
                        className="block h-full w-full bg-[#DF5E90]"
                      />
                    ) : (
                      <span
                        className={`block h-full transition-all duration-300 ${
                          isPast ? 'w-full bg-white/70' : 'w-0 bg-ivory group-hover:w-1/2'
                        }`}
                      />
                    )}
                  </span>
                  <span
                    className={`mt-1.5 hidden sm:block text-[10px] uppercase tracking-[0.16em] truncate transition-colors ${
                      isActive ? 'text-ivory font-medium' : 'text-ivory/55 group-hover:text-ivory/80'
                    }`}
                  >
                    {slide.kicker}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. TRES ACCESOS VISUALES CON IDENTIDAD DE COLOR Y ENTRADA ESCALONADA */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-start">
          {/* Maquillaje — Baya Carmín (#B94F5A) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
            className="md:col-span-5"
          >
            <Link
              to="/maquillaje"
              onClick={() => triggerHaptic('light')}
              className="group relative block overflow-hidden bg-tone-maquillaje"
            >
              <EditorialImage
                src={MEDIA_ASSETS.categoryMaquillaje}
                alt="Maquillaje BELLALY"
                className="aspect-[4/5] sm:aspect-[2/3]"
                imgClassName="object-center group-hover:scale-[1.045] transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#7F2935]/92 via-[#B94F5A]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex items-end justify-between text-white">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-normal">
                    Maquillaje
                  </h2>
                  <span className="mt-1 inline-block text-[11px] tracking-wide text-white/85 border-b border-white/50 pb-0.5">
                    Rostro, labios y ojos
                  </span>
                </div>
                <ArrowRight
                  className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </motion.div>

          {/* Mujer (Malva Rosado) + Hombre (Grafito Azulado) lado a lado */}
          <div className="md:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-6 lg:gap-8 md:pt-10">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ delay: 0.08, duration: 0.55, ease: EDITORIAL_EASE }}
            >
              <Link
                to="/mujer"
                onClick={() => triggerHaptic('light')}
                className="group relative block overflow-hidden bg-tone-mujer"
              >
                <EditorialImage
                  src={MEDIA_ASSETS.categoryMujer}
                  alt="Colección Mujer BELLALY"
                  className="aspect-[2/3]"
                  imgClassName="object-center group-hover:scale-[1.045] transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#643248]/92 via-[#9A5B73]/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between text-white">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-normal">Mujer</h2>
                    <span className="mt-0.5 hidden sm:inline-block text-[11px] tracking-wide text-white/85 border-b border-white/45 pb-0.5">
                      Carteras y relojes
                    </span>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ delay: 0.16, duration: 0.55, ease: EDITORIAL_EASE }}
              className="sm:mt-8"
            >
              <Link
                to="/hombre"
                onClick={() => triggerHaptic('light')}
                className="group relative block overflow-hidden bg-tone-hombre"
              >
                <EditorialImage
                  src={MEDIA_ASSETS.categoryHombre}
                  alt="Colección Hombre y Perfumes BELLALY"
                  className="aspect-[2/3]"
                  imgClassName="object-center group-hover:scale-[1.045] transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#141720]/95 via-[#1D212B]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 flex items-end justify-between text-white">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-normal">Hombre</h2>
                    <span className="mt-0.5 hidden sm:inline-block text-[11px] tracking-wide text-white/85 border-b border-white/45 pb-0.5">
                      Perfumes y cuero
                    </span>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. NOVEDADES EN CARRUSEL */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
        className="border-t border-hairline py-10 sm:py-16"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
            <h2 className="font-serif text-2xl sm:text-4xl text-ink">
              Novedades
            </h2>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => scrollCarousel('prev')}
                aria-label="Ver novedades anteriores"
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center border border-hairline text-ink hover:bg-surface transition-colors"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => scrollCarousel('next')}
                aria-label="Ver siguientes novedades"
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center border border-hairline text-ink hover:bg-surface transition-colors"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
              <Link
                to="/novedades"
                className="group inline-flex items-center gap-1.5 sm:ml-3 text-xs font-medium uppercase tracking-wider text-ink hover:text-accent transition-colors whitespace-nowrap"
              >
                <span>Ver todo</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-3.5 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
            tabIndex={0}
            aria-label="Carrusel de novedades"
          >
            {novedades.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ delay: Math.min(idx * 0.05, 0.25), duration: 0.42, ease: EDITORIAL_EASE }}
                className="w-[62vw] sm:w-[42vw] md:w-[30vw] lg:w-[23.5%] shrink-0 snap-start"
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 4. MAQUILLAJE POR TONO — SELECTOR CON TRANSICIÓN FLUIDA */}
      <motion.section
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
        className="bg-surface/70 border-y border-hairline py-10 sm:py-16"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="flex items-center justify-between gap-4 mb-5 sm:mb-8">
            <h2 className="font-serif text-2xl sm:text-4xl text-ink">
              Tu tono ideal
            </h2>
            <Link
              to="/maquillaje"
              className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ink hover:text-accent transition-colors whitespace-nowrap"
            >
              <span>Maquillaje</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          {/* Muestras táctiles con marco activo deslizante */}
          <div
            className="flex gap-2.5 sm:grid sm:grid-cols-4 sm:gap-4 overflow-x-auto no-scrollbar pb-2 mb-6 sm:mb-8"
            role="tablist"
            aria-label="Filtrar maquillaje por tono"
          >
            {SHADE_GROUPS.map((group) => {
              const active = group.id === selectedShade;
              return (
                <motion.button
                  key={group.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    triggerHaptic('light');
                    setSelectedShade(group.id);
                  }}
                  className={`relative shrink-0 flex items-center gap-3 px-4 py-3 border transition-colors ${
                    active
                      ? 'border-transparent text-ink'
                      : 'border-hairline bg-canvas/55 text-muted hover:border-ink/40 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="shade-active-card"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 bg-canvas border-2 border-accent"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center -space-x-1.5" aria-hidden="true">
                    {group.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-5 w-5 rounded-full border border-canvas shadow-xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>
                  <span className="relative z-10 text-xs sm:text-sm font-medium text-ink whitespace-nowrap">
                    {group.label}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedShade}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6"
            >
              {makeupByShade.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.section>

      {/* 5. BANNER VISUAL DE OFERTA */}
      <motion.section
        initial={{ opacity: 0, scale: 0.985, y: 18 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
        className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 sm:py-16"
      >
        <Link
          to="/ofertas"
          onClick={() => triggerHaptic('light')}
          className="group relative block overflow-hidden bg-obsidian text-ivory h-[280px] sm:h-[380px]"
        >
          <img
            src={MEDIA_ASSETS.offerBanner}
            alt="Ofertas BELLALY hasta 20% menos"
            loading="lazy"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-obsidian/88 via-obsidian/35 to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 h-full flex flex-col justify-end sm:justify-center p-6 sm:p-14 max-w-md">
            <p className="text-xs uppercase tracking-[0.22em] text-[#F2A4C1] font-semibold">
              Hasta -20%
            </p>
            <h2 className="mt-1.5 font-serif text-3xl sm:text-5xl leading-tight font-normal">
              Ofertas
            </h2>
            <span className="mt-5 inline-flex w-fit items-center gap-2.5 bg-ivory text-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] group-hover:bg-[#B03264] group-hover:text-white transition-colors">
              <span>Ver ofertas</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </motion.section>

      {/* 5.5 APP MÓVIL CARD PROMINENTE */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-4 sm:py-8">
        <PWAInstallButton variant="card" />
      </section>

      {/* 6. RESEÑAS COMPACTAS DESLIZABLES */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
        className="border-t border-hairline py-10 sm:py-16"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2 className="font-serif text-2xl sm:text-3xl text-ink">
              Clientes
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted tabular-nums">
              <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
              <strong className="text-ink">4.9</strong> / 5
            </span>
          </div>

          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x md:grid md:grid-cols-3 md:gap-6">
            {CUSTOMER_REVIEWS.map((review, idx) => (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ delay: idx * 0.08, duration: 0.45, ease: EDITORIAL_EASE }}
                className="w-[80vw] sm:w-[60vw] md:w-auto shrink-0 snap-start border border-hairline bg-surface/40 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-accent" aria-label={`${review.calificacion} de 5 estrellas`}>
                    {Array.from({ length: review.calificacion }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink line-clamp-3">
                    “{review.comentario}”
                  </p>
                </div>

                <p className="text-xs text-muted">
                  <span className="font-semibold text-ink">{review.autor}</span> · {review.ciudad}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 7. COMUNIDAD VISUAL INSTAGRAM / TIKTOK */}
      <section className="py-10 sm:py-16 border-t border-hairline">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="flex items-center justify-between gap-3 mb-5 sm:mb-7">
            <h2 className="font-serif text-2xl sm:text-3xl text-ink">
              {STORE_CONFIG.social.instagramHandle}
            </h2>
            <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-wider">
              <a
                href={STORE_CONFIG.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-accent underline underline-offset-4"
              >
                Instagram
              </a>
              <a
                href={STORE_CONFIG.social.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-accent underline underline-offset-4"
              >
                TikTok
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {SOCIAL_GALLERY.map((post, idx) => (
              <motion.a
                key={post.id}
                href={
                  post.platform === 'TikTok'
                    ? STORE_CONFIG.social.tiktokUrl
                    : STORE_CONFIG.social.instagramUrl
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${post.platform}: ${post.caption}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={{ delay: idx * 0.06, duration: 0.45, ease: EDITORIAL_EASE }}
                whileTap={{ scale: 0.98 }}
                className="group relative block overflow-hidden bg-surface"
              >
                <EditorialImage
                  src={post.image}
                  alt={post.caption}
                  className="aspect-[4/5] sm:aspect-[2/3]"
                  imgClassName={`${post.focusClass} group-hover:scale-[1.05] transition-transform duration-700 ease-out`}
                />
                <span className="absolute bottom-2.5 left-2.5 bg-obsidian/60 backdrop-blur-sm px-2 py-0.5 text-[10px] uppercase tracking-widest text-ivory">
                  {post.platform}
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
