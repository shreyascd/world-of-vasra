import { create } from 'zustand';
import { api } from '../utils/api';

const getInitialUser = () => {
  try {
    const userStr = localStorage.getItem('vasra_user');
    const tokenStr = localStorage.getItem('vasra_token');
    if (!userStr || !tokenStr || userStr === 'undefined') return null;
    return JSON.parse(userStr);
  } catch {
    localStorage.removeItem('vasra_user');
    localStorage.removeItem('vasra_token');
    return null;
  }
};

const initialUser = getInitialUser();

const useAuthStore = create((set) => ({
  user: initialUser,
  isAuthenticated: !!initialUser,

  login: async (email, password) => {
    try {
      const data = await api.login(email, password);
      if (!data.user) throw new Error('Invalid server response');
      localStorage.setItem('vasra_user', JSON.stringify(data.user));
      set({ user: data.user, isAuthenticated: true });
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message || 'Login failed' };
    }
  },

  register: async (name, email, password) => {
    try {
      const data = await api.register(name, email, password);
      if (!data.user) throw new Error('Invalid server response');
      localStorage.setItem('vasra_user', JSON.stringify(data.user));
      set({ user: data.user, isAuthenticated: true });
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message || 'Registration failed' };
    }
  },

  logout: () => {
    localStorage.removeItem('vasra_user');
    localStorage.removeItem('vasra_token');
    localStorage.removeItem('vasra_cart');
    localStorage.removeItem('vasra_wishlist');
    set({ user: null, isAuthenticated: false });
  },

  setUser: (user) => {
    if (user) {
      localStorage.setItem('vasra_user', JSON.stringify(user));
      set({ user, isAuthenticated: true });
    } else {
      localStorage.removeItem('vasra_user');
      localStorage.removeItem('vasra_token');
      set({ user: null, isAuthenticated: false });
    }
  },

  verifyOtp: async (email, otp) => {
    try {
      const data = await api.verifyOtp(email, otp);
      if (!data.user) throw new Error('Invalid server response');
      localStorage.setItem('vasra_user', JSON.stringify(data.user));
      set({ user: data.user, isAuthenticated: true });
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message || 'OTP verification failed' };
    }
  },

  checkAuth: async () => {
    const token = localStorage.getItem('vasra_token');
    if (!token) {
      set({ user: null, isAuthenticated: false });
      return;
    }
    try {
      const res = await api.getProfile();
      if (res && res.user) {
        localStorage.setItem('vasra_user', JSON.stringify(res.user));
        set({ user: res.user, isAuthenticated: true });
      } else {
        useAuthStore.getState().logout();
      }
    } catch {
      useAuthStore.getState().logout();
    }
  },

  isAdmin: () => {
    const state = useAuthStore.getState();
    const role = state.user?.role;
    return role === 'owner' || role === 'maintainer' || role === 'staff';
  }
}));

export default useAuthStore;
