import { isLoggedIn, getUser, logout } from './state.js';
import { openAuthModal } from './modal.js';

export function initHeader() {
  initMobileMenu();
  initAccountDropdown();
  initHeaderGates();
  initSearchGate();
  updateAccountDropdown();
}

function initMobileMenu() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const actions = document.getElementById('headerActions');

  if (!mobileBtn || !actions) return;

  mobileBtn.addEventListener('click', (event) => {
    event.stopPropagation();

    const isOpen = actions.classList.toggle('is-active');
    mobileBtn.setAttribute('aria-expanded', String(isOpen));

    const icon = mobileBtn.querySelector('i');

    if (icon) {
      icon.classList.toggle('bi-list', !isOpen);
      icon.classList.toggle('bi-x-lg', isOpen);
    }
  });

  actions.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  document.addEventListener('click', () => {
    closeMobileMenu();
  });
}

function closeMobileMenu() {
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const actions = document.getElementById('headerActions');
  const icon = mobileBtn?.querySelector('i');

  actions?.classList.remove('is-active');
  mobileBtn?.setAttribute('aria-expanded', 'false');

  if (icon) {
    icon.classList.add('bi-list');
    icon.classList.remove('bi-x-lg');
  }
}

function initAccountDropdown() {
  const dropdown = document.getElementById('accountDropdown');
  const button = document.getElementById('accountDropdownBtn');
  const menu = document.getElementById('accountMenu');

  if (!dropdown || !button || !menu) return;

  button.addEventListener('click', (event) => {
    event.stopPropagation();

    const isOpen = dropdown.classList.toggle('is-active');
    button.setAttribute('aria-expanded', String(isOpen));
  });

  menu.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  document.addEventListener('click', () => {
    closeAccountDropdown();
  });

  document.getElementById('accountLogoutBtn')?.addEventListener('click', () => {
    logout();
    updateAccountDropdown();
    closeAccountDropdown();
    closeMobileMenu();
    window.dispatchEvent(new CustomEvent('ttoyou:auth-changed'));
  });

  window.addEventListener('ttoyou:auth-changed', () => {
    updateAccountDropdown();
  });
}

function closeAccountDropdown() {
  const dropdown = document.getElementById('accountDropdown');
  const button = document.getElementById('accountDropdownBtn');

  dropdown?.classList.remove('is-active');
  button?.setAttribute('aria-expanded', 'false');
}

function initHeaderGates() {
  document.querySelectorAll('[data-requires-auth]').forEach((item) => {
    item.addEventListener('click', () => {
      if (!isLoggedIn()) {
        openAuthModal(`${item.dataset.requiresAuth} requires login or signup first.`);
      }
    });
  });

  document.querySelectorAll('[data-account-gate]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (!isLoggedIn()) {
        event.preventDefault();
        openAuthModal(`${link.dataset.accountGate} requires login or signup first.`);
        closeAccountDropdown();
      }
    });
  });

  document.querySelectorAll('[data-auth-focus]').forEach((item) => {
    item.addEventListener('click', (event) => {
      event.preventDefault();

      const authType = item.dataset.authFocus === 'signup' ? 'signup' : 'login';
      const message = authType === 'signup'
        ? 'Create your TtoYou account to continue.'
        : 'Login to your TtoYou account to continue.';

      openAuthModal(message);
      focusAuthPanel(authType);
      closeAccountDropdown();
      closeMobileMenu();
    });
  });

  document.querySelectorAll('[data-mobile-auth]').forEach((button) => {
    button.addEventListener('click', () => {
      const authType = button.dataset.mobileAuth === 'signup' ? 'signup' : 'login';
      const message = authType === 'signup'
        ? 'Create your TtoYou account to continue.'
        : 'Login to your TtoYou account to continue.';

      openAuthModal(message);
      focusAuthPanel(authType);
      closeMobileMenu();
    });
  });
}

function initSearchGate() {
  const searchForm = document.getElementById('globalSearchForm');
  const searchInput = document.getElementById('globalSearchInput');
  const searchCategory = document.getElementById('globalSearchCategory');

  if (!searchForm) return;

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const query = searchInput?.value?.trim() || '';
    const category = searchCategory?.value || 'all';

    if (!isLoggedIn()) {
      openAuthModal('Search requires login or signup first.');
      focusAuthPanel('login');
      return;
    }

    const targetUrl = `flow.html?service=search&category=${encodeURIComponent(category)}&q=${encodeURIComponent(query)}`;
    window.location.href = targetUrl;
  });
}

function focusAuthPanel(type = 'login') {
  const authPanel = document.getElementById('authPanel');

  if (authPanel) {
    authPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  window.dispatchEvent(new CustomEvent('ttoyou:auth-focus', {
    detail: { type }
  }));
}

function updateAccountDropdown() {
  const greeting = document.getElementById('accountGreeting');
  const guestMenu = document.getElementById('accountGuestMenu');
  const userMenu = document.getElementById('accountUserMenu');
  const userEmail = document.getElementById('accountUserEmail');
  const logoutBtn = document.getElementById('accountLogoutBtn');
  const loginLink = document.querySelector('[data-account-link="login"]');
  const signupLink = document.querySelector('[data-account-link="signup"]');

  if (isLoggedIn()) {
    const user = getUser();
    const email = user?.email || user?.name || 'User';

    if (greeting) greeting.textContent = 'Hello';
    if (userEmail) userEmail.textContent = email;

    guestMenu?.classList.add('d-none');
    userMenu?.classList.remove('d-none');
    logoutBtn?.classList.remove('d-none');
    loginLink?.classList.add('d-none');
    signupLink?.classList.add('d-none');

    return;
  }

  if (greeting) greeting.textContent = 'Hello, sign in';

  guestMenu?.classList.remove('d-none');
  userMenu?.classList.add('d-none');
  logoutBtn?.classList.add('d-none');
  loginLink?.classList.remove('d-none');
  signupLink?.classList.remove('d-none');
}