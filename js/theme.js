/**
 * theme.js
 * Light / dark theme + animations on/off.
 *
 *  - The initial theme and motion mode are applied by a tiny inline script in <head>
 *    (no flash). Theme: saved choice, else the system setting. Motion: saved choice,
 *    else the system "reduce motion" setting.
 *  - Switching theme plays a circular reveal from the toggle button where the browser
 *    supports it (View Transitions API), otherwise a simple colour fade.
 *  - Exposes window.Theme and window.Motion (used by the command palette).
 */

(function () {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const COLORS = { dark: '#0a0e17', light: '#f8fafc' };

  // ── Theme ────────────────────────────────────────────────
  function get() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function apply(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (meta) meta.setAttribute('content', COLORS[theme]);

    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }

    if (persist) {
      try { localStorage.setItem('theme', theme); } catch (e) { /* storage unavailable */ }
    }
  }

  function fadeSwitch(next) {
    root.classList.add('theme-transition');
    apply(next, true);
    setTimeout(() => root.classList.remove('theme-transition'), 400);
  }

  function toggle() {
    const next = get() === 'dark' ? 'light' : 'dark';
    const btn = document.getElementById('themeToggle');
    const canReveal = typeof document.startViewTransition === 'function' &&
                      root.getAttribute('data-motion') === 'full' && btn;

    if (!canReveal) { fadeSwitch(next); return; }

    try {
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

      const transition = document.startViewTransition(() => apply(next, true));
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    } catch (e) {
      fadeSwitch(next);
    }
  }

  // Sync meta + aria-label with whatever the inline script chose
  apply(get(), false);
  document.getElementById('themeToggle')?.addEventListener('click', toggle);

  // Follow system changes only if the visitor hasn't picked a theme themselves
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  mq.addEventListener?.('change', (e) => {
    try { if (localStorage.getItem('theme')) return; } catch (err) { /* ignore */ }
    apply(e.matches ? 'light' : 'dark', false);
  });

  window.Theme = { get, toggle, set: (t) => apply(t === 'light' ? 'light' : 'dark', true) };

  // ── Animations on / off ──────────────────────────────────
  const motionBtn = document.getElementById('motionToggle');

  function motionGet() {
    return root.getAttribute('data-motion') === 'reduced' ? 'reduced' : 'full';
  }

  function syncMotionButton() {
    if (!motionBtn) return;
    const on = motionGet() === 'full';
    motionBtn.textContent = `animations: ${on ? 'on' : 'off'}`;
    motionBtn.setAttribute('aria-pressed', String(on));
  }

  function motionSet(mode) {
    root.setAttribute('data-motion', mode === 'reduced' ? 'reduced' : 'full');
    try { localStorage.setItem('motion', motionGet()); } catch (e) { /* ignore */ }
    syncMotionButton();
  }

  function motionToggle() {
    motionSet(motionGet() === 'full' ? 'reduced' : 'full');
    window.Palette?.toast?.(`Animations ${motionGet() === 'full' ? 'on' : 'off'}`);
  }

  syncMotionButton();
  motionBtn?.addEventListener('click', motionToggle);

  window.Motion = { get: motionGet, set: motionSet, toggle: motionToggle };
})();
