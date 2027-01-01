import { B } from '../config/balance.js';
import { emit } from '../core/events.js';
import { link } from './chain.js';
import { onHook } from './specials.js';

export const shipSpeed = (g) => Math.min(B.ship.speedMax, B.ship.speed + g.t * B.ship.speedRamp);

// Estrella a la que se engancharía ahora. La que acabas de soltar no cuenta hasta alejarte.
export function hookTarget(g) {
  const s = g.ship;
  let best = -1, bd = B.ship.hook;
  for (const st of g.stars) {
    if (st.id === s.last || st.born < 1) continue;
    const d = Math.hypot(st.x - s.x, st.y - s.y);
    if (d < bd) { bd = d; best = st.id; }
  }
  return best;
}
export function release(g) {
  const s = g.ship;
  if (s.star < 0) return;
  s.last = s.star; s.star = -1;
  if (!g.quiet) emit('launch', {});
}
export function stepShip(g, dt) {
  const s = g.ship, v = shipSpeed(g);
  if (s.inv > 0) s.inv -= dt;
  if (s.star >= 0) {
    const st = g.stars[s.star];
    s.rad += (B.ship.orbit - s.rad) * Math.min(1, dt * B.ship.ease);
    s.a += (s.dir * v * dt) / s.rad;
    s.x = st.x + Math.cos(s.a) * s.rad; s.y = st.y + Math.sin(s.a) * s.rad;
    s.vx = -Math.sin(s.a) * s.dir; s.vy = Math.cos(s.a) * s.dir;
    if (!g.hold) release(g);
    return;
  }
  s.x += s.vx * v * dt; s.y += s.vy * v * dt;
  // Los bordes rebotan: fallar cuesta tiempo, no la partida.
  const r = B.ship.r;
  if (s.x < r) { s.x = r; s.vx = Math.abs(s.vx); } else if (s.x > g.w - r) { s.x = g.w - r; s.vx = -Math.abs(s.vx); }
  if (s.y < r) { s.y = r; s.vy = Math.abs(s.vy); } else if (s.y > g.h - r) { s.y = g.h - r; s.vy = -Math.abs(s.vy); }
  if (s.last >= 0) {
    const l = g.stars[s.last];
    if (Math.hypot(l.x - s.x, l.y - s.y) > B.ship.hook) s.last = -1;
  }
  if (!g.hold) return;
  const id = hookTarget(g);
  if (id < 0) return;
  // Se engancha en el punto más cercano del paso (sale tangente) o al rozar la órbita.
  const st = g.stars[id], dx = s.x - st.x, dy = s.y - st.y, d = Math.hypot(dx, dy) || 1;
  if (dx * s.vx + dy * s.vy < 0 && d > B.ship.orbit) return;
  s.star = id; s.last = -1; s.rad = Math.max(d, 20); s.a = Math.atan2(dy, dx);
  s.dir = dx * s.vy - dy * s.vx >= 0 ? 1 : -1;
  link(g, id); onHook(g, id);
}
