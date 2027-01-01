// Bucle con paso fijo: la física es idéntica a 40, 60 o 144 fps.
export function createLoop({ step, update, render, maxSteps = 12 }) {
  let raf = 0, last = 0, acc = 0, running = false;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(Math.max(now - last, 0) / 1000, step * maxSteps);
    last = now;
    acc += dt;
    while (acc >= step) { update(step); acc -= step; }
    render(dt);
  }
  const start = () => { if (!running) { running = true; last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  return { start, stop };
}
