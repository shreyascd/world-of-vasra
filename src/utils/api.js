const API_BASE = 'http://localhost:3001/api';

function getToken() {
  const user = localStorage.getItem('vasra_user');
  if (user) {
    try {
      const parsed = JSON.parse(user);
      return parsed.token || localStorage.getItem('vasra_token');
    } catch { return null; }
  }
  return localStorage.getItem('vasra_token');
}

function authHeaders() {
  const token = getToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export const api = {
  // ─── Auth ───
  async login(email, password) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    localStorage.setItem('vasra_token', data.token);
    return data;
  },

  async register(name, email, password) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    localStorage.setItem('vasra_token', data.token);
    return data;
  },

  async getProfile() {
    const res = await fetch(`${API_BASE}/auth/me`, { headers: authHeaders() });
    return res.json();
  },

  // ─── Products ───
  async getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE}/products?${query}`);
    return res.json();
  },

  async getProduct(slug) {
    const res = await fetch(`${API_BASE}/products/${slug}`);
    if (!res.ok) throw new Error('Product not found');
    return res.json();
  },

  async createProduct(data) {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateProduct(id, data) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteProduct(id) {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return res.json();
  },

  // ─── Categories ───
  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    return res.json();
  },

  // ─── Orders ───
  async createOrder(orderData) {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(orderData)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async getOrders() {
    const res = await fetch(`${API_BASE}/orders`, { headers: authHeaders() });
    return res.json();
  },

  async getOrder(id) {
    const res = await fetch(`${API_BASE}/orders/${id}`, { headers: authHeaders() });
    return res.json();
  },

  // ─── Admin ───
  async getDashboard() {
    const res = await fetch(`${API_BASE}/admin/dashboard`, { headers: authHeaders() });
    return res.json();
  },

  async getCustomers() {
    const res = await fetch(`${API_BASE}/admin/customers`, { headers: authHeaders() });
    return res.json();
  },

  async getAllOrders(status) {
    const query = status ? `?status=${status}` : '';
    const res = await fetch(`${API_BASE}/orders/admin/all${query}`, { headers: authHeaders() });
    return res.json();
  },

  async updateOrderStatus(id, status, tracking) {
    const res = await fetch(`${API_BASE}/orders/admin/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // ─── Profile / Extra Auth ───
  async updateProfile(data) {
    const res = await fetch(`${API_BASE}/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error);
    return resData;
  },

  async forgotPassword(email) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async resetPassword(token, password) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async requestOtp(email) {
    const res = await fetch(`${API_BASE}/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  async verifyOtp(email, otp) {
    const res = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    localStorage.setItem('vasra_token', data.token);
    return data;
  },

  // ─── Categories Management ───
  async createCategory(data) {
    const res = await fetch(`${API_BASE}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateCategory(id, data) {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteCategory(id) {
    const res = await fetch(`${API_BASE}/categories/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return res.json();
  },

  // ─── Contacts ───
  async getAdminContacts() {
    const res = await fetch(`${API_BASE}/contact/admin/all`, { headers: authHeaders() });
    return res.json();
  },

  async updateContactStatus(id, status) {
    const res = await fetch(`${API_BASE}/contact/admin/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // ─── Coupons ───
  async getAdminCoupons() {
    const res = await fetch(`${API_BASE}/coupons/admin/all`, { headers: authHeaders() });
    return res.json();
  },

  async createCoupon(data) {
    const res = await fetch(`${API_BASE}/coupons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error);
    return resData;
  },

  async updateCoupon(id, data) {
    const res = await fetch(`${API_BASE}/coupons/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async deleteCoupon(id) {
    const res = await fetch(`${API_BASE}/coupons/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return res.json();
  },

  async validateCoupon(code) {
    const res = await fetch(`${API_BASE}/coupons/validate?code=${encodeURIComponent(code)}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  // ─── Admin Products ───
  async getAdminProducts(params = {}) {
    const query = new URLSearchParams({ ...params, admin: 'true' }).toString();
    const res = await fetch(`${API_BASE}/products?${query}`, { headers: authHeaders() });
    return res.json();
  },

  // ─── Reviews ───
  async getAdminReviews() {
    const res = await fetch(`${API_BASE}/reviews/admin/all`, { headers: authHeaders() });
    return res.json();
  },

  async toggleReviewApproval(id, isApproved) {
    const res = await fetch(`${API_BASE}/reviews/${id}/approve`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ is_approved: isApproved })
    });
    return res.json();
  },

  async deleteReview(id) {
    const res = await fetch(`${API_BASE}/reviews/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return res.json();
  },

  // ─── Upload Image ───
  async uploadImage(file) {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API_BASE}/upload/image`, {
      method: 'POST',
      headers: authHeaders(),
      body: formData
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data.url;
  },

  // ─── Settings ───
  async getSettings() {
    const res = await fetch(`${API_BASE}/settings`, { headers: authHeaders() });
    return res.json();
  },

  async updateSettings(settings) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(settings)
    });
    return res.json();
  },

  // ─── Returns / Orders Extra ───
  async requestReturn(id) {
    const res = await fetch(`${API_BASE}/orders/${id}/return`, {
      method: 'POST',
      headers: authHeaders()
    });
    return res.json();
  },

  // ─── Contact Form Submission ───
  async sendContactMessage(data) {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error || 'Failed to send message');
    return resData;
  },

  // ─── Reviews ───
  async getReviews(productId) {
    const res = await fetch(`${API_BASE}/reviews/${productId}`);
    return res.json();
  },

  async createReview(data) {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error || 'Failed to submit review');
    return resData;
  },

  // ─── Newsletter ───
  async subscribeNewsletter(email) {
    const res = await fetch(`${API_BASE}/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const resData = await res.json();
    if (!res.ok) throw new Error(resData.error || 'Subscription failed');
    return resData;
  },

  // ─── Cart APIs ───
  async getCart() {
    const res = await fetch(`${API_BASE}/cart`, { headers: authHeaders() });
    return res.json();
  },

  async addToCart(data) {
    const res = await fetch(`${API_BASE}/cart`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateCartQty(id, quantity) {
    const res = await fetch(`${API_BASE}/cart/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ quantity })
    });
    return res.json();
  },

  async removeFromCart(id) {
    const res = await fetch(`${API_BASE}/cart/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return res.json();
  },

  async clearCart() {
    const res = await fetch(`${API_BASE}/cart`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return res.json();
  },

  // ─── Wishlist APIs ───
  async getWishlist() {
    const res = await fetch(`${API_BASE}/wishlists`, { headers: authHeaders() });
    return res.json();
  },

  async addToWishlist(productId) {
    const res = await fetch(`${API_BASE}/wishlists`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ productId })
    });
    return res.json();
  },

  async removeFromWishlist(productId) {
    const res = await fetch(`${API_BASE}/wishlists/${productId}`, {
      method: 'DELETE',
      headers: authHeaders()
    });
    return res.json();
  },

  // ─── Health ───
  async health() {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  }
};
