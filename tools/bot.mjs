// Juega partidas con el código real y mide si el juego es justo y si premia arriesgar.
//   node tools/bot.mjs [partidas] [pc|movil]
import { B } from '../js/config/balance.js';
import { newGame, step, fieldSize, DAILY_FIELD } from '../js/game/sim.js';
import { inside, distSeg } from '../js/game/geometry.js';
const N = +(process.argv[2] || 40), MODE = process.argv[3] || 'pc', PH = MODE !== 'pc', DT = B.step, MAXT = 300;
const size = MODE === 'diario' ? DAILY_FIELD : PH ? fieldSize(390 / 844, true) : fieldSize(16 / 9, false);
const clone = (g) => structuredClone(g);
const LOOK = +(process.env.LOOK || 2), why = {};
const TRIES = +(process.env.TRIES || 300);
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];

// Simula en un clon: suelta tras `wait` y mantiene hasta engancharse. Coste real, física real.
function look(g, wait, hold = 1.6) {
  const c = clone(g); c.quiet = true;
  const lives = c.lives, sc = c.score, len = c.chain.length, cl = c.closes, from = c.ship.star;
  let t = 0;
  while (t < wait) { c.hold = true; step(c, DT); t += DT; }
  c.hold = false; step(c, DT); c.hold = true;
  let f = 0;
  while (c.ship.star < 0 && f < hold && !c.over) { step(c, DT); f += DT; }
  const hooked = c.ship.star >= 0;
  for (let k = 0; k < 0.25 / DT && !c.over; k++) step(c, DT);
  return { hit: c.lives < lives, gain: c.score - sc, link: c.chain.length - len, closed: c.closes > cl, hooked, to: c.ship.star, from, t: t + f, c };
}
function potential(g) { // enemigos que caerían si cerrara desde aquí
  if (g.chain.length < 3) return 0;
  const p = g.chain.map((i) => g.stars[i]); return g.enemies.filter((e) => e.warn <= 0 && inside(e.x, e.y, p)).length;
}
const PLAYERS = {
  // No hace nada: se queda girando.
  quieto: () => ({ act: () => true }),
  // Aprieta y suelta sin mirar.
  azar: (r) => { let n = 0, h = true; return { act: (g) => { if (g.t > n) { h = !h; n = g.t + (h ? 0.25 + r() * 0.9 : 0.1 + r() * 0.5); } return h; } }; },
  // Planifica un salto por delante; `greed` = cuántos quiere dentro antes de cerrar; `err` = imprecisión.
  plan: (r, { greed, err }) => {
    let rel = -1, held = -1;
    return { act: (g) => {
      const s = g.ship;
      if (s.star < 0) { held = -1; return true; }
      if (held !== s.star) { held = s.star; rel = -1; }
      if (rel < 0) {
        let best = -1e9, bw = 0;
        const rev = (2 * Math.PI * B.ship.orbit) / B.ship.speed;
        for (let i = 1; i <= 16; i++) {
          const w = (i / 16) * rev, o = look(g, w);
          let v = -o.t * 6 - (o.hit ? 400 : 0) - (o.hooked ? 0 : 60);
          if (o.closed) { const n = Math.sqrt(o.gain / B.score.base); v += n >= greed ? 60 + 30 * n : n > 0 ? 10 : -25; }
          else v += o.link * 22 + potential(o.c) * 14;
          if (v > best) { best = v; bw = w; }
        }
        rel = g.t + Math.max(0.02, bw + (r() + r() - 1) * err);
      }
      if (g.t >= rel) { rel = -1; held = -1; return false; }
      return true;
    } };
  },
};
function rng(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
// ¿Había alguna forma de evitar el golpe desde `sec` antes?
function avoidable(snap, sec, r) {
  for (let k = 0; k < TRIES; k++) {
    const c = clone(snap); c.quiet = true; const L = c.lives; let n = k % 5 ? r() * 1.2 : 0, h = c.hold, t = 0;
    while (t < sec + 0.3 && c.lives === L) { if (t >= n) { h = !h; n = t + 0.05 + r() * (h ? 0.9 : 0.5); } c.hold = h; step(c, DT); t += DT; }
    if (c.lives === L) return true;
  }
  return false;
}
function play(name, opt, seed, audit) {
  const r = rng(seed * 7919 + 3), g = newGame({ ...size, seed, ease: !!process.env.EASE }), p = PLAYERS[name](r, opt), snaps = [];
  let frame = 0, lives = g.lives, idle = 0, maxIdle = 0; const bad = [];
  while (!g.over && g.t < MAXT) {
    if (audit && frame % 12 === 0) { snaps.push(clone(g)); if (snaps.length > 24) snaps.shift(); }
    g.hold = p.act(g); step(g, DT); frame++;
    idle = g.ship.star < 0 ? idle + DT : 0; maxIdle = Math.max(maxIdle, idle);
    if (g.lives < lives) { lives = g.lives; if (audit) { const s = snaps[Math.max(0, snaps.length - 1 - LOOK * 10)]; const ok = avoidable(s, g.t - s.t, r); bad.push(ok); if (!ok) why[g.lastHit] = (why[g.lastHit] || 0) + 1; } }
  }
  return { g, bad, maxIdle };
}
const cases = [['quieto', {}], ['azar', {}], ['plan', { greed: 1, err: 0.12 }, 'novato (±0,12 s)'], ['plan', { greed: 1, err: 0.03 }, 'preciso, cierra pronto'], ['plan', { greed: 4, err: 0.03 }, 'preciso, arriesga']];
console.log(MODE, size.w | 0, 'x', size.h | 0, '·', N, 'partidas por jugador');
let hits = 0, unavoid = 0;
for (const [n, o, label] of cases) {
  const R = []; for (let i = 1; i <= N; i++) R.push(play(n, o, i * 101, n === 'plan'));
  const T = R.map((x) => x.g.t), S = R.map((x) => x.g.score); R.forEach((x) => { hits += x.bad.length; unavoid += x.bad.filter((b) => !b).length; });
  const sum = (k) => R.reduce((a, x) => a + x.g[k], 0);
  console.log((label || n).padEnd(24), `tiempo med ${med(T).toFixed(0)}s (${Math.min(...T).toFixed(0)}-${Math.max(...T).toFixed(0)})`, `· puntos med ${med(S)}`, `· figuras/partida ${(sum('closes') / N).toFixed(1)} (vacías ${(100 * sum('empties') / Math.max(1, sum('closes'))).toFixed(0)}%)`, `· atrapados/figura ${(sum('kills') / Math.max(1, sum('closes'))).toFixed(2)}`, `· mayor ${Math.max(...R.map((x) => x.g.big))}`, `· cortes ${(sum('cuts') / N).toFixed(1)}`, `· titanes ${(R.reduce((a, x) => a + x.g.caps.titan, 0) / N).toFixed(2)} · vuelo máx sin engancharse ${Math.max(...R.map((x) => x.maxIdle)).toFixed(1)}s`);
}
console.log(`golpes revisados ${hits} · sin salida (mirando ${LOOK} s atrás) ${unavoid}`, why);
