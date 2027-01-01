// Efectos: chispas, esquirlas, ondas, implosiones y constelaciones que quedan grabadas.
// Solo dibujo: nunca cambian la partida. Las partículas se reciclan.
import { on } from '../core/events.js';
import { titanNeed } from '../game/director.js';
import { rgba } from './color.js';
const TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const parts = [], free = [], texts = [], polys = [], waves = [], pulled = [], flashes = [];
let sky, max = 260, meteor = null, nextMeteor = 4;
export let shake = 0;
let quake = true;
export const setShake = (v) => { quake = v; };
export let pluck = 9;           // segundos desde que se tensó el último tramo del hilo
export function setFx(s, rich) { sky = s; max = rich ? 260 : 120; }
// k: 'mote' punto de luz · 'streak' chispa alargada · 'shard' esquirla
export function emit1(k, x, y, a, v, d, z, g = 'lit', drag = 2.4) {
  if (parts.length >= max) return; const p = free.pop() || {};
  p.k = k; p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.t = 0; p.d = d; p.z = z; p.g = g; p.drag = drag; p.r = Math.random() * TAU; p.w = (Math.random() - 0.5) * 9; parts.push(p);
}
function burst(x, y, n, v, g = 'lit', shards = 0) {
  if (max < 200) { n = Math.ceil(n * 0.6); shards = Math.ceil(shards * 0.6); }
  for (let i = 0; i < n; i++) emit1(i % 3 ? 'streak' : 'mote', x, y, Math.random() * TAU, v * (0.3 + Math.random()), 0.35 + Math.random() * 0.5, 0.5 + Math.random() * 0.7, g);
  for (let i = 0; i < shards; i++) emit1('shard', x, y, Math.random() * TAU, v * (0.15 + Math.random() * 0.5), 0.6 + Math.random() * 0.7, 0.5 + Math.random() * 0.8, g, 1.2);
}
export function initFx(getGame, t) {
  on('close', ({ poly, got, n, pts, twice, weak }) => {
    const cx = poly.reduce((a, p) => a + p.x, 0) / poly.length, cy = poly.reduce((a, p) => a + p.y, 0) / poly.length;
    if (polys.length > 2) polys.shift();
    polys.push({ poly, cx, cy, t: 0, d: n ? 3.4 : 0.4, n });
    if (n) {
      got.forEach((e, i) => { pulled.push({ e: { ...e, id: i, warn: 0, gnaw: 0, vx: cx - e.x, vy: cy - e.y }, x: e.x, y: e.y, cx, cy, t: -i * 0.012, d: 0.34 }); burst(e.x, e.y, 3, 70, 'lit', e.kind === 'drift' ? 2 : 1); });
      const s = getGame().ship; waves.push({ x: s.x, y: s.y, r: 230, t: 0, d: 0.5, a: 0.5 }, { x: cx, y: cy, r: 80 + n * 20, t: -0.34, d: 0.6, a: 1 });
      flashes.push({ x: cx, y: cy, r: 130 + n * 18, t: -0.32, d: 0.5, n });
    }
    texts.push({ x: cx, y: cy, s: n ? `+${pts}${twice ? '  ×2' : ''}` : weak ? t('weak', titanNeed(getGame())) : t('empty'), t: n ? -0.3 : 0, d: 1.15, size: n ? Math.min(74, 30 + n * 5) : 20, col: n ? sky.lit : sky.dim });
    if (n > 1 && !calm) shake = Math.min(12, 2 + n * 1.3);
  });
  on('link', ({ id }) => { const s = getGame().stars[id]; pluck = 0; waves.push({ x: s.x, y: s.y, r: 62, t: 0, d: 0.5, a: 0.9 }); burst(s.x, s.y, 10, 130); });
  on('launch', () => { const s = getGame().ship, a = Math.atan2(-s.vy, -s.vx); for (let i = 0; i < 6; i++) emit1('mote', s.x, s.y, a + (Math.random() - 0.5) * 0.9, 60 + Math.random() * 90, 0.35, 0.7, 'ink'); });
  on('cut', () => { const g = getGame(), s = g.ship; texts.push({ x: s.x, y: s.y - 34, s: t('cut'), t: 0, d: 1, size: 20, col: sky.cutter }); });
  on('life', () => { const s = getGame().ship; texts.push({ x: s.x, y: s.y - 46, s: t('life'), t: -0.25, d: 1.4, size: 26, col: '#8dffb0' }); });
  on('special', ({ kind, id }) => { const s = getGame().stars[id]; if (kind === 'frost') { waves.push({ x: s.x, y: s.y, r: 520, t: 0, d: 0.8, a: 0.9 }); burst(s.x, s.y, 34, 260, 'frost'); texts.push({ x: s.x, y: s.y - 40, s: t('frost'), t: 0, d: 1.1, size: 24, col: '#8fe3ff' }); } else burst(s.x, s.y, 16, 120, 'nova'); });
  on('nova', ({ x, y, got }) => { burst(x, y, 60, 340, 'nova', 10); for (const e of got) burst(e.x, e.y, 5, 110, 'nova', 2); waves.push({ x, y, r: 210, t: 0, d: 0.55, a: 1 }, { x, y, r: 130, t: -0.08, d: 0.5, a: 0.8 }); flashes.push({ x, y, r: 210, t: 0, d: 0.45, n: 1 }); if (got.length) texts.push({ x, y, s: `+${got.length * 10}`, t: -0.1, d: 1, size: 30, col: '#e2a6ff' }); if (!calm) shake = 14; });
  on('hit', ({ x, y, over }) => { burst(x, y, over ? 60 : 28, over ? 260 : 210, 'hot', over ? 22 : 8); waves.push({ x, y, r: over ? 190 : 110, t: 0, d: 0.55, a: 1 }); flashes.push({ x, y, r: over ? 170 : 90, t: 0, d: 0.4, n: 1 }); if (!calm) shake = over ? 18 : 12; });
}
export function clearFx() { while (parts.length) free.push(parts.pop()); for (const L of [texts, polys, waves, pulled, flashes]) L.length = 0; shake = 0; pluck = 9; }
const sweep = (L, dt) => { for (let i = L.length - 1; i >= 0; i--) { L[i].t += dt; if (L[i].t >= L[i].d) L.splice(i, 1); } };
export function stepFx(dt, W, H) {
  shake = quake && shake > 0.3 ? shake * Math.exp(-dt * 8) : 0; pluck += dt;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt;
    if (p.t >= p.d) { free.push(p); parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    const k = Math.exp(-dt * p.drag); p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= k; p.vy *= k; p.r += p.w * dt;
  }
  for (const p of pulled) if (p.t < p.d && p.t + dt >= p.d && p.e.id === 0) burst(p.cx, p.cy, 26 + pulled.length * 7, 230 + pulled.length * 14, 'lit', 5 + pulled.length * 2);
  for (const L of [texts, polys, waves, pulled, flashes]) sweep(L, dt);
  if (calm) return;
  nextMeteor -= dt; if (nextMeteor < 0) { nextMeteor = 6 + Math.random() * 8; const a = 0.35 + Math.random() * 0.5; meteor = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.4, a, t: 0 }; }
  if (meteor && (meteor.t += dt) > 0.8) meteor = null;
}
const line = (c, p, shut) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); if (shut) c.closePath(); };
export function drawUnder(c, kit) {
  if (meteor) { const u = meteor.t / 0.8, z = 3.2; c.save(); c.globalAlpha = Math.sin(u * Math.PI) * 0.7; c.translate(meteor.x + Math.cos(meteor.a) * u * 420, meteor.y + Math.sin(meteor.a) * u * 420); c.rotate(meteor.a); c.drawImage(kit.streak, -20 * z, -6, 40 * z, 12); c.restore(); }
  for (const p of polys) {
    const u = p.t / p.d, f = Math.max(0, 1 - p.t / 0.6);
    line(c, p.poly, true); c.fillStyle = rgba(p.n ? sky.lit : sky.dim, 0.06 * (1 - u) + 0.6 * f * f); c.fill();
    c.strokeStyle = rgba(p.n ? sky.lit : sky.dim, 0.5 * (1 - u) + 0.5 * f); c.lineWidth = 1 + 5 * f * f; c.stroke();
    if (p.n) { c.globalAlpha = 1 - u; for (const q of p.poly) { const z = 26 + 60 * f; c.drawImage(kit.glow.lit, q.x - z / 2, q.y - z / 2, z, z); } c.globalAlpha = 1; }
  }
}
export function drawOver(c, kit, drawFoe, text) {
  for (const p of pulled) { const u = Math.max(0, p.t / p.d), k = u * u * u, a = (1 - k) * u * 1.6, dx = p.x - p.cx, dy = p.y - p.cy, ca = Math.cos(a), sa = Math.sin(a), q = 1 - k; p.e.x = p.cx + (dx * ca - dy * sa) * q; p.e.y = p.cy + (dx * sa + dy * ca) * q; drawFoe(p.e, 1 - k * 0.75); }
  c.globalCompositeOperation = 'lighter';
  for (const f of flashes) if (f.t > 0) { const u = f.t / f.d, r = f.r * (0.5 + 0.9 * u); c.globalAlpha = (1 - u) ** 2; c.drawImage(kit.glow.lit, f.x - r, f.y - r, r * 2, r * 2); }
  for (const w of waves) if (w.t > 0) { const u = w.t / w.d, r = w.r * (1 - (1 - u) ** 3); c.globalAlpha = (1 - u) * w.a; c.drawImage(kit.wave, w.x - r, w.y - r, r * 2, r * 2); }
  for (const p of parts) {
    const u = p.t / p.d; if (p.k === 'shard') continue; c.globalAlpha = 1 - u * u;
    if (p.k === 'mote') { const r = 14 * p.z * (1 - u * 0.6); c.drawImage(kit.glow[p.g], p.x - r, p.y - r, r * 2, r * 2); }
    else { const v = Math.hypot(p.vx, p.vy), l = Math.min(34, 8 + v * 0.13) * p.z; c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx)); c.drawImage(kit.streak, -l, -3.6, l * 2, 7.2); c.restore(); }
  }
  c.globalCompositeOperation = 'source-over';
  for (const p of parts) if (p.k === 'shard') { c.globalAlpha = Math.min(1, (1 - p.t / p.d) * 2); c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.z, p.z * (0.5 + 0.5 * Math.abs(Math.sin(p.r * 1.7)))); c.drawImage(kit.shard[Math.floor(p.w + 9) % 4], -6, -6, 12, 12); c.restore(); }
  for (const x of texts) if (x.t > 0) { const u = x.t / x.d, pop = Math.min(1, x.t * 8), z = 0.55 + 0.45 * pop + 0.25 * Math.sin(pop * Math.PI); c.globalAlpha = Math.min(1, (1 - u) * 2.4); text(x.s, x.x, x.y, x.size * z, x.col, -u * 34); }
  c.globalAlpha = 1;
}
