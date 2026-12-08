/**
 * palette.js
 * Command palette — press Ctrl/⌘ + K (or "/") to jump to a section, filter the
 * projects, open a blog post, follow a link, copy my email or switch theme.
 *
 * Everything it lists is read from the page itself:
 *   - nav links, .filter-btn tabs, .blog-card posts
 *   - any <a data-palette="Label"> link
 */

(function () {
  const overlay = document.getElementById('palette');
  const input = document.getElementById('paletteInput');
  const list = document.getElementById('paletteList');
  const openBtn = document.getElementById('paletteBtn');
  const toastEl = document.getElementById('toast');
  if (!overlay || !input || !list) return;

  const EMAIL = 'Joelroy393@gmail.com';
  const reduce = () => document.documentElement.getAttribute('data-motion') === 'reduced';
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);

  const hint = document.getElementById('kbdHint');
  if (hint) hint.textContent = isMac ? '⌘ K' : 'Ctrl K';

  // ── Helpers ──────────────────────────────────────────────
  function goTo(selector) {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
  }

  let toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 1800);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = EMAIL;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove();
    }
    toast('Email copied');
  }

  // ── Build the list of things you can do ──────────────────
  let items = null;

  function buildItems() {
    const out = [];

    document.querySelectorAll('.nav-links a').forEach((a) => {
      out.push({ group: 'Go to', label: a.textContent.trim(), hint: 'section', run: () => goTo(a.getAttribute('href')) });
    });

    if (window.Projects) {
      document.querySelectorAll('.filter-btn').forEach((btn) => {
        if (btn.hidden) return;
        const f = btn.dataset.filter;
        const name = f.charAt(0).toUpperCase() + f.slice(1);
        out.push({
          group: 'Projects',
          label: f === 'all' ? 'Show all projects' : `Show ${name} projects`,
          hint: 'filter',
          keywords: `filter ${f}`,
          run: () => { window.Projects.setFilter(f); goTo('#portfolio'); },
        });
      });
    }

    document.querySelectorAll('.blog-card').forEach((card) => {
      const title = card.querySelector('.blog-title-text')?.textContent.trim();
      if (!title) return;
      const date = Array.from(card.querySelectorAll('.blog-month, .blog-day, .blog-year'))
        .map((n) => n.textContent.trim()).join(' ');
      out.push({
        group: 'Blog',
        label: title,
        hint: date,
        keywords: card.querySelector('.blog-cat-badge')?.textContent || '',
        run: () => card.click(),
      });
    });

    document.querySelectorAll('a[data-palette]').forEach((a) => {
      let host = '';
      try { host = new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) { /* ignore */ }
      out.push({ group: 'Links', label: a.dataset.palette, hint: host, run: () => window.open(a.href, '_blank', 'noopener') });
    });

    out.push({ group: 'Actions', label: 'Copy email address', hint: EMAIL, keywords: 'mail contact', run: copyEmail });
    out.push({ group: 'Actions', label: 'Send an email', hint: 'mailto', keywords: 'mail contact', run: () => { window.location.href = 'mailto:' + EMAIL; } });
    if (window.Theme) {
      out.push({ group: 'Actions', label: 'Toggle light / dark theme', hint: 'theme', keywords: 'dark light mode', run: () => window.Theme.toggle() });
    }
    if (window.Motion) {
      out.push({ group: 'Actions', label: 'Turn animations on / off', hint: 'motion', keywords: 'animation motion reduce', run: () => window.Motion.toggle() });
    }
    out.push({ group: 'Actions', label: 'Back to top', hint: '↑', run: () => window.scrollTo({ top: 0, behavior: reduce() ? 'auto' : 'smooth' }) });

    return out;
  }

  // ── Search + render ──────────────────────────────────────
  let visible = [];
  let active = 0;

  function score(item, tokens) {
    const label = item.label.toLowerCase();
    const hay = `${label} ${item.keywords || ''} ${item.group}`.toLowerCase();
    let total = 0;
    for (const t of tokens) {
      const i = hay.indexOf(t);
      if (i < 0) return -1;
      total += label.startsWith(t) ? 3 : i === 0 ? 2 : 1;
    }
    return total;
  }

  function render() {
    const q = input.value.trim().toLowerCase();

    if (!q) {
      visible = items.slice();
    } else {
      const tokens = q.split(/\s+/);
      visible = items
        .map((item) => [item, score(item, tokens)])
        .filter(([, s]) => s >= 0)
        .sort((a, b) => b[1] - a[1])
        .map(([item]) => item);
    }

    list.textContent = '';

    if (!visible.length) {
      const empty = document.createElement('div');
      empty.className = 'palette-empty';
      empty.textContent = 'No results found';
      list.appendChild(empty);
      input.removeAttribute('aria-activedescendant');
      return;
    }

    let lastGroup = null;
    visible.forEach((item, idx) => {
      if (!q && item.group !== lastGroup) {
        lastGroup = item.group;
        const g = document.createElement('div');
        g.className = 'palette-group';
        g.setAttribute('role', 'presentation');
        g.textContent = item.group;
        list.appendChild(g);
      }

      const row = document.createElement('div');
      row.className = 'palette-item';
      row.id = `pal-${idx}`;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', 'false');

      const label = document.createElement('span');
      label.textContent = item.label;

      const meta = document.createElement('span');
      meta.className = 'palette-hint';
      meta.textContent = q ? item.group : item.hint;

      row.append(label, meta);
      row.addEventListener('mousemove', () => setActive(idx, false));
      row.addEventListener('click', () => choose(idx));
      list.appendChild(row);
    });

    setActive(0, false);
  }

  function setActive(idx, scroll = true) {
    active = idx;
    list.querySelectorAll('.palette-item').forEach((row, i) => {
      row.setAttribute('aria-selected', String(i === idx));
      if (i === idx) {
        input.setAttribute('aria-activedescendant', row.id);
        if (scroll) row.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function choose(idx) {
    const item = visible[idx];
    if (!item) return;
    close();
    setTimeout(item.run, 0);
  }

  // ── Open / close ─────────────────────────────────────────
  let lastFocus = null;
  let prevOverflow = '';

  function isOpen() { return !overlay.hidden; }

  function open() {
    if (isOpen()) return;
    if (!items) items = buildItems();
    lastFocus = document.activeElement;
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    overlay.hidden = false;
    input.value = '';
    render();
    input.focus();
  }

  function close() {
    if (!isOpen()) return;
    overlay.hidden = true;
    document.body.style.overflow = prevOverflow;
    lastFocus?.focus?.();
  }

  // ── Events ───────────────────────────────────────────────
  openBtn?.addEventListener('click', open);

  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });

  input.addEventListener('input', render);

  input.addEventListener('keydown', (e) => {
    if (!visible.length && e.key !== 'Escape') return;

    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((active + 1) % visible.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((active - 1 + visible.length) % visible.length); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(visible.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(active); }
    else if (e.key === 'Tab') { e.preventDefault(); }   // keep focus inside the palette
  });

  // Capture phase so Esc closes the palette first (before the blog modal handler)
  document.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();

    if ((e.ctrlKey || e.metaKey) && k === 'k') {
      e.preventDefault();
      isOpen() ? close() : open();
      return;
    }

    if (e.key === 'Escape' && isOpen()) {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }

    // "/" opens the palette when you're not typing somewhere
    if (e.key === '/' && !isOpen() && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const t = e.target;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (!typing) { e.preventDefault(); open(); }
    }
  }, true);

  window.Palette = { open, close, toast };
})();
