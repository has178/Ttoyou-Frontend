import { state } from './state.js';

const PENDING_REDIRECT_KEY = 'ttoyou_pending_redirect';

export function initAuth() {
  bindAuthTabs();
  bindAuthForms();
  bindPasswordToggles();
  bindAuthFocusLinks();
  updateAuthStatus();
}

export function updateAuthStatus() {
  const text = document.getElementById('authStatusText');
  const user = state.user;

  if (text) {
    text.textContent = user ? `Logged in as ${user.name || user.email}` : '';
  }

  window.dispatchEvent(new CustomEvent('ttoyou:auth-changed'));
}

function bindAuthTabs() {
  const buttons = document.querySelectorAll('[data-auth-tab]');

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      showAuthTab(button.dataset.authTab);
    });
  });
}

export function showAuthTab(tab) {
  const authPanel = document.getElementById('authPanel');

  document.querySelectorAll('[data-auth-tab]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.authTab === tab);
  });

  document.querySelectorAll('[data-auth-panel]').forEach((panel) => {
    panel.classList.toggle('is-active', panel.dataset.authPanel === tab);
  });

  authPanel?.classList.add('is-open');
}

function bindAuthForms() {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  loginForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(loginForm);
    const email = data.get('email');

    state.user = {
      email,
      name: email
    };

    updateAuthStatus();
    continueAfterAuth();
  });

  signupForm?.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(signupForm);
    const firstName = data.get('firstName');
    const contact = data.get('contact');

    state.user = {
      email: contact,
      name: firstName || contact || 'TtoYou User'
    };

    updateAuthStatus();
    continueAfterAuth();
  });
}

function continueAfterAuth() {
  const redirectUrl = localStorage.getItem(PENDING_REDIRECT_KEY);

  if (redirectUrl) {
    localStorage.removeItem(PENDING_REDIRECT_KEY);
    window.location.href = redirectUrl;
    return;
  }

  alert('Logged in successfully. You can now continue your action.');
}

function bindPasswordToggles() {
  document.querySelectorAll('[data-toggle-password]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = button.parentElement.querySelector('input');

      if (!input) return;

      input.type = input.type === 'password' ? 'text' : 'password';

      button.innerHTML = input.type === 'password'
        ? '<i class="bi bi-eye"></i>'
        : '<i class="bi bi-eye-slash"></i>';
    });
  });
}

function bindAuthFocusLinks() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-auth-focus]');

    if (!link) return;

    showAuthTab(link.dataset.authFocus);

    setTimeout(() => {
      document.getElementById('authPanel')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 50);
  });

  window.addEventListener('ttoyou:auth-focus', (event) => {
    const type = event.detail?.type || 'login';
    showAuthTab(type);
  });
}
function bindSocialAuthButtons() {
  document.querySelectorAll('[data-auth-social]').forEach((button) => {
    button.addEventListener('click', () => {
      const provider = button.dataset.authSocial;

      openFakeSocialLogin(provider);
    });
  });
}

function openFakeSocialLogin(provider) {
  const providerName = provider.charAt(0).toUpperCase() + provider.slice(1);

  alert(`${providerName} login placeholder. Connect real OAuth later.`);
}