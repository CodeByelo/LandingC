/**
 * DULCES MOMENTOS — Intro Screen & Animation Orchestrator
 * Precise, meticulous, cinematic.
 */

(function () {
  'use strict';

  /* =========================================================
     UTILITY
     ========================================================= */

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return [...(ctx || document).querySelectorAll(sel)]; }

  /* =========================================================
     1. INTRO SCREEN — FLOATING PETAL CANVAS
     ========================================================= */

  const introCanvas = qs('#intro-canvas');
  if (!introCanvas) return;

  const ctx2d = introCanvas.getContext('2d');
  let petals = [];
  let animId;
  let resizeObs;

  function resizeCanvas() {
    introCanvas.width  = introCanvas.offsetWidth;
    introCanvas.height = introCanvas.offsetHeight;
  }

  // Petal factory
  function makePetal() {
    const colors = ['#f3e4ff', '#d6f4ff', '#ffdcef', '#ffe8d5', '#e8f8ff'];
    const r = Math.random;
    return {
      x:       r() * (introCanvas.width || window.innerWidth),
      y:       -20 - r() * 80,
      vx:      (r() - 0.5) * 0.8,
      vy:      0.55 + r() * 0.85,
      rot:     r() * 360,
      rotV:    (r() - 0.5) * 1.6,
      scale:   0.4 + r() * 0.8,
      opacity: 0.4 + r() * 0.5,
      color:   colors[Math.floor(r() * colors.length)],
      w:       12 + r() * 14,
      h:       8  + r() * 10,
      alpha:   0,
    };
  }

  function drawPetal(p) {
    ctx2d.save();
    ctx2d.globalAlpha = p.alpha;
    ctx2d.translate(p.x, p.y);
    ctx2d.rotate((p.rot * Math.PI) / 180);
    ctx2d.scale(p.scale, p.scale);
    ctx2d.fillStyle = p.color;
    ctx2d.beginPath();
    ctx2d.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.restore();
  }

  function animatePetals() {
    animId = requestAnimationFrame(animatePetals);
    ctx2d.clearRect(0, 0, introCanvas.width, introCanvas.height);

    // Spawn new petals gradually
    if (petals.length < 55 && Math.random() < 0.28) {
      petals.push(makePetal());
    }

    petals.forEach((p, i) => {
      p.alpha  = Math.min(p.alpha + 0.025, p.opacity);
      p.x     += p.vx + Math.sin(p.y * 0.015) * 0.4;
      p.y     += p.vy;
      p.rot   += p.rotV;

      if (p.y > introCanvas.height + 30) {
        petals.splice(i, 1);
      } else {
        drawPetal(p);
      }
    });
  }

  resizeCanvas();
  animatePetals();

  window.addEventListener('resize', resizeCanvas, { passive: true });

  /* =========================================================
     2. BRAND NAME — CHARACTER CASCADE
     ========================================================= */

  const brandNameEl = qs('.intro-brand-name');
  if (brandNameEl) {
    const text = brandNameEl.textContent.trim();
    brandNameEl.innerHTML = '';
    brandNameEl.style.opacity = '1';
    brandNameEl.style.transform = 'none';
    brandNameEl.style.animation = 'none';

    text.split('').forEach((ch, i) => {
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch === ' ' ? '\u00a0' : ch; // non-break space
      span.style.animationDelay = `${0.3 + i * 0.055}s`;
      brandNameEl.appendChild(span);
    });
  }

  /* =========================================================
     3. SPINNING DASHED RING SVG
     ========================================================= */

  const ringEl = qs('.intro-logo-ring');
  if (ringEl) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 140 140');
    svg.setAttribute('class', 'ring-svg');
    svg.setAttribute('aria-hidden', 'true');

    // Outer dashed ring
    const circle1 = document.createElementNS(ns, 'circle');
    circle1.setAttribute('cx', '70');
    circle1.setAttribute('cy', '70');
    circle1.setAttribute('r', '64');
    circle1.setAttribute('fill', 'none');
    circle1.setAttribute('stroke', '#e5d4fc');
    circle1.setAttribute('stroke-width', '1.5');
    circle1.setAttribute('stroke-dasharray', '4 7');
    svg.appendChild(circle1);

    // Inner accent ring
    const circle2 = document.createElementNS(ns, 'circle');
    circle2.setAttribute('cx', '70');
    circle2.setAttribute('cy', '70');
    circle2.setAttribute('r', '55');
    circle2.setAttribute('fill', 'none');
    circle2.setAttribute('stroke', '#bae6fd');
    circle2.setAttribute('stroke-width', '1');
    circle2.setAttribute('stroke-dasharray', '2 10');
    svg.appendChild(circle2);

    // 8 tiny diamond ornaments along ring
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const cx = 70 + 64 * Math.cos(angle);
      const cy = 70 + 64 * Math.sin(angle);
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', String(cx));
      dot.setAttribute('cy', String(cy));
      dot.setAttribute('r', '2.5');
      dot.setAttribute('fill', i % 2 === 0 ? '#b37df3' : '#f472b6');
      dot.setAttribute('opacity', '0.7');
      svg.appendChild(dot);
    }

    ringEl.insertBefore(svg, ringEl.firstChild);
  }

  /* =========================================================
     4. DISMISS INTRO & REVEAL SITE
     ========================================================= */

  const introScreen = qs('#intro-screen');
  const siteContent = qs('.site-content');
  let isRevealed = false;

  function revealSite() {
    if (!introScreen || isRevealed) return;
    isRevealed = true;

    cancelAnimationFrame(animId);

    // Fade out petal canvas first
    if (introCanvas) {
      introCanvas.style.transition = 'opacity 0.4s ease';
      introCanvas.style.opacity    = '0';
    }

    introScreen.classList.add('exiting');

    // After exit animation, remove and unlock scroll
    setTimeout(() => {
      introScreen.classList.add('hidden');
      document.body.classList.remove('intro-active');

      if (siteContent) {
        siteContent.classList.add('visible');
      }

      // Trigger hero animations
      triggerHeroAnimations();

      // Start scroll-based systems
      initScrollReveal();
      initScrollSpy();
      initScrollProgress();
      initCounters();
      initKenBurns();

    }, 1000); // matches CSS exit duration
  }

  // Allow clicking to skip intro immediately
  if (introScreen) {
    introScreen.style.cursor = 'pointer';
    introScreen.setAttribute('title', 'Toca o haz clic para continuar');
    introScreen.addEventListener('click', revealSite);
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
      revealSite();
    }
  }, { once: true });

  // Auto dismiss after cinematic duration (3.0s)
  const MIN_DISPLAY_MS = 3000;
  const startTime = Date.now();

  function checkDismiss() {
    const elapsed = Date.now() - startTime;
    if (elapsed >= MIN_DISPLAY_MS) {
      revealSite();
    } else {
      setTimeout(revealSite, MIN_DISPLAY_MS - elapsed);
    }
  }

  if (document.readyState === 'complete') {
    checkDismiss();
  } else {
    window.addEventListener('load', checkDismiss, { once: true });
  }

  // Safety net: never keep visitors on the intro if a slow resource
  // (fonts, images) delays the window load event.
  const MAX_DISPLAY_MS = 4000;
  setTimeout(revealSite, MAX_DISPLAY_MS);

  /* =========================================================
     5. HERO ENTRANCE ANIMATIONS
     ========================================================= */

  function triggerHeroAnimations() {
    const badge  = qs('.hero-editorial-badge');
    const desc   = qs('.hero-description');
    const acts   = qs('.hero-actions');
    const metr   = qs('.hero-metrics-strip');
    const frame  = qs('.hero-art-showcase');
    const inset  = qs('.art-frame-inset');
    const title  = qs('.hero-title');

    if (badge)  badge.classList.add('anim-in');
    if (desc)   desc.classList.add('anim-in');
    if (acts)   acts.classList.add('anim-in');
    if (metr)   metr.classList.add('anim-in');
    if (frame)  frame.classList.add('anim-in');
    if (inset)  inset.classList.add('anim-in');

    // Split hero title into words
    if (title) {
      const rawHTML = title.innerHTML;
      // Only split text nodes, preserve child elements (like <span>)
      // Snapshot the nodes first: iterating the live NodeList while replacing
      // nodes re-visits the inserted space nodes and deletes them.
      Array.from(title.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const words = node.textContent.split(' ');
          const frag  = document.createDocumentFragment();
          words.forEach((w, idx) => {
            if (!w.trim()) return;
            const span = document.createElement('span');
            span.className = 'hero-word';
            span.textContent = w;
            span.style.animationDelay = `${0.05 + idx * 0.1}s`;
            frag.appendChild(span);
            frag.appendChild(document.createTextNode(' '));
          });
          title.replaceChild(frag, node);
        }
      });
    }
  }

  /* =========================================================
     6. INTERSECTION OBSERVER — SCROLL REVEALS
     ========================================================= */

  function initScrollReveal() {
    const revealTargets = [
      ...qsa('.service-card'),
      ...qsa('.gallery-item'),
      ...qsa('.package-card'),
      ...qsa('.why-card'),
      ...qsa('.testimonial-card'),
      ...qsa('.section-header'),
      ...qsa('.contact-info-col'),
      ...qsa('.contact-form'),
      ...qsa('[data-reveal]'),
    ];

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach(el => el.classList.add('revealed'));
      return;
    }

    // Stagger children inside grids
    qsa('.services-grid, .gallery-grid, .packages-grid, .why-grid, .testimonials-grid').forEach(grid => {
      [...grid.children].forEach((child, i) => {
        child.style.transitionDelay = `${i * 0.08}s`;
      });
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.12,
    });

    revealTargets.forEach(el => observer.observe(el));
  }

  /* =========================================================
     7. SCROLL PROGRESS BAR
     ========================================================= */

  function initScrollProgress() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Progreso de lectura');
    document.body.prepend(bar);

    function updateBar() {
      const doc   = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const pct   = total > 0 ? (window.scrollY / total) * 100 : 0;
      bar.style.width = `${pct}%`;
    }

    window.addEventListener('scroll', updateBar, { passive: true });
  }

  /* =========================================================
     8. ANIMATED COUNTERS (metrics strip)
     ========================================================= */

  function initCounters() {
    const counterEls = qsa('[data-count]');
    if (!counterEls.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const isInt  = Number.isInteger(target);
        const dur    = 1400;
        const start  = performance.now();

        function tick(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / dur, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const val   = isInt
            ? Math.round(eased * target)
            : (eased * target).toFixed(1);
          el.textContent = val + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    }, { threshold: 0.6 });

    counterEls.forEach(el => observer.observe(el));
  }

  /* =========================================================
     9. SCROLL SPY — Active NAV LINK
     ========================================================= */

  function initScrollSpy() {
    const sections = qsa('section[id]');
    const navLinks = qsa('.nav-link[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach(a => {
          const active = a.getAttribute('href') === `#${id}`;
          a.classList.toggle('active', active);
          if (active) {
            a.style.color = '#b37df3';
            a.style.fontWeight = '700';
          } else {
            a.style.color = '';
            a.style.fontWeight = '';
          }
        });
      });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });

    sections.forEach(s => observer.observe(s));
  }

  /* =========================================================
     10. KEN BURNS ON HERO IMAGES
     ========================================================= */

  function initKenBurns() {
    qsa('.art-frame-inner img, .hero-img-main').forEach(img => {
      img.classList.add('panning');
    });
  }

  /* =========================================================
     11. CUSTOM CURSOR
     ========================================================= */

  (function initCursor() {
    // Only on pointer-capable devices
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const dot  = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.append(dot, ring);

    let mx = -100, my = -100;
    let rx = -100, ry = -100;

    window.addEventListener('mousemove', e => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    }, { passive: true });

    // Ring trails behind with RAF
    (function trailRing() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(trailRing);
    })();

    // Expand on interactive elements
    const hoverables = 'a, button, [role="button"], input, textarea, select, label, .service-card, .gallery-item, .package-card, .testimonial-card';
    document.body.addEventListener('mouseover', e => {
      if (e.target.closest(hoverables)) document.body.classList.add('cursor-hover');
    });
    document.body.addEventListener('mouseout', e => {
      if (e.target.closest(hoverables)) document.body.classList.remove('cursor-hover');
    });
  })();

  /* =========================================================
     12. BUTTON RIPPLE ON CLICK
     ========================================================= */

  document.addEventListener('click', e => {
    const btn = e.target.closest('.btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x    = e.clientX - rect.left - size / 2;
    const y    = e.clientY - rect.top  - size / 2;
    const rpl  = document.createElement('span');
    rpl.className = 'ripple';
    rpl.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
    btn.appendChild(rpl);
    setTimeout(() => rpl.remove(), 600);
  });

  /* =========================================================
     13. TOPBAR TICKER — duplicate content for seamless loop
     ========================================================= */

  const ticker = qs('.topbar-ticker');
  if (ticker) {
    const clone = ticker.innerHTML;
    ticker.innerHTML += clone; // duplicate for infinite illusion
  }

  /* =========================================================
     14. HEADER SCROLL SHRINK
     ========================================================= */

  const header = qs('.site-header');
  if (header) {
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y > 60) {
        header.style.boxShadow = '0 2px 24px rgba(0,0,0,0.07)';
        header.style.background = 'rgba(255,255,255,0.97)';
      } else {
        header.style.boxShadow = '';
        header.style.background = '';
      }
      lastScroll = y;
    }, { passive: true });
  }

  /* =========================================================
     INIT: Lock scroll during intro
     ========================================================= */

  document.body.classList.add('intro-active');

})();
