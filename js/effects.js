/**
 * effects.js
 * Pointer + scroll effects:
 *  - scroll progress bar
 *  - cursor "flashlight" on the background grid, plus gentle orb parallax
 *  - cursor-following glow on cards and the hero terminal
 *  - magnetic buttons
 * The autonomous / movement-heavy parts only run while animations are on.
 */

(function () {
  const root = document.documentElement;
  const isFull = () => root.getAttribute('data-motion') === 'full';
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ── Scroll progress bar ──────────────────────────────────
  const bar = document.getElementById('progress');
  let ticking = false;

  function updateProgress() {
    ticking = false;
    if (!bar) return;
    const max = root.scrollHeight - root.clientHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0;
    bar.style.setProperty('--p', p.toFixed(4));
  }

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  if (!finePointer) return;   // everything below needs a mouse

  // ── Background grid flashlight + orb parallax ────────────
  const ambient = document.querySelector('.ambient');
  let px = 0, py = 0, frame = null;

  function applyPointer() {
    frame = null;
    if (!ambient) return;
    ambient.style.setProperty('--mx', px + 'px');
    ambient.style.setProperty('--my', py + 'px');
    if (isFull()) {
      ambient.style.setProperty('--px', ((px / window.innerWidth - 0.5) * 2).toFixed(3));
      ambient.style.setProperty('--py', ((py / window.innerHeight - 0.5) * 2).toFixed(3));
    }
  }

  window.addEventListener('pointermove', (e) => {
    px = e.clientX;
    py = e.clientY;
    ambient?.classList.add('is-live');
    if (!frame) frame = requestAnimationFrame(applyPointer);
  }, { passive: true });

  document.addEventListener('pointerleave', () => ambient?.classList.remove('is-live'));

  // ── Card / terminal glow follows the cursor ──────────────
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest?.('.card, .terminal');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  // ── Magnetic buttons ─────────────────────────────────────
  document.querySelectorAll('.btn-primary, .btn-ghost, .submit-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      if (!isFull()) return;
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      btn.style.transform = `translate(${(x * 12).toFixed(1)}px, ${(y * 9).toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
})();
