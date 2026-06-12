// Lightweight glitch effect for the hero title.
// Periodically scrambles characters then snaps back to the original.

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const els = document.querySelectorAll('[data-glitch]');
  if (!els.length) return;

  const GLYPHS = '!<>-_\\/[]{}—=+*^?#________';

  function scramble(target) {
    const original = target.dataset.glitch;
    if (!original) return;
    const len = original.length;
    let frame = 0;
    const totalFrames = 14;

    const tick = () => {
      let out = '';
      for (let i = 0; i < len; i++) {
        if (frame / totalFrames > i / len) {
          out += original[i];
        } else {
          out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
      }
      target.textContent = out;
      frame++;
      if (frame <= totalFrames) {
        requestAnimationFrame(tick);
      } else {
        target.textContent = original;
      }
    };
    tick();
  }

  els.forEach(el => {
    // Initial glitch on load
    setTimeout(() => scramble(el), 400);
    // Periodic re-glitch
    setInterval(() => scramble(el), 9000 + Math.random() * 6000);
    // Hover glitch
    el.addEventListener('mouseenter', () => scramble(el));
  });
})();
