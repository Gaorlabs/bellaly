import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Gift,
  MessageCircle,
  Package,
  Truck,
} from 'lucide-react';
import { ORDER_STATUS_META, STORE_CONFIG, formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../hooks/useSeo';
import { orderService } from '../services/orderService';
import type { Order, OrderStatus } from '../types/store';
import { buildWhatsAppOrderUrl } from './CheckoutPage';

const STATUS_SEQUENCE: OrderStatus[] = [
  'pendiente_pago',
  'pago_revision',
  'confirmado',
  'enviado',
];

function StatusIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'pendiente_pago':
      return <Clock className="h-5 w-5" aria-hidden="true" />;
    case 'pago_revision':
      return <CheckCircle2 className="h-5 w-5" aria-hidden="true" />;
    case 'confirmado':
      return <Package className="h-5 w-5" aria-hidden="true" />;
    case 'enviado':
      return <Truck className="h-5 w-5" aria-hidden="true" />;
  }
}

export function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { isVipMember } = useStore();
  const location = useLocation();
  const isVip = Boolean((location.state as { isVipMember?: boolean } | null)?.isVipMember || isVipMember);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useSeo({
    title: id ? `Pedido ${id}` : 'Mi pedido',
    description: 'Consulta el resumen, estado y confirmación por WhatsApp de tu pedido en BELLALY Perú.',
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      if (!id) {
        setLoading(false);
        return;
      }
      const found = await orderService.getById(id);
      if (active) {
        setOrder(found);
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 animate-pulse space-y-4">
        <div className="h-8 w-64 bg-surface" />
        <div className="h-40 w-full bg-surface" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-ink">No encontramos ese pedido</h1>
        <p className="mt-3 text-sm text-muted">
          Verifica el código de pedido o escríbenos por WhatsApp si necesitas ayuda.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-7 py-3 text-xs font-semibold uppercase tracking-wider"
        >
          Volver al inicio
        </Link>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.estado];
  const currentStepIndex = STATUS_SEQUENCE.indexOf(order.estado);

  const whatsappUrl = buildWhatsAppOrderUrl({
    orderId: order.id,
    cliente: order.cliente,
    items: order.items,
    subtotal: order.subtotal,
    costoEnvio: order.costoEnvio,
    total: order.total,
    isVipMember: isVip,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-8 py-12 sm:py-16 space-y-10">
      {/* Cabecera de confirmación */}
      <header className="border-b border-hairline pb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] ${statusMeta.toneClass}`}>
            <StatusIcon status={order.estado} />
            <span>{statusMeta.label}</span>
          </div>

          {isVip && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#1a131b] border border-[#D4AF37]/50 text-[#F4D99B] text-xs font-semibold uppercase tracking-wider">
              <Crown className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
              Socia VIP · Muestra de perfume incluida
            </span>
          )}
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">
          Gracias por tu pedido, {order.cliente.nombreCompleto.split(' ')[0]}
        </h1>

        <p className="text-sm text-muted max-w-[60ch]">
          Número de pedido:{' '}
          <strong className="font-semibold text-ink tabular-nums">{order.id}</strong> ·{' '}
          {statusMeta.description}
        </p>

        {/* CTA principal: abrir WhatsApp con el pedido ya redactado */}
        <div className="pt-2 flex flex-wrap items-center gap-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 bg-[#1F7A4C] text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] hover:opacity-95 transition-opacity"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Enviar comprobante y pedido por WhatsApp</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
          </a>

          <Link
            to="/"
            className="border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-wider text-ink hover:border-ink transition-colors"
          >
            Seguir comprando
          </Link>
        </div>
      </header>

      {/* Línea de estados del pedido */}
      <section aria-label="Estado del pedido">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STATUS_SEQUENCE.map((st, idx) => {
            const meta = ORDER_STATUS_META[st];
            const completed = idx <= currentStepIndex;
            return (
              <li
                key={st}
                className={`border p-4 transition-colors ${
                  completed
                    ? 'border-ink bg-surface/70 text-ink'
                    : 'border-hairline text-muted'
                }`}
              >
                <span className="text-[11px] tabular-nums opacity-70">0{idx + 1}</span>
                <p className="mt-1 text-xs font-semibold">{meta.label}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Detalle de productos y datos de entrega */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-7 border border-hairline p-6 space-y-5">
          <h2 className="font-serif text-2xl text-ink">Detalle de productos</h2>
          <ul className="divide-y divide-hairline">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId}-${idx}`}
                className="py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">
                    {item.cantidad} × {item.nombre}
                  </p>
                  <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.variantHex }}
                      aria-hidden="true"
                    />
                    {item.variantNombre}
                  </p>
                </div>
                <span className="font-semibold tabular-nums">
                  {formatPEN(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-hairline pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums text-ink">{formatPEN(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Envío</span>
              <span className="tabular-nums text-ink">
                {order.costoEnvio === 0 ? 'Gratis' : formatPEN(order.costoEnvio)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-hairline text-base font-semibold text-ink">
              <span>Total</span>
              <span className="tabular-nums">{formatPEN(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 space-y-6">
          <div className="border border-hairline p-6 space-y-3 text-sm">
            <h2 className="font-serif text-2xl text-ink">Datos de entrega</h2>
            <div className="space-y-1 text-muted">
              <p className="font-medium text-ink">{order.cliente.nombreCompleto}</p>
              {order.cliente.dni && <p>DNI: {order.cliente.dni}</p>}
              <p>Celular: {order.cliente.celular}</p>
              <p>
                {order.cliente.direccion}, {order.cliente.distrito} —{' '}
                {order.cliente.departamento}
              </p>
              <p className="text-xs">Ref.: {order.cliente.referencia}</p>
            </div>
            <p className="pt-2 border-t border-hairline text-xs text-muted">
              Método de pago: <strong className="text-ink uppercase">{order.metodoPago}</strong> · Titular {STORE_CONFIG.yape.holderName}
            </p>
          </div>

          {order.comprobanteBase64 && (
            <div className="border border-hairline p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink">
                Comprobante adjuntado
              </p>
              <img
                src={order.comprobanteBase64}
                alt="Comprobante de pago Yape adjuntado"
                className="max-h-56 w-full object-contain bg-surface border border-hairline"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
