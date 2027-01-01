// Progreso entre partidas: luz, misiones, tienda y reto diario. Sin DOM ni guardado propio:
// recibe el objeto de guardado y lo modifica, para poder probarlo.
import { B } from '../config/balance.js';
import { MISSIONS, MISSION_ORDER } from '../config/missions.js';

export const dayOf = (ms) => Math.floor(ms / 864e5);            // día UTC: el mismo reto en todo el mundo
export const daySeed = (day) => Math.imul(day ^ 0x5bd1e995, 0x01000193) | 0;

const make = (s, k) => ({ k, goal: MISSIONS[k].goal(s.levels[k] || 0), pay: MISSIONS[k].pay(s.levels[k] || 0), have: 0 });
export function ensureMissions(s) {
  if (!Array.isArray(s.missions)) s.missions = [];
  s.missions = s.missions.filter((m) => MISSIONS[m.k]);
  while (s.missions.length < 3) s.missions.push(make(s, nextKind(s)));
}
// La menos repetida que no esté activa; en empate, el orden de la lista.
function nextKind(s) {
  return MISSION_ORDER.filter((k) => !s.missions.some((m) => m.k === k)).sort((a, b) => (s.levels[a] || 0) - (s.levels[b] || 0))[0];
}
const valueOf = (g) => ({ kills: g.kills, closes: g.closes - g.empties, big: g.big, score: g.score, chain: g.maxChain, time: Math.floor(g.t), hunter: g.caps.hunter, cutter: g.caps.cutter });

// Cierra una partida. Devuelve lo que hay que mostrar.
export function applyRun(s, g, day = 0) {
  ensureMissions(s);
  const v = valueOf(g), out = { light: g.kills, bonus: 0, done: [], isNew: false };
  s.runs++; s.time += g.t; s.big = Math.max(s.big, g.big);
  if (day) {
    const d = s.daily;
    if (d.day !== day) { d.day = day; d.best = 0; }
    if (d.last !== day) {
      d.streak = d.last === day - 1 ? d.streak + 1 : 1; d.last = day;
      out.bonus = B.daily.bonus + B.daily.streak * (Math.min(d.streak, B.daily.streakMax) - 1);
    }
    out.isNew = g.score > d.best; d.best = Math.max(d.best, g.score);
  } else { out.isNew = g.score > s.best; s.best = Math.max(s.best, g.score); }
  s.missions = s.missions.map((m) => {
    m.have = MISSIONS[m.k].run ? Math.max(m.have, v[m.k]) : m.have + v[m.k];
    if (m.have < m.goal) return m;
    out.done.push({ ...m }); out.light += m.pay; s.levels[m.k] = (s.levels[m.k] || 0) + 1;
    return null;
  }).filter(Boolean);
  ensureMissions(s);
  out.light += out.bonus; s.light += out.light;
  return out;
}
// Compra o equipa. Devuelve 'use', 'buy' o el importe que falta.
export function take(s, slot, item) {
  if (!s.own.includes(item.id)) {
    if (s.light < item.price) return item.price - s.light;
    s.light -= item.price; s.own.push(item.id); s[slot] = item.id; return 'buy';
  }
  s[slot] = item.id; return 'use';
}
