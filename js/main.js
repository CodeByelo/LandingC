/* ==========================================================================
   DULCES MOMENTOS - JAVASCRIPT INTERACTIONS & LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCalculator();
  initCopyButtons();
  initGalleryFilter();
  initLightbox();
  initFaqAccordion();
  initContactForm();
  // Scroll reveals, preloader & page transitions are orchestrated by intro.js
});

/* --------------------------------------------------------------------------
   NAVBAR & SCROLL SPY
   -------------------------------------------------------------------------- */
function initNavbar() {
  const header = document.querySelector('.site-header');
  const toggleBtn = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Sticky header class
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Mobile menu toggle
  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
    });

    // Close when clicking nav items
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }
}

/* --------------------------------------------------------------------------
   INTERACTIVE PARTY PLANNER & CALCULATOR
   -------------------------------------------------------------------------- */
function initCalculator() {
  const eventRadios = document.querySelectorAll('input[name="event_type"]');
  const serviceCheckboxes = document.querySelectorAll('input[name="service_addon"]');
  const whatsappQuoteBtn = document.getElementById('btnWhatsappQuote');

  if (!eventRadios.length || !whatsappQuoteBtn) return;

  const eventNames = {
    infantil: 'Cumpleaños Infantil',
    adulto: 'Cumpleaños Adulto / Hito',
    quince: 'XV Años',
    babyshower: 'Bienvenida al Bebé / Revelación',
    tematica: 'Fiesta Temática Privada'
  };

  const serviceNames = {
    decoracion: 'Decoración con Globos & Fondos',
    torta: 'Torta Personalizada',
    candybar: 'Mesa de Dulces',
    neon_mobiliario: 'Mobiliario & Iluminación Neón'
  };

  // Standard cake plan (1 tier). maxGuests drives the size suggestion.
  const cakeSizes = {
    pequena: { label: 'Pequeña', price: 25, portions: 10 },
    mediana: { label: 'Mediana', price: 35, portions: 20 },
    grande: { label: 'Grande', price: 50, portions: 35 }
  };

  const fillingNames = {
    fresa: 'Fresa con Crema',
    arequipe: 'Arequipe',
    choco_arequipe: 'Choco-Arequipe'
  };

  // Cake step elements
  const tortaCheckbox = document.getElementById('srv_torta');
  const cakeStep = document.getElementById('cakeStep');
  const guestsInput = document.getElementById('cakeGuests');
  const guestsHint = document.getElementById('cakeGuestsHint');
  const sizeRadios = document.querySelectorAll('input[name="cake_size"]');
  const fillingRadios = document.querySelectorAll('input[name="cake_filling"]');
  const fillingOther = document.getElementById('cakeFillingOther');
  const tierRadios = document.querySelectorAll('input[name="cake_tiers"]');
  const tiersNote = document.getElementById('cakeTiersNote');
  const priceLine = document.getElementById('cakePrice');
  const hasCakeStep = !!(tortaCheckbox && cakeStep);

  // Tracks whether the visitor picked the size by hand (auto-suggest must not override it)
  let sizeChosenManually = false;

  const checkedValue = (radios) => {
    const el = Array.from(radios).find(r => r.checked);
    return el ? el.value : '';
  };

  function isCakeSelected() {
    return hasCakeStep && tortaCheckbox.checked;
  }

  function getGuests() {
    if (!guestsInput) return 0;
    const n = parseInt(guestsInput.value, 10);
    return Number.isFinite(n) && n >= 1 ? n : 0;
  }

  function suggestSize() {
    const guests = getGuests();
    guestsHint.textContent = '';
    if (!guests) return;

    if (guests > cakeSizes.grande.portions) {
      guestsHint.textContent = 'Para más de 35 personas te sugerimos una torta de 2 o más pisos (cotización personalizada).';
      if (!sizeChosenManually) sizeRadios.forEach(r => { r.checked = false; });
      return;
    }

    const key = guests <= cakeSizes.pequena.portions ? 'pequena'
      : guests <= cakeSizes.mediana.portions ? 'mediana' : 'grande';
    if (!sizeChosenManually) {
      sizeRadios.forEach(r => { r.checked = r.value === key; });
    }
    guestsHint.textContent = 'Para ' + guests + ' personas te sugerimos el tamaño ' + cakeSizes[key].label + '.';
  }

  // Returns the reference price for a 1-tier cake, or null when not applicable
  function getReferencePrice() {
    if (checkedValue(tierRadios) !== '1') return null;
    const size = cakeSizes[checkedValue(sizeRadios)];
    return size ? size.price : null;
  }

  function updateCakeUi() {
    if (!hasCakeStep) return;
    const show = tortaCheckbox.checked;
    cakeStep.hidden = !show;
    tortaCheckbox.setAttribute('aria-expanded', String(show));

    const otherSelected = checkedValue(fillingRadios) === 'otro';
    fillingOther.hidden = !otherSelected;
    const otherRadio = document.getElementById('fill_otro');
    if (otherRadio) otherRadio.setAttribute('aria-expanded', String(otherSelected));

    const multiTier = checkedValue(tierRadios) === '2plus';
    tiersNote.hidden = !multiTier;
    const multiRadio = document.getElementById('tiers_2plus');
    if (multiRadio) multiRadio.setAttribute('aria-expanded', String(multiTier));

    const price = getReferencePrice();
    priceLine.hidden = price === null;
    priceLine.textContent = price === null ? '' : 'Precio referencial: $' + price;
  }

  function buildCakeLines() {
    const lines = [];
    const guests = getGuests();
    if (guests) lines.push('• Personas: ' + guests);

    const sizeKey = checkedValue(sizeRadios);
    const size = cakeSizes[sizeKey];
    const multiTier = checkedValue(tierRadios) === '2plus';
    if (size) {
      lines.push('• Tamaño de torta: ' + size.label + (multiTier ? '' : ' ($' + size.price + ')'));
    }

    const fillingKey = checkedValue(fillingRadios);
    if (fillingKey === 'otro') {
      const custom = fillingOther.value.trim();
      lines.push('• Relleno: Otro' + (custom ? ' (' + custom + ')' : ''));
    } else if (fillingNames[fillingKey]) {
      lines.push('• Relleno: ' + fillingNames[fillingKey]);
    }

    lines.push('• Pisos: ' + (multiTier ? '2 o más pisos (cotización personalizada, enviaré foto de referencia)' : '1 piso'));

    const price = getReferencePrice();
    if (price !== null) lines.push('• Precio referencial: $' + price);
    return lines;
  }

  function updateWhatsappLink() {
    const selected = Array.from(eventRadios).find(r => r.checked);
    const eventName = eventNames[selected ? selected.value : 'adulto'] || eventNames.adulto;
    const services = Array.from(serviceCheckboxes)
      .filter(cb => cb.checked && serviceNames[cb.value])
      .map(cb => serviceNames[cb.value]);

    const cakeLines = isCakeSelected() ? buildCakeLines().join('\n') + '\n' : '';

    const msg = encodeURIComponent(
      `¡Hola Dulces Momentos! ✨ Me gustaría cotizar mi celebración:\n\n` +
      `• Tipo de evento: ${eventName}\n` +
      `• Servicios: ${services.length ? services.join(', ') : 'Asesoría general'}\n` +
      cakeLines +
      `\n¿Tienen disponibilidad?`
    );

    whatsappQuoteBtn.href = `https://wa.me/584241238023?text=${msg}`;
    whatsappQuoteBtn.target = '_blank';
    whatsappQuoteBtn.rel = 'noopener';
  }

  function refresh() {
    updateCakeUi();
    updateWhatsappLink();
  }

  eventRadios.forEach(r => r.addEventListener('change', updateWhatsappLink));
  serviceCheckboxes.forEach(cb => cb.addEventListener('change', refresh));
  whatsappQuoteBtn.addEventListener('click', () => launchConfetti());

  if (hasCakeStep) {
    tortaCheckbox.setAttribute('aria-controls', 'cakeStep');

    guestsInput.addEventListener('input', () => {
      suggestSize();
      refresh();
    });
    // 'change' only fires on user interaction, never on programmatic selection
    sizeRadios.forEach(r => r.addEventListener('change', () => {
      sizeChosenManually = true;
      refresh();
    }));
    fillingRadios.forEach(r => r.addEventListener('change', refresh));
    tierRadios.forEach(r => r.addEventListener('change', refresh));
    fillingOther.addEventListener('input', updateWhatsappLink);
  }

  refresh();
}

/* --------------------------------------------------------------------------
   PORTFOLIO / GALLERY FILTER
   -------------------------------------------------------------------------- */
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (!filterBtns.length) return;

  // Show only the first few photos under "all" until the visitor asks for more.
  const INITIAL_VISIBLE = 6;
  const moreBtn = document.getElementById('galleryMoreBtn');
  let expanded = false;

  function applyCollapse(filterValue) {
    const collapse = filterValue === 'all' && !expanded;
    galleryItems.forEach((item, i) => {
      item.classList.toggle('is-collapsed', collapse && i >= INITIAL_VISIBLE);
    });
    if (moreBtn) {
      moreBtn.parentElement.hidden = !collapse || galleryItems.length <= INITIAL_VISIBLE;
    }
  }

  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      expanded = true;
      applyCollapse('all');
    });
  }

  applyCollapse('all');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');
      applyCollapse(filterValue);

      galleryItems.forEach(item => {
        const category = item.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          item.classList.remove('hide');
          item.style.opacity = '0';
          setTimeout(() => {
            item.style.opacity = '1';
          }, 50);
        } else {
          item.classList.add('hide');
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   LIGHTBOX MODAL
   -------------------------------------------------------------------------- */
function initLightbox() {
  const modal = document.getElementById('lightboxModal');
  const modalImg = document.getElementById('lightboxImg');
  const modalCaption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (!modal || !modalImg) return;

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      const title = item.querySelector('.gallery-title')?.textContent || '';
      const detail = item.querySelector('.gallery-detail')?.textContent || '';

      if (img) {
        modalImg.src = img.src;
        modalCaption.textContent = `${title} — ${detail}`;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   FAQ ACCORDION
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    if (!questionBtn) return;

    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close other items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
        }
      });

      // Toggle clicked
      if (isActive) {
        item.classList.remove('active');
      } else {
        item.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   CONTACT FORM HANDLER
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.querySelector('[name="name"]')?.value || '';
    const phone = form.querySelector('[name="phone"]')?.value || '';
    const eventType = form.querySelector('[name="eventType"]')?.value || '';
    const date = form.querySelector('[name="date"]')?.value || '';
    const message = form.querySelector('[name="message"]')?.value || '';

    // Show celebration confetti
    launchConfetti();

    // Show Toast
    showToast(`✨ ¡Gracias ${name || ''}! Tu propuesta está lista. Abriendo WhatsApp...`);

    // Prepare WhatsApp link
    const waText = encodeURIComponent(
      `¡Hola Dulces Momentos! ✨ Mi nombre es ${name}.\n` +
      `Quiero consultar por mi evento:\n` +
      `• Tipo: ${eventType}\n` +
      `• Fecha tentativa: ${date}\n` +
      `• Teléfono/WhatsApp: ${phone}\n` +
      `• Detalles: ${message}\n\n` +
      `¡Espero su pronta respuesta!`
    );

    setTimeout(() => {
      window.open(`https://wa.me/584241238023?text=${waText}`, '_blank');
      form.reset();
    }, 1200);
  });
}

/* --------------------------------------------------------------------------
   TOAST NOTIFICATION
   -------------------------------------------------------------------------- */
function showToast(text) {
  let toast = document.querySelector('.toast-msg');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-msg';
    document.body.appendChild(toast);
  }

  toast.textContent = '';
  const icon = document.createElement('span');
  icon.textContent = '✨';
  const msg = document.createElement('span');
  msg.textContent = text;
  toast.append(icon, ' ', msg);
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4500);
}

/* --------------------------------------------------------------------------
   LIGHTWEIGHT CONFETTI ENGINE (No External Dependency)
   Colors: Morado claro (#c084fc), Cian (#06b6d4), Rosado (#f43f5e), Blanco (#ffffff)
   -------------------------------------------------------------------------- */
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#c084fc', '#06b6d4', '#67e8f9', '#f43f5e', '#fb7185', '#ffffff'];
  const confettiPieces = [];
  const count = 90;

  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: window.innerWidth * 0.5 + (Math.random() * 200 - 100),
      y: window.innerHeight * 0.4 + (Math.random() * 100 - 50),
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -12 - 4,
      gravity: 0.35,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 12,
      opacity: 1
    });
  }

  let animationFrame;
  let startTime = Date.now();

  function render() {
    const elapsed = Date.now() - startTime;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confettiPieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.008;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(p.opacity, 0);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
      ctx.restore();
    });

    if (elapsed < 3000) {
      animationFrame = requestAnimationFrame(render);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationFrame);
    }
  }

  render();
}

/* --------------------------------------------------------------------------
   COPY-TO-CLIPBOARD BUTTONS (payment details)
   -------------------------------------------------------------------------- */
function copyText(value) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(value);
  }
  // Fallback for insecure contexts (e.g. file://) and older browsers
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, value.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    ok ? resolve() : reject(new Error('copy failed'));
  });
}

function initCopyButtons() {
  document.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('data-copy-label') || 'Dato';
      const original = btn.textContent;
      copyText(btn.getAttribute('data-copy'))
        .then(() => {
          showToast(label + ' copiado al portapapeles');
          btn.textContent = '¡Copiado!';
          btn.classList.add('is-copied');
          setTimeout(() => {
            btn.textContent = original;
            btn.classList.remove('is-copied');
          }, 1800);
        })
        .catch(() => showToast('No se pudo copiar. Cópialo manualmente.'));
    });
  });
}
