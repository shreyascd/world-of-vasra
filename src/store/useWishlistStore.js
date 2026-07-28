import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../utils/api';
import useAuthStore from './useAuthStore';

const useWishlistStore = create(
  persist(
    (set, get) => ({
      wishlistItems: [],

      addToWishlist: async (product) => {
        const { wishlistItems } = get();
        if (!wishlistItems.find((item) => item.id === product.id)) {
          const newItems = [...wishlistItems, product];
          set({ wishlistItems: newItems });
        }

        const { isAuthenticated } = useAuthStore.getState();
        if (isAuthenticated) {
          try {
            await api.addToWishlist(product.id);
            await get().syncWishlist();
          } catch (err) {
            console.error(err);
          }
        }
      },

      removeFromWishlist: async (productId) => {
        const { wishlistItems } = get();
        set({
          wishlistItems: wishlistItems.filter((item) => item.id !== productId)
        });

        const { isAuthenticated } = useAuthStore.getState();
        if (isAuthenticated) {
          try {
            await api.removeFromWishlist(productId);
            await get().syncWishlist();
          } catch (err) {
            console.error(err);
          }
        }
      },

      toggleWishlist: async (product) => {
        const { wishlistItems } = get();
        const exists = wishlistItems.find((item) => item.id === product.id);
        if (exists) {
          await get().removeFromWishlist(product.id);
          return false;
        } else {
          await get().addToWishlist(product);
          return true;
        }
      },

      isInWishlist: (productId) => {
        return get().wishlistItems.some((item) => item.id === productId);
      },

      syncWishlist: async () => {
        const { isAuthenticated } = useAuthStore.getState();
        if (!isAuthenticated) return;
        try {
          const { items } = await api.getWishlist();
          const mapItem = (i) => ({
            id: i.product_id || i.id,
            title: i.title,
            slug: i.slug,
            price: i.base_price || i.price || 0,
            salePrice: i.sale_price || i.salePrice || null,
            base_price: i.base_price,
            sale_price: i.sale_price,
            image_url: i.image_url,
            images: i.images || (i.image_url ? [i.image_url] : []),
            sizes: i.sizes || [],
            colors: i.colors || [],
            stock: i.stock,
            category: i.category
          });

          const backendItems = (items || []).map(mapItem);

          // Merge local into backend
          const localItems = get().wishlistItems;
          let hasChanges = false;
          for (const localItem of localItems) {
            const exists = backendItems.some(b => b.id === localItem.id);
            if (!exists) {
              await api.addToWishlist(localItem.id);
              hasChanges = true;
            }
          }

          const finalRes = hasChanges ? await api.getWishlist() : { items };
          const finalItems = (finalRes.items || []).map(mapItem);

          set({ wishlistItems: finalItems });
        } catch (err) {
          console.error('Failed to sync wishlist', err);
        }
      }
    }),
    {
      name: 'vasra-wishlist-storage',
    }
  )
);

export default useWishlistStore;
