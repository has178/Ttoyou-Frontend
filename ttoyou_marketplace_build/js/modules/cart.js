import { state, isLoggedIn } from './state.js';
import { openAuthModal } from './modal.js';

export function initCart() {
  updateCartBadge();
  document.getElementById('cartButton')?.addEventListener('click', () => {
    if (!isLoggedIn()) {
      openAuthModal('Login or sign up to view and manage your cart.');
      return;
    }
    const count = state.cart.length;
    alert(count ? `You have ${count} item(s) in your cart.` : 'Your cart is empty.');
  });
}

export function addToCart(product) {
  if (!isLoggedIn()) {
    openAuthModal('Login or sign up to add products to your cart.');
    return;
  }
  state.cart = [...state.cart, product];
  updateCartBadge();
}

export function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const count = state.cart.length;
  badge.textContent = count;
  badge.classList.toggle('has-items', count > 0);
}
