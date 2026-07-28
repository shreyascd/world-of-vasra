import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useRecentStore = create(
  persist(
    (set, get) => ({
      recentItems: [],
      
      addRecent: (product) => {
        const { recentItems } = get();
        // Remove product if it already exists to prevent duplicates and update its position
        const filtered = recentItems.filter((item) => item.id !== product.id);
        
        // Add new product to the front of the array
        const newItems = [product, ...filtered];
        
        // Ensure max 10 items
        if (newItems.length > 10) {
          newItems.length = 10;
        }
        
        set({ recentItems: newItems });
      },
      
      clearRecent: () => {
        set({ recentItems: [] });
      }
    }),
    {
      name: 'vasra-recent-storage', // name of the item in the storage (must be unique)
    }
  )
);

export default useRecentStore;
