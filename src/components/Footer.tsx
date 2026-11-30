import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, ShieldCheck } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { LibroReclamacionesModal } from './LibroReclamacionesModal';
import { PWAInstallButton } from './PWAInstallButton';

export function Footer() {
  const [libroOpen, setLibroOpen] = useState(false);

  return (
    <>
      <footer className="bg-obsidian text-ivory border-t border-white/10 pb-16 md:pb-0">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14 sm:py-18">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Marca y manifiesto */}
            <div className="space-y-4">
              <Link
                to="/"
                className="flex flex-col items-start leading-none group"
              >
                <span className="font-serif text-2xl tracking-[0.18em] text-ivory group-hover:text-white transition-colors">
                  {STORE_CONFIG.brandName}
                </span>
                <span className="text-[9px] font-sans font-light tracking-[0.34em] uppercase text-[#E5C378]/90 mt-1 pl-[0.12em]">
                  Boutique
                </span>
              </Link>
              <p className="text-sm leading-relaxed text-ivory/70 max-w-[34ch]">
                Boutique peruana de maquillaje, perfumes para hombre, marroquinería y accesorios. Visítanos en El Tambo, Huancayo o compra con envío a todo el Perú.
              </p>
              <div className="flex items-center gap-5 pt-1 text-xs tracking-wide text-ivory/80">
                <a
                  href={STORE_CONFIG.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  Instagram {STORE_CONFIG.social.instagramHandle}
                </a>
                <a
                  href={STORE_CONFIG.social.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  TikTok
                </a>
              </div>
            </div>

            {/* Tienda física */}
            <div>
              <h2 className="font-serif text-lg tracking-wide text-ivory mb-4">
                Nuestra Boutique
              </h2>
              <ul className="space-y-4 text-sm text-ivory/75">
                {STORE_CONFIG.stores.map((store) => (
                  <li key={store.name} className="space-y-1">
                    <p className="font-medium text-ivory flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-ivory/60 shrink-0" aria-hidden="true" />
                      {store.name}
                    </p>
                    <p className="text-xs text-ivory/80 pl-5">{store.address}</p>
                    <p className="text-xs text-ivory/55 pl-5">{store.city}</p>
                    <p className="text-xs text-ivory/55 pl-5">{store.hours}</p>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.mapsQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs text-[#E89BA5] hover:text-white underline underline-offset-4 pl-5 pt-1"
                    >
                      Cómo llegar en Google Maps
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categorías y ayuda */}
            <div>
              <h2 className="font-serif text-lg tracking-wide text-ivory mb-4">
                Boutique
              </h2>
              <ul className="space-y-2.5 text-sm text-ivory/75">
                <li>
                  <Link to="/maquillaje" className="hover:text-white transition-colors">
                    Maquillaje
                  </Link>
                </li>
                <li>
                  <Link to="/mujer" className="hover:text-white transition-colors">
                    Mujer
                  </Link>
                </li>
                <li>
                  <Link to="/hombre" className="hover:text-white transition-colors">
                    Hombre
                  </Link>
                </li>
                <li>
                  <Link to="/novedades" className="hover:text-white transition-colors">
                    Novedades
                  </Link>
                </li>
                <li>
                  <Link to="/ofertas" className="hover:text-white transition-colors">
                    Selección en Oferta
                  </Link>
                </li>
                <li className="pt-2">
                  <Link to="/admin" className="text-xs text-ivory/50 hover:text-ivory transition-colors">
                    Acceso Administración
                  </Link>
                </li>
              </ul>
            </div>

            {/* Medios de pago y Libro de Reclamaciones */}
            <div className="space-y-5">
              <div>
                <h2 className="font-serif text-lg tracking-wide text-ivory mb-3">
                  Medios de Pago
                </h2>
                <p className="text-xs leading-relaxed text-ivory/70">
                  <strong className="text-ivory font-medium">Yape directo</strong> · Validación inmediata por WhatsApp.
                </p>
                <p className="mt-1.5 text-xs text-ivory/50">
                  Próximamente: Plin y tarjetas Visa / Mastercard (Culqi).
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-ivory/65">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-ivory/75" aria-hidden="true" />
                  <span>Cambios y devoluciones garantizados en 7 días</span>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setLibroOpen(true)}
                  className="inline-flex items-center gap-2.5 border border-white/25 px-4 py-2.5 text-xs font-medium tracking-wide text-ivory hover:bg-white/10 transition-colors"
                >
                  <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Libro de Reclamaciones</span>
                </button>
                <PWAInstallButton variant="footer" />
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ivory/50">
            <p>
              © {new Date().getFullYear()} {STORE_CONFIG.brandFullName}. Todos los derechos reservados.
            </p>
            <p>Jr. Santa Isabel 1075, El Tambo, Huancayo · {STORE_CONFIG.contactEmail}</p>
          </div>
        </div>
      </footer>

      {libroOpen && <LibroReclamacionesModal onClose={() => setLibroOpen(false)} />}
    </>
  );
}
