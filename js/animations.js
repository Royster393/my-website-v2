/**
 * animations.js
 * Scroll-driven animation.
 *  - Sections get .is-inview (draws the little line beside each section label)
 *  - Skill rows get .is-seen (pills pop in one after another)
 *  - Cards, rows and headings fade up with a light stagger — only while
 *    animations are on (html[data-motion="full"]). The reveal classes are removed
 *    afterwards so hover effects behave normally.
 */

(function () {
  const root = document.documentElement;
  const cards = Array.from(document.querySelectorAll('.skill-card'));
  const sections = Array.from(document.querySelectorAll('section'));

  // Index each pill so CSS can stagger them
  cards.forEach((card) => {
    card.querySelectorAll('.skill-pill').forEach((pill, i) => pill.style.setProperty('--i', i));
  });

  if (!('IntersectionObserver' in window)) {
    cards.forEach((c) => c.classList.add('is-seen'));
    sections.forEach((s) => s.classList.add('is-inview'));
    return;
  }

  function watch(els, onSeen, options) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        onSeen(entry.target);
      });
    }, options);
    els.forEach((el) => io.observe(el));
  }

  // Runs in every mode, so toggling animations on later never leaves things hidden
  watch(sections, (el) => el.classList.add('is-inview'), { threshold: 0.02, rootMargin: '0px 0px -8% 0px' });
  watch(cards,    (el) => el.classList.add('is-seen'),   { threshold: 0.2 });

  // ── Fade-up reveal (only when animations are on at load) ──
  if (root.getAttribute('data-motion') !== 'full') return;

  const SELECTORS = [
    '.card', '.skill-card', '.blog-card',
    '.section-title', '.section-sub',
    '.about-wrap', '.contact-wrap', '.marquee',
  ];

  const els = Array.from(document.querySelectorAll(SELECTORS.join(',')));
  els.forEach((el) => el.classList.add('reveal'));

  watch(els, (el) => {
    // light stagger for neighbours that enter together
    if (el.matches('.card, .skill-card, .blog-card')) {
      const index = Array.from(el.parentElement.children).indexOf(el);
      el.style.transitionDelay = `${(index % 3) * 0.08}s`;
    }

    el.classList.add('visible');

    setTimeout(() => {
      el.classList.remove('reveal', 'visible');
      el.style.transitionDelay = '';
    }, 1100);
  }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
})();
