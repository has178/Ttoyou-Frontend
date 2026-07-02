let toastTimer = null;

export function initModal() {
  initAuthToast();
  initPaymentModal();
}

export function openAuthModal(message = 'Please register or login to TtoYou') {
  showAuthToast(message);
}

export function openPaymentModal(title = 'Payment', text = 'Stripe payment placeholder.') {
  const modal = document.getElementById('paymentModal');
  const titleEl = document.getElementById('paymentModalTitle');
  const textEl = document.getElementById('paymentModalText');

  if (titleEl) titleEl.textContent = title;
  if (textEl) textEl.textContent = text;

  modal?.classList.add('is-active');
  modal?.setAttribute('aria-hidden', 'false');
}

function initAuthToast() {
  document.getElementById('authToastClose')?.addEventListener('click', () => {
    closeAuthToast();
  });
}

function showAuthToast(message) {
  const toast = document.getElementById('authToast');
  const messageEl = document.getElementById('authToastMessage');

  if (!toast) {
    alert(message);
    return;
  }

  if (messageEl) {
    messageEl.textContent = normalizeAuthMessage(message);
  }

  window.clearTimeout(toastTimer);

  toast.classList.add('is-active');

  toastTimer = window.setTimeout(() => {
    closeAuthToast();
  }, 2800);
}

function closeAuthToast() {
  const toast = document.getElementById('authToast');

  toast?.classList.remove('is-active');
  window.clearTimeout(toastTimer);
}

function initPaymentModal() {
  const modal = document.getElementById('paymentModal');

  document.querySelectorAll('[data-close-payment]').forEach((button) => {
    button.addEventListener('click', () => {
      closePaymentModal();
    });
  });

  modal?.addEventListener('click', (event) => {
    if (event.target === modal) {
      closePaymentModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closePaymentModal();
      closeAuthToast();
    }
  });
}

function closePaymentModal() {
  const modal = document.getElementById('paymentModal');

  modal?.classList.remove('is-active');
  modal?.setAttribute('aria-hidden', 'true');
}

function normalizeAuthMessage(message) {
  if (!message) return 'Please register or login to TtoYou';

  const lower = message.toLowerCase();

  if (
    lower.includes('login') ||
    lower.includes('sign up') ||
    lower.includes('signup') ||
    lower.includes('register')
  ) {
    return 'Please register or login to TtoYou';
  }

  return message;
}