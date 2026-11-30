import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { INITIAL_PRODUCTS } from '../data/products';
import { productService } from '../services/productService';
import type { CartItem, Product, ProductVariant } from '../types/store';
import { triggerHaptic } from '../utils/haptics';

const CART_KEY = 'valera_cart_v1';
const WISHLIST_KEY = 'valera_wishlist_v1';
const THEME_KEY = 'valera_theme_v1';
const VIP_KEY = 'bellaly_vip_v1';

type ThemeMode = 'light' | 'dark';

interface StoreContextValue {
  products: Product[];
  isLoadingProducts: boolean;
  refreshProducts: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
  addToCart: (product: Product, variant: ProductVariant, quantity?: number, openDrawer?: boolean) => void;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;

  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;

  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;

  // Socio VIP / Club de WhatsApp
  isVipMember: boolean;
  vipMemberPhone: string | null;
  activateVip: (phoneOrCode: string) => boolean;
  deactivateVip: () => void;
  isVipModalOpen: boolean;
  openVipModal: () => void;
  closeVipModal: () => void;

  theme: ThemeMode;
  toggleTheme: () => void;

  toastMessage: string | null;
  showToast: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);

  const [cart, setCart] = useState<CartItem[]>(() => readJSON<CartItem[]>(CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readJSON<string[]>(WISHLIST_KEY, []));
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = readJSON<ThemeMode | null>(THEME_KEY, null);
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [vipState, setVipState] = useState<{ isVip: boolean; phone: string | null }>(() =>
    readJSON<{ isVip: boolean; phone: string | null }>(VIP_KEY, { isVip: false, phone: null })
  );
  const [isVipModalOpen, setIsVipModalOpen] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const refreshProducts = useCallback(async () => {
    setIsLoadingProducts(true);
    try {
      const data = await productService.listAll();
      setProducts(data);
    } finally {
      setIsLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignorar si almacenamiento restringido
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignorar
    }
  }, [wishlistIds]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_KEY, JSON.stringify(theme));
    } catch {
      // Ignorar
    }
  }, [theme]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activateVip = useCallback(
    (input: string): boolean => {
      const clean = input.trim();
      if (!clean) return false;
      const isCode = clean.toUpperCase() === STORE_CONFIG.vipClub.secretCode.toUpperCase();
      const isPhone = clean.replace(/\D/g, '').length >= 9;

      if (isCode || isPhone || clean.length >= 4) {
        const phoneLabel = isCode ? 'Comunidad WhatsApp' : clean;
        const newState = { isVip: true, phone: phoneLabel };
        setVipState(newState);
        try {
          window.localStorage.setItem(VIP_KEY, JSON.stringify(newState));
        } catch {}

        // Actualizar precios en carrito si ya hay productos
        setCart((prev) =>
          prev.map((item) => {
            const product = products.find((p) => p.id === item.productId);
            if (product && product.precioSocio) {
              return {
                ...item,
                precio: product.precioSocio,
                precioAnterior: product.precio,
                precioSocio: product.precioSocio,
              };
            }
            return item;
          })
        );

        triggerHaptic('success');
        showToast('⭐ ¡Pase de Socio VIP activado! Precios exclusivos desbloqueados');
        return true;
      }
      return false;
    },
    [products, showToast]
  );

  const deactivateVip = useCallback(() => {
    const newState = { isVip: false, phone: null };
    setVipState(newState);
    try {
      window.localStorage.setItem(VIP_KEY, JSON.stringify(newState));
    } catch {}

    // Restaurar precios estándar en el carrito
    setCart((prev) =>
      prev.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (product) {
          return {
            ...item,
            precio: product.precio,
            precioAnterior: product.precioAnterior,
          };
        }
        return item;
      })
    );

    triggerHaptic('light');
    showToast('Modo Socio VIP desactivado');
  }, [products, showToast]);

  const addToCart = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1, openDrawer = true) => {
      const effectivePrice =
        vipState.isVip && product.precioSocio ? product.precioSocio : product.precio;
      const previousPrice =
        vipState.isVip && product.precioSocio ? product.precio : product.precioAnterior;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variantId === variant.id
        );
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  precio: effectivePrice,
                  precioAnterior: previousPrice,
                  precioSocio: product.precioSocio,
                  cantidad: Math.min(item.cantidad + quantity, Math.max(variant.stock, 1)),
                }
              : item
          );
        }
        const primaryImage = product.imagenes[0];
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            nombre: product.nombre,
            marca: product.marca,
            imagen: primaryImage?.url ?? '',
            imagenAlt: primaryImage?.alt ?? product.nombre,
            variantId: variant.id,
            variantNombre: variant.nombre,
            variantHex: variant.hex,
            precio: effectivePrice,
            precioAnterior: previousPrice,
            precioSocio: product.precioSocio,
            cantidad: Math.min(quantity, Math.max(variant.stock, 1)),
            stockDisponible: variant.stock,
          },
        ];
      });
      triggerHaptic('light');
      showToast(`Añadido: ${product.nombre} (${variant.nombre})`);
      if (openDrawer) {
        setIsCartOpen(true);
      }
    },
    [vipState.isVip, showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
        );
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, cantidad: Math.min(quantity, Math.max(item.stockDisponible, 1)) }
            : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
    triggerHaptic('light');
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        triggerHaptic(exists ? 'light' : 'medium');
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(exists ? 'Eliminado de favoritos' : 'Guardado en tus favoritos');
        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.cantidad, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0),
    [cart]
  );

  const remainingForFreeShipping = Math.max(0, STORE_CONFIG.freeShippingThreshold - cartSubtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((cartSubtotal / STORE_CONFIG.freeShippingThreshold) * 100)
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      isLoadingProducts,
      refreshProducts,
      cart,
      cartCount,
      cartSubtotal,
      remainingForFreeShipping,
      freeShippingProgress,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      isCartOpen,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      isWishlistOpen,
      openWishlist: () => setIsWishlistOpen(true),
      closeWishlist: () => setIsWishlistOpen(false),
      isSearchOpen,
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      quickViewProduct,
      openQuickView: (product) => setQuickViewProduct(product),
      closeQuickView: () => setQuickViewProduct(null),

      // Socio VIP
      isVipMember: vipState.isVip,
      vipMemberPhone: vipState.phone,
      activateVip,
      deactivateVip,
      isVipModalOpen,
      openVipModal: () => setIsVipModalOpen(true),
      closeVipModal: () => setIsVipModalOpen(false),

      theme,
      toggleTheme,
      toastMessage,
      showToast,
    }),
    [
      products,
      isLoadingProducts,
      refreshProducts,
      cart,
      cartCount,
      cartSubtotal,
      remainingForFreeShipping,
      freeShippingProgress,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      wishlistIds,
      toggleWishlist,
      isWishlisted,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      quickViewProduct,
      vipState.isVip,
      vipState.phone,
      activateVip,
      deactivateVip,
      isVipModalOpen,
      theme,
      toggleTheme,
      toastMessage,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore debe utilizarse dentro de StoreProvider');
  }
  return ctx;
}
