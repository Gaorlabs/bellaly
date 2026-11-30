import { INITIAL_PRODUCTS } from '../data/products';
import type { CategoryId, Product } from '../types/store';

const STORAGE_KEY = 'bellaly_products_v2';

/**
 * Capa de datos abstracta para el catálogo de productos.
 * Actualmente usa localStorage inicializado desde src/data/products.ts
 * para poder crear/editar productos desde /admin sin backend.
 *
 * TODO (Supabase): Reemplazar cada método por consultas a Supabase JS Client:
 * - Tabla `products`: id, slug, nombre, marca, categoria, subcategoria,
 *   precio, precio_anterior, imagenes (jsonb), stock, descripcion,
 *   materiales_o_ingredientes, etiquetas (text[]), es_novedad, es_estrella,
 *   rating, review_count, creado_en
 * - Tabla `variants`: id, product_id (FK -> products.id), nombre, hex,
 *   stock, tono_piel
 * Ejemplo:
 *   const { data, error } = await supabase
 *     .from('products')
 *     .select('*, variantes:variants(*)')
 *     .order('creado_en', { ascending: false });
 */

function readProductsFromStorage(): Product[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    const parsed = JSON.parse(raw) as Product[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_PRODUCTS;
    }
    return parsed;
  } catch {
    return INITIAL_PRODUCTS;
  }
}

function writeProductsToStorage(products: Product[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Fallback silencioso si el almacenamiento está restringido
  }
}

export const productService = {
  async listAll(): Promise<Product[]> {
    // TODO (Supabase): SELECT * FROM products LEFT JOIN variants
    return readProductsFromStorage();
  },

  async listByCategory(category: CategoryId): Promise<Product[]> {
    // TODO (Supabase): .from('products').select('*, variantes:variants(*)').eq('categoria', category)
    const all = readProductsFromStorage();
    return all.filter((p) => p.categoria === category);
  },

  async getBySlug(slug: string): Promise<Product | null> {
    // TODO (Supabase): .from('products').select('*, variantes:variants(*)').eq('slug', slug).single()
    const all = readProductsFromStorage();
    return all.find((p) => p.slug === slug) ?? null;
  },

  async upsertProduct(product: Product): Promise<Product> {
    // TODO (Supabase):
    // 1. Upsert en tabla `products`
    // 2. Upsert/delete en tabla `variants` vinculada por `product_id`
    const all = readProductsFromStorage();
    const index = all.findIndex((item) => item.id === product.id);
    const updated =
      index >= 0
        ? all.map((item, idx) => (idx === index ? product : item))
        : [product, ...all];
    writeProductsToStorage(updated);
    return product;
  },

  async deleteProduct(productId: string): Promise<void> {
    // TODO (Supabase): .from('products').delete().eq('id', productId) (ON DELETE CASCADE en variants)
    const all = readProductsFromStorage();
    writeProductsToStorage(all.filter((item) => item.id !== productId));
  },

  async resetCatalog(): Promise<Product[]> {
    writeProductsToStorage(INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },
};
