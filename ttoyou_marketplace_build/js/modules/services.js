/* ==========================================================================
   TtoYou Services / Tabs Module
   --------------------------------------------------------------------------
   Controls landing page tab sections:
   Mall, Wall, Sell 2C, Sell 2B, Advertise, Reviews, and Pricing.
   ========================================================================== */

import { serviceMeta } from '../data/services.js';
import { products } from '../data/products.js';
import { wallFeedItems } from '../data/wallFeed.js';
import { b2bPlans } from '../data/b2bPlans.js';
import { addToCart } from './cart.js';
import { isLoggedIn } from './state.js';
import { openAuthModal, openPaymentModal } from './modal.js';

/* ==========================================================================
   Redirect URLs / LocalStorage Keys
   --------------------------------------------------------------------------
   Update these URLs when live TtoYou routes change.
   ========================================================================== */

const MALL_REDIRECT_URL = 'https://ttoyou.com/mall/B2C';
const PENDING_REDIRECT_KEY = 'ttoyou_pending_redirect';

const PAYMENT_REDIRECT_URL = 'https://ttoyou.com/mall/B2C/ttoyoupay/';
const AFTER_PAYMENT_REDIRECT_KEY = 'ttoyou_after_payment_redirect';
const B2B_STORE_REDIRECT_URL = 'https://ttoyou.com/create-store/B2B';

const FLOW_URLS = {
  mall: 'https://ttoyou.com/mall/B2C',
  b2c: 'https://ttoyou.com/stores/registration',
  b2b: B2B_STORE_REDIRECT_URL,
  b2bPayment: PAYMENT_REDIRECT_URL,
  ads: 'https://ttoyou.com/advertise/create',
  wall: 'https://ttoyou.com/wall',
  wallHome: 'https://ttoyou.com/wall',
  wallVideos: 'https://ttoyou.com/wall/videos',
  wallSearch: 'https://ttoyou.com/wall/search',
  wallDashboard: 'https://ttoyou.com/wall/dashboard',
  wallNews: 'https://ttoyou.com/wall/news',
  reviews: 'https://ttoyou.com/reviews',
  pricing: 'https://ttoyou.com/pricing',
  influencers: 'https://ttoyou.com/influencer-dashboard',
  chat: 'https://ttoyou.com/chat',
  realEstate: 'https://ttoyou.com/real-estate',
  ratings: 'https://ttoyou.com/ratings'
};

/* ==========================================================================
   Main Tab Renderer Map
   --------------------------------------------------------------------------
   Add a new tab here only after adding it in js/data/services.js.
   ========================================================================== */

const renderers = {
  mall: renderMall,
  wall: renderWall,
  b2c: renderB2C,
  b2b: renderB2B,
  ads: renderAds,
  reviews: renderReviews,
  pricing: renderPricing
};

/* ==========================================================================
   Module Init
   ========================================================================== */

export function initServices() {
  bindDesktopNav();
  renderDesktop('mall');
  renderMobileAccordion();
}

/* ==========================================================================
   Desktop / Mobile Tab Controls
   ========================================================================== */

function bindDesktopNav() {
  document.querySelectorAll('#serviceNav button').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('#serviceNav button').forEach((item) => {
        item.classList.remove('is-active');
      });

      button.classList.add('is-active');
      renderDesktop(button.dataset.service);
    });
  });
}

function renderDesktop(key) {
  const target = document.getElementById('serviceDesktopPanel');

  if (!target) return;

  target.innerHTML = renderPanel(key);
  bindPanelEvents(target);
}

function renderMobileAccordion() {
  const target = document.getElementById('serviceMobileAccordion');

  if (!target) return;

  target.innerHTML = serviceMeta.map((service, index) => `
    <article class="mobile-service-item ${index === 0 ? 'is-active' : ''}">
      <button type="button" class="mobile-service-toggle">
        <span>
          <i class="bi ${service.icon}"></i>
          ${service.label}
        </span>
        <i class="bi bi-chevron-down"></i>
      </button>

      <div class="mobile-service-content">
        ${renderPanel(service.key)}
      </div>
    </article>
  `).join('');

  target.querySelectorAll('.mobile-service-item').forEach((item) => {
    const toggle = item.querySelector('.mobile-service-toggle');

    toggle?.addEventListener('click', () => {
      const wasActive = item.classList.contains('is-active');

      target.querySelectorAll('.mobile-service-item').forEach((other) => {
        other.classList.remove('is-active');
      });

      if (!wasActive) {
        item.classList.add('is-active');

        window.setTimeout(() => {
          const headerOffset = 92;
          const itemTop = item.getBoundingClientRect().top + window.scrollY;
          const scrollTo = Math.max(itemTop - headerOffset, 0);

          window.scrollTo({
            top: scrollTo,
            behavior: 'smooth'
          });

          const wallNav = item.querySelector('.wall-instagram-sidebar');
          const wallFeed = item.querySelector('.wall-instagram-feed');

          if (wallNav) wallNav.scrollLeft = 0;
          if (wallFeed) wallFeed.scrollTop = 0;
        }, 80);
      }
    });
  });

  bindPanelEvents(target);
}

function renderPanel(key = 'mall') {
  return `
    <div class="service-panel" data-panel="${key}">
      ${renderers[key] ? renderers[key]() : renderMall()}
    </div>
  `;
}

/* ==========================================================================
   Mall Section
   --------------------------------------------------------------------------
   Client flow:
   - Show product cards directly.
   - Any product click asks login/signup.
   - Add to cart asks login/signup first, then redirects to Mall.
   ========================================================================== */

function renderMall() {
  return `
    <div class="product-grid mall-product-list">
      ${renderProducts()}
    </div>
  `;
}

function renderProducts() {
  return products.map((product) => `
    <article class="product-card mall-product-card" data-mall-product="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.style.display='none'">
      </div>

      <div class="product-body">
        <div class="product-category">${capitalize(product.category)}</div>
        <h3>${product.name}</h3>
        <div class="price">$${product.price}</div>

        <ul class="feature-list">
          ${product.features.map((feature) => `<li>${feature}</li>`).join('')}
        </ul>

        <button type="button" class="btn-brand w-100" data-add-cart="${product.id}">
          <i class="bi bi-cart-plus"></i>
          Add to Cart
        </button>
      </div>
    </article>
  `).join('');
}

/* ==========================================================================
   Wall Section
   --------------------------------------------------------------------------
   Instagram-style layout:
   - Left vertical sidebar.
   - Home, Videos, Search, Dashboard, News.
   - Up to 5 feed items.
   - Every interaction asks login/signup first.
   ========================================================================== */

function renderWall() {
  return `
    <div class="wall-instagram-layout">
      <aside class="wall-instagram-sidebar" aria-label="Wall navigation">
        <button type="button" class="is-active" data-gate="Wall Home" data-redirect="wallHome">
          <i class="bi bi-house-fill"></i>
          <span>Home</span>
        </button>

        <button type="button" data-gate="Wall Videos" data-redirect="wallVideos">
          <i class="bi bi-play-btn"></i>
          <span>Videos</span>
        </button>

        <button type="button" data-gate="Wall Search" data-redirect="wallSearch">
          <i class="bi bi-search"></i>
          <span>Search</span>
        </button>

        <button type="button" data-gate="Wall Dashboard" data-redirect="wallDashboard">
          <i class="bi bi-bar-chart"></i>
          <span>Dashboard</span>
        </button>

        <button type="button" data-gate="Wall News" data-redirect="wallNews">
          <i class="bi bi-newspaper"></i>
          <span>News</span>
        </button>
      </aside>

      <div class="wall-instagram-feed">
        ${wallFeedItems.slice(0, 5).map((item) => renderWallPost(item)).join('')}
      </div>
    </div>
  `;
}

function renderWallPost(item) {
  const isVideo = item.type === 'video';
  const isNews = item.type === 'news';

  return `
    <article class="wall-feed-card" data-gate="${item.title}" data-redirect="${item.redirect}">
      <div class="wall-feed-media">
        <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.style.display='none'">

        <span class="wall-feed-type ${item.type}">
          <i class="bi ${isVideo ? 'bi-play-fill' : isNews ? 'bi-newspaper' : 'bi-image'}"></i>
          ${item.type}
        </span>

        ${isVideo ? `
          <button type="button" class="wall-play-btn" data-gate="${item.title}" data-redirect="${item.redirect}" aria-label="Play video">
            <i class="bi bi-play-fill"></i>
          </button>
        ` : ''}
      </div>

      <div class="wall-feed-actions">
        <div class="wall-feed-action-left">
          <button type="button" data-gate="Like ${item.title}" data-redirect="${item.redirect}" aria-label="Like">
            <i class="bi bi-heart"></i>
            <span>${item.likes}</span>
          </button>

          <button type="button" data-gate="Comment on ${item.title}" data-redirect="${item.redirect}" aria-label="Comment">
            <i class="bi bi-chat"></i>
            <span>${item.comments}</span>
          </button>

          <button type="button" data-gate="Share ${item.title}" data-redirect="${item.redirect}" aria-label="Share">
            <i class="bi bi-send"></i>
            <span>${item.shares}</span>
          </button>
        </div>

        <button type="button" data-gate="Save ${item.title}" data-redirect="${item.redirect}" aria-label="Save">
          <i class="bi bi-bookmark"></i>
        </button>
      </div>

      <div class="wall-feed-caption">
        <p>
          <strong>${item.username}</strong>
          ${item.caption}
        </p>

        <button type="button" class="wall-more-btn" data-gate="Read more ${item.title}" data-redirect="${item.redirect}">
          more
        </button>
      </div>
    </article>
  `;
}

/* ==========================================================================
   Sell 2C Section
   --------------------------------------------------------------------------
   Client flow:
   - Only show the four benefits.
   - Any click asks login/signup.
   - After login redirect to store registration.
   ========================================================================== */

function renderB2C() {
  return `
    <div class="sell-2c-panel">
      <div class="sell-2c-benefits">
        ${renderSell2CBenefit(
          'bi-cash-coin',
          'Start selling for free',
          'No registration charge or upfront cost.'
        )}

        ${renderSell2CBenefit(
          'bi-box-seam',
          'List products at no cost',
          'Reach customers directly through your TtoYou store.'
        )}

        ${renderSell2CBenefit(
          'bi-percent',
          'Pay only when you sell',
          'Keep your start simple and only pay after a successful sale.'
        )}

        ${renderSell2CBenefit(
          'bi-person-badge',
          'Show your seller identity',
          'Display your own seller name and logo on the product details page.'
        )}
      </div>
    </div>
  `;
}

function renderSell2CBenefit(icon, title, description) {
  return `
    <article class="sell-2c-benefit-card" data-gate="Create B2C Store" data-redirect="b2c">
      <div class="sell-2c-benefit-icon">
        <i class="bi ${icon}"></i>
      </div>

      <div>
        <h3>${title}</h3>
        <p>${description}</p>
      </div>
    </article>
  `;
}

/* ==========================================================================
   Sell 2B Section
   --------------------------------------------------------------------------
   Client flow:
   - Show B2B subscription plans.
   - No plan notes block.
   - No extra paragraph under title.
   - Annual switch shows save 20%.
   - Feature bullets use * mark.
   - Plan click asks login/signup, then redirects to payment.
   ========================================================================== */

function renderB2B() {
  return `
    <div class="sell-2b-panel">
      <div class="sell-2b-head">
        <h2>B2B subscription plans</h2>
      </div>

      <div class="b2b-billing-switch" role="group" aria-label="B2B billing period">
        <button type="button" class="is-active" data-b2b-billing="monthly">Monthly</button>
        <button type="button" data-b2b-billing="annual">
          Annual <span>(save 20%)</span>
        </button>
      </div>

      <div class="b2b-plan-grid">
        ${b2bPlans.map((plan) => renderB2BPlanCard(plan)).join('')}
      </div>
    </div>
  `;
}

function renderB2BPlanCard(plan) {
  return `
    <article class="b2b-plan-card ${plan.featured ? 'is-featured' : ''}">
      <div class="b2b-plan-top">
        <span class="b2b-plan-badge">${plan.badge}</span>
        <h3>${plan.name}</h3>

        <div class="b2b-plan-price">
          <span class="b2b-price-monthly">$${plan.monthlyPrice}</span>
          <span class="b2b-price-annual d-none">$${plan.annualMonthlyPrice}</span>
          <small>/month</small>
        </div>

        <p class="b2b-annual-note">
          <span class="b2b-price-monthly">or $${plan.annualMonthlyPrice}/month annually</span>
          <span class="b2b-price-annual d-none">billed annually</span>
        </p>
      </div>

      <ul class="b2b-feature-list">
        ${renderB2BFeature('Product listings', plan.productListings)}
        ${renderB2BFeature('Verified Seller badge', plan.verifiedSellerBadge)}
        ${renderB2BFeature('Transaction showcase', plan.transactionShowcase)}
        ${renderB2BFeature('Hero products', plan.heroProducts)}
        ${renderB2BFeature('RFQ responses', plan.rfqResponses)}
        ${renderB2BFeature('Extra RFQs after limit', plan.extraRfqs)}
        ${renderB2BFeature('Order handling fee', plan.orderHandlingFee)}
        ${renderB2BFeature('Trade Assurance payout', plan.tradeAssurancePayout)}
        ${renderB2BFeature('Dashboard and analytics', plan.dashboardAnalytics)}
        ${renderB2BFeature('Seller brand identity', plan.sellerBrandIdentity)}
      </ul>

      <button
        type="button"
        class="btn-brand w-100"
        data-buy-plan="b2b:${plan.id}:${plan.name}:$${plan.monthlyPrice}/month"
      >
        Select Plan
      </button>
    </article>
  `;
}

function renderB2BFeature(title, value) {
  return `
    <li>
      <span class="b2b-feature-mark">*</span>
      <div>
        <strong>${title}</strong>
        <span>${value}</span>
      </div>
    </li>
  `;
}

/* ==========================================================================
   Advertise Section
   --------------------------------------------------------------------------
   Client flow:
   - Show 4 ad categories.
   - Show $5 ad copy.
   - Any click asks login/signup and redirects to ad creation.
   ========================================================================== */

function renderAds() {
  return `
    <div class="advertise-panel">
      <div class="advertise-categories">
        ${renderAdvertiseCategory(
          'bi-megaphone',
          'Promote Your Brand',
          'Build brand visibility with marketplace ad placements.'
        )}

        ${renderAdvertiseCategory(
          'bi-eye',
          'Get More Attention',
          'Place your offers where users are already browsing.'
        )}

        ${renderAdvertiseCategory(
          'bi-people',
          'Get More Customers',
          'Turn marketplace interest into real customer action.'
        )}

        ${renderAdvertiseCategory(
          'bi-magic',
          'Create A Custom Ad',
          'Design a campaign around your product, service, or goal.'
        )}
      </div>

      <div class="advertise-copy-card" data-gate="Create Ad" data-redirect="ads">
        <div>
          <h2>Launch ads your way</h2>
        </div>

        <ul class="advertise-copy-list">
          <li><i class="bi bi-currency-dollar"></i>Create ads from $5.</li>
          <li><i class="bi bi-wallet2"></i>Set a daily or lifetime budget.</li>
          <li><i class="bi bi-sliders"></i>Build ads your way.</li>
          <li><i class="bi bi-graph-up-arrow"></i>Track results with insights.</li>
        </ul>

        <button type="button" class="btn-brand" data-gate="Create Ad" data-redirect="ads">
          Create Ad
        </button>
      </div>
    </div>
  `;
}

function renderAdvertiseCategory(icon, title, description) {
  return `
    <article class="advertise-category-card" data-gate="${title}" data-redirect="ads">
      <div class="advertise-category-icon">
        <i class="bi ${icon}"></i>
      </div>

      <h3>${title}</h3>
      <p>${description}</p>
    </article>
  `;
}

/* ==========================================================================
   Reviews Section
   --------------------------------------------------------------------------
   Includes:
   - User statistics
   - Endorsements
   - Partners
   - Compliances
   - Ratings
   ========================================================================== */

function renderReviews() {
  return `
    <div class="reviews-panel-clean">
      <section class="reviews-clean-section">
        <div class="reviews-clean-head">
          <h2>Trusted by users, sellers, advertisers, and partners</h2>
          <p>
            A clean view of TtoYou activity, endorsements, partners, compliance symbols,
            and ratings. These areas can connect with real backend and verified review data later.
          </p>
        </div>
      </section>

      <section class="reviews-clean-section">
        <div class="reviews-section-title">
          <h3>User Statistics</h3>
        </div>

        <div class="stats-counter-row">
          ${renderSimpleStat('12.8K+', 'No. of users', 'Registered users through social or regular signup.')}
          ${renderSimpleStat('2.4K', 'Visitors today', 'Total number of visitors on the site today.')}
          ${renderSimpleStat('86K+', 'Visitors this month', 'Total number of visitors this month.')}
        </div>
      </section>

      <section class="reviews-clean-section">
        <div class="reviews-section-title">
          <h3>Endorsements</h3>
        </div>

        <div class="testimonial-grid-clean">
          ${renderTestimonialCard(
            'assets/images/testimonials/vedran.jpg',
            'Vedran Modric',
            'Advertising',
            'The ad creation process is remarkably simple and stress-free. My site saw a quick influx of traffic after I launched my first one.'
          )}

          ${renderTestimonialCard(
            'assets/images/testimonials/alan.jpg',
            'Alan Honan',
            'Real Estate',
            'Real Estate Listings are intuitive and fast. I have already received numerous inquiries for my listing.'
          )}

          ${renderTestimonialCard(
            'assets/images/testimonials/josef.jpg',
            'Josef Varvinec',
            'B2B Selling',
            'Selling on this platform is effortless. I just picked a plan, signed up, and began selling. It was truly straightforward.'
          )}

          ${renderTestimonialCard(
            'assets/images/testimonials/marketa.jpg',
            'Marketa Foltova',
            'Mall Shopping',
            'The product range is fantastic. They consistently offer new and fresh items.'
          )}
        </div>
      </section>

      <section class="reviews-clean-section">
        <div class="reviews-section-title">
          <h3>Partners</h3>
        </div>

        <div class="partner-logo-grid-clean">
          ${renderPartnerLogo('assets/images/partners/stripe.png', 'Stripe')}
          ${renderPartnerLogo('assets/images/partners/avalara.png', 'Avalara')}
          ${renderPartnerLogo('assets/images/partners/google.png', 'Google')}
          ${renderPartnerLogo('assets/images/partners/usps.png', 'USPS')}
          ${renderPartnerLogo('assets/images/partners/ups.png', 'UPS')}
          ${renderPartnerLogo('assets/images/partners/fedex.png', 'FedEx')}
        </div>
      </section>

      <section class="reviews-clean-section">
        <div class="reviews-section-title">
          <h3>Compliances</h3>
        </div>

        <div class="compliance-logo-grid-clean">
          ${renderComplianceLogo('assets/images/compliance/pci-dss.png', 'PCI DSS')}
          ${renderComplianceLogo('assets/images/compliance/ccpa.png', 'CCPA Compliant')}
          ${renderComplianceLogo('assets/images/compliance/dmca.png', 'DMCA Compliant')}
        </div>
      </section>

      <section class="reviews-clean-section">
        <div class="reviews-section-title">
          <h3>Ratings</h3>
        </div>

        <div class="ratings-strip-clean">
          ${renderSimpleRating('Google Reviews', '4.9/5')}
          ${renderSimpleRating('Capterra', '4.3/5')}
          ${renderSimpleRating('Gartner', '4.1/5')}
          ${renderSimpleRating('Glassdoor', '4.2/5')}
        </div>
      </section>
    </div>
  `;
}

function renderSimpleStat(value, label, description) {
  return `
    <article class="simple-stat-item" data-gate="${label}" data-redirect="reviews">
      <strong>${value}</strong>
      <h4>${label}</h4>
      <p>${description}</p>
    </article>
  `;
}

function renderTestimonialCard(image, name, category, quote) {
  return `
    <article class="testimonial-clean-card" data-gate="${name} endorsement" data-redirect="reviews">
      <div class="testimonial-clean-avatar">
        <img src="${image}" alt="${name}" loading="lazy" onerror="this.style.display='none'">
      </div>

      <div class="testimonial-clean-stars">
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-half"></i>
      </div>

      <p>“${quote}”</p>

      <div class="testimonial-clean-person">
        <strong>${name}</strong>
        <span>${category}</span>
      </div>
    </article>
  `;
}

function renderPartnerLogo(image, name) {
  return `
    <article class="partner-logo-card-clean" data-gate="${name}" data-redirect="reviews">
      <img src="${image}" alt="${name}" loading="lazy" onerror="this.style.display='none'">
      <strong>${name}</strong>
    </article>
  `;
}

function renderComplianceLogo(image, name) {
  return `
    <article class="compliance-logo-card-clean" data-gate="${name}" data-redirect="reviews">
      <img src="${image}" alt="${name}" loading="lazy" onerror="this.style.display='none'">
      <strong>${name}</strong>
    </article>
  `;
}

function renderSimpleRating(name, score) {
  return `
    <article class="rating-clean-card" data-gate="${name}" data-redirect="reviews">
      <strong>${score}</strong>
      <span>${name}</span>
      <div class="rating-clean-stars">
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-fill"></i>
        <i class="bi bi-star-half"></i>
      </div>
    </article>
  `;
}

/* ==========================================================================
   Pricing Section
   --------------------------------------------------------------------------
   Updated structure:
   - Left side pricing tabs.
   - Right side selected pricing details.
   - No extra CTA buttons.
   - Click active panel to trigger login/signup and redirect.
   ========================================================================== */

function renderPricing() {
  const pricingTabs = [
    {
      key: 'b2b',
      icon: 'bi-buildings',
      label: 'B2B',
      badge: 'Subscription plans',
      title: 'B2B seller plans',
      description: 'Choose a B2B plan to sell wholesale, access RFQs, use seller tools, and continue to payment.',
      redirect: 'b2bPayment',
      gate: 'Sell 2B Pricing',
      plans: [
        {
          name: 'Silver',
          price: '$99/month',
          annual: '$79/month annually',
          points: ['100 listings', '50 RFQ responses', '3% order handling fee']
        },
        {
          name: 'Gold',
          price: '$199/month',
          annual: '$159/month annually',
          points: ['1,000 listings', '75 RFQ responses', '2.5% order handling fee']
        },
        {
          name: 'Platinum',
          price: '$299/month',
          annual: '$239/month annually',
          points: ['10,000 listings', '100 RFQ responses', '2% order handling fee']
        }
      ],
      info: [
        'Verified Seller badge options',
        'Dashboard and analytics included',
        'Trade Assurance payout after 30 days'
      ]
    },
    {
      key: 'real-estate',
      icon: 'bi-house-door',
      label: 'Real Estate',
      badge: 'Property plans',
      title: 'Real estate plans',
      description: 'Show real estate plans here for property listings, inquiries, and real estate platform growth.',
      redirect: 'realEstate',
      gate: 'Real Estate Pricing',
      plans: [
        {
          name: 'Starter',
          price: 'TBD',
          annual: 'Basic property listing plan',
          points: ['Add listings', 'Receive inquiries', 'Basic visibility']
        },
        {
          name: 'Professional',
          price: 'TBD',
          annual: 'For active real estate sellers',
          points: ['More listings', 'Lead tools', 'Better visibility']
        },
        {
          name: 'Enterprise',
          price: 'TBD',
          annual: 'For agencies and bulk property users',
          points: ['Bulk listing support', 'Team workflow', 'API-ready structure']
        }
      ],
      info: [
        'Real estate portal can remain separate',
        'Users can subscribe before listing',
        'Future payment flow can connect here'
      ]
    },
    {
      key: 'adverts',
      icon: 'bi-megaphone',
      label: 'Adverts',
      badge: 'From $5',
      title: 'Advertise on TtoYou',
      description: 'Create simple marketplace ads, set your budget, and track ad performance with insights.',
      redirect: 'ads',
      gate: 'Advert Pricing',
      plans: [
        {
          name: 'Brand Promotion',
          price: 'From $5',
          annual: 'Daily or lifetime budget',
          points: ['Promote your brand', 'Get more attention', 'Track insights']
        },
        {
          name: 'Customer Growth',
          price: 'Custom budget',
          annual: 'Flexible campaign setup',
          points: ['Get more customers', 'Target marketplace users', 'Control spending']
        },
        {
          name: 'Custom Ad',
          price: 'Custom',
          annual: 'Built around your campaign goal',
          points: ['Custom creative', 'Custom placement', 'Custom campaign flow']
        }
      ],
      info: [
        'Create ads from $5',
        'Set a daily or lifetime budget',
        'Build ads your way'
      ]
    },
    {
      key: 'b2c',
      icon: 'bi-shop',
      label: 'B2C Store',
      badge: 'Start free',
      title: 'Sell 2C pricing',
      description: 'Start selling to customers without registration charges or upfront cost.',
      redirect: 'b2c',
      gate: 'Sell 2C Pricing',
      plans: [
        {
          name: 'Free Store',
          price: '$0 upfront',
          annual: 'Pay only when you sell',
          points: ['Start selling for free', 'List products at no cost', 'Reach customers directly']
        },
        {
          name: 'Seller Identity',
          price: 'Included',
          annual: 'Show your brand on product pages',
          points: ['Seller name', 'Seller logo', 'Product detail visibility']
        },
        {
          name: 'Sales Based',
          price: 'No registration charge',
          annual: 'Simple seller entry',
          points: ['No upfront cost', 'Pay only when you sell', 'Store creation flow']
        }
      ],
      info: [
        'No registration charge',
        'No product listing cost',
        'Seller name and logo shown on product details'
      ]
    },
    {
      key: 'influencer',
      icon: 'bi-stars',
      label: 'Influencer',
      badge: 'Earn 10%',
      title: 'Influencer earning',
      description: 'Refer users to TtoYou and earn commission through your contacts and audience.',
      redirect: 'influencers',
      gate: 'Influencer Pricing',
      plans: [
        {
          name: 'Referral Program',
          price: '10% commission',
          annual: 'Earn from qualified referrals',
          points: ['Refer and earn', 'Turn contacts into cash', 'Register now']
        },
        {
          name: 'Dashboard',
          price: 'Included',
          annual: 'Track referral activity',
          points: ['Influencer dashboard', 'Referral status', 'Growth tracking']
        }
      ],
      info: [
        'Refer and Earn 10% commission',
        'Turn your contacts into cash',
        'Register now'
      ]
    },
    {
      key: 'chat',
      icon: 'bi-chat-dots',
      label: 'Chat',
      badge: 'Free',
      title: 'Chat pricing',
      description: 'Free calls and private chats for TtoYou users.',
      redirect: 'chat',
      gate: 'Chat Pricing',
      plans: [
        {
          name: 'Free Chat',
          price: '$0',
          annual: 'Start chatting now',
          points: ['Free calls', 'Private chats', 'Maximum gossip']
        },
        {
          name: 'Messaging',
          price: 'Free',
          annual: 'Say everything. Pay nothing.',
          points: ['Private messaging', 'Marketplace communication', 'No chat fee']
        }
      ],
      info: [
        'Free calls',
        'Private chats',
        'Start Chatting now. It’s free.'
      ]
    },
    {
      key: 're-connect',
      icon: 'bi-diagram-3',
      label: 'RE Connect',
      badge: 'API tools',
      title: 'RE Connect',
      description: 'Real estate data tools for bulk uploads, website display, and listing APIs.',
      redirect: 'realEstate',
      gate: 'RE Connect Pricing',
      plans: [
        {
          name: 'Bulk Upload',
          price: 'Included',
          annual: 'Upload multiple properties',
          points: ['Upload properties in bulk', 'Save time', 'Manage listing data']
        },
        {
          name: 'Website Data',
          price: 'Included',
          annual: 'Display real estate data on your site',
          points: ['Embed listing data', 'Keep data updated', 'Use API structure']
        },
        {
          name: 'API Access',
          price: 'No extra cost',
          annual: 'Keep listings updated with APIs',
          points: ['Use APIs at no extra cost', 'Sync listings', 'Connect external sites']
        }
      ],
      info: [
        'Upload properties in bulk',
        'Display real estate data on your site',
        'Use our APIs at no extra cost'
      ]
    }
  ];

  return `
    <div class="pricing-switch-panel" data-pricing-switch>
      <aside class="pricing-switch-nav" aria-label="Pricing options">
        ${pricingTabs.map((tab, index) => `
          <button
            type="button"
            class="${index === 0 ? 'is-active' : ''}"
            data-pricing-tab="${tab.key}"
          >
            <i class="bi ${tab.icon}"></i>
            <span>${tab.label}</span>
          </button>
        `).join('')}
      </aside>

      <div class="pricing-switch-content">
        ${pricingTabs.map((tab, index) => renderPricingSwitchPane(tab, index === 0)).join('')}
      </div>
    </div>
  `;
}

function renderPricingSwitchPane(tab, isActive = false) {
  return `
    <article
      class="pricing-switch-pane ${isActive ? 'is-active' : ''}"
      data-pricing-pane="${tab.key}"
      data-gate="${tab.gate}"
      data-redirect="${tab.redirect}"
    >
      <div class="pricing-pane-icon">
        <i class="bi ${tab.icon}"></i>
      </div>

      <div class="pricing-pane-head">
        <span class="pricing-pane-badge">${tab.badge}</span>
        <h2>${tab.title}</h2>
        <p>${tab.description}</p>
      </div>

      <div class="pricing-plan-list">
        ${tab.plans.map((plan) => `
          <div class="pricing-mini-plan">
            <div>
              <h3>${plan.name}</h3>
              <strong>${plan.price}</strong>
              <small>${plan.annual}</small>
            </div>

            <ul>
              ${plan.points.map((point) => `
                <li>
                  <i class="bi bi-check-circle-fill"></i>
                  <span>${point}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        `).join('')}
      </div>

      <div class="pricing-info-list">
        ${tab.info.map((item) => `
          <span>
            <i class="bi bi-check2"></i>
            ${item}
          </span>
        `).join('')}
      </div>
    </article>
  `;
}

/* ==========================================================================
   Shared Render Helpers
   ========================================================================== */

function renderBenefit(icon, title, description, redirect = '') {
  return `
    <article class="benefit-card" data-gate="${title}" ${redirect ? `data-redirect="${redirect}"` : ''}>
      <i class="bi ${icon}"></i>
      <h3>${title}</h3>
      <p>${description}</p>
    </article>
  `;
}

function renderSteps(items) {
  return `
    <div class="steps-row">
      ${items.map((item, index) => `
        <div class="step-pill">
          <span>${index + 1}</span>
          ${item}
        </div>
      `).join('')}
    </div>
  `;
}

function renderPlanCard(plan, type) {
  return `
    <article class="plan-card ${plan.featured ? 'featured' : ''}">
      <h3>${plan.name}</h3>
      <div class="plan-price">${plan.price}</div>
      <p>${plan.description}</p>

      <ul class="feature-list">
        ${plan.features.map((feature) => `<li>${feature}</li>`).join('')}
      </ul>

      <button type="button" class="btn-brand w-100" data-buy-plan="${type}:${plan.id}:${plan.name}:${plan.price}">
        Select Plan
      </button>
    </article>
  `;
}

/* ==========================================================================
   Event Binding
   --------------------------------------------------------------------------
   All rendered HTML events are bound here after each tab render.
   ========================================================================== */

function bindPanelEvents(scope) {
  /* Pricing left tab switch */
  scope.querySelectorAll('[data-pricing-tab]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();

      const key = button.dataset.pricingTab;
      const panel = button.closest('[data-pricing-switch]');

      if (!panel) return;

      panel.querySelectorAll('[data-pricing-tab]').forEach((item) => {
        item.classList.toggle('is-active', item === button);
      });

      panel.querySelectorAll('[data-pricing-pane]').forEach((pane) => {
        pane.classList.toggle('is-active', pane.dataset.pricingPane === key);
      });
    });
  });

  /* B2B monthly / annual price switch */
  scope.querySelectorAll('[data-b2b-billing]').forEach((button) => {
    button.addEventListener('click', () => {
      const billing = button.dataset.b2bBilling;
      const panel = button.closest('.sell-2b-panel');

      if (!panel) return;

      panel.querySelectorAll('[data-b2b-billing]').forEach((item) => {
        item.classList.toggle('is-active', item === button);
      });

      panel.querySelectorAll('.b2b-price-monthly').forEach((item) => {
        item.classList.toggle('d-none', billing === 'annual');
      });

      panel.querySelectorAll('.b2b-price-annual').forEach((item) => {
        item.classList.toggle('d-none', billing !== 'annual');
      });
    });
  });

  /* Mall product card click */
  scope.querySelectorAll('[data-mall-product]').forEach((card) => {
    card.addEventListener('click', () => {
      handleMallAction();
    });
  });

  /* Mall add to cart */
  scope.querySelectorAll('[data-add-cart]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();

      const product = products.find((item) => String(item.id) === button.dataset.addCart);

      if (!product) return;

      if (!isLoggedIn()) {
        setPendingRedirect(MALL_REDIRECT_URL);
        openAuthModal('Login or sign up first to add this product to cart.');
        focusAuthPanel('login');
        return;
      }

      addToCart(product);
      window.location.href = MALL_REDIRECT_URL;
    });
  });

  /* General login-gated click behavior */
  scope.querySelectorAll('[data-gate]').forEach((item) => {
    item.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();

      const redirectKey = item.dataset.redirect;
      const redirectUrl = FLOW_URLS[redirectKey];

      if (redirectKey === 'b2bPayment') {
        localStorage.setItem(AFTER_PAYMENT_REDIRECT_KEY, B2B_STORE_REDIRECT_URL);

        if (!isLoggedIn()) {
          setPendingRedirect(PAYMENT_REDIRECT_URL);
          openAuthModal(`${item.dataset.gate} requires login or signup first.`);
          focusAuthPanel('login');
          return;
        }

        window.location.href = PAYMENT_REDIRECT_URL;
        return;
      }

      if (!isLoggedIn()) {
        if (redirectUrl) {
          setPendingRedirect(redirectUrl);
        }

        openAuthModal(`${item.dataset.gate} requires login or signup first.`);
        focusAuthPanel('login');
        return;
      }

      if (redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }

      alert(`${item.dataset.gate} unlocked.`);
    });
  });

  /* Plan purchase behavior */
  scope.querySelectorAll('[data-buy-plan]').forEach((button) => {
    button.addEventListener('click', () => {
      const [type, id, name, price] = button.dataset.buyPlan.split(':');

      if (type === 'b2b') {
        localStorage.setItem('ttoyou_selected_b2b_plan', JSON.stringify({
          id,
          name,
          price,
          selectedAt: new Date().toISOString()
        }));

        localStorage.setItem(AFTER_PAYMENT_REDIRECT_KEY, B2B_STORE_REDIRECT_URL);

        if (!isLoggedIn()) {
          setPendingRedirect(PAYMENT_REDIRECT_URL);
          openAuthModal(`Please login or sign up before buying ${name}.`);
          focusAuthPanel('login');
          return;
        }

        window.location.href = PAYMENT_REDIRECT_URL;
        return;
      }

      if (!isLoggedIn()) {
        const redirectUrl = type === 'ads' ? FLOW_URLS.ads : FLOW_URLS.pricing;

        if (redirectUrl) {
          setPendingRedirect(redirectUrl);
        }

        openAuthModal(`Please login or sign up before buying ${name}.`);
        focusAuthPanel('login');
        return;
      }

      openPaymentModal(
        `${name} - ${price}`,
        `${type.toUpperCase()} selected. Stripe Payment Intents placeholder for ${id}.`
      );
    });
  });
}

/* ==========================================================================
   Shared Actions
   ========================================================================== */

function handleMallAction() {
  if (!isLoggedIn()) {
    setPendingRedirect(MALL_REDIRECT_URL);
    openAuthModal('Login or sign up first to continue to Mall.');
    focusAuthPanel('login');
    return;
  }

  window.location.href = MALL_REDIRECT_URL;
}

function focusAuthPanel(tab = 'login') {
  window.dispatchEvent(new CustomEvent('ttoyou:auth-focus', {
    detail: { type: tab }
  }));

  setTimeout(() => {
    document.getElementById('authPanel')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }, 80);
}

function setPendingRedirect(url) {
  localStorage.setItem(PENDING_REDIRECT_KEY, url);
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}