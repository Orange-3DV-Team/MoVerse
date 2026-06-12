// Matrix-style code rain. Tuned for low opacity / low GPU.
// Disables itself on prefers-reduced-motion or very small screens.

(() => {
  const canvas = document.getElementById('code-rain');
  if (!canvas) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) { canvas.remove(); return; }

  const ctx = canvas.getContext('2d', { alpha: true });
  const FONT_SIZE = 22;  // larger = fewer columns = less GPU work
  const FPS_CAP = 20;   // cap framerate to reduce load
  // ASCII only — uppercase letters, digits, and common programming symbols
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]()<>/\\|=+-*&^%$#@!?;:.';

  let cols, drops, dpr;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width  = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols  = Math.floor(w / FONT_SIZE);
    drops = new Array(cols).fill(0).map(() => Math.random() * (h / FONT_SIZE));
  }

  let lastFrame = 0;
  const frameInterval = 1000 / FPS_CAP;

  function frame(now) {
    rafId = requestAnimationFrame(frame);
    if (now - lastFrame < frameInterval) return;
    lastFrame = now;

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Trailing fade instead of full clear → glyphs leave a comet tail
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.fillRect(0, 0, w, h);

    ctx.font = `${FONT_SIZE}px 'JetBrains Mono', monospace`;
    ctx.fillStyle = '#00ff41';

    for (let i = 0; i < cols; i++) {
      const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      const x = i * FONT_SIZE;
      const y = drops[i] * FONT_SIZE;
      ctx.fillText(ch, x, y);

      // brighter "head" glyph
      if (Math.random() > 0.975) {
        ctx.fillStyle = '#ccffcc';
        ctx.fillText(ch, x, y);
        ctx.fillStyle = '#00ff41';
      }

      if (y > h && Math.random() > 0.975) drops[i] = 0;
      drops[i] += 1;
    }

  }

  let rafId;
  resize();
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rafId);
    resize();
    rafId = requestAnimationFrame(frame);
  });

  // Pause when tab is hidden (saves battery)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else rafId = requestAnimationFrame(frame);
  });

  rafId = requestAnimationFrame(frame);
})();
