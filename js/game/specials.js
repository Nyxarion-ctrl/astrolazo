// Estrellas especiales. Aparecen al renacer una estrella; se usan una vez.
//   frost: al engancharte, congela a los enemigos · double: la figura que la incluye vale el doble
//   nova: al engancharte se enciende una mecha; explota y barre lo que tenga cerca, tú incluido
import { B } from '../config/balance.js';
import { rand } from '../core/rng.js';
import { emit } from '../core/events.js';
import { relocate } from './stars.js';

const S = B.special;
export const KINDS = ['frost', 'double', 'nova'];
// Qué estrellas pueden salir: ninguna en las primeras partidas; luego las ya conocidas y una nueva.
export function poolFor(runs, known) {
  if (runs < S.afterRuns) return [];
  const next = KINDS.find((k) => !known.includes(k));
  return KINDS.filter((k) => known.includes(k) || k === next);
}
export function roll(g) {
  if (g.t < S.from || g.stars.filter((s) => s.kind).length >= S.max || rand(g) > S.chance) return '';
  if (!g.pool.length) return '';
  return g.pool[Math.min(g.pool.length - 1, Math.floor(rand(g) * g.pool.length))];
}
export function onHook(g, id) {
  const st = g.stars[id];
  if (st.kind === 'frost') { g.freeze = S.freeze; st.kind = ''; if (!g.quiet) emit('special', { kind: 'frost', id }); }
  else if (st.kind === 'nova' && !st.fuse) { st.fuse = S.fuse; if (!g.quiet) emit('special', { kind: 'nova', id }); }
}
export function stepSpecials(g, dt) {
  if (g.freeze > 0) g.freeze -= dt;
  if (g.calm > 0) g.calm -= dt;
  for (const st of g.stars) {
    if (!(st.fuse > 0)) continue;
    st.fuse -= dt; if (st.fuse > 0) continue;
    const x = st.x, y = st.y, got = []; st.fuse = 0;
    g.enemies = g.enemies.filter((e) => { if (e.warn > 0 || e.kind === 'titan' || Math.hypot(e.x - x, e.y - y) > S.blast) return true; got.push({ x: e.x, y: e.y, kind: e.kind }); g.caps[e.kind]++; return false; });
    g.score += got.length * B.score.base; g.kills += got.length;
    const at = g.chain.indexOf(st.id); if (at >= 0) g.chain = g.chain.slice(at + 1);
    const s = g.ship, near = Math.hypot(s.x - x, s.y - y) < S.hurt;
    if (s.star === st.id) { s.star = -1; s.last = -1; }
    st.kind = ''; relocate(g, st);
    if (!g.quiet) emit('nova', { x, y, got });
    if (near && s.inv <= 0) { g.lives--; g.hits++; g.lastHit = 'nova'; s.inv = B.ship.invuln; if (g.lives <= 0) g.over = true; if (!g.quiet) emit('hit', { x: s.x, y: s.y, kind: 'nova', over: g.over }); if (g.over) return; }
  }
}
