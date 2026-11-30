import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { SlidersHorizontal, X } from 'lucide-react';
import { EDITORIAL_EASE, SPRING_SHEET, SPRING_SNAPPY } from '../config/motion';
import { formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { CATEGORY_META } from '../data/products';
import { useSeo } from '../hooks/useSeo';
import type { CategoryId, SortOption } from '../types/store';
import { ProductCard } from '../components/ProductCard';

type ListingMode = CategoryId | 'novedades' | 'ofertas';

interface CategoryPageProps {
  mode: ListingMode;
}

const PAGE_SIZE = 8;

const MODE_COPY: Record<
  ListingMode,
  { title: string; eyebrow: string; description: string }
> = {
  maquillaje: CATEGORY_META.maquillaje,
  mujer: CATEGORY_META.mujer,
  hombre: CATEGORY_META.hombre,
  novedades: {
    title: 'Novedades',
    eyebrow: 'Recién llegados',
    description:
      'Los lanzamientos más recientes en maquillaje luminoso, marroquinería de cuero y relojería minimalista.',
  },
  ofertas: {
    title: 'Ofertas de Temporada',
    eyebrow: 'Selección privada',
    description:
      'Piezas seleccionadas con descuento directo en soles. Stock limitado con envío gratis desde S/ 150.',
  },
};

export function CategoryPage({ mode }: CategoryPageProps) {
  const { products, isLoadingProducts } = useStore();
  const [searchParams] = useSearchParams();
  const subParam = searchParams.get('sub');

  const [selectedCategory, setSelectedCategory] = useState<string>('todas');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(subParam ?? 'todas');
  const [selectedBrand, setSelectedBrand] = useState<string>('todas');
  const [selectedToneHex, setSelectedToneHex] = useState<string>('todos');
  const [maxPrice, setMaxPrice] = useState<number>(450);
  const [onlyOffers, setOnlyOffers] = useState<boolean>(mode === 'ofertas');
  const [sortBy, setSortBy] = useState<SortOption>(
    mode === 'ofertas' ? 'descuento' : 'novedad'
  );
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const meta = MODE_COPY[mode];

  useSeo({
    title: meta.title,
    description: `${meta.description} Compra online en BELLALY Perú con pago directo por Yape.`,
  });

  // Reiniciar filtros al cambiar de ruta de categoría o subcategoría por enlace
  useEffect(() => {
    setSelectedCategory('todas');
    setSelectedSubcategory(subParam ?? 'todas');
    setSelectedBrand('todas');
    setSelectedToneHex('todos');
    setMaxPrice(450);
    setOnlyOffers(mode === 'ofertas');
    setSortBy(mode === 'ofertas' ? 'descuento' : 'novedad');
    setVisibleCount(PAGE_SIZE);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [mode, subParam]);

  const baseProducts = useMemo(() => {
    if (mode === 'novedades') return products.filter((p) => p.esNovedad);
    if (mode === 'ofertas') {
      return products.filter(
        (p) => p.precioAnterior && p.precioAnterior > p.precio
      );
    }
    return products.filter((p) => p.categoria === mode);
  }, [products, mode]);

  const availableBrands = useMemo(
    () => Array.from(new Set(baseProducts.map((p) => p.marca))).sort(),
    [baseProducts]
  );

  const availableSubcategories = useMemo(
    () => Array.from(new Set(baseProducts.map((p) => p.subcategoria))),
    [baseProducts]
  );

  const availableTones = useMemo(() => {
    const map = new Map<string, string>();
    baseProducts.forEach((p) => {
      p.variantes.forEach((v) => {
        if (!map.has(v.hex)) {
          map.set(v.hex, v.nombre);
        }
      });
    });
    return Array.from(map.entries()).slice(0, 12);
  }, [baseProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...baseProducts];

    if ((mode === 'novedades' || mode === 'ofertas') && selectedCategory !== 'todas') {
      list = list.filter((p) => p.categoria === selectedCategory);
    }
    if (selectedSubcategory !== 'todas') {
      list = list.filter((p) => p.subcategoria === selectedSubcategory);
    }
    if (selectedBrand !== 'todas') {
      list = list.filter((p) => p.marca === selectedBrand);
    }
    if (selectedToneHex !== 'todos') {
      list = list.filter((p) => p.variantes.some((v) => v.hex === selectedToneHex));
    }
    if (onlyOffers) {
      list = list.filter((p) => p.precioAnterior && p.precioAnterior > p.precio);
    }
    list = list.filter((p) => p.precio <= maxPrice);

    switch (sortBy) {
      case 'precio-asc':
        list.sort((a, b) => a.precio - b.precio);
        break;
      case 'precio-desc':
        list.sort((a, b) => b.precio - a.precio);
        break;
      case 'descuento':
        list.sort((a, b) => {
          const da = a.precioAnterior ? (a.precioAnterior - a.precio) / a.precioAnterior : 0;
          const db = b.precioAnterior ? (b.precioAnterior - b.precio) / b.precioAnterior : 0;
          return db - da;
        });
        break;
      case 'novedad':
      default:
        list.sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));
        break;
    }

    return list;
  }, [
    baseProducts,
    mode,
    selectedCategory,
    selectedSubcategory,
    selectedBrand,
    selectedToneHex,
    onlyOffers,
    maxPrice,
    sortBy,
  ]);

  const activeFilterCount =
    (selectedCategory !== 'todas' ? 1 : 0) +
    (selectedSubcategory !== 'todas' ? 1 : 0) +
    (selectedBrand !== 'todas' ? 1 : 0) +
    (selectedToneHex !== 'todos' ? 1 : 0) +
    (maxPrice < 450 ? 1 : 0) +
    (onlyOffers && mode !== 'ofertas' ? 1 : 0);

  const clearFilters = () => {
    setSelectedCategory('todas');
    setSelectedSubcategory('todas');
    setSelectedBrand('todas');
    setSelectedToneHex('todos');
    setMaxPrice(450);
    setOnlyOffers(mode === 'ofertas');
  };

  const renderFilterControls = () => (
    <div className="space-y-7 text-sm">
      {(mode === 'novedades' || mode === 'ofertas') && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink mb-3">
            Categoría
          </h3>
          <div className="flex flex-col gap-1.5">
            {(['todas', 'maquillaje', 'mujer', 'hombre'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-left py-1 text-sm capitalize transition-colors ${
                  selectedCategory === cat
                    ? 'font-semibold text-accent'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {cat === 'todas' ? 'Todas las categorías' : cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subcategoría */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink mb-3">
          Subcategoría
        </h3>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSubcategory('todas')}
            className={`text-left py-1 transition-colors ${
              selectedSubcategory === 'todas'
                ? 'font-semibold text-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            Todas
          </button>
          {availableSubcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubcategory(sub)}
              className={`text-left py-1 capitalize transition-colors ${
                selectedSubcategory === sub
                  ? 'font-semibold text-accent'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      </div>

      {/* Marca */}
      <div className="border-t border-hairline pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink mb-3">
          Marca
        </h3>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedBrand('todas')}
            className={`text-left py-1 transition-colors ${
              selectedBrand === 'todas'
                ? 'font-semibold text-accent'
                : 'text-muted hover:text-ink'
            }`}
          >
            Todas las marcas
          </button>
          {availableBrands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setSelectedBrand(brand)}
              className={`text-left py-1 transition-colors ${
                selectedBrand === brand
                  ? 'font-semibold text-accent'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* Precio máximo */}
      <div className="border-t border-hairline pt-6">
        <div className="flex items-center justify-between mb-3">
          <label
            htmlFor="filter-max-price"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-ink"
          >
            Precio máximo
          </label>
          <span className="text-xs font-semibold text-ink tabular-nums">
            {formatPEN(maxPrice)}
          </span>
        </div>
        <input
          id="filter-max-price"
          type="range"
          min={60}
          max={450}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-accent cursor-pointer"
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted tabular-nums">
          <span>S/ 60</span>
          <span>S/ 450</span>
        </div>
      </div>

      {/* Color / Tono */}
      <div className="border-t border-hairline pt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
            Color / Tono
          </h3>
          {selectedToneHex !== 'todos' && (
            <button
              type="button"
              onClick={() => setSelectedToneHex('todos')}
              className="text-[11px] text-accent hover:underline"
            >
              Quitar
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {availableTones.map(([hex, name]) => (
            <button
              key={hex}
              type="button"
              title={name}
              aria-label={`Filtrar por tono ${name}`}
              aria-pressed={selectedToneHex === hex}
              onClick={() =>
                setSelectedToneHex((prev) => (prev === hex ? 'todos' : hex))
              }
              className={`h-6 w-6 rounded-full border transition-transform ${
                selectedToneHex === hex
                  ? 'ring-2 ring-ink ring-offset-2 ring-offset-canvas scale-110 border-black/20'
                  : 'border-black/20 hover:scale-105'
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </div>

      {/* En oferta */}
      {mode !== 'ofertas' && (
        <div className="border-t border-hairline pt-6">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyOffers}
              onChange={(e) => setOnlyOffers(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            <span className="text-sm text-ink">Solo productos en oferta</span>
          </label>
        </div>
      )}

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full border border-hairline py-2.5 text-xs font-medium uppercase tracking-wider text-ink hover:border-ink transition-colors"
        >
          Limpiar filtros ({activeFilterCount})
        </button>
      )}
    </div>
  );

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 sm:py-14">
      {/* Breadcrumb solo en escritorio */}
      <nav aria-label="Ruta de navegación" className="hidden sm:block text-xs text-muted mb-5">
        <ol className="flex items-center gap-2">
          <li>
            <Link to="/" className="hover:text-ink transition-colors">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-ink font-medium">{meta.title}</li>
        </ol>
      </nav>

      {/* Cabecera visual y limpia */}
      <header className="pb-5 sm:pb-8 border-b border-hairline flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-5xl text-ink leading-tight">
              {meta.title}
            </h1>
            <p className="hidden sm:block mt-2 text-sm text-muted max-w-[52ch]">
              {meta.description}
            </p>
          </div>

          {/* Barra de orden y trigger de filtros en móvil */}
          <div className="flex items-center justify-between md:justify-end gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 border border-hairline px-3.5 py-2 text-xs font-medium uppercase tracking-wider text-ink hover:border-ink"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="sr-only sm:not-sr-only text-xs text-muted whitespace-nowrap">
                Ordenar:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink"
              >
                <option value="novedad">Más recientes</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
                <option value="descuento">Mayor descuento</option>
              </select>
            </div>
          </div>
        </div>

        {/* Accesos rápidos de subcategoría con fondo deslizante spring */}
        {availableSubcategories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
            {(['todas', ...availableSubcategories] as const).map((sub) => {
              const active = selectedSubcategory === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubcategory(sub)}
                  className={`relative shrink-0 px-3.5 py-1.5 text-xs font-medium capitalize border transition-colors ${
                    active
                      ? 'border-transparent text-ivory dark:text-obsidian'
                      : 'border-hairline text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="category-sub-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 -z-10 bg-obsidian dark:bg-ivory"
                      aria-hidden="true"
                    />
                  )}
                  {sub === 'todas' ? 'Todos' : sub}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Contenido principal: Sidebar de filtros + Grilla 2/4 columnas */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 pr-4">
          {renderFilterControls()}
        </aside>

        <div className="lg:col-span-9 xl:col-span-10">
          <div className="mb-6 flex items-center justify-between text-xs text-muted">
            <p className="tabular-nums">
              Mostrando {displayedProducts.length} de {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'producto' : 'productos'}
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-accent hover:underline"
              >
                Restablecer filtros
              </button>
            )}
          </div>

          {isLoadingProducts ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="animate-pulse space-y-3">
                  <div className="aspect-[2/3] bg-surface" />
                  <div className="h-3 w-1/2 bg-surface" />
                  <div className="h-5 w-4/5 bg-surface" />
                  <div className="h-4 w-1/3 bg-surface" />
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-20 text-center border border-hairline px-6">
              <p className="font-serif text-3xl text-ink">
                No encontramos productos con esos filtros
              </p>
              <p className="mt-2 text-sm text-muted max-w-[44ch] mx-auto">
                Prueba ampliando el rango de precio o quitando alguno de los filtros seleccionados.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-6 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-accent hover:text-white transition-colors"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
                {displayedProducts.map((product, idx) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 36, scale: 0.985 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{
                      delay: (idx % 2 === 0 ? 0 : 0.06),
                      duration: 0.54,
                      ease: EDITORIAL_EASE,
                    }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="mt-12 text-center">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="border border-ink px-8 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink hover:bg-obsidian hover:text-ivory dark:hover:bg-ivory dark:hover:text-obsidian transition-colors"
                  >
                    Ver más productos ({filteredProducts.length - visibleCount} restantes)
                  </motion.button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Bottom Sheet nativo animado de filtros en móvil */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex items-end justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="Filtros de catálogo"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/55 backdrop-blur-[3px]"
              onClick={() => setMobileFiltersOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_SHEET}
              className="relative z-10 flex max-h-[85dvh] w-full flex-col bg-canvas text-ink rounded-t-2xl border-t border-hairline overflow-hidden pb-safe shadow-2xl"
            >
              <div className="pt-2.5 pb-1 flex justify-center">
                <div className="h-1 w-10 rounded-full bg-hairline" aria-hidden="true" />
              </div>
              <div className="flex items-center justify-between px-6 py-3.5 border-b border-hairline">
                <h2 className="font-serif text-2xl">Filtros</h2>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Cerrar filtros"
                  className="inline-flex h-11 w-11 -mr-2 items-center justify-center"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </motion.button>
              </div>
              <div className="flex-1 overflow-y-auto px-6 py-5 overscroll-contain">
                {renderFilterControls()}
              </div>
              <div className="p-4 border-t border-hairline bg-surface/50">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian py-3.5 text-xs font-semibold uppercase tracking-wider"
                >
                  Ver {filteredProducts.length} resultados
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
