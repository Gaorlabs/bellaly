import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Crown,
  ImagePlus,
  Lock,
  MapPin,
  MessageCircle,
  Smartphone,
  Store,
  Truck,
  Upload,
} from 'lucide-react';
import { STORE_CONFIG, formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import {
  CALLAO_DISTRICTS,
  JUNIN_DISTRICTS,
  LIMA_DISTRICTS,
  PERU_DEPARTMENTS,
} from '../data/peruLocations';
import { useSeo } from '../hooks/useSeo';
import { orderService } from '../services/orderService';
import type { CustomerDeliveryInfo } from '../types/store';
import { triggerHaptic } from '../utils/haptics';

type CheckoutStep = 1 | 2;
type DeliveryMethod = 'delivery' | 'pickup';

export function buildWhatsAppOrderUrl(params: {
  orderId: string;
  cliente: CustomerDeliveryInfo;
  items: { nombre: string; variantNombre: string; cantidad: number; subtotal: number }[];
  subtotal: number;
  costoEnvio: number;
  total: number;
  isVipMember?: boolean;
}): string {
  const lines = [
    `Hola ${STORE_CONFIG.brandName}, acabo de realizar mi pago por Yape.`,
    ``,
    `*Pedido:* ${params.orderId}`,
    `*Cliente:* ${params.cliente.nombreCompleto}`,
    params.cliente.dni ? `*DNI:* ${params.cliente.dni}` : null,
    `*Celular:* ${params.cliente.celular}`,
    `*Entrega:* ${params.cliente.direccion}, ${params.cliente.distrito} - ${params.cliente.departamento}`,
    `*Referencia:* ${params.cliente.referencia}`,
    params.isVipMember ? `*Membresía:* ⭐ Socia VIP Activa (Incluye muestra gratis de perfume)` : null,
    ``,
    `*Productos:*`,
    ...params.items.map(
      (item) =>
        `• ${item.cantidad}x ${item.nombre} (${item.variantNombre}) — ${formatPEN(item.subtotal)}`
    ),
    ``,
    `*Subtotal:* ${formatPEN(params.subtotal)}`,
    `*Envío:* ${params.costoEnvio === 0 ? 'Gratis' : formatPEN(params.costoEnvio)}`,
    `*Total pagado con Yape:* ${formatPEN(params.total)}`,
    ``,
    `Adjunto aquí la captura de mi comprobante de pago.`,
  ].filter((line): line is string => line !== null);

  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, showToast, isVipMember } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState<CheckoutStep>(1);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('delivery');
  const [delivery, setDelivery] = useState<CustomerDeliveryInfo>({
    nombreCompleto: '',
    dni: '',
    celular: '',
    departamento: 'Junín',
    distrito: 'El Tambo',
    direccion: '',
    referencia: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerDeliveryInfo, string>>>({});
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Flujo "Ya pagué" con captura de comprobante Yape
  const [showReceiptUpload, setShowReceiptUpload] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useSeo({
    title: 'Finalizar compra',
    description:
      'Completa tus datos de entrega o recojo en El Tambo, Huancayo y paga directamente con Yape en BELLALY.',
  });

  const costoEnvio = useMemo(() => {
    if (deliveryMethod === 'pickup') return 0;
    if (cartSubtotal >= STORE_CONFIG.freeShippingThreshold) return 0;
    if (delivery.departamento === 'Junín') return STORE_CONFIG.shippingHuancayoFee;
    if (delivery.departamento === 'Lima' || delivery.departamento === 'Callao') {
      return STORE_CONFIG.shippingLimaFee;
    }
    return STORE_CONFIG.shippingProvinceFee;
  }, [cartSubtotal, delivery.departamento, deliveryMethod]);

  const totalFinal = cartSubtotal + costoEnvio;

  const districtOptions = useMemo(() => {
    if (delivery.departamento === 'Junín') return JUNIN_DISTRICTS;
    if (delivery.departamento === 'Lima') return LIMA_DISTRICTS;
    if (delivery.departamento === 'Callao') return CALLAO_DISTRICTS;
    return null;
  }, [delivery.departamento]);

  const validateDelivery = (): boolean => {
    const nextErrors: Partial<Record<keyof CustomerDeliveryInfo, string>> = {};
    if (delivery.nombreCompleto.trim().length < 4) {
      nextErrors.nombreCompleto = 'Ingresa tu nombre y apellido completo.';
    }
    if (delivery.dni && delivery.dni.trim() !== '' && !/^\d{8}$/.test(delivery.dni.trim())) {
      nextErrors.dni = 'El DNI debe tener exactamente 8 dígitos.';
    }
    const cleanPhone = delivery.celular.replace(/\s+/g, '');
    if (!/^9\d{8}$/.test(cleanPhone)) {
      nextErrors.celular = 'Ingresa un celular peruano válido de 9 dígitos (ej. 987654321).';
    }

    if (deliveryMethod === 'delivery') {
      if (!delivery.distrito.trim()) {
        nextErrors.distrito = 'Indica tu distrito.';
      }
      if (delivery.direccion.trim().length < 6) {
        nextErrors.direccion = 'Ingresa tu calle/jr., número y departamento/interior.';
      }
      if (delivery.referencia.trim().length < 4) {
        nextErrors.referencia = 'Agrega una referencia breve para ubicar tu dirección.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const getNormalizedDelivery = (): CustomerDeliveryInfo => {
    if (deliveryMethod === 'pickup') {
      return {
        nombreCompleto: delivery.nombreCompleto.trim(),
        dni: delivery.dni?.trim() || undefined,
        celular: delivery.celular.replace(/\s+/g, ''),
        departamento: 'Junín',
        distrito: 'El Tambo (Huancayo)',
        direccion: 'Recojo en tienda: Jr. Santa Isabel 1075',
        referencia: 'Boutique BELLALY — El Tambo, Huancayo',
      };
    }
    return {
      ...delivery,
      nombreCompleto: delivery.nombreCompleto.trim(),
      celular: delivery.celular.replace(/\s+/g, ''),
      dni: delivery.dni?.trim() || undefined,
    };
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateDelivery()) {
      triggerHaptic('light');
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCopyYape = async () => {
    triggerHaptic('light');
    try {
      await navigator.clipboard.writeText(STORE_CONFIG.yape.phoneRaw);
      setCopiedPhone(true);
      showToast('Número de Yape copiado');
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      showToast(`Número Yape: ${STORE_CONFIG.yape.phoneDisplay}`);
    }
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setReceiptError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setReceiptError('Sube una imagen válida (JPG, PNG o captura de pantalla).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setReceiptError('La imagen no debe superar los 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptPreview(reader.result);
        triggerHaptic('light');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmYapeOrder = async (withReceipt: boolean) => {
    if (withReceipt && !receiptPreview) {
      setReceiptError('Por favor sube la captura de tu comprobante Yape antes de confirmar.');
      return;
    }
    setIsSubmitting(true);
    try {
      const orderItems = cart.map((item) => ({
        productId: item.productId,
        nombre: item.nombre,
        variantNombre: item.variantNombre,
        variantHex: item.variantHex,
        cantidad: item.cantidad,
        precioUnitario: item.precio,
        subtotal: item.precio * item.cantidad,
        imagen: item.imagen,
      }));

      const created = await orderService.create({
        cliente: getNormalizedDelivery(),
        items: orderItems,
        subtotal: cartSubtotal,
        costoEnvio,
        total: totalFinal,
        metodoPago: 'yape',
        estado: withReceipt ? 'pago_revision' : 'pendiente_pago',
        comprobanteBase64: receiptPreview ?? undefined,
      });

      triggerHaptic('success');
      clearCart();
      navigate(`/pedido/${created.id}`, {
        state: { justCreated: true, openWhatsAppPrompt: withReceipt, isVipMember },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-serif text-4xl text-ink">Tu carrito está vacío</h1>
        <p className="mt-3 text-sm text-muted">
          Agrega al menos un producto para iniciar tu pedido con Yape.
        </p>
        <Link
          to="/maquillaje"
          className="mt-8 inline-flex bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em]"
        >
          Explorar catálogo
        </Link>
      </div>
    );
  }

  const normalizedSummary = getNormalizedDelivery();

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-8 sm:py-14 pb-16">
      {/* Cabecera de pasos */}
      <div className="pb-6 sm:pb-8 border-b border-hairline flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Compra rápida en Perú
          </p>
          <h1 className="mt-1.5 font-serif text-3xl sm:text-4xl text-ink">
            Finalizar pedido
          </h1>
        </div>

        <ol className="flex items-center gap-4 text-xs" aria-label="Pasos del checkout">
          <li className={`flex items-center gap-2 ${step === 1 ? 'font-semibold text-ink' : 'text-muted'}`}>
            <span
              className={`inline-flex h-6 w-6 items-center justify-center border tabular-nums ${
                step >= 1 ? 'border-ink bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian' : 'border-hairline'
              }`}
            >
              1
            </span>
            <span>Entrega</span>
          </li>
          <span className="h-px w-6 bg-hairline" aria-hidden="true" />
          <li className={`flex items-center gap-2 ${step === 2 ? 'font-semibold text-ink' : 'text-muted'}`}>
            <span
              className={`inline-flex h-6 w-6 items-center justify-center border tabular-nums ${
                step === 2 ? 'border-ink bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian' : 'border-hairline'
              }`}
            >
              2
            </span>
            <span>Pago con Yape</span>
          </li>
        </ol>
      </div>

      <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Columna izquierda: Pasos 1 y 2 */}
        <div className="lg:col-span-7">
          {step === 1 ? (
            <form onSubmit={handleStep1Submit} noValidate className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl text-ink">1. Modalidad y datos de entrega</h2>
                <p className="mt-1 text-xs text-muted">
                  Elige delivery a tu dirección o recojo gratis en nuestra boutique de El Tambo, Huancayo.
                </p>
              </div>

              {/* Selector nativo: Delivery vs Recojo en Tienda */}
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Modalidad de entrega">
                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryMethod === 'delivery'}
                  onClick={() => {
                    triggerHaptic('light');
                    setDeliveryMethod('delivery');
                    setErrors({});
                  }}
                  className={`flex flex-col items-start gap-1.5 border p-4 text-left transition-colors ${
                    deliveryMethod === 'delivery'
                      ? 'border-ink bg-surface text-ink'
                      : 'border-hairline text-muted hover:border-ink/40'
                  }`}
                >
                  <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink">
                    Delivery
                  </span>
                  <span className="text-[11px] text-muted">
                    Huancayo, Lima y todo el Perú
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={deliveryMethod === 'pickup'}
                  onClick={() => {
                    triggerHaptic('light');
                    setDeliveryMethod('pickup');
                    setErrors({});
                  }}
                  className={`flex flex-col items-start gap-1.5 border p-4 text-left transition-colors ${
                    deliveryMethod === 'pickup'
                      ? 'border-ink bg-surface text-ink'
                      : 'border-hairline text-muted hover:border-ink/40'
                  }`}
                >
                  <Store className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink">
                    Recojo en tienda · Gratis
                  </span>
                  <span className="text-[11px] text-muted">
                    Jr. Santa Isabel 1075, El Tambo
                  </span>
                </button>
              </div>

              {deliveryMethod === 'pickup' && (
                <div className="border border-hairline bg-surface/60 p-4 flex items-start gap-3 text-xs text-muted">
                  <MapPin className="h-4 w-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">{STORE_CONFIG.stores[0].name}</p>
                    <p className="mt-0.5">{STORE_CONFIG.stores[0].address}</p>
                    <p className="mt-0.5">{STORE_CONFIG.stores[0].hours}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-nombre" className="block text-xs font-medium text-ink mb-1.5">
                    Nombre completo *
                  </label>
                  <input
                    id="chk-nombre"
                    type="text"
                    autoComplete="name"
                    value={delivery.nombreCompleto}
                    onChange={(e) =>
                      setDelivery((d) => ({ ...d, nombreCompleto: e.target.value }))
                    }
                    aria-invalid={Boolean(errors.nombreCompleto)}
                    placeholder="Ej. María Fernanda Torres"
                    className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink placeholder:text-muted/60"
                  />
                  {errors.nombreCompleto && (
                    <p className="mt-1 text-xs text-sale flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.nombreCompleto}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="chk-dni" className="block text-xs font-medium text-ink mb-1.5">
                    DNI <span className="text-muted font-normal">(opcional)</span>
                  </label>
                  <input
                    id="chk-dni"
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    value={delivery.dni ?? ''}
                    onChange={(e) =>
                      setDelivery((d) => ({ ...d, dni: e.target.value.replace(/\D/g, '') }))
                    }
                    aria-invalid={Boolean(errors.dni)}
                    placeholder="8 dígitos"
                    className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink tabular-nums placeholder:text-muted/60"
                  />
                  {errors.dni && (
                    <p className="mt-1 text-xs text-sale">{errors.dni}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="chk-celular" className="block text-xs font-medium text-ink mb-1.5">
                    Celular (WhatsApp) *
                  </label>
                  <input
                    id="chk-celular"
                    type="tel"
                    inputMode="numeric"
                    maxLength={9}
                    autoComplete="tel"
                    value={delivery.celular}
                    onChange={(e) =>
                      setDelivery((d) => ({ ...d, celular: e.target.value.replace(/\D/g, '') }))
                    }
                    aria-invalid={Boolean(errors.celular)}
                    placeholder="987654321"
                    className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink tabular-nums placeholder:text-muted/60"
                  />
                  {errors.celular && (
                    <p className="mt-1 text-xs text-sale">{errors.celular}</p>
                  )}
                </div>

                {deliveryMethod === 'delivery' && (
                  <>
                    <div>
                      <label htmlFor="chk-depto" className="block text-xs font-medium text-ink mb-1.5">
                        Departamento *
                      </label>
                      <select
                        id="chk-depto"
                        value={delivery.departamento}
                        onChange={(e) => {
                          const nextDep = e.target.value;
                          setDelivery((d) => ({
                            ...d,
                            departamento: nextDep,
                            distrito:
                              nextDep === 'Junín'
                                ? JUNIN_DISTRICTS[0]
                                : nextDep === 'Lima'
                                  ? LIMA_DISTRICTS[0]
                                  : nextDep === 'Callao'
                                    ? CALLAO_DISTRICTS[0]
                                    : '',
                          }));
                        }}
                        className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink"
                      >
                        {PERU_DEPARTMENTS.map((dep) => (
                          <option key={dep} value={dep}>
                            {dep}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="chk-distrito" className="block text-xs font-medium text-ink mb-1.5">
                        Distrito *
                      </label>
                      {districtOptions ? (
                        <select
                          id="chk-distrito"
                          value={delivery.distrito}
                          onChange={(e) =>
                            setDelivery((d) => ({ ...d, distrito: e.target.value }))
                          }
                          className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink"
                        >
                          {districtOptions.map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="chk-distrito"
                          type="text"
                          value={delivery.distrito}
                          onChange={(e) =>
                            setDelivery((d) => ({ ...d, distrito: e.target.value }))
                          }
                          aria-invalid={Boolean(errors.distrito)}
                          placeholder="Ej. Yanahuara, Wanchaq, Trujillo"
                          className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink placeholder:text-muted/60"
                        />
                      )}
                      {errors.distrito && (
                        <p className="mt-1 text-xs text-sale">{errors.distrito}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="chk-direccion" className="block text-xs font-medium text-ink mb-1.5">
                        Dirección exacta *
                      </label>
                      <input
                        id="chk-direccion"
                        type="text"
                        autoComplete="street-address"
                        value={delivery.direccion}
                        onChange={(e) =>
                          setDelivery((d) => ({ ...d, direccion: e.target.value }))
                        }
                        aria-invalid={Boolean(errors.direccion)}
                        placeholder="Jr. / Av. / Calle, número, dpto o interior"
                        className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink placeholder:text-muted/60"
                      />
                      {errors.direccion && (
                        <p className="mt-1 text-xs text-sale">{errors.direccion}</p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="chk-referencia" className="block text-xs font-medium text-ink mb-1.5">
                        Referencia *
                      </label>
                      <input
                        id="chk-referencia"
                        type="text"
                        value={delivery.referencia}
                        onChange={(e) =>
                          setDelivery((d) => ({ ...d, referencia: e.target.value }))
                        }
                        aria-invalid={Boolean(errors.referencia)}
                        placeholder="Ej. A una cuadra del parque, edificio fachada crema"
                        className="w-full border border-hairline bg-elevated px-4 py-3 text-base sm:text-sm text-ink placeholder:text-muted/60"
                      />
                      {errors.referencia && (
                        <p className="mt-1 text-xs text-sale">{errors.referencia}</p>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-10 py-4 sm:py-3.5 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-accent hover:text-white active:scale-[0.98] transition-all"
                >
                  Continuar al pago con Yape
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-ink">
                    2. Paga con Yape
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Escanea el QR o yapea al número indicado por el monto exacto.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Editar entrega</span>
                </button>
              </div>

              {/* Resumen compacto de entrega confirmada */}
              <div className="border border-hairline bg-surface/60 p-4 text-xs text-muted flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-ink">{normalizedSummary.nombreCompleto}</span> ·{' '}
                  {normalizedSummary.celular}
                  <p className="mt-0.5">
                    {normalizedSummary.direccion}, {normalizedSummary.distrito}
                  </p>
                </div>
                <span className="text-ink font-medium tabular-nums shrink-0">
                  Envío: {costoEnvio === 0 ? 'Gratis' : formatPEN(costoEnvio)}
                </span>
              </div>

              {/* Tarjeta principal de Yape */}
              <div className="border border-ink/25 bg-elevated p-5 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center bg-[#742284] text-white text-xs font-bold">
                      Y
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">Pago directo con Yape</p>
                      <p className="text-[11px] text-muted">Sin comisiones adicionales</p>
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-[11px] uppercase tracking-wider text-muted">
                      Monto exacto
                    </p>
                    <p className="text-2xl font-bold text-ink">
                      {formatPEN(totalFinal)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  {/* QR desde /public/yape-qr.png */}
                  <div className="sm:col-span-5 flex flex-col items-center">
                    <div className="border border-hairline bg-white p-3 w-48 h-48 flex items-center justify-center">
                      <img
                        src={STORE_CONFIG.yape.qrImagePath}
                        alt={`Código QR de Yape para ${STORE_CONFIG.yape.holderName}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-muted text-center">
                      Escanea desde tu app Yape
                    </p>
                  </div>

                  {/* Datos del titular y número */}
                  <div className="sm:col-span-7 space-y-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted">
                        Número de Yape
                      </p>
                      <div className="mt-1 flex items-center gap-3">
                        <span className="font-serif text-3xl text-ink tabular-nums tracking-wide">
                          {STORE_CONFIG.yape.phoneDisplay}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyYape()}
                          className="inline-flex items-center gap-1.5 border border-hairline px-3.5 py-2 text-xs font-medium text-ink hover:border-ink active:scale-95 transition-all"
                        >
                          {copiedPhone ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted">
                        Titular de la cuenta
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {STORE_CONFIG.yape.holderName}
                      </p>
                    </div>

                    <ol className="space-y-1.5 text-xs text-muted pt-1">
                      <li>1. Yapea el monto exacto de <strong className="text-ink">{formatPEN(totalFinal)}</strong>.</li>
                      <li>2. Toma captura de pantalla a tu constancia.</li>
                      <li>3. Presiona <strong className="text-ink">“Ya pagué”</strong> para subirla y enviar tu pedido por WhatsApp.</li>
                    </ol>
                  </div>
                </div>

                {/* Botón "Ya pagué" -> despliega carga de comprobante con preview */}
                {!showReceiptUpload ? (
                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setShowReceiptUpload(true);
                      }}
                      className="flex-1 bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian py-4 sm:py-3.5 px-6 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-accent hover:text-white active:scale-[0.98] transition-all"
                    >
                      Ya pagué
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleConfirmYapeOrder(false)}
                      className="border border-hairline px-5 py-3.5 text-xs font-medium text-muted hover:text-ink hover:border-ink transition-colors"
                    >
                      Guardar como pendiente de pago
                    </button>
                  </div>
                ) : (
                  <div className="pt-5 border-t border-hairline space-y-4">
                    <div>
                      <h3 className="font-serif text-xl text-ink">
                        Sube la captura de tu comprobante Yape
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        Al confirmar, registraremos tu pedido en revisión y te daremos el botón directo a WhatsApp con el mensaje ya redactado.
                      </p>
                    </div>

                    <label
                      htmlFor="yape-receipt-input"
                      className="flex flex-col items-center justify-center border border-dashed border-ink/35 bg-surface/50 p-6 cursor-pointer hover:border-accent transition-colors text-center"
                    >
                      {receiptPreview ? (
                        <div className="space-y-3">
                          <img
                            src={receiptPreview}
                            alt="Vista previa del comprobante Yape"
                            className="max-h-56 mx-auto border border-hairline object-contain bg-white"
                          />
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            Cambiar imagen del comprobante
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2 py-3">
                          <ImagePlus className="h-8 w-8 text-muted mx-auto" aria-hidden="true" />
                          <p className="text-sm font-medium text-ink">
                            Toca aquí para adjuntar tu captura de Yape
                          </p>
                          <p className="text-xs text-muted">JPG o PNG · Máx. 5 MB</p>
                        </div>
                      )}
                      <input
                        id="yape-receipt-input"
                        type="file"
                        accept="image/*"
                        onChange={handleReceiptChange}
                        className="sr-only"
                      />
                    </label>

                    {receiptError && (
                      <p className="text-xs text-sale flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {receiptError}
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleConfirmYapeOrder(true)}
                      className="w-full inline-flex items-center justify-center gap-2.5 bg-accent text-accent-ink py-4 px-6 text-xs font-semibold uppercase tracking-[0.14em] hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {isSubmitting
                          ? 'Registrando tu pedido...'
                          : 'Confirmar pago y continuar a WhatsApp'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/*
               * =====================================================================
               * TODO (Pagos futuros en Perú — Plin y Tarjetas con Culqi / Niubiz):
               * 1. Plin: Agregar QR/número Plin o interoperabilidad Yape-Plin.
               * 2. Culqi (https://docs.culqi.com) o Niubiz:
               *    - Tokenizar tarjeta en cliente con clave pública (`VITE_CULQI_PUBLIC_KEY`).
               *    - Cobrar en backend (`/api/payments/culqi-charge`) con `CULQI_SECRET_KEY`.
               *    - Marcar pedido como `'confirmado'` tras respuesta exitosa.
               * =====================================================================
               */}
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.14em] text-muted">
                  Otros medios de pago (próximamente)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 opacity-65">
                  <div className="flex items-center justify-between border border-hairline p-4">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-4 w-4 text-muted" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-ink">Plin</p>
                        <p className="text-[11px] text-muted">Interoperabilidad activa vía QR</p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-muted">
                      Pronto
                    </span>
                  </div>

                  <div className="flex items-center justify-between border border-hairline p-4">
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-4 w-4 text-muted" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-ink">Tarjeta Visa / Mastercard</p>
                        <p className="text-[11px] text-muted">Integración Culqi / Niubiz</p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-muted">
                      Pronto
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Columna derecha: Resumen de pedido sticky */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 border border-hairline bg-surface/50 p-5 sm:p-8 space-y-6">
          <h2 className="font-serif text-2xl text-ink pb-4 border-b border-hairline">
            Resumen del pedido
          </h2>

          <ul className="divide-y divide-hairline max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <li
                key={`${item.productId}-${item.variantId}`}
                className="flex items-center justify-between gap-3 py-3.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-medium text-ink truncate">
                    {item.cantidad} × {item.nombre}
                  </p>
                  <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: item.variantHex }}
                      aria-hidden="true"
                    />
                    {item.variantNombre}
                  </p>
                </div>
                <span className="font-medium text-ink tabular-nums shrink-0">
                  {formatPEN(item.precio * item.cantidad)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5 pt-4 border-t border-hairline text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums text-ink">{formatPEN(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>
                {deliveryMethod === 'pickup'
                  ? 'Recojo en tienda (El Tambo)'
                  : `Envío (${delivery.departamento})`}
              </span>
              <span className="tabular-nums text-ink">
                {costoEnvio === 0 ? 'Gratis' : formatPEN(costoEnvio)}
              </span>
            </div>
            {isVipMember && (
              <div className="flex justify-between text-xs text-[#B03264] dark:text-[#F4D99B] font-medium pt-0.5">
                <span className="flex items-center gap-1.5">
                  <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                  Beneficio Socia VIP:
                </span>
                <span>Muestra de perfume gratis</span>
              </div>
            )}
            <div className="flex justify-between pt-3 border-t border-hairline text-base font-semibold text-ink">
              <span>Total a pagar</span>
              <span className="tabular-nums text-lg">{formatPEN(totalFinal)}</span>
            </div>
          </div>

          {isVipMember && (
            <div className="rounded-lg bg-gradient-to-r from-[#261324] to-[#120d13] p-3 border border-[#D4AF37]/35 text-xs text-white space-y-1">
              <div className="flex items-center gap-1.5 text-[#F4D99B] font-semibold">
                <Crown className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                <span>Pase de Socia VIP Activo</span>
              </div>
              <p className="text-[11px] text-white/70">
                12% OFF aplicado en tus productos + muestra de perfume importado gratis en este pedido.
              </p>
            </div>
          )}

          <p className="flex items-center gap-2 text-[11px] text-muted pt-1">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Tus datos se usan exclusivamente para coordinar tu entrega o recojo.</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
