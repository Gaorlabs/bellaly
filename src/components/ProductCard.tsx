import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Crown, Eye, Heart } from 'lucide-react';
import { SPRING_BOUNCE, SPRING_SNAPPY } from '../config/motion';
import { formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { triggerHaptic } from '../utils/haptics';
import { EditorialImage } from './EditorialImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView, isVipMember, openVipModal } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant = product.variantes[selectedVariantIdx] ?? product.variantes[0];
  const wishlisted = isWishlisted(product.id);
  const discountPercent =
    product.precioAnterior && product.precioAnterior > product.precio
      ? Math.round(((product.precioAnterior - product.precio) / product.precioAnterior) * 100)
      : 0;

  const primaryImg = product.imagenes[0];

  const handleQuickAdd = () => {
    if (!selectedVariant || selectedVariant.stock === 0) return;
    addToCart(product, selectedVariant, 1, true);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group flex flex-col">
      {/* Marco fotográfico 2:3 */}
      <div className="relative overflow-hidden bg-surface">
        <Link
          to={`/producto/${product.slug}`}
          className="block focus-visible:outline-offset-[-2px]"
          aria-label={`Ver ${product.nombre}`}
        >
          <EditorialImage
            src={primaryImg?.url ?? ''}
            alt={primaryImg?.alt ?? product.nombre}
            className="aspect-[2/3]"
            imgClassName={`${primaryImg?.focusClass ?? 'object-center'} group-hover:scale-[1.045] transition-transform duration-500 ease-out`}
          />
        </Link>

        {/* Etiquetas editoriales: Primicia VIP o Novedad / Descuento */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1 items-start">
          {product.esPrimicia && (
            <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase bg-[#1a131b]/95 text-[#F4D99B] border border-[#D4AF37]/50 flex items-center gap-1 shadow-sm">
              <Crown className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
              Primicia VIP
            </span>
          )}
          {(discountPercent > 0 || product.esNovedad) && !product.esPrimicia && (
            <span
              className={`px-2 py-0.5 text-[11px] font-medium tracking-wider uppercase ${
                discountPercent > 0
                  ? 'bg-sale text-white'
                  : 'bg-canvas/90 text-ink'
              }`}
            >
              {discountPercent > 0 ? `-${discountPercent}%` : 'Nuevo'}
            </span>
          )}
        </div>

        {/* Controles refinados: favorito con pop elástico + vista rápida */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.82 }}
            onClick={() => toggleWishlist(product.id)}
            aria-label={wishlisted ? `Quitar ${product.nombre} de favoritos` : `Guardar ${product.nombre} en favoritos`}
            aria-pressed={wishlisted}
            className="inline-flex h-9 w-9 items-center justify-center bg-canvas/90 backdrop-blur-[2px] text-ink hover:bg-canvas transition-colors"
          >
            <motion.span
              animate={wishlisted ? { scale: [1, 1.38, 0.9, 1.06, 1] } : { scale: 1 }}
              transition={SPRING_BOUNCE}
            >
              <Heart
                className={`h-4 w-4 transition-colors duration-150 ${
                  wishlisted ? 'fill-accent text-accent' : ''
                }`}
                aria-hidden="true"
              />
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={() => openQuickView(product)}
            aria-label={`Vista rápida de ${product.nombre}`}
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center bg-canvas/90 backdrop-blur-[2px] text-ink opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-200 hover:bg-canvas"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>

        {/* Botón rápido de añadir al carrito en escritorio */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden sm:block p-3 opacity-0 translate-y-2.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={!selectedVariant || selectedVariant.stock === 0}
            onClick={handleQuickAdd}
            className="pointer-events-auto w-full bg-obsidian/95 text-ivory py-2.5 px-4 text-xs font-medium tracking-wider uppercase hover:bg-accent transition-colors disabled:opacity-50 whitespace-nowrap flex items-center justify-center gap-1.5"
          >
            {selectedVariant?.stock === 0 ? (
              'Agotado'
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Añadido</span>
              </>
            ) : (
              'Añadir al carrito'
            )}
          </motion.button>
        </div>
      </div>

      {/* Información editorial limpia */}
      <div className="flex flex-1 flex-col pt-2.5 sm:pt-3.5">
        <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-muted">
          <span className="truncate">{product.marca}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{product.subcategoria}</span>
        </div>

        <Link
          to={`/producto/${product.slug}`}
          className="sm:mt-1 font-serif text-[17.5px] sm:text-[20.5px] font-medium leading-snug text-ink hover:text-accent transition-colors line-clamp-2"
        >
          {product.nombre}
        </Link>

        {/* Muestras de color / tono (Swatches) */}
        {product.variantes.length > 0 && (
          <div className="mt-2 flex items-center gap-2" aria-label="Tonos o colores disponibles">
            <div className="flex items-center gap-1.5">
              {product.variantes.slice(0, 4).map((variant, idx) => (
                <motion.button
                  key={variant.id}
                  type="button"
                  whileTap={{ scale: 0.8 }}
                  transition={SPRING_SNAPPY}
                  onClick={() => setSelectedVariantIdx(idx)}
                  title={variant.nombre}
                  aria-label={`Seleccionar tono ${variant.nombre}`}
                  aria-pressed={idx === selectedVariantIdx}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    idx === selectedVariantIdx
                      ? 'ring-1 ring-ink ring-offset-2 ring-offset-canvas scale-110 border-black/20'
                      : 'border-black/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: variant.hex }}
                />
              ))}
            </div>
            <span className="hidden sm:inline text-[11px] text-muted truncate">
              {selectedVariant?.nombre}
            </span>
          </div>
        )}

        {/* Precio alineado en la base con tratamiento VIP */}
        <div className="mt-auto pt-3 flex items-baseline justify-between gap-2">
          {isVipMember && product.precioSocio ? (
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="text-sm sm:text-[15px] font-bold text-[#B03264] dark:text-[#F2A4C1]">
                  {formatPEN(product.precioSocio)}
                </span>
                <span className="text-xs text-muted line-through">
                  {formatPEN(product.precio)}
                </span>
              </div>
              <span className="text-[10px] uppercase font-semibold text-[#D4AF37] tracking-wider flex items-center gap-0.5 mt-0.5">
                <Crown className="h-2.5 w-2.5" />
                Socia VIP (-12%)
              </span>
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-sm sm:text-[15px] font-semibold text-ink">
                  {formatPEN(product.precio)}
                </span>
                {product.precioAnterior && product.precioAnterior > product.precio && (
                  <span className="text-xs text-muted line-through">
                    {formatPEN(product.precioAnterior)}
                  </span>
                )}
              </div>
              {product.precioSocio && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    triggerHaptic('light');
                    openVipModal();
                  }}
                  className="text-[10.5px] text-[#B03264] dark:text-[#E5C378] hover:underline flex items-center gap-1 font-medium mt-0.5 text-left"
                >
                  <Crown className="h-2.5 w-2.5 text-[#D4AF37]" />
                  <span>{formatPEN(product.precioSocio)} con Pase VIP</span>
                </button>
              )}
            </div>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.88 }}
            onClick={handleQuickAdd}
            className="sm:hidden inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-accent whitespace-nowrap shrink-0 py-1"
          >
            {justAdded ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>Listo</span>
              </>
            ) : (
              '+ Añadir'
            )}
          </motion.button>
        </div>
      </div>
    </article>
  );
}
