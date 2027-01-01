// Geometría pura de la figura (sin estado ni dibujo).
export function distSeg(px, py, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / L)) : 0;
  const x = a.x + t * dx, y = a.y + t * dy;
  return { d: Math.hypot(px - x, py - y), x, y };
}
// Regla "nonzero", la misma con la que el canvas rellena: lo que se ve lleno, cuenta.
export function inside(px, py, poly) {
  let w = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const c = (b.x - a.x) * (py - a.y) - (px - a.x) * (b.y - a.y);
    if (a.y <= py) { if (b.y > py && c > 0) w++; } else if (b.y <= py && c < 0) w--;
  }
  return w !== 0;
}
// Atrapado: dentro, o tocando el borde. En la duda, a favor del jugador.
export function caught(px, py, r, poly) {
  if (inside(px, py, poly)) return true;
  for (let i = 0; i < poly.length; i++) if (distSeg(px, py, poly[i], poly[(i + 1) % poly.length]).d < r) return true;
  return false;
}
