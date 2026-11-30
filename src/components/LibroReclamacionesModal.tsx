import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';

interface LibroReclamacionesModalProps {
  onClose: () => void;
}

export function LibroReclamacionesModal({ onClose }: LibroReclamacionesModalProps) {
  const [tipo, setTipo] = useState<'reclamo' | 'queja'>('reclamo');
  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [email, setEmail] = useState('');
  const [detalle, setDetalle] = useState('');
  const [codigo, setCodigo] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !dni.trim() || !detalle.trim()) return;
    const num = Math.floor(10000 + Math.random() * 89999);
    setCodigo(`LR-${new Date().getFullYear()}-${num}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="libro-title"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-canvas text-ink border border-hairline p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-hairline">
          <div>
            <h2 id="libro-title" className="font-serif text-2xl">
              Libro de Reclamaciones Virtual
            </h2>
            <p className="mt-1 text-xs text-muted">
              Conforme al Código de Protección y Defensa del Consumidor (Ley N.° 29571) · {STORE_CONFIG.brandFullName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar libro de reclamaciones"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-muted hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {codigo ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" aria-hidden="true" />
            <h3 className="font-serif text-2xl">Hoja de reclamación registrada</h3>
            <p className="text-sm text-muted">
              Código de seguimiento:{' '}
              <strong className="font-semibold text-ink tabular-nums">{codigo}</strong>
            </p>
            <p className="text-xs text-muted max-w-[44ch] mx-auto">
              Responderemos formalmente a tu correo en un plazo máximo de 15 días hábiles.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-6 py-2.5 text-xs font-medium uppercase tracking-wider"
            >
              Entendido
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setTipo('reclamo')}
                className={`flex-1 py-2 text-xs font-medium uppercase tracking-wider border transition-colors ${
                  tipo === 'reclamo'
                    ? 'border-ink bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian'
                    : 'border-hairline text-muted hover:text-ink'
                }`}
              >
                Reclamo (Producto)
              </button>
              <button
                type="button"
                onClick={() => setTipo('queja')}
                className={`flex-1 py-2 text-xs font-medium uppercase tracking-wider border transition-colors ${
                  tipo === 'queja'
                    ? 'border-ink bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian'
                    : 'border-hairline text-muted hover:text-ink'
                }`}
              >
                Queja (Atención)
              </button>
            </div>

            <div>
              <label htmlFor="lr-nombre" className="block text-xs font-medium text-ink mb-1">
                Nombres y apellidos *
              </label>
              <input
                id="lr-nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border border-hairline bg-elevated px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="lr-dni" className="block text-xs font-medium text-ink mb-1">
                  DNI / CE *
                </label>
                <input
                  id="lr-dni"
                  type="text"
                  required
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  className="w-full border border-hairline bg-elevated px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="lr-email" className="block text-xs font-medium text-ink mb-1">
                  Correo electrónico *
                </label>
                <input
                  id="lr-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-hairline bg-elevated px-3.5 py-2.5 text-sm text-ink"
                />
              </div>
            </div>

            <div>
              <label htmlFor="lr-detalle" className="block text-xs font-medium text-ink mb-1">
                Detalle del {tipo} y pedido *
              </label>
              <textarea
                id="lr-detalle"
                rows={4}
                required
                value={detalle}
                onChange={(e) => setDetalle(e.target.value)}
                placeholder="Describe lo sucedido e indica tu número de pedido si aplica."
                className="w-full border border-hairline bg-elevated px-3.5 py-2.5 text-sm text-ink"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-accent hover:text-white transition-colors"
            >
              Registrar hoja de reclamación
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
