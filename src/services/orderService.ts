import { MEDIA_ASSETS } from '../config/media';
import type { CustomerDeliveryInfo, Order, OrderItem, OrderStatus } from '../types/store';

const ORDERS_STORAGE_KEY = 'bellaly_orders_v2';

/**
 * Capa de datos abstracta para pedidos y clientes.
 *
 * TODO (Supabase): Reemplazar estos métodos por llamadas a Supabase:
 * - Tabla `customers`: id, nombre_completo, dni, celular, departamento,
 *   distrito, direccion, referencia, creado_en
 * - Tabla `orders`: id, codigo_visible, customer_id (FK -> customers.id),
 *   estado (enum: pendiente_pago, pago_revision, confirmado, enviado),
 *   metodo_pago, subtotal, costo_envio, total, comprobante_url (Supabase Storage),
 *   notas, fecha_creacion
 * - Tabla `order_items`: id, order_id (FK -> orders.id), product_id (FK -> products.id),
 *   variant_id (FK -> variants.id), nombre, variant_nombre, cantidad,
 *   precio_unitario, subtotal
 * - Subir la captura del comprobante Yape a un bucket privado en Supabase Storage
 *   (`payment-receipts`) en lugar de guardarla en base64 en localStorage.
 */

const SEED_ORDERS: Order[] = [
  {
    id: 'BEL-2026-1048',
    fechaCreacion: '2026-11-29T16:20:00.000Z',
    estado: 'pago_revision',
    metodoPago: 'yape',
    cliente: {
      nombreCompleto: 'Lucía Fernández Silva',
      dni: '72481930',
      celular: '987654321',
      departamento: 'Lima',
      distrito: 'Miraflores',
      direccion: 'Calle Alcanfores 340, Dpto 402',
      referencia: 'A media cuadra del Parque Kennedy',
    },
    items: [
      {
        productId: 'maq-01',
        nombre: 'Labial Velvet Mate Hidratante',
        variantNombre: 'Ciruela Lima',
        variantHex: '#6B2D3E',
        cantidad: 1,
        precioUnitario: 69,
        subtotal: 69,
        imagen: MEDIA_ASSETS.studioMakeupClose,
      },
      {
        productId: 'maq-02',
        nombre: 'Base Sérum Luminosa SPF 25',
        variantNombre: '02 Arena Cálida',
        variantHex: '#D8B494',
        cantidad: 1,
        precioUnitario: 139,
        subtotal: 139,
        imagen: MEDIA_ASSETS.categoryMaquillaje,
      },
    ],
    subtotal: 208,
    costoEnvio: 0,
    total: 208,
  },
  {
    id: 'BEL-2026-1042',
    fechaCreacion: '2026-11-28T11:15:00.000Z',
    estado: 'confirmado',
    metodoPago: 'yape',
    cliente: {
      nombreCompleto: 'Diego Salazar Ramos',
      dni: '46192044',
      celular: '991234567',
      departamento: 'Lima',
      distrito: 'San Isidro',
      direccion: 'Av. Los Libertadores 512',
      referencia: 'Frente a cafetería esquina',
    },
    items: [
      {
        productId: 'hom-01',
        nombre: 'Billetera Bifold Cuero Graneado',
        variantNombre: 'Espresso',
        variantHex: '#4E372B',
        cantidad: 1,
        precioUnitario: 135,
        subtotal: 135,
        imagen: MEDIA_ASSETS.categoryHombre,
      },
    ],
    subtotal: 135,
    costoEnvio: 12,
    total: 147,
  },
];

function readOrders(): Order[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(SEED_ORDERS));
      return SEED_ORDERS;
    }
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : SEED_ORDERS;
  } catch {
    return SEED_ORDERS;
  }
}

function writeOrders(orders: Order[]): void {
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Si localStorage excede cuota por imágenes grandes, guardamos sin el base64 del comprobante
    const lightOrders = orders.map((o) => ({ ...o, comprobanteBase64: undefined }));
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(lightOrders));
    } catch {
      // Silencioso
    }
  }
}

export function generateOrderCode(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `BEL-${year}-${suffix}`;
}

export interface CreateOrderInput {
  cliente: CustomerDeliveryInfo;
  items: OrderItem[];
  subtotal: number;
  costoEnvio: number;
  total: number;
  metodoPago: 'yape' | 'plin' | 'tarjeta';
  estado: OrderStatus;
  comprobanteBase64?: string;
}

export const orderService = {
  async listAll(): Promise<Order[]> {
    // TODO (Supabase): SELECT * FROM orders JOIN customers JOIN order_items ORDER BY fecha_creacion DESC
    return readOrders();
  },

  async getById(orderId: string): Promise<Order | null> {
    // TODO (Supabase): .from('orders').select('*, cliente:customers(*), items:order_items(*)').eq('id', orderId).single()
    const all = readOrders();
    return all.find((order) => order.id === orderId) ?? null;
  },

  async create(input: CreateOrderInput): Promise<Order> {
    // TODO (Supabase):
    // 1. Insertar o recuperar cliente en tabla `customers`
    // 2. Insertar cabecera en tabla `orders`
    // 3. Insertar detalle en tabla `order_items`
    // 4. Descontar stock en tabla `variants` mediante RPC transaccional
    const newOrder: Order = {
      id: generateOrderCode(),
      fechaCreacion: new Date().toISOString(),
      estado: input.estado,
      metodoPago: input.metodoPago,
      cliente: input.cliente,
      items: input.items,
      subtotal: input.subtotal,
      costoEnvio: input.costoEnvio,
      total: input.total,
      comprobanteBase64: input.comprobanteBase64,
    };
    const all = readOrders();
    writeOrders([newOrder, ...all]);
    return newOrder;
  },

  async updateStatus(orderId: string, estado: OrderStatus): Promise<Order | null> {
    // TODO (Supabase): .from('orders').update({ estado }).eq('id', orderId)
    const all = readOrders();
    let updatedOrder: Order | null = null;
    const next = all.map((order) => {
      if (order.id === orderId) {
        updatedOrder = { ...order, estado };
        return updatedOrder;
      }
      return order;
    });
    writeOrders(next);
    return updatedOrder;
  },
};
