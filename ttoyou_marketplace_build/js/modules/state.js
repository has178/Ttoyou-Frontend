const AUTH_KEY = 'ttoyou_auth_user';
const CART_KEY = 'ttoyou_cart_items';

export const state = {
  get user() {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  },
  set user(value) {
    if (!value) localStorage.removeItem(AUTH_KEY);
    else localStorage.setItem(AUTH_KEY, JSON.stringify(value));
  },
  get cart() {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return []; }
  },
  set cart(value) {
    localStorage.setItem(CART_KEY, JSON.stringify(value));
  }
};

export function isLoggedIn() {
  return Boolean(state.user);
}

export function getUser() {
  return state.user;
}

export function logout() {
  state.user = null;
}
