import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogOut, Pencil, Plus, RotateCcw, X } from 'lucide-react';
import { MEDIA_ASSETS } from '../config/media';
import { ORDER_STATUS_META, STORE_CONFIG, formatPEN } from '../config/store';
import { useStore } from '../context/StoreContext';
import { useSeo } from '../hooks/useSeo';
import { orderService } from '../services/orderService';
import { productService } from '../services/productService';
import type { CategoryId, Order, OrderStatus, Product, SubcategoryId } from '../types/store';

const ADMIN_SESSION_KEY = 'bellaly_admin_auth_v1';

const SUBCATEGORY_OPTIONS: Record<CategoryId, SubcategoryId[]> = {
  maquillaje: ['rostro', 'labios', 'ojos', 'brochas'],
  mujer: ['carteras', 'billeteras', 'relojes', 'accesorios'],
  hombre: ['perfumes', 'billeteras', 'relojes', 'cinturones', 'accesorios'],
};

interface ProductFormState {
  id: string;
  nombre: string;
  marca: string;
  categoria: CategoryId;
  subcategoria: SubcategoryId;
  precio: string;
  precioAnterior: string;
  stock: string;
  descripcion: string;
  materialesOIngredientes: string;
  variantNombre: string;
  variantHex: string;
  esNovedad: boolean;
}

const EMPTY_FORM: ProductFormState = {
  id: '',
  nombre: '',
  marca: 'Bellaly Studio',
  categoria: 'maquillaje',
  subcategoria: 'labios',
  precio: '',
  precioAnterior: '',
  stock: '15',
  descripcion: '',
  materialesOIngredientes: '',
  variantNombre: 'Tono Único',
  variantHex: '#6B2D3E',
  esNovedad: true,
};

export function AdminPage() {
  const { products, refreshProducts, showToast } = useStore();
  const [authorized, setAuthorized] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'ok';
    } catch {
      return false;
    }
  });
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'pedidos' | 'productos'>('pedidos');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [receiptModalImg, setReceiptModalImg] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [formState, setFormState] = useState<ProductFormState>(EMPTY_FORM);

  useSeo({
    title: 'Panel de Administración',
    description: 'Gestiona productos y estados de pedidos Yape de BELLALY.',
  });

  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const data = await orderService.listAll();
      setOrders(data);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (authorized) {
      void loadOrders();
    }
  }, [authorized]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO (Supabase Auth): Reemplazar esta clave simple por inicio de sesión con Supabase Auth + rol admin en RLS
    if (passcode.trim() === STORE_CONFIG.adminDemoPasscode) {
      setAuthorized(true);
      setAuthError('');
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'ok');
      } catch {
        // Ignorar
      }
    } else {
      setAuthError('Clave incorrecta. Intenta nuevamente.');
    }
  };

  const handleLogout = () => {
    setAuthorized(false);
    setPasscode('');
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignorar
    }
  };

  const handleOrderStatusChange = async (orderId: string, estado: OrderStatus) => {
    await orderService.updateStatus(orderId, estado);
    await loadOrders();
    showToast(`Pedido ${orderId} actualizado a "${ORDER_STATUS_META[estado].label}"`);
  };

  const openCreateForm = () => {
    setEditingProduct(null);
    setFormState(EMPTY_FORM);
    setShowProductForm(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    const firstVar = product.variantes[0];
    setFormState({
      id: product.id,
      nombre: product.nombre,
      marca: product.marca,
      categoria: product.categoria,
      subcategoria: product.subcategoria,
      precio: String(product.precio),
      precioAnterior: product.precioAnterior ? String(product.precioAnterior) : '',
      stock: String(product.stock),
      descripcion: product.descripcion,
      materialesOIngredientes: product.materialesOIngredientes,
      variantNombre: firstVar?.nombre ?? 'Tono Principal',
      variantHex: firstVar?.hex ?? '#6B2D3E',
      esNovedad: Boolean(product.esNovedad),
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const precioNum = Number(formState.precio);
    const prevNum = formState.precioAnterior ? Number(formState.precioAnterior) : undefined;
    const stockNum = Math.max(0, Number(formState.stock) || 0);
    if (!formState.nombre.trim() || Number.isNaN(precioNum) || precioNum <= 0) return;

    const slug = formState.nombre
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const defaultImg =
      formState.subcategoria === 'perfumes'
        ? MEDIA_ASSETS.perfumeHombre
        : formState.categoria === 'maquillaje'
          ? MEDIA_ASSETS.categoryMaquillaje
          : formState.categoria === 'mujer'
            ? MEDIA_ASSETS.categoryMujer
            : MEDIA_ASSETS.categoryHombre;

    const productToSave: Product = editingProduct
      ? {
          ...editingProduct,
          nombre: formState.nombre.trim(),
          marca: formState.marca.trim() || 'Bellaly Studio',
          categoria: formState.categoria,
          subcategoria: formState.subcategoria,
          precio: precioNum,
          precioAnterior: prevNum && prevNum > precioNum ? prevNum : undefined,
          stock: stockNum,
          descripcion: formState.descripcion.trim(),
          materialesOIngredientes: formState.materialesOIngredientes.trim(),
          esNovedad: formState.esNovedad,
          variantes: editingProduct.variantes.map((v, idx) =>
            idx === 0
              ? {
                  ...v,
                  nombre: formState.variantNombre.trim() || v.nombre,
                  hex: formState.variantHex,
                  stock: stockNum,
                }
              : v
          ),
        }
      : {
          id: `prod-${Date.now()}`,
          slug: `${slug}-${Date.now().toString().slice(-3)}`,
          nombre: formState.nombre.trim(),
          marca: formState.marca.trim() || 'Bellaly Studio',
          categoria: formState.categoria,
          subcategoria: formState.subcategoria,
          precio: precioNum,
          precioAnterior: prevNum && prevNum > precioNum ? prevNum : undefined,
          imagenes: [{ url: defaultImg, alt: formState.nombre.trim(), focusClass: 'object-center' }],
          variantes: [
            {
              id: `v-${Date.now()}`,
              nombre: formState.variantNombre.trim() || 'Único',
              hex: formState.variantHex,
              stock: stockNum,
            },
          ],
          stock: stockNum,
          descripcion:
            formState.descripcion.trim() || 'Pieza seleccionada de la colección BELLALY Perú.',
          materialesOIngredientes:
            formState.materialesOIngredientes.trim() || 'Materiales seleccionados de alta calidad.',
          etiquetas: [formState.categoria, formState.subcategoria],
          esNovedad: formState.esNovedad,
          rating: 5.0,
          reviewCount: 1,
          creadoEn: new Date().toISOString().slice(0, 10),
        };

    await productService.upsertProduct(productToSave);
    await refreshProducts();
    setShowProductForm(false);
    showToast(editingProduct ? 'Producto actualizado' : 'Producto creado en catálogo');
  };

  if (!authorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="border border-hairline bg-elevated p-8 space-y-6">
          <div className="space-y-2">
            <Lock className="h-6 w-6 text-accent" aria-hidden="true" />
            <h1 className="font-serif text-3xl text-ink">Administración</h1>
            <p className="text-xs text-muted">
              Ingresa la clave de acceso para gestionar productos y pedidos Yape.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-pass" className="block text-xs font-medium text-ink mb-1.5">
                Clave de administrador
              </label>
              <input
                id="admin-pass"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Ingresa clave"
                className="w-full border border-hairline bg-canvas px-4 py-3 text-sm text-ink"
              />
              {authError && <p className="mt-1.5 text-xs text-sale">{authError}</p>}
            </div>

            <button
              type="submit"
              className="w-full bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian py-3 text-xs font-semibold uppercase tracking-[0.14em] hover:bg-accent hover:text-white transition-colors"
            >
              Ingresar al panel
            </button>
          </form>

          <p className="text-[11px] text-muted border-t border-hairline pt-4">
            Clave demo actual: <code className="font-mono text-ink">{STORE_CONFIG.adminDemoPasscode}</code> (reemplazar por Supabase Auth en producción).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Gestión interna · {STORE_CONFIG.brandName}
          </p>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-ink">
            Panel de Administración
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex border border-hairline">
            <button
              type="button"
              onClick={() => setActiveTab('pedidos')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                activeTab === 'pedidos'
                  ? 'bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Pedidos ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('productos')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                activeTab === 'productos'
                  ? 'bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Productos ({products.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Cerrar sesión de administrador"
            className="inline-flex h-9 items-center gap-1.5 border border-hairline px-3 text-xs text-muted hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </header>

      {/* PESTAÑA PEDIDOS */}
      {activeTab === 'pedidos' && (
        <section className="space-y-4">
          {loadingOrders ? (
            <p className="text-sm text-muted py-10">Cargando pedidos...</p>
          ) : orders.length === 0 ? (
            <div className="border border-hairline p-12 text-center">
              <p className="font-serif text-2xl">Aún no hay pedidos registrados</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-hairline">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wider text-muted border-b border-hairline">
                  <tr>
                    <th className="px-4 py-3 font-medium">Pedido</th>
                    <th className="px-4 py-3 font-medium">Cliente y Entrega</th>
                    <th className="px-4 py-3 font-medium">Detalle</th>
                    <th className="px-4 py-3 font-medium text-right">Total</th>
                    <th className="px-4 py-3 font-medium">Comprobante</th>
                    <th className="px-4 py-3 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {orders.map((order) => (
                    <tr key={order.id} className="align-top">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <Link
                          to={`/pedido/${order.id}`}
                          className="font-semibold text-ink hover:text-accent tabular-nums underline-offset-4 hover:underline"
                        >
                          {order.id}
                        </Link>
                        <p className="text-xs text-muted mt-0.5 tabular-nums">
                          {new Date(order.fechaCreacion).toLocaleDateString('es-PE')}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-ink">{order.cliente.nombreCompleto}</p>
                        <p className="text-xs text-muted tabular-nums">
                          Cel: {order.cliente.celular}
                          {order.cliente.dni ? ` · DNI ${order.cliente.dni}` : ''}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          {order.cliente.distrito}, {order.cliente.departamento}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs text-muted space-y-1">
                        {order.items.map((it, idx) => (
                          <p key={idx}>
                            {it.cantidad}× {it.nombre} ({it.variantNombre})
                          </p>
                        ))}
                      </td>
                      <td className="px-4 py-4 text-right font-semibold tabular-nums whitespace-nowrap">
                        {formatPEN(order.total)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-xs">
                        {order.comprobanteBase64 ? (
                          <button
                            type="button"
                            onClick={() => setReceiptModalImg(order.comprobanteBase64 ?? null)}
                            className="text-accent font-medium hover:underline"
                          >
                            Ver captura Yape
                          </button>
                        ) : (
                          <span className="text-muted">Por WhatsApp</span>
                        )}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <label htmlFor={`status-${order.id}`} className="sr-only">
                          Cambiar estado de {order.id}
                        </label>
                        <select
                          id={`status-${order.id}`}
                          value={order.estado}
                          onChange={(e) =>
                            void handleOrderStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="border border-hairline bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink"
                        >
                          <option value="pendiente_pago">Pendiente de pago</option>
                          <option value="pago_revision">Pago en revisión</option>
                          <option value="confirmado">Confirmado</option>
                          <option value="enviado">Enviado</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* PESTAÑA PRODUCTOS */}
      {activeTab === 'productos' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              Los cambios se reflejan al instante en la tienda (almacenamiento local listo para migrar a Supabase).
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  await productService.resetCatalog();
                  await refreshProducts();
                  showToast('Catálogo inicial restaurado (27 productos)');
                }}
                className="inline-flex items-center gap-1.5 border border-hairline px-3.5 py-2 text-xs text-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Restaurar catálogo base</span>
              </button>
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-accent hover:text-white transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Nuevo producto</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-hairline">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wider text-muted border-b border-hairline">
                <tr>
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">Categoría</th>
                  <th className="px-4 py-3 font-medium text-right">Precio</th>
                  <th className="px-4 py-3 font-medium text-right">Stock</th>
                  <th className="px-4 py-3 font-medium text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">{p.nombre}</p>
                      <p className="text-xs text-muted">{p.marca}</p>
                    </td>
                    <td className="px-4 py-3.5 capitalize text-xs text-muted">
                      {p.categoria} · {p.subcategoria}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-ink">{formatPEN(p.precio)}</span>
                      {p.precioAnterior && (
                        <span className="block text-[11px] text-muted line-through">
                          {formatPEN(p.precioAnterior)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-xs">
                      {p.stock} u.
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openEditForm(p)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Editar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal crear / editar producto */}
      {showProductForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? 'Editar producto' : 'Crear nuevo producto'}
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setShowProductForm(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl bg-canvas text-ink border border-hairline p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-hairline">
              <h2 className="font-serif text-2xl">
                {editingProduct ? 'Editar producto' : 'Nuevo producto'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                aria-label="Cerrar formulario"
                className="inline-flex h-9 w-9 items-center justify-center"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="adm-nombre" className="block text-xs font-medium mb-1">
                    Nombre del producto *
                  </label>
                  <input
                    id="adm-nombre"
                    type="text"
                    required
                    value={formState.nombre}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, nombre: e.target.value }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label htmlFor="adm-marca" className="block text-xs font-medium mb-1">
                    Marca
                  </label>
                  <input
                    id="adm-marca"
                    type="text"
                    value={formState.marca}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, marca: e.target.value }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label htmlFor="adm-cat" className="block text-xs font-medium mb-1">
                    Categoría
                  </label>
                  <select
                    id="adm-cat"
                    value={formState.categoria}
                    onChange={(e) => {
                      const cat = e.target.value as CategoryId;
                      setFormState((s) => ({
                        ...s,
                        categoria: cat,
                        subcategoria: SUBCATEGORY_OPTIONS[cat][0],
                      }));
                    }}
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5"
                  >
                    <option value="maquillaje">Maquillaje</option>
                    <option value="mujer">Mujer</option>
                    <option value="hombre">Hombre</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-subcat" className="block text-xs font-medium mb-1">
                    Subcategoría
                  </label>
                  <select
                    id="adm-subcat"
                    value={formState.subcategoria}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        subcategoria: e.target.value as SubcategoryId,
                      }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5 capitalize"
                  >
                    {SUBCATEGORY_OPTIONS[formState.categoria].map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="adm-stock" className="block text-xs font-medium mb-1">
                    Stock disponible
                  </label>
                  <input
                    id="adm-stock"
                    type="number"
                    min={0}
                    value={formState.stock}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, stock: e.target.value }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5 tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="adm-precio" className="block text-xs font-medium mb-1">
                    Precio actual (S/) *
                  </label>
                  <input
                    id="adm-precio"
                    type="number"
                    step="0.01"
                    min={1}
                    required
                    value={formState.precio}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, precio: e.target.value }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5 tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="adm-prev" className="block text-xs font-medium mb-1">
                    Precio anterior (opcional)
                  </label>
                  <input
                    id="adm-prev"
                    type="number"
                    step="0.01"
                    min={0}
                    value={formState.precioAnterior}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, precioAnterior: e.target.value }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5 tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="adm-var-name" className="block text-xs font-medium mb-1">
                    Tono / Color principal
                  </label>
                  <input
                    id="adm-var-name"
                    type="text"
                    value={formState.variantNombre}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, variantNombre: e.target.value }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label htmlFor="adm-var-hex" className="block text-xs font-medium mb-1">
                    Color (Hex)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="adm-var-hex"
                      type="color"
                      value={formState.variantHex}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, variantHex: e.target.value }))
                      }
                      className="h-10 w-12 border border-hairline bg-elevated cursor-pointer"
                    />
                    <span className="text-xs font-mono text-muted">{formState.variantHex}</span>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="adm-desc" className="block text-xs font-medium mb-1">
                    Descripción
                  </label>
                  <textarea
                    id="adm-desc"
                    rows={3}
                    value={formState.descripcion}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, descripcion: e.target.value }))
                    }
                    className="w-full border border-hairline bg-elevated px-3.5 py-2.5"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.esNovedad}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, esNovedad: e.target.checked }))
                      }
                      className="h-4 w-4 accent-accent"
                    />
                    <span className="text-xs">Destacar en “Novedades”</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="border border-hairline px-5 py-2.5 text-xs uppercase tracking-wider"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-obsidian text-ivory dark:bg-ivory dark:text-obsidian px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-accent hover:text-white transition-colors"
                >
                  Guardar cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal visor de comprobante Yape */}
      {receiptModalImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Comprobante de pago Yape"
        >
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setReceiptModalImg(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-canvas p-4 border border-hairline max-w-md w-full">
            <button
              type="button"
              onClick={() => setReceiptModalImg(null)}
              aria-label="Cerrar vista previa"
              className="absolute top-3 right-3 h-9 w-9 inline-flex items-center justify-center bg-canvas/90"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={receiptModalImg}
              alt="Captura del comprobante de pago Yape"
              className="w-full max-h-[75vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
