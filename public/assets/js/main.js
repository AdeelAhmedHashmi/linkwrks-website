/**
 * LinkWrks — Main JS v2
 */

/* ── Navbar ─────────────────────────────────────────────────── */

function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const nav = document.querySelector('.navbar__nav');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('is-scrolled', window.scrollY > 20);
  }, { passive: true });

  // trigger on load
  navbar.classList.toggle('is-scrolled', window.scrollY > 20);

  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      hamburger.classList.toggle('is-active', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        hamburger.classList.remove('is-active');
        hamburger.setAttribute('aria-expanded', false);
        document.body.style.overflow = '';
      });
    });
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

/* ── Scroll Reveal ───────────────────────────────────────────── */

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

/* ── Smooth Scroll ───────────────────────────────────────────── */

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

/* ── Counters ────────────────────────────────────────────────── */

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

/* ── Vision Carousel ─────────────────────────────────────────── */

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

/* ── Workspace Image Carousels ────────────────────────────────── */

function initWorkspaceCarousels() {
  const galleries = document.querySelectorAll('.stp-card__gallery');
  if (!galleries.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slideLabels = ['Exterior view', 'Inauguration', 'Interior workspace'];

  galleries.forEach((gallery, cardIndex) => {
    if (gallery.querySelector('[data-stp-carousel]')) return;

    const images = Array.from(gallery.querySelectorAll('img'));
    if (!images.length) return;

    const card = gallery.closest('.stp-card');
    const cardName = card?.querySelector('.stp-card__name')?.textContent.trim() || 'Workspace';

    const carousel = document.createElement('div');
    carousel.className = 'stp-carousel';
    carousel.dataset.stpCarousel = '';
    carousel.setAttribute('role', 'region');
    carousel.setAttribute('aria-roledescription', 'carousel');
    carousel.setAttribute('aria-label', `${cardName} image carousel`);
    carousel.tabIndex = 0;

    const viewport = document.createElement('div');
    viewport.className = 'stp-carousel__viewport';

    const track = document.createElement('div');
    track.className = 'stp-carousel__track';

    const slides = images.map((image, index) => {
      const slide = document.createElement('figure');
      slide.className = 'stp-carousel__slide';
      slide.setAttribute('aria-hidden', index === 0 ? 'false' : 'true');

      const clone = image.cloneNode(true);
      const isLead = cardIndex === 0 && index === 0;
      clone.loading = isLead ? 'eager' : 'lazy';
      if (isLead) {
        clone.fetchPriority = 'high';
      } else {
        clone.removeAttribute('fetchpriority');
      }
      clone.decoding = 'async';
      if (!clone.getAttribute('width')) clone.setAttribute('width', '1440');
      if (!clone.getAttribute('height')) clone.setAttribute('height', '810');

      const caption = document.createElement('figcaption');
      caption.className = 'stp-carousel__caption';
      caption.textContent = slideLabels[index] || image.alt || `${cardName} workspace image`;

      slide.append(clone, caption);
      track.append(slide);
      return slide;
    });

    viewport.append(track);

    const prevButton = createCarouselButton('prev', 'Previous image');
    const nextButton = createCarouselButton('next', 'Next image');

    const status = document.createElement('span');
    status.className = 'stp-carousel__status';
    status.setAttribute('aria-live', 'polite');

    const dots = document.createElement('div');
    dots.className = 'stp-carousel__dots';

    const dotButtons = slides.map((_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'stp-carousel__dot';
      dot.setAttribute('aria-label', `Show image ${index + 1} of ${slides.length}`);
      dot.addEventListener('click', () => {
        goTo(index);
        restartAutoAdvance();
      });
      dots.append(dot);
      return dot;
    });

    carousel.append(viewport, prevButton, nextButton, status, dots);
    gallery.replaceChildren(carousel);

    let current = 0;
    let autoTimer = null;
    let touchStartX = 0;
    const autoDelay = 7000;
    let isIntersecting = false;

    function update() {
      track.style.transform = `translateX(-${current * 100}%)`;
      status.textContent = `${current + 1} / ${slides.length}`;

      slides.forEach((slide, index) => {
        slide.setAttribute('aria-hidden', index === current ? 'false' : 'true');
      });

      dotButtons.forEach((dot, index) => {
        const isActive = index === current;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    }

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      update();
    }

    function nextSlide() {
      goTo(current + 1);
    }

    function prevSlide() {
      goTo(current - 1);
    }

    function stopAutoAdvance() {
      if (!autoTimer) return;
      clearInterval(autoTimer);
      autoTimer = null;
    }

    function startAutoAdvance() {
      if (prefersReducedMotion || slides.length < 2 || !isIntersecting) return;
      stopAutoAdvance();
      autoTimer = setInterval(nextSlide, autoDelay);
    }

    function restartAutoAdvance() {
      stopAutoAdvance();
      startAutoAdvance();
    }

    prevButton.addEventListener('click', () => {
      prevSlide();
      restartAutoAdvance();
    });

    nextButton.addEventListener('click', () => {
      nextSlide();
      restartAutoAdvance();
    });

    carousel.addEventListener('mouseenter', stopAutoAdvance);
    carousel.addEventListener('mouseleave', startAutoAdvance);
    carousel.addEventListener('focusin', stopAutoAdvance);
    carousel.addEventListener('focusout', startAutoAdvance);

    carousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prevSlide();
        restartAutoAdvance();
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        nextSlide();
        restartAutoAdvance();
      }
    });

    carousel.addEventListener('touchstart', (event) => {
      touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });

    carousel.addEventListener('touchend', (event) => {
      const touchEndX = event.changedTouches[0].screenX;
      const distance = touchStartX - touchEndX;
      if (Math.abs(distance) < 48) return;
      distance > 0 ? nextSlide() : prevSlide();
      restartAutoAdvance();
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isIntersecting = entry.isIntersecting;
          if (isIntersecting) {
            startAutoAdvance();
          } else {
            stopAutoAdvance();
          }
        });
      }, { threshold: 0.15 });
      io.observe(carousel);
    } else {
      isIntersecting = true;
      startAutoAdvance();
    }

    update();
  });

  function createCarouselButton(direction, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `stp-carousel__control stp-carousel__control--${direction}`;
    button.setAttribute('aria-label', label);
    button.innerHTML = direction === 'prev'
      ? '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 18-6-6 6-6\"/></svg>'
      : '<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 18 6-6-6-6\"/></svg>';
    return button;
  }
}

/* ── Init ────────────────────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initSmoothScroll();
  initScrollReveal();
  initCounters();
  initVisionCarousel();
  initWorkspaceCarousels();
});
