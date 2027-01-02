import { B } from '../config/balance.js';
import { rand, range } from '../core/rng.js';
import { emit } from '../core/events.js';
import { distSeg } from './geometry.js';
import { cut } from './chain.js';
import { makeEnemy, warmth, phaseAt, pressure } from './director.js';

const E = B.enemy;
export const capAt = (t) => Math.min(E.capMax, E.cap + t * E.capRamp);
export const everyAt = (t) => Math.max(E.everyMin, E.every - t * E.everyRamp);

function spawn(g) {
  const s = g.ship, m = 22;
  let x = 0, y = 0;
  for (let i = 0; i < 12; i++) {
    const side = Math.floor(rand(g) * 4);
    x = side === 0 ? m : side === 1 ? g.w - m : range(g, m, g.w - m);
    y = side === 2 ? m : side === 3 ? g.h - m : range(g, m, g.h - m);
    if (Math.hypot(x - s.x, y - s.y) > E.spawnClear) break;
  }
  const p = rand(g), cutters = g.enemies.filter((e) => e.kind === 'cutter').length;
  const late = g.ease ? B.ease.delay : 0;
  const f = phaseAt(g.t), kind = g.t > E.cutter.from + late && p < f.cutter && cutters < f.cutters ? 'cutter' : g.t > E.hunter.from + late && p < f.cutter + f.hunter ? 'hunter' : 'drift';
  const a = Math.atan2(g.h / 2 - y, g.w / 2 - x) + range(g, -0.9, 0.9);
  makeEnemy(g, kind, x, y, a);
}
// Tramo de hilo más cercano a un punto (solo entre estrellas ya enlazadas).
function nearestSeg(g, x, y) {
  let best = null;
  for (let i = 0; i < g.chain.length - 1; i++) {
    const p = distSeg(x, y, g.stars[g.chain[i]], g.stars[g.chain[i + 1]]);
    if (!best || p.d < best.d) best = { ...p, i };
  }
  return best;
}
export function stepEnemies(g, dt) {
  if (!(g.calm > 0)) g.spawn -= dt;
  if (g.spawn <= 0) { g.spawn += (everyAt(g.t) / g.den) * (g.ease ? B.ease.every : 1) / warmth(g); if (g.enemies.length < capAt(g.t) * g.den) spawn(g); }
  const s = g.ship, L = g.enemies;
  let cutAt = -1, gone = false;
  const pace = (g.calm > 0 ? B.director.calmSpeed : 1) * (g.ease ? B.ease.k : 1) * g.room * warmth(g) * (1 + pressure(g.t) * B.late.pace);
  if (!(g.freeze > 0)) for (let i = 0; i < L.length; i++) {
    const e = L[i];
    if (e.warn > 0) {
      e.warn -= dt;
      // Si la nave está encima al terminar el aviso, espera a que se vaya.
      if (e.warn <= 0 && Math.hypot(e.x - s.x, e.y - s.y) < E.warnClear) e.warn = 0.05;
      continue;
    }
    if (e.kind === 'drift' && !e.pass && (e.age = (e.age || 0) + dt) > B.rockLife) { e.pass = true; e.k = 1.5; } // se marcha: deja sitio a lo nuevo
    let v = E[e.kind].speed;
    if (e.kind === 'titan') {
      const d = Math.hypot(s.x - e.x, s.y - e.y) || 1, k = Math.min(1, dt * 0.9); e.vx += ((s.x - e.x) / d - e.vx) * k; e.vy += ((s.y - e.y) / d - e.vy) * k;
    } else if (e.kind === 'hunter') {
      v = Math.min(E.hunter.speedMax, E.hunter.speed + g.t * E.hunter.speedRamp);
      const d = Math.hypot(s.x - e.x, s.y - e.y) || 1, k = Math.min(1, dt * 2.2);
      e.vx += ((s.x - e.x) / d - e.vx) * k; e.vy += ((s.y - e.y) / d - e.vy) * k;
    } else if (e.kind === 'cutter') {
      const n = nearestSeg(g, e.x, e.y);
      if (n && n.d < 6) {
        if (e.gnaw === 0 && !g.quiet) emit('gnaw', {});
        e.gnaw += dt * g.den; v = 0;
        if (e.gnaw >= E.cutter.gnaw) { cutAt = n.i; e.gnaw = 0; }
      } else {
        e.gnaw = 0;
        if (n) { e.vx = (n.x - e.x) / n.d; e.vy = (n.y - e.y) / n.d; } else v *= 0.35;
      }
    }
    v *= e.k * pace;
    e.x += e.vx * v * dt + e.px * dt; e.y += e.vy * v * dt + e.py * dt;
    const fade = Math.max(0, 1 - dt * 3.5); e.px *= fade; e.py *= fade;
    if (e.pass) { if (e.x < -40 || e.x > g.w + 40 || e.y < -40 || e.y > g.h + 40) gone = e.out = true; continue; } // los de la lluvia se van
    if (e.x < e.r) { e.x = e.r; e.vx = Math.abs(e.vx); } else if (e.x > g.w - e.r) { e.x = g.w - e.r; e.vx = -Math.abs(e.vx); }
    if (e.y < e.r) { e.y = e.r; e.vy = Math.abs(e.vy); } else if (e.y > g.h - e.r) { e.y = g.h - e.r; e.vy = -Math.abs(e.vy); }
    // Separación suave: que se agrupen sin quedar uno encima de otro.
    for (let j = 0; j < i; j++) {
      const o = L[j], dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy), m = e.r + o.r + 6;
      if (o.warn <= 0 && d < m && d > 0.01) { const f = ((m - d) / d) * 0.5 * Math.min(1, dt * 8); e.x += dx * f; e.y += dy * f; o.x -= dx * f; o.y -= dy * f; }
    }
  }
  if (gone) g.enemies = L.filter((e) => !e.out);
  if (cutAt >= 0) cut(g, cutAt);
  if (s.inv > 0) return;
  for (const e of g.enemies) {
    if (e.warn > 0 || Math.hypot(e.x - s.x, e.y - s.y) > (e.r + B.ship.r) * E.hitScale) continue;
    g.lives--; g.hits++; g.lastHit = e.kind; s.inv = B.ship.invuln;
    // El titán no se gasta con el golpe: retrocede.
    if (e.kind === 'titan') { const d = Math.hypot(e.x - s.x, e.y - s.y) || 1; e.px = ((e.x - s.x) / d) * 420; e.py = ((e.y - s.y) / d) * 420; } else g.enemies = g.enemies.filter((o) => o !== e);
    if (g.lives <= 0) g.over = true;
    if (!g.quiet) emit('hit', { x: s.x, y: s.y, kind: e.kind, over: g.over });
    return;
  }
}
