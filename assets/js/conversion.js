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
})();
