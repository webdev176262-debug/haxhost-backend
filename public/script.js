/* =========================================================
   HAXHOST — script.js
   Vanilla JS, modular, no dependencies
   ========================================================= */

/* ---------------------------------------------------------
   CONFIG — Discord webhook for the contact form
   1. In Discord: Server Settings → Integrations → Webhooks → New Webhook
   2. Pick the channel that should receive reservation requests
   3. Copy the "Webhook URL" and paste it below
   Leave the placeholder as-is to keep the form working in demo mode
   (it will just show a confirmation toast without sending anything).
--------------------------------------------------------- */
/* ---------------------------------------------------------
   CONFIG — backend API
   All payment verification and Discord notifications now happen
   server-side (see /server). Point this at your deployed backend.
   Leave it as '' if the frontend is served BY that same backend
   (i.e. from server/public) — that's the default setup.
--------------------------------------------------------- */
const API_BASE_URL = '';

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCustomCursor();
  initParticles();
  initMouseGlow();
  initNavbar();
  initScrollReveal();
  initCounters();
  initPricingToggle();
  initMap();
  initFaqAccordion();
  initRipple();
  initScrollTop();
  initContactForm();
  initCheckoutModal();
  initSmoothAnchors();
});

/* ---------------------------------------------------------
   PRELOADER
--------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  const finish = () => preloader.classList.add('hidden');

  window.addEventListener('load', () => setTimeout(finish, 900));
  // Fallback in case load event is delayed, and click-to-skip
  setTimeout(finish, 3000);
  preloader.addEventListener('click', finish);
}

/* ---------------------------------------------------------
   CUSTOM CURSOR
--------------------------------------------------------- */
function initCustomCursor() {
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  // Smooth-trail the outer ring
  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  const interactive = 'a, button, input, select, textarea, .glass-card, .map-marker';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(interactive)) ring.classList.add('hovering');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactive)) ring.classList.remove('hovering');
  });
}

/* ---------------------------------------------------------
   AMBIENT PARTICLE BACKGROUND
--------------------------------------------------------- */
function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let particles = [];
  let width, height;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = Math.max(window.innerHeight, document.body.scrollHeight * 0.3);
  }

  function createParticles() {
    const count = Math.min(70, Math.floor((width * height) / 22000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      hue: Math.random() > 0.5 ? '167,139,250' : '56,189,248',
      alpha: Math.random() * 0.5 + 0.15
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = width; if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height; if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
      ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); createParticles(); if (reduceMotion) draw(); }, 200);
  });
}

/* ---------------------------------------------------------
   MOUSE GLOW EFFECT
--------------------------------------------------------- */
function initMouseGlow() {
  const glow = document.getElementById('mouseGlow');
  if (!glow) return;
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
    glow.style.display = 'none';
    return;
  }
  window.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

/* ---------------------------------------------------------
   NAVBAR: sticky shrink + mobile hamburger
--------------------------------------------------------- */
function initNavbar() {
  const header = document.getElementById('siteHeader');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('mobile-open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* ---------------------------------------------------------
   SMOOTH ANCHOR SCROLLING (accounts for fixed header)
--------------------------------------------------------- */
function initSmoothAnchors() {
  const header = document.getElementById('siteHeader');
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = (header?.offsetHeight || 70) + 10;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ---------------------------------------------------------
   SCROLL REVEAL ANIMATIONS
--------------------------------------------------------- */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  items.forEach((item) => observer.observe(item));
}

/* ---------------------------------------------------------
   ANIMATED COUNTERS (hero stats)
--------------------------------------------------------- */
function initCounters() {
  const counters = document.querySelectorAll('.stat-number');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(target * eased);
      el.textContent = `${prefix}${value}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach((c) => observer.observe(c));
}

/* ---------------------------------------------------------
   PRICING TOGGLE: monthly-equivalent vs total-billed
--------------------------------------------------------- */
function initPricingToggle() {
  const toggle = document.getElementById('priceToggle');
  const labelMonthly = document.getElementById('toggleLabelMonthly');
  const labelTotal = document.getElementById('toggleLabelTotal');
  const amounts = document.querySelectorAll('.price-amount');
  const periods = document.querySelectorAll('.price-period');
  if (!toggle) return;

  labelMonthly.classList.add('active');

  toggle.addEventListener('click', () => {
    const showTotal = toggle.getAttribute('aria-checked') !== 'true';
    toggle.setAttribute('aria-checked', String(showTotal));
    labelMonthly.classList.toggle('active', !showTotal);
    labelTotal.classList.toggle('active', showTotal);

    amounts.forEach((amount) => {
      const value = showTotal ? amount.dataset.total : amount.dataset.monthly;
      amount.textContent = value;
    });
    periods.forEach((period) => {
      period.textContent = showTotal ? '/ total' : '/mo';
    });

    showToast(showTotal ? 'Showing total billed amount' : 'Showing monthly equivalent price');
  });
}

/* ---------------------------------------------------------
   INTERACTIVE SERVER LOCATIONS MAP
--------------------------------------------------------- */
function initMap() {
  const markers = document.querySelectorAll('.map-marker');
  const cards = document.querySelectorAll('.location-card');
  if (!markers.length || !cards.length) return;

  function setActive(loc) {
    markers.forEach((m) => m.classList.toggle('active', m.dataset.loc === loc));
    cards.forEach((c) => c.classList.toggle('active', c.dataset.loc === loc));
  }

  markers.forEach((marker) => {
    marker.addEventListener('click', () => setActive(marker.dataset.loc));
    marker.addEventListener('mouseenter', () => setActive(marker.dataset.loc));
  });

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      setActive(card.dataset.loc);
      const name = card.querySelector('.loc-name')?.textContent || 'Location';
      showToast(`${name} selected — ask on Discord for availability`);
    });
  });
}

/* ---------------------------------------------------------
   FAQ ACCORDION
--------------------------------------------------------- */
function initFaqAccordion() {
  const items = document.querySelectorAll('.faq-item');
  if (!items.length) return;

  items.forEach((item) => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all others (single-open accordion)
      items.forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ---------------------------------------------------------
   RIPPLE BUTTON EFFECT
--------------------------------------------------------- */
function initRipple() {
  document.querySelectorAll('.ripple').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const rect = btn.getBoundingClientRect();
      const circle = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      circle.className = 'ripple-circle';
      circle.style.width = circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - rect.left - size / 2}px`;
      circle.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 650);
    });
  });
}

/* ---------------------------------------------------------
   SCROLL-TO-TOP BUTTON
--------------------------------------------------------- */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 600);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------------------------------------------------------
   TOAST NOTIFICATIONS
--------------------------------------------------------- */
function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}

/* ---------------------------------------------------------
   CHECKOUT MODAL — in-page PayPal payment for pricing plans
   Requires a real PayPal Client ID in the <script> tag in index.html.
   Falls back to a "reserve on Discord" message if PayPal fails to load.
--------------------------------------------------------- */
function initCheckoutModal() {
  const overlay = document.getElementById('checkoutOverlay');
  if (!overlay) return;

  const closeBtn = document.getElementById('checkoutClose');
  const planNameEl = document.getElementById('checkoutPlanName');
  const planDurationEl = document.getElementById('checkoutPlanDuration');
  const priceEl = document.getElementById('checkoutPrice');
  const locationSelect = document.getElementById('checkoutLocation');
  const paypalContainer = document.getElementById('paypal-button-container');
  const fallback = document.getElementById('checkoutFallback');
  const altLink = document.getElementById('checkoutAltLink');

  let lastFocused = null;
  let currentPlan = null;

  function openModal(btn) {
    currentPlan = {
      name: btn.dataset.plan,
      duration: btn.dataset.duration,
      price: btn.dataset.price
    };
    planNameEl.textContent = currentPlan.name;
    planDurationEl.textContent = currentPlan.duration;
    priceEl.textContent = currentPlan.price;

    lastFocused = document.activeElement;
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add('show'));
    document.body.style.overflow = 'hidden';
    closeBtn.focus();

    renderPaypalButtons();
  }

  function closeModal() {
    overlay.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => { overlay.hidden = true; }, 300);
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('.js-checkout').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closeModal();
  });
  altLink.addEventListener('click', closeModal);

  function renderPaypalButtons() {
    paypalContainer.innerHTML = '';
    fallback.hidden = true;

    // PayPal SDK failed to load (missing/invalid client ID, blocked script, etc.)
    if (typeof paypal === 'undefined' || !paypal.Buttons) {
      paypalContainer.hidden = true;
      fallback.hidden = false;
      return;
    }
    paypalContainer.hidden = false;

    paypal.Buttons({
      style: { layout: 'vertical', color: 'blue', shape: 'pill', label: 'pay' },

      createOrder: (data, actions) => actions.order.create({
        purchase_units: [{
          description: `HAXHOST — ${currentPlan.name} (${currentPlan.duration})`,
          amount: { value: currentPlan.price, currency_code: 'EUR' }
        }]
      }),

      onApprove: async (data, actions) => {
        const order = await actions.order.capture();
        handlePaymentSuccess(order);
      },

      onError: (err) => {
        console.error('PayPal error:', err);
        showToast('Payment could not be completed. Please try again or use Discord.');
      }
    }).render('#paypal-button-container');
  }

  function handlePaymentSuccess(order) {
    const payerFirstName = order?.payer?.name?.given_name || 'there';
    showToast(`Payment received — thanks, ${payerFirstName}! We'll set up your room shortly.`);
    notifyBackendOfPayPalPayment(order.id);
    closeModal();
  }

  /**
   * Tells the backend a PayPal order was captured. The backend re-checks
   * the order directly with PayPal before trusting it or notifying Discord —
   * this call alone can't be spoofed into granting a free room.
   */
  async function notifyBackendOfPayPalPayment(orderId) {
    try {
      await fetch(`${API_BASE_URL}/api/notify-paypal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          plan: currentPlan.name,
          location: locationSelect.value
        })
      });
    } catch (err) {
      // Payment already succeeded on PayPal's side regardless of this call —
      // just log it so the customer experience is never blocked by it.
      console.error('[paypal] backend notification failed:', err);
    }
  }
}

/* ---------------------------------------------------------
   CONTACT FORM — sends a Discord embed via the backend
--------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.querySelector('#cName').value.trim();
    const discord = form.querySelector('#cDiscord').value.trim();
    const location = form.querySelector('#cLocation').value;
    const message = form.querySelector('#cMessage').value.trim();

    if (!name || !discord) {
      showToast('Please fill in your name and Discord tag.');
      return;
    }

    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    try {
      const res = await fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, discord, location, message })
      });

      if (!res.ok) throw new Error(`Backend responded ${res.status}`);

      showToast(`Thanks, ${name}! Your request was sent — we'll reach out on Discord.`);
      form.reset();
    } catch (err) {
      console.error('[contact] submission failed:', err);
      showToast('Could not send automatically — please message us directly on Discord.');
    } finally {
      submitBtn.textContent = originalLabel;
      submitBtn.disabled = false;
    }
  });
}
