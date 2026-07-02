import { initHeader } from './modules/header.js';
import { initServices } from './modules/services.js';
import { initAuth } from './modules/auth.js';
import { initModal } from './modules/modal.js';
import { initCart } from './modules/cart.js';
import { initGlobalSearch } from './modules/search.js';

async function loadSection(targetId, path) {
  const target = document.getElementById(targetId);
  if (!target) return;

  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Could not load ${path}`);
    target.innerHTML = await response.text();
  } catch (error) {
    console.error(error);
    target.innerHTML = `<div style="padding:18px;color:#fff;background:#2a2026;border:1px solid #f5a9c8;border-radius:16px;">Failed to load ${path}. Check file path.</div>`;
  }
}

async function initApp() {
  await Promise.all([
    loadSection('appHeader', 'sections/header.html'),
    loadSection('serviceTabsSection', 'sections/service-tabs.html'),
    loadSection('authPanel', 'sections/auth-panel.html'),
    loadSection('appFooter', 'sections/footer.html'),
    loadSection('modalRoot', 'sections/modal.html')
  ]);

  initHeader();
  initServices();
  initAuth();
  initModal();
  initCart();
  initGlobalSearch();
}

initApp();
