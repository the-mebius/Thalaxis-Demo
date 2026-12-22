/**
 * Progressive enhancement only: all markup lives in HTML files.
 * Handles header scroll state, mobile navigation drawer, reduced-motion video,
 * subtle scroll reveals, placeholder route notices, and contact form submission.
 */
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!reducedMotionQuery.matches) {
  document.documentElement.classList.add('js-enhanced');
}

initHeaderScroll();
initMobileNav();
initHeroVideo(reducedMotionQuery);
initScrollReveals(reducedMotionQuery);
initPlaceholderLinks();
syncCopyrightYear();
initContactForm();

function initHeaderScroll() {
  const header = document.querySelector('[data-site-header]');
  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

function initMobileNav() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-mobile-nav]');
  if (!toggle || !drawer) return;

  const closeDrawer = ({ restoreFocus = false } = {}) => {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nav-open');
    if (restoreFocus) toggle.focus();
  };

  const openDrawer = () => {
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation menu');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('nav-open');
  };

  toggle.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  drawer.querySelectorAll('[data-mobile-nav-link]').forEach((link) => {
    link.addEventListener('click', () => closeDrawer());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer({ restoreFocus: true });
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 767 && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });
}

function initHeroVideo(motionQuery) {
  const video = document.querySelector('[data-hero-video]');
  if (!video) return;

  video.muted = true;
  video.playsInline = true;

  const syncPlayback = (prefersReduced) => {
    if (prefersReduced) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  };

  syncPlayback(motionQuery.matches);
  motionQuery.addEventListener('change', (event) => syncPlayback(event.matches));
}

function initScrollReveals(motionQuery) {
  const targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  if (motionQuery.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

function initPlaceholderLinks() {
  const notice = document.querySelector('[data-route-notice]');
  const noticeText = document.querySelector('[data-route-notice-text]');
  const closeBtn = document.querySelector('[data-route-notice-close]');
  if (!notice || !noticeText || !closeBtn) return;

  let hideTimer = null;

  const hideNotice = () => {
    notice.classList.remove('is-visible');
    if (hideTimer) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  const showNotice = (message) => {
    noticeText.textContent = message;
    notice.classList.add('is-visible');
    if (hideTimer) window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hideNotice, 5000);
  };

  closeBtn.addEventListener('click', hideNotice);

  document.querySelectorAll('[data-placeholder-note]').forEach((link) => {
    link.addEventListener('click', () => {
      const note = link.getAttribute('data-placeholder-note');
      if (note) showNotice(note);
    });
  });
}

function syncCopyrightYear() {
  const yearEl = document.querySelector('[data-current-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const messageEl = document.getElementById('form-message');
  if (!form || !messageEl) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);

    // Ensure Formspree sets the reply-to to the user's email input
    if (formData.has('email')) {
      formData.set('_replyto', formData.get('email'));
    }

    messageEl.textContent = 'Sending your enquiry...';

    try {
      const response = await fetch('https://formspree.io/f/xjyyaywg', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        messageEl.textContent = 'Thank you. Your enquiry has been received and we will be in touch shortly.';
        form.reset();
      } else {
        messageEl.textContent = 'Oops! There was a problem submitting your enquiry.';
      }
    } catch (error) {
      messageEl.textContent = 'Oops! There was a problem submitting your enquiry.';
    }
  });
}
