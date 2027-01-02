// Ritmo de la partida: un grupo inicial fácil de encerrar, un evento cada medio minuto y el
// titán, que solo cae dentro de una figura grande.
import { B } from '../config/balance.js';
import { rand, range } from '../core/rng.js';
import { emit } from '../core/events.js';

const D = B.director, E = B.enemy;
export function makeEnemy(g, kind, x, y, a, extra) { const e = { kind, x, y, vx: Math.cos(a), vy: Math.sin(a), r: E[kind].r, warn: E.warn, gnaw: 0, id: ++g.eid, px: 0, py: 0, k: 1, ...extra }; g.enemies.push(e); return e; }

// 0..1 durante el arranque: cuánto falta para el ritmo normal.
export const warmth = (g) => g.cold + (1 - g.cold) * Math.min(1, g.t / B.warm.time);
export const phaseAt = (t) => { let p = B.phases[0]; for (const q of B.phases) if (t >= q.at) p = q; return p; };
// Presión tardía: 0 hasta los 3 minutos y luego crece cada vez más despacio, sin llegar a un techo.
export const pressure = (t) => (t > B.late.from ? Math.log2(1 + (t - B.late.from) / B.late.doubling) : 0);

// Cuatro rocas casi quietas dentro del triángulo más cercano: la primera figura sale rápido y vale.
export function opening(g) {
  const o = g.stars[0], near = g.stars.slice(1).sort((a, b) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(b.x - o.x, b.y - o.y)).slice(0, 4);
  let best = null, area = 0;
  for (let i = 0; i < near.length; i++) for (let j = 0; j < i; j++) { const a = near[i], b = near[j], q = Math.abs((a.x - o.x) * (b.y - o.y) - (b.x - o.x) * (a.y - o.y)); if (q > area) { area = q; best = [a, b]; } }
  for (let n = 0, t = 0; n < D.opening && t < 90; t++) {
    let u = rand(g), v = rand(g); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const x = o.x + (best[0].x - o.x) * u + (best[1].x - o.x) * v, y = o.y + (best[0].y - o.y) * u + (best[1].y - o.y) * v;
    if (g.stars.some((s) => Math.hypot(s.x - x, s.y - y) < 112) && t < 45) continue;
    if (Math.hypot(o.x - x, o.y - y) < 118 || g.enemies.some((e) => Math.hypot(e.x - x, e.y - y) < 30)) continue;
    makeEnemy(g, 'drift', x, y, range(g, 0, 6.28), { k: 0.14, warn: 0.5 }); n++;
  }
}
// Punto del borde lejos de la nave.
function edge(g) {
  const s = g.ship; let b = null, bd = 0;
  for (let i = 0; i < 6; i++) { const side = Math.floor(rand(g) * 4), x = side === 0 ? 40 : side === 1 ? g.w - 40 : range(g, 90, g.w - 90), y = side === 2 ? 40 : side === 3 ? g.h - 40 : range(g, 90, g.h - 90), d = Math.hypot(x - s.x, y - s.y); if (d > bd) { bd = d; b = { x, y }; } }
  return b;
}
const EVENTS = {
  rain(g, lv) { // cruza el campo y se va; pasados los 3 minutos, desde dos lados
    const wide = g.w > g.h, side = rand(g) < 0.5 ? 1 : -1, n = Math.round(Math.min(D.rain + lv, 18) * g.den);
    for (let i = 0; i < n; i++) { const dir = g.t > B.late.from && i % 2 ? -side : side, a = (wide ? 0 : Math.PI / 2) + (dir < 0 ? Math.PI : 0); const u = range(g, 40, (wide ? g.h : g.w) - 40), m = dir > 0 ? 22 : (wide ? g.w : g.h) - 22; makeEnemy(g, 'drift', wide ? m : u, wide ? u : m, a + range(g, -0.14, 0.14), { k: D.rainSpeed * range(g, 0.85, 1.2), pass: true, warn: E.warn + i * D.rainGap }); }
  },
  swarm(g, lv) { const p = edge(g), n = Math.round(Math.min(D.swarm + lv * 0.7, 12) * (0.5 + g.den / 2)); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, r = i ? 34 + (i > 7 ? 22 : 0) : 0; makeEnemy(g, 'hunter', Math.max(20, Math.min(g.w - 20, p.x + Math.cos(a) * r)), Math.max(20, Math.min(g.h - 20, p.y + Math.sin(a) * r)), a, { k: 0.68, warn: 1.5 }); } },
  calm(g) { g.calm = D.calm; },
};
export const titanNeed = (g) => Math.max(3, Math.min(E.titan.need, g.stars.length - 2));
export function stepDirector(g) {
  if (g.t >= g.nextEvent) {
    const pool = ['rain', 'swarm', 'calm'].filter((k) => k !== g.lastEvent && !(k === 'calm' && !g.lastEvent)), k = pool[Math.floor(rand(g) * pool.length)];
    g.lastEvent = k; g.nextEvent += Math.max(B.late.everyMin, D.every - pressure(g.t) * 3); EVENTS[k](g, g.eventN++); if (!g.quiet) emit('event', { kind: k });
  }
  if (g.t >= g.nextTitan) {
    g.nextTitan += D.titanEvery;
    if (!g.enemies.some((e) => e.kind === 'titan')) { const two = g.t > B.late.from + 20 ? 2 : 1; for (let i = 0; i < two; i++) { const p = edge(g); makeEnemy(g, 'titan', p.x, p.y, 0, { warn: 2 + i * 2.5 }); } if (!g.quiet) emit('event', { kind: 'titan', n: titanNeed(g) }); }
  }
}
