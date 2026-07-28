import { create } from 'zustand';
import { api } from '../utils/api';
import useAuthStore from './useAuthStore';

const getInitialCart = () => {
  try {
    const raw = localStorage.getItem('vasra_cart');
    if (!raw || raw === 'undefined') return [];
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem('vasra_cart');
    return [];
  }
};

const useCartStore = create((set, get) => ({
  items: getInitialCart(),
  coupon: null,
  storeTaxDisplay: false,
  setTaxDisplay: (show) => set({ storeTaxDisplay: show }),

  addItem: async (product, size, color, qty = 1) => {
    let newItems = [...get().items];
    const existing = newItems.find(
      i => i.productId === product.id && i.size === size && i.color === color
    );
    if (existing) {
      existing.qty += qty;
    } else {
      newItems.push({
        productId: product.id,
        title: product.title,
        price: product.salePrice || product.price,
        image: (product.images && product.images[0]) || product.image_url,
        size, color, qty, slug: product.slug
      });
    }
    set({ items: newItems });
    localStorage.setItem('vasra_cart', JSON.stringify(newItems));

    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated) {
      try {
        await api.addToCart({ product_id: product.id, size, color, quantity: qty });
        await get().syncCart();
      } catch (err) {
        console.error(err);
      }
    }
  },

  removeItem: async (productId, size, color) => {
    const item = get().items.find(
      i => i.productId === productId && i.size === size && i.color === color
    );
    const newItems = get().items.filter(
      i => !(i.productId === productId && i.size === size && i.color === color)
    );
    set({ items: newItems });
    localStorage.setItem('vasra_cart', JSON.stringify(newItems));

    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated && item) {
      try {
        if (item.id) {
          await api.removeFromCart(item.id);
        } else {
          await get().syncCart();
        }
      } catch (err) {
        console.error(err);
      }
    }
  },

  updateQty: async (productId, size, color, qty) => {
    const item = get().items.find(
      i => i.productId === productId && i.size === size && i.color === color
    );
    const newItems = get().items.map(i =>
      i.productId === productId && i.size === size && i.color === color
        ? { ...i, qty: Math.max(1, qty) }
        : i
    );
    set({ items: newItems });
    localStorage.setItem('vasra_cart', JSON.stringify(newItems));

    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated && item) {
      try {
        if (item.id) {
          await api.updateCartQty(item.id, Math.max(1, qty));
        } else {
          await get().syncCart();
        }
      } catch (err) {
        console.error(err);
      }
    }
  },

  clearCart: async () => {
    set({ items: [], coupon: null });
    localStorage.removeItem('vasra_cart');

    const { isAuthenticated } = useAuthStore.getState();
    if (isAuthenticated) {
      try {
        await api.clearCart();
      } catch (err) {
        console.error(err);
      }
    }
  },

  syncCart: async () => {
    const { isAuthenticated } = useAuthStore.getState();
    if (!isAuthenticated) return;
    try {
      const { cart } = await api.getCart();
      const backendItems = (cart || []).map(i => ({
        id: i.id,
        productId: i.product_id,
        title: i.title,
        price: i.price,
        image: i.image_url,
        size: i.size,
        color: i.color,
        qty: i.quantity,
        slug: i.slug
      }));

      // Merge local items with backend
      const localItems = get().items;
      let hasChanges = false;
      for (const localItem of localItems) {
        const exists = backendItems.find(
          m => m.productId === localItem.productId && m.size === localItem.size && m.color === localItem.color
        );
        if (!exists) {
          await api.addToCart({
            product_id: localItem.productId,
            size: localItem.size,
            color: localItem.color,
            quantity: localItem.qty
          });
          hasChanges = true;
        }
      }

      const finalCartRes = hasChanges ? await api.getCart() : { cart };
      const finalItems = (finalCartRes.cart || []).map(i => ({
        id: i.id,
        productId: i.product_id,
        title: i.title,
        price: i.price,
        image: i.image_url,
        size: i.size,
        color: i.color,
        qty: i.quantity,
        slug: i.slug
      }));

      localStorage.setItem('vasra_cart', JSON.stringify(finalItems));
      set({ items: finalItems });
    } catch (err) {
      console.error('Failed to sync cart', err);
    }
  },

  applyCoupon: (coupon) => {
    const actualCoupon = coupon && coupon.coupon ? coupon.coupon : coupon;
    set({ coupon: actualCoupon });
  },

  removeCoupon: () => set({ coupon: null }),

  getDiscount: () => {
    const coupon = get().coupon;
    if (!coupon) return 0;
    const subtotal = get().getSubtotal();
    if (coupon.min_order && subtotal < coupon.min_order) return 0;

    let discount = 0;
    if (coupon.discount_type === 'percentage') {
      discount = (subtotal * coupon.value) / 100;
    } else if (coupon.discount_type === 'flat') {
      discount = coupon.value;
    }

    if (coupon.max_discount && discount > coupon.max_discount) {
      discount = coupon.max_discount;
    }

    return Math.min(discount, subtotal);
  },

  getCount: () => get().items.reduce((sum, i) => sum + i.qty, 0),
  getSubtotal: () => get().items.reduce((sum, i) => sum + (i.price * i.qty), 0),
  getShipping: () => 0,
  getTotal: () => {
    const discountedSubtotal = get().getSubtotal() - get().getDiscount();
    const tax = get().storeTaxDisplay ? Math.round(discountedSubtotal * 0.18 * 100) / 100 : 0;
    return Math.max(0, discountedSubtotal + tax + get().getShipping());
  },
}));

export default useCartStore;
