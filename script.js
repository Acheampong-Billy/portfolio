/* =========================================================
   Portfolio interactions
   - Loader
   - Mobile nav + active link highlighting
   - Typing animation
   - Scroll reveal
   - Dark/Light mode toggle
   - Back to top
   - Contact form UX
========================================================= */

(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Elements
  const header = $('.header');
  const navLinks = $$('.nav__link[data-nav]');
  const toggleBtn = $('#navToggle');
  const navMenu = $('#navMenu');
  const themeToggle = $('#themeToggle');
  const loader = $('.loader');
  const backToTop = $('#backToTop');
  const year = $('#year');

  const typingEl = $('#typingText');
  const roles = [
    'Full-Stack Developer',
    'Software Engineer',
    'Frontend Developer',
    'AI Engineer',
    'Entrepreneur'
  ];

  const hireMeLink = $('#hireMeLink');

  const contactForm = $('#contactForm');
  const formHint = $('#formHint');
  const whatsAppFormBtn = $('#whatsAppFormBtn');

  // ---------- Helpers ----------
  const smoothScrollToHash = (hash) => {
    if (!hash || !hash.startsWith('#')) return;
    const target = document.querySelector(hash);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const setActiveLink = (id) => {
    navLinks.forEach((a) => {
      const isActive = a.dataset.nav === id;
      a.classList.toggle('is-active', isActive);
      if (isActive) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  };

  // ---------- Loader ----------
  window.addEventListener('DOMContentLoaded', () => {
    if (year) year.textContent = String(new Date().getFullYear());

    if (loader) {
      // Small delay for better perceived performance
      setTimeout(() => {
        loader.style.opacity = '0';
        loader.style.transition = 'opacity 300ms ease';
        setTimeout(() => loader.remove(), 320);
      }, 450);
    }
  });

  // ---------- Sticky header shadow ----------
  const onScrollSticky = () => {
    if (!header) return;
    const y = window.scrollY || 0;
    header.classList.toggle('is-sticky', y > 8);

    if (backToTop) {
      backToTop.style.display = y > 600 ? 'flex' : 'none';
    }
  };
  window.addEventListener('scroll', onScrollSticky, { passive: true });
  onScrollSticky();

  // ---------- Mobile nav ----------
  const toggleNav = () => {
    const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!expanded));
    navMenu && navMenu.classList.toggle('is-open', !expanded);
  };

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => toggleNav());

    // Close menu when clicking a nav link
    navMenu.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      navMenu.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  }

  // ---------- Active link highlighting ----------
  const sections = navLinks
    .map((a) => a.dataset.nav)
    .filter(Boolean)
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const io = new IntersectionObserver(
    (entries) => {
      // Pick the most visible
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0));

      if (visible[0] && visible[0].target && visible[0].target.id) {
        setActiveLink(visible[0].target.id);
      }
    },
    { root: null, threshold: [0.18, 0.28, 0.4, 0.6] }
  );
  sections.forEach((s) => io.observe(s));

  // ---------- Theme toggle (localStorage) ----------
  const THEME_KEY = 'portfolio_theme';

  const applyTheme = (theme) => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  };

  const detectTheme = () => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === 'light' || stored === 'dark') return stored;
    } catch {}

    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    return prefersLight ? 'light' : 'dark';
  };

  const currentTheme = detectTheme();
  applyTheme(currentTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
    });
  }

  // ---------- Smooth scroll for internal links ----------
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;

    const href = a.getAttribute('href');
    if (!href || href === '#') return;

    // Let WA/mailto etc pass
    if (href.startsWith('#')) {
      e.preventDefault();
      smoothScrollToHash(href);

      // close mobile menu if open
      if (navMenu && navMenu.classList.contains('is-open')) {
        navMenu.classList.remove('is-open');
        toggleBtn && toggleBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  // ---------- Typing animation ----------
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const TYPE_SPEED = 55;
  const DELETE_SPEED = 35;
  const PAUSE_MS = 900;

  const tickTyping = () => {
    if (!typingEl) return;

    const role = roles[roleIndex];

    if (!deleting) {
      charIndex++;
      typingEl.textContent = role.slice(0, charIndex);

      if (charIndex >= role.length) {
        deleting = true;
        setTimeout(tickTyping, PAUSE_MS);
        return;
      }

      setTimeout(tickTyping, TYPE_SPEED);
    } else {
      charIndex--;
      typingEl.textContent = role.slice(0, Math.max(0, charIndex));

      if (charIndex <= 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(tickTyping, 200);
        return;
      }

      setTimeout(tickTyping, DELETE_SPEED);
    }
  };

  // Start after loader fades a bit
  setTimeout(tickTyping, 700);

  // ---------- Scroll reveal ----------
  const revealEls = $$('.reveal');
  const revealIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealIO.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.16 }
  );
  revealEls.forEach((el) => revealIO.observe(el));

  // ---------- Back to top ----------
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Hire Me (WhatsApp with prefilled message) ----------
  const WA_NUMBER = '233592956873';
  const waMessage = encodeURIComponent(
    `Hi ACHEAMPONG PRINCE NANA KWAME, I'm interested in hiring you for a project. Let's discuss!`
  );
  const waLink = `https://wa.me/${WA_NUMBER}?text=${waMessage}`;

  if (hireMeLink) {
    hireMeLink.addEventListener('click', (e) => {
      // Keep CTA smooth; open WhatsApp
      e.preventDefault();
      window.open(waLink, '_blank', 'noopener');
    });
  }

  // ---------- Contact form UX ----------
  const showHint = (msg) => {
    if (!formHint) return;
    formHint.textContent = msg;
  };

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);

      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const message = String(formData.get('message') || '').trim();

      // Demo behavior
      const isValid = name.length >= 2 && email.includes('@') && message.length >= 5;
      if (!isValid) {
        showHint('Please fill the form correctly before submitting.');
        return;
      }

      showHint('Message prepared! Use WhatsApp below to send it instantly.');

      // Prefill WhatsApp with content (best effort)
      const waText = encodeURIComponent(`Hi Prince, my name is ${name} (${email}). Message: ${message}`);
      const prefilled = `https://wa.me/${WA_NUMBER}?text=${waText}`;

      if (whatsAppFormBtn) {
        whatsAppFormBtn.onclick = () => window.open(prefilled, '_blank', 'noopener');
      }
    });
  }

  if (whatsAppFormBtn) {
    whatsAppFormBtn.addEventListener('click', () => {
      // If user hasn't submitted yet, just open default
      window.open(`https://wa.me/${WA_NUMBER}`, '_blank', 'noopener');
    });
  }
})();

