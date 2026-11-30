import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { EDITORIAL_EASE, SPRING_SNAPPY } from '../config/motion';
import { formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { EditorialImage } from './EditorialImage';

const SUGGESTIONS = ['Perfume', 'Labial', 'Base sérum', 'Billetera', 'Reloj', 'Cartera'];

export function SearchModal() {
  const { products, isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isSearchOpen, closeSearch]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter((p) => {
      const haystack = [
        p.nombre,
        p.marca,
        p.categoria,
        p.subcategoria,
        p.descripcion,
        ...p.variantes.map((v) => v.nombre),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-20 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Buscar en BELLALY"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="fixed inset-0 bg-black/60 backdrop-blur-[3px]"
            onClick={closeSearch}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={SPRING_SNAPPY}
            className="relative z-10 w-full max-w-2xl bg-canvas text-ink border border-hairline max-h-[82vh] flex flex-col shadow-2xl"
          >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-hairline">
          <Search className="h-5 w-5 text-muted shrink-0" aria-hidden="true" />
          <label htmlFor="store-search-input" className="sr-only">
            Buscar productos
          </label>
          <input
            ref={inputRef}
            id="store-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca maquillaje, perfumes para hombre, carteras o relojes..."
            className="w-full bg-transparent text-sm sm:text-base text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label="Cerrar buscador"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-muted hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Sugerencias rápidas */}
        <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-hairline bg-surface/50 text-xs">
          <span className="text-muted">Búsquedas frecuentes:</span>
          {SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2.5 py-1 border border-hairline bg-canvas text-ink hover:border-ink transition-colors"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto p-5">
          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-serif text-2xl">Sin resultados para «{query}»</p>
              <p className="mt-1.5 text-sm text-muted">
                Prueba con otra palabra clave o explora nuestras categorías principales.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {results.slice(0, 8).map((product) => (
                <Link
                  key={product.id}
                  to={`/producto/${product.slug}`}
                  onClick={closeSearch}
                  className="flex items-center gap-3.5 p-2 hover:bg-surface transition-colors"
                >
                  <div className="w-14 shrink-0">
                    <EditorialImage
                      src={product.imagenes[0]?.url ?? ''}
                      alt={product.imagenes[0]?.alt ?? product.nombre}
                      className="aspect-[2/3]"
                      imgClassName={product.imagenes[0]?.focusClass ?? 'object-center'}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-muted truncate">
                      {product.marca} · <span className="capitalize">{product.categoria}</span>
                    </p>
                    <p className="font-serif text-base text-ink truncate">{product.nombre}</p>
                    <p className="mt-0.5 text-xs font-semibold tabular-nums">
                      {formatPEN(product.precio)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
