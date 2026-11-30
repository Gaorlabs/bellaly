import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Crown,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  Share2,
  ShieldCheck,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { EDITORIAL_EASE, SPRING_BOUNCE } from '../config/motion';
import { STORE_CONFIG, formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../hooks/useSeo';
import { triggerHaptic } from '../utils/haptics';
import { EditorialImage } from '../components/EditorialImage';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products, addToCart, toggleWishlist, isWishlisted, showToast, isVipMember, openVipModal } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) ?? null,
    [products, slug]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [openAccordion, setOpenAccordion] = useState<'desc' | 'materials' | 'shipping'>('desc');

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedVariantIdx(0);
    setQuantity(1);
    setIsZoomed(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  const productJsonLd = useMemo(() => {
    if (!product) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.nombre,
      brand: {
        '@type': 'Brand',
        name: product.marca,
      },
      description: product.descripcion,
      image: product.imagenes.map((img) => `${window.location.origin}${img.url}`),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PEN',
        price: product.precio.toFixed(2),
        availability:
          product.stock > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating.toFixed(1),
        reviewCount: product.reviewCount,
      },
    };
  }, [product]);

  useSeo({
    title: product ? `${product.nombre} · ${product.marca}` : 'Producto no encontrado',
    description: product
      ? `${product.descripcion.slice(0, 145)} Compra en BELLALY Perú con Yape.`
      : 'El producto que buscas no se encuentra disponible actualmente en BELLALY.',
    jsonLd: productJsonLd,
  });

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-ink">Producto no encontrado</h1>
        <p className="mt-3 text-sm text-muted">
          Es posible que esta pieza se haya agotado o cambiado de enlace.
        </p>
        <Link
          to="/maquillaje"
          className="mt-8 inline-flex bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-7 py-3 text-xs font-semibold uppercase tracking-wider"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const activeVariant = product.variantes[selectedVariantIdx] ?? product.variantes[0];
  const activeImage = product.imagenes[activeImageIdx] ?? product.imagenes[0];
  const wishlisted = isWishlisted(product.id);

  const savings =
    product.precioAnterior && product.precioAnterior > product.precio
      ? product.precioAnterior - product.precio
      : 0;

  const relatedProducts = products
    .filter((p) => p.categoria === product.categoria && p.id !== product.id)
    .slice(0, 4);

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleNativeShare = async () => {
    triggerHaptic('light');
    const shareUrl = window.location.href;
    const shareData = {
      title: `${product.nombre} — ${STORE_CONFIG.brandName}`,
      text: `Mira ${product.nombre} (${formatPEN(product.precio)}) en ${STORE_CONFIG.brandFullName}`,
      url: shareUrl,
    };
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Usuario canceló compartir
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Enlace del producto copiado para compartir');
    } catch {
      showToast('Copia el enlace desde tu navegador');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-8 sm:py-12 pb-28 md:pb-16">
      {/* Breadcrumb */}
      <nav aria-label="Ruta de navegación" className="text-xs text-muted mb-6">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/" className="hover:text-ink">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={`/${product.categoria}`} className="capitalize hover:text-ink">
              {product.categoria}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink font-medium truncate max-w-[260px]">
            {product.nombre}
          </li>
        </ol>
      </nav>

      {/* Módulo contiguo de ficha: Galería con zoom a la izquierda + Compra sticky a la derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
        {/* Galería: Swipe táctil nativo en móvil + Zoom interactivo en escritorio */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {/* Carrusel deslizable táctil exclusivo para móvil */}
          <div className="sm:hidden relative -mx-4">
            <div
              onScroll={(e) => {
                const el = e.currentTarget;
                const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
                if (nextIdx !== activeImageIdx) setActiveImageIdx(nextIdx);
              }}
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
            >
              {product.imagenes.map((img, idx) => (
                <div key={`mob-${idx}`} className="w-full shrink-0 snap-center bg-surface">
                  <EditorialImage
                    src={img.url}
                    alt={img.alt}
                    className="aspect-[2/3]"
                    imgClassName={img.focusClass ?? 'object-center'}
                    priority={idx === 0}
                  />
                </div>
              ))}
            </div>

            {product.imagenes.length > 1 && (
              <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                {product.imagenes.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 transition-all rounded-full ${
                      idx === activeImageIdx ? 'w-5 bg-ivory' : 'w-1.5 bg-ivory/50'
                    }`}
                  />
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleNativeShare()}
              aria-label="Compartir producto"
              className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-canvas/90 text-ink shadow-sm active:scale-90 transition-transform"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {product.imagenes.length > 1 && (
            <div className="hidden sm:flex sm:flex-col gap-3 sm:w-20 shrink-0">
              {product.imagenes.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(idx);
                    setIsZoomed(false);
                  }}
                  aria-label={`Ver imagen ${idx + 1} de ${product.nombre}`}
                  aria-pressed={idx === activeImageIdx}
                  className={`w-16 sm:w-full border transition-colors overflow-hidden ${
                    idx === activeImageIdx ? 'border-ink' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <EditorialImage
                    src={img.url}
                    alt={img.alt}
                    className="aspect-[2/3]"
                    imgClassName={img.focusClass ?? 'object-center'}
                  />
                </button>
              ))}
            </div>
          )}

          <div
            onClick={() => setIsZoomed((z) => !z)}
            onMouseMove={handleMouseMoveZoom}
            onMouseLeave={() => setIsZoomed(false)}
            className={`hidden sm:block relative flex-1 overflow-hidden bg-surface select-none ${
              isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
            role="button"
            tabIndex={0}
            aria-label={isZoomed ? 'Reducir zoom de la fotografía' : 'Ampliar fotografía del producto'}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsZoomed((z) => !z);
              }
            }}
          >
            <div className="aspect-[2/3] w-full overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage?.url ?? activeImageIdx}
                  src={activeImage?.url ?? ''}
                  alt={activeImage?.alt ?? product.nombre}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                  className={`h-full w-full object-cover transition-transform duration-300 ${
                    activeImage?.focusClass ?? 'object-center'
                  }`}
                  style={{
                    transform: isZoomed ? 'scale(1.85)' : 'scale(1)',
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  }}
                />
              </AnimatePresence>
            </div>

            <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-canvas/90 px-2.5 py-1.5 text-[11px] font-medium text-ink">
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isZoomed ? 'Clic para alejar' : 'Clic para acercar'}</span>
            </span>
          </div>
        </div>

        {/* Columna de compra sticky */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>{product.marca}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{product.subcategoria}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-ink tabular-nums">
                <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            {product.esPrimicia && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 bg-[#1a131b] border border-[#D4AF37]/50 text-[#F4D99B] text-xs font-semibold uppercase tracking-wider">
                <Crown className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>Primicia VIP · Preventa Oficial</span>
              </div>
            )}

            <div className="flex items-start justify-between gap-3">
              <h1 className="mt-2 font-serif text-[32px] sm:text-[40px] lg:text-[45px] font-medium leading-[1.08] text-ink">
                {product.nombre}
              </h1>
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                aria-label="Compartir producto"
                className="hidden sm:inline-flex mt-2 h-10 w-10 shrink-0 items-center justify-center border border-hairline text-muted hover:text-ink hover:border-ink transition-colors"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Precios: estándar vs Socio VIP */}
            {isVipMember && product.precioSocio ? (
              <div className="mt-4 space-y-2">
                <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                  <span className="text-3xl font-bold text-[#B03264] dark:text-[#F2A4C1]">
                    {formatPEN(product.precioSocio)}
                  </span>
                  <span className="text-lg text-muted line-through">
                    {formatPEN(product.precio)}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-[#D4AF37]/20 border border-[#D4AF37]/45 text-[#8f711b] dark:text-[#F4D99B] text-xs font-semibold px-2.5 py-1">
                    <Crown className="h-3 w-3" />
                    Precio Socia VIP (-12%)
                  </span>
                </div>
                <p className="text-xs text-muted flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">✨</span>
                  <span>Beneficio activo: precio exclusivo + muestra de perfume gratis incluida.</span>
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
                  <span className="text-2xl font-semibold text-ink">
                    {formatPEN(product.precio)}
                  </span>
                  {product.precioAnterior && product.precioAnterior > product.precio && (
                    <>
                      <span className="text-base text-muted line-through">
                        {formatPEN(product.precioAnterior)}
                      </span>
                      <span className="text-xs font-semibold text-sale">
                        Ahorras {formatPEN(savings)}
                      </span>
                    </>
                  )}
                </div>

                {product.precioSocio && (
                  <div className="rounded-xl bg-gradient-to-r from-[#261324] via-[#1b101b] to-[#120d13] p-3.5 border border-[#D4AF37]/40 text-white flex items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center shrink-0">
                        <Crown className="h-4 w-4 text-[#F4D99B]" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#F4D99B]">
                          Precio Socia VIP: {formatPEN(product.precioSocio)}
                        </p>
                        <p className="text-[11px] text-white/70">
                          Para integrantes del grupo oficial de WhatsApp
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        openVipModal();
                      }}
                      className="bg-[#B03264] hover:bg-[#c23b71] text-white px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider shrink-0 transition-colors"
                    >
                      Activar Pase
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selector de color o tono con muestras */}
          {activeVariant && (
            <div className="pt-2 border-t border-hairline">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted">
                  {product.categoria === 'maquillaje'
                    ? 'Tono seleccionado:'
                    : product.subcategoria === 'perfumes'
                      ? 'Presentación:'
                      : 'Color seleccionado:'}{' '}
                  <strong className="font-semibold text-ink">{activeVariant.nombre}</strong>
                </span>
                <span className="text-muted tabular-nums">
                  {activeVariant.stock > 0
                    ? `${activeVariant.stock} disponibles`
                    : 'Sin stock'}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-3" role="radiogroup" aria-label="Variantes disponibles">
                {product.variantes.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={idx === selectedVariantIdx}
                    onClick={() => {
                      setSelectedVariantIdx(idx);
                      setQuantity(1);
                    }}
                    className={`group flex items-center gap-2 border px-3 py-2 text-xs transition-colors ${
                      idx === selectedVariantIdx
                        ? 'border-ink bg-surface text-ink font-medium'
                        : 'border-hairline text-muted hover:border-ink/40 hover:text-ink'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: v.hex }}
                      aria-hidden="true"
                    />
                    <span>{v.nombre}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cantidad y CTAs */}
          <div className="flex items-stretch gap-3 pt-2">
            <div className="inline-flex items-center border border-hairline">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Reducir cantidad"
                className="inline-flex h-12 w-11 items-center justify-center hover:bg-surface transition-colors"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(activeVariant?.stock ?? 10, q + 1))
                }
                aria-label="Aumentar cantidad"
                className="inline-flex h-12 w-11 items-center justify-center hover:bg-surface transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              disabled={!activeVariant || activeVariant.stock === 0}
              onClick={() => activeVariant && addToCart(product, activeVariant, quantity, true)}
              className="flex-1 bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian h-12 px-6 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-accent hover:text-white dark:hover:bg-accent dark:hover:text-obsidian transition-colors disabled:opacity-40 whitespace-nowrap"
            >
              {activeVariant?.stock === 0 ? 'Agotado' : 'Añadir al carrito'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wishlisted ? 'Quitar de favoritos' : 'Guardar en favoritos'}
              aria-pressed={wishlisted}
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center border border-hairline hover:border-ink transition-colors"
            >
              <motion.span
                animate={wishlisted ? { scale: [1, 1.35, 0.9, 1.08, 1] } : { scale: 1 }}
                transition={SPRING_BOUNCE}
              >
                <Heart
                  className={`h-5 w-5 ${wishlisted ? 'fill-accent text-accent' : ''}`}
                  aria-hidden="true"
                />
              </motion.span>
            </button>
          </div>

          {/* Beneficios clave Perú */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-muted">
            <div className="flex items-start gap-2.5">
              <Truck className="h-4 w-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Envío gratis desde {formatPEN(STORE_CONFIG.freeShippingThreshold)}. Lima en 24 h, provincias 48–72 h.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <RefreshCw className="h-4 w-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
              <span>Cambios sin complicaciones hasta 7 días calendario.</span>
            </div>
            <div className="flex items-start gap-2.5 sm:col-span-2">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
              <span>Pago directo y seguro con Yape · Confirmación inmediata por WhatsApp.</span>
            </div>
          </div>

          {/* Acordeones editoriales animados */}
          <div className="divide-y divide-hairline border-y border-hairline">
            <div>
              <button
                type="button"
                onClick={() => setOpenAccordion(openAccordion === 'desc' ? 'materials' : 'desc')}
                aria-expanded={openAccordion === 'desc'}
                className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-ink"
              >
                <span>Descripción</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    openAccordion === 'desc' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {openAccordion === 'desc' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <p className="pb-5 text-sm leading-relaxed text-muted max-w-[62ch]">
                      {product.descripcion}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === 'materials' ? 'desc' : 'materials')
                }
                aria-expanded={openAccordion === 'materials'}
                className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-ink"
              >
                <span>
                  {product.categoria === 'maquillaje'
                    ? 'Ingredientes y fórmula'
                    : product.subcategoria === 'perfumes'
                      ? 'Notas olfativas y concentración'
                      : 'Materiales y cuidados'}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    openAccordion === 'materials' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {openAccordion === 'materials' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <p className="pb-5 text-sm leading-relaxed text-muted max-w-[62ch]">
                      {product.materialesOIngredientes}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(openAccordion === 'shipping' ? 'desc' : 'shipping')
                }
                aria-expanded={openAccordion === 'shipping'}
                className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-ink"
              >
                <span>Envío y cambios en Perú</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    openAccordion === 'shipping' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {openAccordion === 'shipping' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="overflow-hidden"
                  >
                    <div className="pb-5 text-sm leading-relaxed text-muted space-y-2 max-w-[62ch]">
                      <p>
                        • <strong>Recojo en tienda (Gratis):</strong> {STORE_CONFIG.stores[0].address} ({STORE_CONFIG.stores[0].hours}).
                      </p>
                      <p>
                        • <strong>Huancayo, El Tambo y Chilca:</strong> delivery el mismo día ({formatPEN(STORE_CONFIG.shippingHuancayoFee)}, gratis desde {formatPEN(STORE_CONFIG.freeShippingThreshold)}).
                      </p>
                      <p>
                        • <strong>Lima y provincias (Shalom / Olva Courier):</strong> 24 a 72 horas hábiles ({formatPEN(STORE_CONFIG.shippingLimaFee)} – {formatPEN(STORE_CONFIG.shippingProvinceFee)}, gratis desde {formatPEN(STORE_CONFIG.freeShippingThreshold)}).
                      </p>
                      <p>
                        • <strong>Cambios:</strong> aceptamos cambios por tono o modelo dentro de los 7 días con empaque sellado y sin uso.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-hairline">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted">
                Combínalo con
              </p>
              <h2 className="mt-1.5 font-serif text-3xl sm:text-4xl text-ink">
                También te puede gustar
              </h2>
            </div>
            <Link
              to={`/${product.categoria}`}
              className="text-xs font-medium uppercase tracking-wider text-ink hover:text-accent underline underline-offset-4"
            >
              Ver más
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Barra fija inferior solo en móvil (<md) con área segura */}
      <div className="fixed inset-x-0 bottom-0 z-30 md:hidden bg-canvas/95 backdrop-blur-md border-t border-hairline px-4 pt-2.5 pb-2.5 pb-safe flex items-center justify-between gap-3 app-chrome">
        <div className="min-w-0">
          <p className="text-[11px] text-muted truncate">{activeVariant?.nombre}</p>
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-base font-bold text-ink">
              {formatPEN(isVipMember && product.precioSocio ? product.precioSocio : product.precio)}
            </span>
            {isVipMember && product.precioSocio && (
              <span className="text-[10px] text-[#B03264] dark:text-[#F4D99B] font-semibold uppercase">
                VIP
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={!activeVariant || activeVariant.stock === 0}
          onClick={() => activeVariant && addToCart(product, activeVariant, quantity, true)}
          className="bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-wider active:scale-[0.98] transition-transform whitespace-nowrap shrink-0"
        >
          Añadir al carrito
        </button>
      </div>
    </div>
  );
}
