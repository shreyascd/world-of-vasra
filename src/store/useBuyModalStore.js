import { create } from 'zustand';

const useBuyModalStore = create((set) => ({
  isOpen: false,
  product: null,
  openModal: (product = null) => set({ isOpen: true, product }),
  closeModal: () => set({ isOpen: false, product: null })
}));

export default useBuyModalStore;
