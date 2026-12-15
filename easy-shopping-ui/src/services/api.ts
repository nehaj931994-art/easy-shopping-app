// =============================================================================
// API Service — Dynamic Backend URL (Localhost in Dev, Render in Prod)
// =============================================================================

const rawBaseUrl =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() ||
  (import.meta.env.DEV
    ? 'http://localhost:3001/api'
    : 'https://easy-shopping-app.onrender.com/api');

// Normalize so there is always a single trailing slash before appending cleanPath
const BACKEND_URL = `${rawBaseUrl.replace(/\/+$/, '')}/`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  // Strip leading slash if present to append cleanly after BACKEND_URL trailing slash
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  const fullUrl = `${BACKEND_URL}${cleanPath}`;

  const res = await fetch(fullUrl, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Auth
  login(body: { email: string; pass: string }) {
    return request<any>('auth/login', { method: 'POST', body: JSON.stringify(body) });
  },
  register(body: { name: string; email: string; pass: string }) {
    return request<any>('auth/register', { method: 'POST', body: JSON.stringify(body) });
  },
  forgotPassword(body: { email: string }) {
    return request<any>('auth/forgot-password', { method: 'POST', body: JSON.stringify(body) });
  },
  resetPassword(body: { token: string; newPassword: string }) {
    return request<any>('auth/reset-password', { method: 'POST', body: JSON.stringify(body) });
  },

  // Offers
  getOffers(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any[]>(`offers${qs}`);
  },
  getOffer(id: string) {
    return request<any>(`offers/${id}`);
  },

  // Stores
  getStores(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any[]>(`stores${qs}`);
  },
  getStore(id: string) {
    return request<any>(`stores/${id}`);
  },

  // Brands
  getBrands(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any[]>(`brands${qs}`);
  },

  // Banks
  getBanks() {
    return request<any[]>('banks');
  },

  // Locations
  getLocations() {
    return request<any[]>('locations');
  },

  // Clothing Categories
  getClothingCategories() {
    return request<any[]>('clothing-categories');
  },

  // Wishlist
  getWishlist(userId: string) {
    return request<any[]>(`wishlist/${userId}`);
  },
  addToWishlist(body: { userId: number; entityType: string; entityId: number }) {
    return request<any>('wishlist', { method: 'POST', body: JSON.stringify(body) });
  },
  removeFromWishlist(id: string) {
    return request<{ success: boolean }>(`wishlist/${id}`, { method: 'DELETE' });
  },

  // Users
  registerUser(body: { name: string; defaultCity?: string }) {
    return request<any>('users/register', { method: 'POST', body: JSON.stringify(body) });
  },
  getUserCards(userId: string) {
    return request<any[]>(`users/${userId}/cards`);
  },
  addUserCard(userId: string, body: { bankCardId: number }) {
    return request<any>(`users/${userId}/cards`, { method: 'POST', body: JSON.stringify(body) });
  },
  removeUserCard(userId: string, cardId: string) {
    return request<{ success: boolean }>(`users/${userId}/cards/${cardId}`, { method: 'DELETE' });
  },

  // Sale Events
  getSaleEvents() {
    return request<any[]>('sale-events');
  },
};