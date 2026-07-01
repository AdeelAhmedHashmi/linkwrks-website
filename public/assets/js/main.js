/**
 * LinkWrks — Main JS v2
 */

/* ── Navbar ─────────────────────────────────────────────── */

function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 20);
  }, { passive: true });

  // trigger on load
  navbar.classList.toggle('is-scrolled', window.scrollY > 20);

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('is-open');
      hamburger.classList.toggle('is-active', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMobile);
    });

    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && mobileMenu.classList.contains('is-open')) closeMobile();
    });
  }

  function closeMobile() {
    mobileMenu.classList.remove('is-open');
    hamburger.classList.remove('is-active');
    hamburger.setAttribute('aria-expanded', false);
    document.body.style.overflow = '';
  }

  // Active section links
  const navLinks = document.querySelectorAll('.navbar__link[href^="#"]');
  if (navLinks.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        navLinks.forEach(link => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${target.id}`);
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });

    navLinks.forEach(link => {
      const id = link.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
}

/* ── Scroll Reveal ───────────────────────────────────────── */

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -50px 0px', threshold: 0.08 });

  els.forEach(el => io.observe(el));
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
      const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 64;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
    });
  });
}

/* ── Counters ────────────────────────────────────────────── */

function animateCounter(el) {
  const target   = parseFloat(el.dataset.target);
  const suffix   = el.dataset.suffix || '';
  const prefix   = el.dataset.prefix || '';
  const duration = 1600;
  const start    = performance.now();

  const fmt = v => Number.isInteger(target) ? Math.round(v).toLocaleString() : v.toFixed(1);

  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + fmt(ease * target) + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-target]');
  if (!counters.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.dataset.counted) {
        e.target.dataset.counted = '1';
        animateCounter(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => io.observe(c));
}

/* ── Vision Carousel ─────────────────────────────────────── */

function initVisionCarousel() {
  const track = document.getElementById('vision-carousel-track');
  if (!track) return;

  const slides = track.querySelectorAll('.vision-carousel__slide');
  const prevBtn = document.getElementById('vision-prev');
  const nextBtn = document.getElementById('vision-next');

  if (slides.length < 2) return;

  let current = 0;
  let autoTimer = null;
  const autoDelay = 8000;

  function goToSlide(index) {
    if (index === current) return;

    // Deactivate current
    slides[current].classList.remove('is-active');

    // Activate new
    current = index;
    slides[current].classList.add('is-active');

    // Re-trigger reveal animations on the new slide
    const reveals = slides[current].querySelectorAll('.reveal:not(.is-visible)');
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  function nextSlide() {
    goToSlide((current + 1) % slides.length);
  }

  function prevSlide() {
    goToSlide((current - 1 + slides.length) % slides.length);
  }

  function startAutoAdvance() {
    stopAutoAdvance();
    autoTimer = setInterval(nextSlide, autoDelay);
  }

  function stopAutoAdvance() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  // Arrow navigation
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      startAutoAdvance();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      startAutoAdvance();
    });
  }

  // Pause on hover
  const section = track.closest('.vision-carousel');
  if (section) {
    section.addEventListener('mouseenter', stopAutoAdvance);
    section.addEventListener('mouseleave', startAutoAdvance);
  }

  // Touch/swipe support
  let touchStartX = 0;
  let touchEndX = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
      startAutoAdvance();
    }
  }, { passive: true });

  // Keyboard support
  if (section) {
    section.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { prevSlide(); startAutoAdvance(); }
      if (e.key === 'ArrowRight') { nextSlide(); startAutoAdvance(); }
    });
  }

  // Start auto-advance
  startAutoAdvance();
}

/* ── Init ────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSmoothScroll();
  initScrollReveal();
  initCounters();
  initVisionCarousel();
});