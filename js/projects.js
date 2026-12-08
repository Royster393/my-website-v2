/**
 * projects.js
 * Filter tabs for the project grid (All / Data / Security / Web / Creative).
 * Cards are tagged with data-category in the HTML. Exposes window.Projects.
 */

(function () {
  const bar = document.querySelector('.filter-bar');
  const cards = Array.from(document.querySelectorAll('#portfolio .card[data-category]'));
  if (!bar || !cards.length) return;

  const buttons = Array.from(bar.querySelectorAll('.filter-btn'));
  let current = 'all';

  // Add a count to each tab; hide tabs that would be empty
  buttons.forEach((btn) => {
    const f = btn.dataset.filter;
    const n = f === 'all' ? cards.length : cards.filter((c) => c.dataset.category === f).length;
    if (n === 0) { btn.hidden = true; return; }

    const count = document.createElement('span');
    count.className = 'filter-count';
    count.textContent = String(n);
    btn.appendChild(count);
  });

  function setFilter(filter) {
    current = filter;

    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === filter));
    });

    let n = 0;
    cards.forEach((card) => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.hidden = !show;

      if (show) {
        card.classList.remove('is-in');
        void card.offsetWidth;          // restart the fade-in
        card.style.animationDelay = `${n++ * 50}ms`;
        card.classList.add('is-in');
      }
    });
  }

  buttons.forEach((btn) => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));

  bar.hidden = false;                   // only show the tabs when JS is running
  window.Projects = { setFilter, get: () => current };
})();
