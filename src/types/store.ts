export type CategoryId = 'hombre' | 'mujer' | 'maquillaje';

export type SubcategoryId =
  | 'perfumes'
  | 'billeteras'
  | 'relojes'
  | 'cinturones'
  | 'accesorios'
  | 'carteras'
  | 'rostro'
  | 'labios'
  | 'ojos'
  | 'brochas';

export type ShadeFamily = 'claro' | 'medio' | 'oliva' | 'profundo' | 'universal';

export interface ProductVariant {
  id: string;
  nombre: string;
  hex: string;
  stock: number;
  tonoPiel?: ShadeFamily;
}

export interface ProductImage {
  url: string;
  alt: string;
  focusClass?: string;
}

export interface Product {
  id: string;
  slug: string;
  nombre: string;
  marca: string;
  categoria: CategoryId;
  subcategoria: SubcategoryId;
  precio: number;
  precioAnterior?: number;
  precioSocio?: number;
  imagenes: ProductImage[];
  variantes: ProductVariant[];
  stock: number;
  descripcion: string;
  materialesOIngredientes: string;
  etiquetas: string[];
  esNovedad?: boolean;
  esEstrella?: boolean;
  esPrimicia?: boolean;
  rating: number;
  reviewCount: number;
  creadoEn: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  nombre: string;
  marca: string;
  imagen: string;
  imagenAlt: string;
  variantId: string;
  variantNombre: string;
  variantHex: string;
  precio: number;
  precioAnterior?: number;
  precioSocio?: number;
  cantidad: number;
  stockDisponible: number;
}

export type OrderStatus =
  | 'pendiente_pago'
  | 'pago_revision'
  | 'confirmado'
  | 'enviado';

export interface CustomerDeliveryInfo {
  nombreCompleto: string;
  dni?: string;
  celular: string;
  departamento: string;
  distrito: string;
  direccion: string;
  referencia: string;
}

export interface OrderItem {
  productId: string;
  nombre: string;
  variantNombre: string;
  variantHex: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  imagen: string;
}

export interface Order {
  id: string;
  fechaCreacion: string;
  estado: OrderStatus;
  metodoPago: 'yape' | 'plin' | 'tarjeta';
  cliente: CustomerDeliveryInfo;
  items: OrderItem[];
  subtotal: number;
  costoEnvio: number;
  total: number;
  comprobanteBase64?: string;
  notas?: string;
}

export interface ReviewItem {
  id: string;
  autor: string;
  ciudad: string;
  productoComprado: string;
  calificacion: number;
  comentario: string;
  fecha: string;
}

export type SortOption = 'novedad' | 'precio-asc' | 'precio-desc' | 'descuento';
