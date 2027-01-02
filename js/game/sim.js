// Estado y paso de la partida. Sin DOM: es el mismo código que ejecutan las pruebas.
import { B } from '../config/balance.js';
import { makeStars } from './stars.js';
import { stepShip } from './ship.js';
import { stepEnemies } from './enemies.js';
import { KINDS, stepSpecials } from './specials.js';
import { opening, stepDirector } from './director.js';

export function fieldSize(aspect, small) {
  const a = Math.max(0.46, Math.min(2.1, aspect)), area = small ? B.world.touchArea : B.world.area;
  return { w: Math.sqrt(area * a), h: Math.sqrt(area / a) };
}
// Tablero del reto diario: el mismo para todos. En pantallas anchas se dibuja girado 90°.
export const DAILY_FIELD = { w: 640, h: 960 };

export function newGame({ w, h, seed, top = 0, ease = false, pool = KINDS }) {
  const g = {
    w, h, top, seed: seed | 0, t: 0, hold: true, over: false, quiet: false,
    stars: [], enemies: [], chain: [], spawn: B.enemy.first,
    ship: { x: 0, y: 0, vx: 0, vy: 0, star: 0, last: -1, a: -Math.PI / 2, rad: B.ship.orbit, dir: 1, inv: B.ship.startShield },
    lives: B.ship.lives, score: 0, kills: 0, closes: 0, empties: 0, cuts: 0, hits: 0, big: 0, maxChain: 1, eid: 0, bigPoly: null, revived: false,
    caps: { drift: 0, hunter: 0, cutter: 0, titan: 0 },
    ease, pool, freeze: 0, calm: 0, nextEvent: B.director.first, lastEvent: '', eventN: 0, nextTitan: B.director.titanFirst,
  };
  // Campo más chico, menos enemigos: la densidad percibida es la misma en celular y PC.
  g.den = Math.pow((w * h) / B.world.area, 0.6); g.room = Math.min(1, 1.12 * g.den); g.cold = w * h < B.world.area * 0.8 ? B.warm.small : B.warm.pc; // y algo más lentos
  makeStars(g);
  const s0 = g.stars[0]; // la primera estrella está siempre en el centro
  g.ship.star = s0.id; g.chain = [s0.id];
  g.ship.x = s0.x; g.ship.y = s0.y - B.ship.orbit; g.ship.vx = 1;
  opening(g);
  return g;
}
export function step(g, dt) {
  if (g.over) return;
  g.t += dt;
  for (const s of g.stars) if (s.born < 1) s.born = Math.min(1, s.born + dt / B.star.relight);
  stepShip(g, dt);
  stepSpecials(g, dt); if (g.over) return;
  stepDirector(g);
  stepEnemies(g, dt);
}

// Continuar tras perder: una vida, aire alrededor y el hilo intacto.
export function revive(g) {
  g.over = false; g.lives = 1; g.revived = true; g.ship.inv = 3;
  g.enemies = g.enemies.filter((e) => Math.hypot(e.x - g.ship.x, e.y - g.ship.y) > B.enemy.spawnClear);
}
