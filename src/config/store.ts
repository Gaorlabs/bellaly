/**
 * Configuración central de BELLALY Perú.
 * Reemplaza aquí teléfonos, titular de Yape, QR y clave admin antes de publicar.
 */
export const STORE_CONFIG = {
  brandName: 'BELLALY',
  brandFullName: 'BELLALY Boutique · Perú',
  subName: 'Boutique',
  tagline: 'Maquillaje, Perfumes, Accesorios y Marroquinería',
  currencySymbol: 'S/',
  locale: 'es-PE',

  // Reglas de envío en Perú (Huancayo local, Lima y provincias)
  freeShippingThreshold: 150,
  shippingHuancayoFee: 8,
  shippingLimaFee: 12,
  shippingProvinceFee: 15,

  // Configuración de pago con Yape (REEMPLAZAR ANTES DE PRODUCCIÓN)
  yape: {
    phoneDisplay: '999 999 999',
    phoneRaw: '999999999',
    holderName: 'Bellaly Boutique S.A.C.', // Reemplazar por [NOMBRE DEL TITULAR]
    qrImagePath: '/yape-qr.png', // Reemplazar archivo en /public/yape-qr.png
  },

  // WhatsApp de pedidos (REEMPLAZAR ANTES DE PRODUCCIÓN, formato 51 + 9 dígitos)
  whatsappNumber: '51999999999',
  contactEmail: 'hola@bellaly.pe',

  // Redes sociales y Comunidad
  social: {
    instagramHandle: '@bellaly.peru',
    instagramUrl: 'https://instagram.com',
    tiktokHandle: '@bellaly.peru',
    tiktokUrl: 'https://tiktok.com',
  },

  // Club de Socios VIP / Grupo de WhatsApp oficial
  vipClub: {
    secretCode: 'BELLALY-VIP',
    whatsappGroupUrl: 'https://chat.whatsapp.com/invite/BELLALY-VIP-HUANCAYO', // Enlace del grupo de WhatsApp
    discountPercentage: 12,
    freeGiftDescription: 'Muestra exclusiva de perfume en cada pedido',
  },

  // Tienda física principal en Huancayo
  stores: [
    {
      name: 'Boutique BELLALY — El Tambo',
      address: 'Jr. Santa Isabel 1075, El Tambo, Huancayo',
      city: 'Huancayo, Junín · Perú',
      hours: 'Lun a Sáb · 9:30 a.m. – 8:30 p.m.',
      mapsQuery: 'Jr. Santa Isabel 1075, El Tambo, Huancayo, Peru',
    },
  ],

  // Clave simple del panel /admin para pruebas (reemplazar con Supabase Auth en producción)
  adminDemoPasscode: 'bellaly2026',
} as const;

export function formatPEN(amount: number): string {
  return `${STORE_CONFIG.currencySymbol} ${amount.toFixed(2)}`;
}

export const ORDER_STATUS_META = {
  pendiente_pago: {
    label: 'Pendiente de pago',
    description: 'Esperando confirmación de transferencia por Yape.',
    toneClass: 'text-amber-700 dark:text-amber-400',
  },
  pago_revision: {
    label: 'Pago en revisión',
    description: 'Recibimos tu comprobante. Nuestro equipo lo valida en minutos.',
    toneClass: 'text-accent',
  },
  confirmado: {
    label: 'Confirmado',
    description: 'Pago verificado. Estamos preparando tu pedido con cuidado.',
    toneClass: 'text-emerald-700 dark:text-emerald-400',
  },
  enviado: {
    label: 'Enviado',
    description: 'Tu pedido ya salió a reparto o está listo para recojo.',
    toneClass: 'text-ink',
  },
} as const;
