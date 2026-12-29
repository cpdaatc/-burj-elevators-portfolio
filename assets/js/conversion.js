(() => {
  'use strict';

  const root = document.documentElement;
  const WA = 'https://wa.me/966563938316';
  const isAr = () => root.lang !== 'en';

  /* 1. No section stays hidden: reveal anything still hidden shortly after a view shows */
  let revealTimer = 0;
  function revealSoon() {
    clearTimeout(revealTimer);
    revealTimer = setTimeout(() => {
      document.querySelectorAll('.page-view:not([hidden]) .reveal:not(.visible)')
        .forEach((el) => el.classList.add('visible', 'revealed-fallback'));
    }, 1800);
  }
  document.querySelectorAll('.page-view').forEach((view) => {
    new MutationObserver(revealSoon).observe(view, { attributes: true, attributeFilter: ['hidden'] });
  });
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  });
  revealSoon();

  /* 7. Prefilled WhatsApp messages that follow the page language */
  const messages = {
    general: {
      ar: 'السلام عليكم، أرغب في الاستفسار عن خدمات مؤسسة برج للمصاعد',
      en: 'Hello, I would like to ask about Burj Elevators services'
    },
    quote: {
      ar: 'السلام عليكم، أرغب في عرض سعر لمصعد. نوع المبنى: ___ ، عدد الطوابق: ___ ، المدينة: ___',
      en: 'Hello, I would like a quote for an elevator. Building type: ___ , floors: ___ , city: ___'
    }
  };
  function updateWhatsAppLinks() {
    const lang = isAr() ? 'ar' : 'en';
    document.querySelectorAll('a[data-wa]').forEach((a) => {
      const msg = messages[a.dataset.wa] || messages.general;
      a.href = `${WA}?text=${encodeURIComponent(msg[lang])}`;
    });
  }
  new MutationObserver(updateWhatsAppLinks).observe(root, { attributes: true, attributeFilter: ['lang'] });
  updateWhatsAppLinks();

  /* 8. Quote form: builds a WhatsApp message, stores nothing */
  document.querySelectorAll('[data-quote-form]').forEach((form) => {
    const floors = form.elements.floors;
    const error = form.querySelector('.quote-error');
    const pick = (name) => {
      const el = form.elements[name];
      return el.options ? el.options[el.selectedIndex].textContent.trim() : el.value.trim();
    };
    floors.addEventListener('input', () => {
      floors.removeAttribute('aria-invalid');
      error.hidden = true;
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const n = Number(floors.value);
      if (!Number.isInteger(n) || n < 2 || n > 60) {
        floors.setAttribute('aria-invalid', 'true');
        error.hidden = false;
        floors.focus();
        return;
      }
      const name = pick('name');
      const lines = isAr()
        ? ['السلام عليكم، أرغب في عرض سعر من مؤسسة برج للمصاعد',
           `الخدمة: ${pick('service')}`, `نوع المبنى: ${pick('building')}`,
           `عدد الطوابق: ${n}`, `المدينة: ${pick('city')}`, name ? `الاسم: ${name}` : '']
        : ['Hello, I would like a quote from Burj Elevators',
           `Service: ${pick('service')}`, `Building type: ${pick('building')}`,
           `Floors: ${n}`, `City: ${pick('city')}`, name ? `Name: ${name}` : ''];
      const text = lines.filter(Boolean).join('\n');
      window.open(`${WA}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });
  });
  /* ---------- v2: cinematic hero, counters, steps, two-tone headings ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // count-up for real figures only; final value always equals the written one
  const fmt = (n) => n.toLocaleString('en-US');
  function countUp(el) {
    const end = Number(el.dataset.count);
    if (reduce || !end) { el.textContent = fmt(end); return; }
    const dur = 1200, t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(end * e));
      if (k < 1) requestAnimationFrame(tick); else el.textContent = fmt(end);
    };
    requestAnimationFrame(tick);
  }
  const counters = [...document.querySelectorAll('[data-count]')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  }

  // steps strip: one pass (under 5 s), then rests on the finished state
  const strip = document.querySelector('.cine-steps-wrap');
  if (strip) {
    const steps = [...strip.querySelectorAll('.cine-step')];
    const bar = strip.querySelector('.cine-progress');
    const setStep = (i) => {
      steps.forEach((s, j) => { s.classList.toggle('is-done', j < i); s.classList.toggle('is-active', j === i); });
      bar.style.setProperty('--p', `${((i + 1) / steps.length) * 100}%`);
    };
    if (reduce) { setStep(steps.length - 1); }
    else {
      bar.style.setProperty('--p', '0%');
      let i = 0;
      const run = () => { setStep(i); i += 1; if (i < steps.length) setTimeout(run, 1000); };
      setTimeout(run, 700);
    }
  }

  // section headings: last word in copper, words rise in sequence
  function dressTitles() {
    document.querySelectorAll('.section-title').forEach((h) => {
      if (h.querySelector('.t-word')) return;
      const words = h.textContent.trim().split(/\s+/);
      if (words.length < 2) return;
      h.textContent = '';
      words.forEach((w, i) => {
        const span = document.createElement('span');
        span.className = 't-word' + (i === words.length - 1 ? ' t-accent' : '');
        span.textContent = w;
        span.style.transitionDelay = `${Math.min(i * 0.08, 0.5)}s`;
        h.append(span);
        if (i < words.length - 1) h.append(' ');
      });
      if (!h.closest('.reveal')) h.classList.add('words-in');
    });
  }
  dressTitles();
  new MutationObserver(() => requestAnimationFrame(dressTitles)).observe(root, { attributes: true, attributeFilter: ['lang'] });
  /* ---------- v3: tile colors, kinetic scene, scroll-linked portal ---------- */
  const palettes = ['tile-blue', 'tile-copper', 'tile-green', 'tile-purple', 'tile-navy'];
  document.querySelectorAll('.icon-box, .cine-step-icon').forEach((el, i) => el.classList.add(palettes[i % palettes.length]));

  const kin = document.querySelector('.kinetic');
  if (kin) {
    kin.querySelectorAll('.k-word').forEach((w, i) => { w.style.transitionDelay = `${Math.min(i * 0.09, 0.7)}s`; });
    if (reduce || !('IntersectionObserver' in window)) kin.classList.add('in');
    else {
      const ko = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { kin.classList.add('in'); ko.disconnect(); } }), { threshold: 0.35 });
      ko.observe(kin);
      setTimeout(() => { if (kin.getBoundingClientRect().top < innerHeight) kin.classList.add('in'); }, 2500);
    }
  }

  const hero = document.querySelector('.cine-hero');
  const arch = document.querySelector('.cine-arch');
  if (hero && arch && !reduce) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const k = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
        arch.style.setProperty('--py', `${(k * 40).toFixed(1)}px`);
        arch.style.setProperty('--ps', (1.06 + k * 0.08).toFixed(3));
        ticking = false;
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  /* ---------- v4: compact floating tour button after the first screen ---------- */
  const setScrolled = () => root.classList.toggle('scrolled', scrollY > innerHeight * 0.6);
  addEventListener('scroll', setScrolled, { passive: true }); setScrolled();
  /* ---------- motion video: plays muted when visible, pause button, respects reduced motion ---------- */
  const mv = document.querySelector('.motion-video'), mt = document.querySelector('.motion-toggle');
  if (mv && mt) {
    let userPaused = reduce;
    const label = () => {
      const paused = mv.paused;
      mt.setAttribute('aria-pressed', String(paused));
      const ar = paused ? 'تشغيل الفيديو' : 'إيقاف الفيديو', en = paused ? 'Play video' : 'Pause video';
      mt.dataset.arLabel = ar; mt.dataset.enLabel = en; mt.setAttribute('aria-label', isAr() ? ar : en);
    };
    mv.addEventListener('play', label); mv.addEventListener('pause', label);
    mt.addEventListener('click', () => { if (mv.paused) { userPaused = false; mv.play().catch(() => {}); } else { userPaused = true; mv.pause(); } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && !userPaused) mv.play().catch(() => {}); else if (!e.isIntersecting) mv.pause();
      }), { threshold: 0.4 }).observe(mv);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) mv.pause(); });
    label();
  }
})();
