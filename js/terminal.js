/**
 * terminal.js
 * Types out the hero terminal. The full text already exists in the HTML,
 * so without JS (or with "reduce motion") visitors just see the finished terminal.
 * Click the terminal to skip the animation.
 */

(function () {
  const term = document.getElementById('heroTerminal');
  if (!term) return;
  // Animations off: show the finished terminal with a static cursor
  if (document.documentElement.getAttribute('data-motion') !== 'full') {
    const last = term.querySelector('.term-line:last-child');
    if (last) {
      const still = document.createElement('span');
      still.className = 'term-cursor';
      still.setAttribute('aria-hidden', 'true');
      last.appendChild(still);
    }
    return;
  }

  const lines = Array.from(term.querySelectorAll('.term-line'));
  if (!lines.length) return;

  let skipped = false;
  let wake = null;   // lets a click end the current pause immediately

  const sleep = (ms) => new Promise((resolve) => {
    if (skipped) return resolve();
    const timer = setTimeout(done, ms);
    function done() { clearTimeout(timer); wake = null; resolve(); }
    wake = done;
  });

  const cursor = document.createElement('span');
  cursor.className = 'term-cursor';
  cursor.setAttribute('aria-hidden', 'true');

  // Start from an empty terminal
  lines.forEach((line) => {
    line.hidden = true;
    const text = line.querySelector('.term-text');
    if (text && line.dataset.type !== 'out') text.textContent = '';
  });

  function finish() {
    lines.forEach((line) => {
      line.hidden = false;
      const text = line.querySelector('.term-text');
      if (text) text.textContent = text.dataset.text || '';
    });
    lines[lines.length - 1].appendChild(cursor);
  }

  async function run() {
    await sleep(1500);   // let the hero entrance finish first

    for (const line of lines) {
      if (skipped) break;
      line.hidden = false;

      if (line.dataset.type === 'cmd') {
        const text = line.querySelector('.term-text');
        const full = text.dataset.text || '';
        line.appendChild(cursor);

        for (let i = 1; i <= full.length; i++) {
          if (skipped) break;
          text.textContent = full.slice(0, i);
          await sleep(35 + Math.random() * 45);
        }
        await sleep(280);
      } else if (line.dataset.type === 'out') {
        await sleep(160);
      } else {
        line.appendChild(cursor);
      }
    }

    finish();
  }

  term.addEventListener('click', () => { skipped = true; if (wake) wake(); });
  run();
})();
