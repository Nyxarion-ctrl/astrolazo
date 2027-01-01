import { B } from '../config/balance.js';
import { range } from '../core/rng.js';
import { roll } from './specials.js';

// Busca un lugar libre; si el campo está lleno se queda con el candidato más holgado.
function place(g, skip) {
  const e = B.world.edge;
  let best = null, bd = -1;
  for (let i = 0; i < 40; i++) {
    const x = range(g, e, g.w - e), y = range(g, e + g.top, g.h - e);
    let d = 1e9;
    for (const s of g.stars) if (s !== skip) d = Math.min(d, Math.hypot(s.x - x, s.y - y));
    if (d > bd) { bd = d; best = { x, y }; }
    if (d > B.world.starGap && i > 6) break;
  }
  return best;
}
export function makeStars(g) {
  const n = Math.max(5, Math.round((g.w * g.h) / B.world.areaPerStar));
  g.stars.push({ id: 0, x: g.w / 2, y: g.h / 2, born: 1, kind: '', fuse: 0 });
  for (let i = 1; i < n; i++) g.stars.push({ id: i, ...place(g), born: 1, kind: '', fuse: 0 });
}
// Las estrellas de una figura cerrada se apagan y renacen en otro sitio: el tablero cambia.
export function relocate(g, s) { s.kind = ''; s.fuse = 0; Object.assign(s, place(g, s)); s.born = 0; s.kind = roll(g); }
