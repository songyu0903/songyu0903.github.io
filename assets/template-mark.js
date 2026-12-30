// Möbius mark from Rongsheng Wang’s reusable academic homepage template.
// https://github.com/w-r-s/w-r-s.github.io/blob/8b42b03e4dddb51bd976880d35f66d693a996988/assets/academic-glass.js
(() => {
  const canvas = document.querySelector('.glass-monogram canvas');
  const home = canvas?.closest('.glass-monogram');
  const ctx = canvas?.getContext('2d');
  if (!home || !ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  let phase = 0, speed = 1, target = 1, frame = 0, last = 0;

  // The half turn reverses both ribbon edges after one circuit.
  function draw() {
    const scale = canvas.width / 48;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, 48, 48);
    ctx.fillStyle = getComputedStyle(home).color;
    const tilt = .15 * Math.sin(phase);
    for (let i = 0; i < 56; i++) {
      const t = tau * i / 56 + phase;
      const x = Math.cos(t), z = Math.sin(t);
      const twist = t / 2 - phase + .4;
      const light = (1 + z) / 2;
      for (let j = -2; j <= 2; j++) {
        const width = j * 1.84;
        const radius = 17.6 + width * Math.cos(twist);
        const px = radius * x;
        const py = radius * z * (x * .91 + tilt) + width * Math.sin(twist);
        ctx.globalAlpha = .32 + light * .68;
        ctx.beginPath();
        ctx.arc(24 + px, 24 + py - px * .13, .59 + .18 * light, 0, tau);
        ctx.fill();
      }
    }
  }

  function tick(now) {
    if (!last || now - last >= 32) {
      speed += (target - speed) * .14;
      phase += Math.min(65, last ? now - last : 0) * .00053 * speed;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    if (document.hidden || !canvas.offsetWidth) return;
    canvas.width = canvas.height = 48 * Math.max(2, Math.ceil(devicePixelRatio));
    draw();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }

  home.addEventListener('pointerenter', () => { target = 2.6; });
  home.addEventListener('pointerleave', () => { target = 1; });
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  new ResizeObserver(refresh).observe(home);
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  refresh();
})();
