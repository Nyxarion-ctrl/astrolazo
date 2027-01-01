import { B } from '../config/balance.js';
import { emit } from '../core/events.js';
import { caught } from './geometry.js';
import { relocate } from './stars.js';

export const starOf = (g, id) => g.stars[id];
export const chainPoints = (g) => g.chain.map((id) => g.stars[id]);

// La nave se enganchó a la estrella `id`: extiende el hilo o cierra la figura.
export function link(g, id) {
  const c = g.chain, at = c.indexOf(id);
  if (at === c.length - 1 && at >= 0) return;            // la misma: nada
  if (at === c.length - 2 && at >= 0) { c.pop(); return; } // volver a la anterior deshace el tramo
  if (at < 0) { c.push(id); g.maxChain = Math.max(g.maxChain, c.length); if (!g.quiet) emit('link', { id, n: c.length }); return; }
  close(g, at);
}

function close(g, at) {
  const ids = g.chain.slice(at), poly = ids.map((i) => ({ x: g.stars[i].x, y: g.stars[i].y }));
  const got = [];
  g.enemies = g.enemies.filter((e) => {
    if (e.warn > 0 || !caught(e.x, e.y, e.r, poly)) return true;
    got.push({ x: e.x, y: e.y, kind: e.kind }); g.caps[e.kind]++;
    return false;
  });
  const n = got.length, pts = B.score.base * n * n;
  g.score += pts; g.kills += n; g.closes++; if (!n) g.empties++;
  if (n > g.big) { g.big = n; g.bigPoly = poly; } // la mejor figura se muestra al final
  if (n) for (const e of g.enemies) {
    const dx = e.x - g.ship.x, dy = e.y - g.ship.y, d = Math.hypot(dx, dy) || 1, f = 1 - d / B.enemy.push;
    if (e.warn <= 0 && f > 0) { e.px += (dx / d) * B.enemy.pushV * (0.4 + f); e.py += (dy / d) * B.enemy.pushV * (0.4 + f); }
  }
  const here = ids[0];
  g.chain = [here];
  for (const i of ids) if (i !== here) relocate(g, g.stars[i]);
  if (!g.quiet) emit('close', { poly, got, n, pts });
}

// Corta el tramo k: se pierde lo viejo y se conserva lo que sigue unido a la nave.
export function cut(g, k) {
  g.chain = g.chain.slice(k + 1); g.cuts++;
  if (!g.quiet) emit('cut', {});
}
