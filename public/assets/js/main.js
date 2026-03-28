/**
 * LinkWrks — Main Application JavaScript
 * Vanilla ES6+ module pattern
 */

/* ── Navbar ─────────────────────────────────────────────── */

const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');

function initNavbar() {
  if (!navbar) return;

  const SCROLL_THRESHOLD = 20;

  window.addEventListener('scroll', () => {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  }, { passive: true });

  // Hamburger toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      hamburger.classList.toggle('is-active', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });

    // Close on window resize to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768 && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  // Active nav link
  const navLinks = document.querySelectorAll('.navbar__link[href^="#"]');
  const sections = [];

  navLinks.forEach(link => {
    const id = link.getAttribute('href').slice(1);
    const section = document.getElementById(id);
    if (section) sections.push({ section, link });
  });

  const observerOpts = { rootMargin: '-40% 0px -55% 0px' };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        sections.forEach(({ section, link }) => {
          const isActive = section === target;
          link.classList.toggle('is-active', isActive);
          if (isActive) link.style.color = 'var(--clr-text)';
          else link.style.color = '';
        });
      }
    });
  }, observerOpts);

  sections.forEach(({ section }) => observer.observe(section));
}

function closeMobileMenu() {
  mobileMenu.classList.remove('is-open');
  hamburger.classList.remove('is-active');
  hamburger.setAttribute('aria-expanded', false);
  document.body.style.overflow = '';
}

/* ── Scroll Reveal ───────────────────────────────────────── */

function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (elements.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1
  });

  elements.forEach(el => observer.observe(el));
}

/* ── Smooth Scroll ───────────────────────────────────────── */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-height')) || 68;

      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ── Counter Animation ───────────────────────────────────── */

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const duration = 1800;
  const start = performance.now();

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const value = eased * target;

    el.textContent = prefix + (Number.isInteger(target)
      ? Math.round(value).toLocaleString()
      : value.toFixed(1)) + suffix;

    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-target]');
  if (counters.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = '1';
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}

/* ── Stagger children animation ─────────────────────────── */

function initStaggerChildren() {
  const staggerParents = document.querySelectorAll('[data-stagger]');

  staggerParents.forEach(parent => {
    const children = parent.children;
    const delay = parseInt(parent.dataset.stagger) || 80;

    Array.from(children).forEach((child, i) => {
      child.style.transitionDelay = `${i * delay}ms`;
      child.classList.add('reveal');
    });
  });
}

/* ── Hero parallax ───────────────────────────────────────── */

function initParallax() {
  const glow1 = document.querySelector('.hero__glow-1');
  const glow2 = document.querySelector('.hero__glow-2');
  if (!glow1 || !glow2) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        glow1.style.transform = `translateX(-50%) translateY(${scrollY * 0.15}px)`;
        glow2.style.transform = `translateY(${scrollY * 0.1}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ── Initialize ─────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSmoothScroll();
  initScrollReveal();
  initCounters();
  initParallax();
});
