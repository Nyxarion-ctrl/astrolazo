// Compone cada cuadro copiando sprites del taller. Cuatro capas planas: cielo, astro y primer
// término (fijas, las mueve el compositor a distinta velocidad) y la partida. En pantallas anchas el reto diario se ve girado 90°.
import { B } from '../config/balance.js';
import { skyOf } from '../config/skies.js';
import { shipOf } from '../config/ships.js';
import { hookTarget, foresee } from '../game/ship.js';
import { chainPoints } from '../game/chain.js';
import { titanNeed } from '../game/director.js';
import { caught } from '../game/geometry.js';
import { rgba } from './color.js';
import { shipKit, worldKit, drawKit, drawRock, drawSun } from './sprites.js';
import { paintSky, paintWorld, paintNear } from './space.js';
import { shake, pluck, drawUnder, drawOver, setFx, emit1 } from './fx.js';

const TAU = Math.PI * 2, O = B.ship.orbit, ZOOM = 1.5, SHIP = 1.3;
let cv, bg, wd, nr, c, sky, ship, rich, k = 1, ox = 0, oy = 0, dpr = 1, cap = 2, rot = false, built = 0, bgKey = '', wKit = null, wSky = '', sKit = null, sShip = '';
let foeT = 0, gunA = 0, sightA = 0, sightX = 0, sightY = 0, trail = [], slowT = 0, lens = 1, bank = 0, thrust = 0, g0 = null, px = 1e9, py = 1e9, seen = new WeakMap(), now = 0;
const looks = new WeakMap(); // hacia dónde mira cada titán (solo dibujo)
export const isRich = () => rich;
export const currentKit = () => sKit;
export function initRenderer(canvas, back, world, near) {
  cv = canvas; bg = back; wd = world; nr = near; c = cv.getContext('2d');
  rich = !(matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 4) < 4);
}
export function dress(shipId, skyId) { sky = skyOf(skyId); ship = shipOf(shipId); setFx(sky, rich); }
export function fit(g) {
  const W = innerWidth, H = innerHeight; dpr = Math.min(devicePixelRatio || 1, cap);
  rot = !!g.daily && W > H; const gw = rot ? g.h : g.w, gh = rot ? g.w : g.h;
  k = Math.min(W / gw, H / gh); ox = (W - gw * k) / 2; oy = (H - gh * k) / 2;
  const w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  // Los sprites solo se rehacen si hace falta más resolución de la que ya tienen.
  const need = Math.min(3, Math.ceil(dpr * k * 1.35 * 4) / 4), S = need > built || need < built * 0.55 ? need : built;
  if (S !== built || wSky !== sky.id) { wSky = sky.id; wKit = worldKit(sky, S); }
  if (S !== built || sShip !== ship.id) { sShip = ship.id; sKit = shipKit(ship, S); }
  built = S;
  const bk = `${sky.id}|${W}|${H}`;
  if (bk !== bgKey) {
    bgKey = bk; const D = Math.min(Math.max(W, H) * 0.56, Math.min(W, H) * 1.02); px = py = 1e9;
    paintSky(bg, sky, W + 40, H + 40, Math.min(dpr, 2)); paintWorld(wd, sky, D * Math.min(dpr, 1.5)); paintNear(nr, sky, W + 80, H + 80, Math.min(dpr, 1.5));
    Object.assign(wd.style, { width: `${D}px`, height: `${D}px`, left: `${W * (W > H ? 0.8 : 0.86) - D / 2}px`, top: `${H * (W > H ? 0.66 : 0.68) - D / 2}px` });
  }
  trail = []; seen = new WeakMap();
}
// Si el dispositivo no llega, baja la resolución por pasos; el diseño no cambia.
export function watch(dt, g) {
  slowT = dt > 0.024 && dt < 0.2 ? slowT + dt : Math.max(0, slowT - dt * 0.5);
  if (slowT > 2 && cap > 1) { cap = Math.max(1, dpr - 0.5); slowT = 0; const t = trail; fit(g); trail = t; }
}
const circle = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const put = (s, x, y, a = 0, z = 1) => { const q = s.size; c.save(); c.translate(x, y); if (a) c.rotate(a); if (z !== 1) c.scale(z, z); c.drawImage(s, -q / 2, -q / 2, q, q); c.restore(); };
function text(s, x, y, size, col, dy = 0) {
  const m = Math.min(90, size * 1.4); c.save(); c.translate(Math.max(rot ? 30 : m, Math.min(g0.w - (rot ? 30 : m), x)), Math.max(rot ? m : 30, Math.min(g0.h - (rot ? m : 30), y))); if (rot) c.rotate(TAU / 4);
  c.font = `600 ${size}px Jost,system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * 0.2; c.strokeStyle = 'rgba(2,4,12,.8)'; c.strokeText(s, 0, dy); c.fillStyle = col; c.fillText(s, 0, dy); c.restore();
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// Apuntado: por dónde saldrá la nave si se suelta ahora (con rebotes) y qué estrella alcanza.
// En vuelo, el objetivo es la estrella a la que puede engancharse.
const way = Array.from({ length: 30 }, () => ({ x: 0, y: 0, a: 0 })); let wayN = 0, run = 0;
function mark(x, y, vx, vy) {
  const l = wayN ? way[wayN - 1] : null; if (!l && ++run < 5) return; // deja libre la proa
  if (wayN < way.length && (!l || Math.hypot(x - l.x, y - l.y) >= 15)) { const p = way[wayN++]; p.x = x; p.y = y; p.a = Math.atan2(vy, vx); }
}
function aimAt(g) {
  wayN = run = 0; const id = g.ship.star < 0 ? hookTarget(g) : foresee(g, 1.5, mark); return id < 0 ? null : g.stars[id];
}
function drawAim(target, a, dt) {
  const M = sKit.mark, flow = (now * 3.2) % 1;
  for (let i = 0; i < wayN - 1; i++) { const p = way[i], q = way[i + 1], u = (i + flow) / wayN; if (Math.abs(wrap(p.a - q.a)) > 0.1) continue; c.globalAlpha = a * (target ? 0.95 : 0.6) * Math.min(1, u * 5) * (1 - u * 0.55); const z = 1.35 - u * 0.5; put(M, p.x + (q.x - p.x) * flow, p.y + (q.y - p.y) * flow, p.a, z); }
  sightA += ((target ? 1 : 0) - sightA) * Math.min(1, dt * 14);
  if (target) { if (Math.hypot(target.x - sightX, target.y - sightY) > 4) sightA = Math.min(sightA, 0.3); sightX = target.x; sightY = target.y; } // salta de estrella a estrella, nunca marca el vacío
  if (sightA > 0.03) { c.globalAlpha = a * sightA; put(sKit.sight, sightX, sightY, now * 0.9, (1.75 - 0.75 * sightA) * (1 + 0.04 * Math.sin(now * 8))); }
  c.globalAlpha = 1;
}
function drawTrail(s) {
  const l = trail[trail.length - 1];
  if (!l || Math.hypot(l.x - s.x, l.y - s.y) > 7) { trail.push({ x: s.x - s.vx * 14, y: s.y - s.vy * 14 }); if (trail.length > (rich ? 26 : 16)) trail.shift(); }
  const n = trail.length, seg = rich ? 6 : 3; c.strokeStyle = ship.glow; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let j = 0; j < seg && n > 2; j++) {
    const a = Math.floor((j / seg) * (n - 1)), b = Math.floor(((j + 1) / seg) * (n - 1)); if (a === b) continue;
    c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(trail[i].x, trail[i].y); const u = (j + 1) / seg;
    c.globalAlpha = 0.22 * u; c.lineWidth = 3 + 11 * u; c.stroke(); c.globalAlpha = 0.6 * u; c.lineWidth = 0.6 + 2.6 * u; c.stroke();
  }
  c.globalAlpha = 1;
}
let icon = false;
// Dibuja un elemento del juego suelto, para la guía y las tarjetas.
export function paintIcon(cv, kind, size) {
  const d = Math.min(2, devicePixelRatio || 1), C = c, T = foeT, N = now; cv.width = cv.height = size * d; c = cv.getContext('2d'); icon = true; foeT = now = 1.3; c.translate(cv.width / 2, cv.height / 2);
  const star = { star: 1, lit: 1, frost: 1, double: 1, nova: 1 }[kind], k = (size * d) / (star ? 62 : kind === 'titan' ? 128 : 58); c.scale(k, k);
  if (star) { const sp = wKit.special[kind]; drawSun(c, sp ? sp.sun : kind === 'lit' ? wKit.litSun : wKit.suns[0], 1.3, 1.1); if (sp) c.drawImage(sp.mark, -21, -21, 42, 42); }
  else { const e = { kind, x: 0, y: 0, vx: 1, vy: -0.5, id: 2, r: 12, gnaw: 0, warn: 0 }; if (kind === 'titan') looks.set(e, -0.5); drawFoe(e); }
  c = C; icon = false; foeT = T; now = N;
}
function drawTitan(e, z) {
  const T = wKit.titan, s = g0.ship; c.save(); c.translate(e.x, e.y); c.scale(z * 1.12, z * 1.12);
  const A = Math.atan2(s.y - e.y, s.x - e.x), near = Math.max(0, 1 - Math.hypot(s.x - e.x, s.y - e.y) / 330), w = Math.sin(foeT * 1.9), bite = 0.1 + near * 0.35 + 0.1 * w;
  let look = looks.get(e) ?? A, d = A - look; d = Math.atan2(Math.sin(d), Math.cos(d)); look += d * 0.06; looks.set(e, look); c.rotate(look);
  const draw = (edge) => {
    const q = (sp, n) => c.drawImage(sp, -n / 2, -n / 2, n, n);
    for (let i = 0; i < 3; i++) { c.save(); c.translate(-30 - i * 12, Math.sin(foeT * 2.2 - i * 0.9) * (3 + i * 3)); c.rotate(Math.cos(foeT * 2.2 - i * 0.9) * 0.22); const z = 1 - i * 0.2; c.scale(z, z); q(edge ? T.tailEdge : T.tail, 44); c.restore(); }
    for (const m of [-1, 1]) { c.save(); c.scale(1, m); c.translate(10, 21); c.rotate(0.12 - bite); q(edge ? T.clawEdge : T.claw, 92); c.restore(); }
    q(edge ? T.bodyEdge : T.body, 100);
    if (!edge) for (const m of [-1, 1]) { c.save(); c.scale(1, m); c.translate(27, 5); c.rotate(-0.12 - bite * 0.7); q(T.jaw, 40); c.restore(); }
  };
  c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 0.3 + 0.15 * w; c.drawImage(wKit.glow.hot, -72, -72, 144, 144); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.save(); c.translate(Math.sin(look) * 5, Math.cos(look) * 5); draw(true); c.restore(); draw(false);
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.65 + 0.35 * Math.sin(foeT * 4); c.drawImage(T.eyes, -50, -50, 100, 100); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.rotate(-look); if (rot) c.rotate(TAU / 4);
  if (icon) { c.restore(); return; }
  // Marcas: cuántas estrellas hacen falta y cuántas llevas
  const need = titanNeed(g0), have = Math.min(need, g0.chain.length);
  for (let i = 0; i < need; i++) { const a = -TAU / 4 + (i - (need - 1) / 2) * 0.3, x = Math.cos(a) * 62, y = Math.sin(a) * 62; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fillStyle = i < have ? sky.lit : 'rgba(5,8,20,.85)'; c.fill(); c.strokeStyle = i < have ? '#ffffff' : sky.dim; c.lineWidth = 1.5; c.stroke(); }
  c.restore();
}
function drawFoe(e, z = 1) {
  if (e.kind === 'drift') { drawRock(c, wKit, e.id || 0, foeT, e.x, e.y, z); return; }
  if (e.kind === 'titan') { drawTitan(e, z); return; }
  c.save(); c.translate(e.x, e.y); if (z !== 1) c.scale(z, z);
  if (e.kind === 'hunter') {
    const s = g0.ship, near = Math.max(0, 1 - Math.hypot(s.x - e.x, s.y - e.y) / 260), H = wKit.hunter, f = Math.sin(foeT * 11 + e.id); c.rotate(Math.atan2(e.vy, e.vx));
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.7 + 0.3 * f; c.drawImage(wKit.glow.hunter, -44, -13, 34, 26); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const A = Math.atan2(e.vy, e.vx), ex = Math.sin(A) * 2.6, ey = Math.cos(A) * 2.6; c.save(); c.translate(ex, ey); for (const m of [-1, 1]) { c.save(); c.scale(1, m * (0.86 + 0.16 * f)); c.drawImage(H.wingEdge, -32, -32, 64, 64); c.restore(); } c.drawImage(H.bodyEdge, -32, -32, 64, 64); c.restore();
    // Contraluz: un filo claro que lo despega de cualquier fondo
    c.save(); c.translate(-ex * 0.55, -ey * 0.55); for (const m of [-1, 1]) { c.save(); c.scale(1.04, m * (0.88 + 0.16 * f)); c.drawImage(H.wingRim, -32, -32, 64, 64); c.restore(); } c.scale(1.05, 1.1); c.drawImage(H.bodyRim, -32, -32, 64, 64); c.restore();
    for (const m of [-1, 1]) { c.save(); c.scale(1, m); c.save(); c.scale(1, 0.86 + 0.16 * f); c.drawImage(H.wing, -32, -32, 64, 64); c.restore(); c.translate(15, 3); c.rotate(-0.1 + near * (0.3 + 0.25 * Math.sin(foeT * 16 + e.id))); c.drawImage(H.jaw, -20, -20, 40, 40); c.restore(); }
    c.drawImage(H.body, -32, -32, 64, 64);
  } else {
    const C = wKit.cutter, r = foeT * (e.gnaw ? 24 : 5) + (e.id || 0); c.save(); c.translate(0, 2.6); c.rotate(r); c.drawImage(C.edge, -26, -26, 52, 52); c.restore(); c.save(); c.rotate(r); c.drawImage(C.blade, -26, -26, 52, 52); c.restore();
    if (e.gnaw) { c.globalCompositeOperation = 'lighter'; c.drawImage(C.blur, -28, -28, 56, 56); c.globalCompositeOperation = 'source-over'; }
    c.rotate(Math.sin(now * 1.7 + (e.id || 0)) * 0.6); c.drawImage(C.hub, -15, -15, 30, 30);
  }
  c.restore();
}
function drawEnemy(e, dt, marked) {
  if (e.warn > 0) { // grieta que se abre
    const u = Math.min(1, (B.enemy.warn - e.warn) / 0.5); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45 + 0.5 * u; put(wKit.rift[e.kind], e.x, e.y, -now * 5, 0.25 + 0.55 * u); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; return;
  }
  let v = seen.get(e) ?? 0; if (v < 1) { v = Math.min(1, v + dt * 3.5); seen.set(e, v); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - v; put(wKit.rift[e.kind], e.x, e.y, -now * 5, 0.8 * (1 - v * 0.6)); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  drawFoe(e, v < 1 ? 1 - (1 - v) ** 3 : 1);
  if (g0.freeze > 0) { c.globalAlpha = Math.min(1, g0.freeze * 3); put(wKit.ice, e.x, e.y, e.id, e.r / 13 * 1.05); c.globalAlpha = 1; }
  if (e.gnaw) {
    const col = sky.cutter; c.strokeStyle = 'rgba(2,4,12,.6)'; c.lineWidth = 5; circle(e.x, e.y, e.r + 16); c.stroke(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(e.x, e.y, e.r + 16, -1.57, -1.57 + TAU * (e.gnaw / B.enemy.cutter.gnaw)); c.stroke();
    if (Math.random() < dt * (rich ? 60 : 28)) emit1('streak', e.x, e.y, Math.random() * TAU, 120 + Math.random() * 160, 0.25 + Math.random() * 0.2, 0.7, 'hot');
  }
  if (marked) { c.strokeStyle = sky.lit; c.lineWidth = 1.7; const r = e.r + 11, a = now * 2; c.beginPath(); for (let j = 0; j < 3; j++) { const b = a + j * TAU / 3; c.moveTo(e.x + Math.cos(b) * r, e.y + Math.sin(b) * r); c.arc(e.x, e.y, r, b, b + 1.35); } c.stroke(); }
}
// El hilo: tres trazos de un mismo camino; el tramo nuevo vibra como una cuerda.
function drawThread(pts, s, over) {
  const n = pts.length; c.lineCap = c.lineJoin = 'round';
  if (n > 1) {
    c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, v = Math.sin(now * 3 + i * 2) * 1.6 + (i === n - 1 && pluck < 1 ? 17 * Math.exp(-pluck * 5.5) * Math.sin(pluck * 44) : 0); c.quadraticCurveTo((a.x + b.x) / 2 - (dy / l) * v, (a.y + b.y) / 2 + (dx / l) * v, b.x, b.y); }
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(sky.lit, 0.13); c.lineWidth = 17; c.stroke(); c.strokeStyle = rgba(sky.lit, 0.4); c.lineWidth = 6; c.stroke(); c.strokeStyle = '#fffaf0'; c.lineWidth = 1.7; c.stroke();
    for (let i = rich ? 0 : Math.max(0, n - 3); i < n - 1; i++) { const u = (now * 0.75 + i * 0.37) % 1, a = pts[i], b = pts[i + 1], r = 11; c.drawImage(wKit.glow.lit, a.x + (b.x - a.x) * u - r, a.y + (b.y - a.y) * u - r, r * 2, r * 2); }
    c.globalCompositeOperation = 'source-over';
  }
  if (n && !over) { const p = pts[n - 1]; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(s.x, s.y); c.strokeStyle = rgba(sky.lit, 0.2); c.lineWidth = 6; c.stroke(); c.strokeStyle = rgba(sky.lit, 0.85); c.lineWidth = 1.3; c.stroke(); }
}
function drawStars(g, menu, show) {
  const s = g.ship, near = s.star < 0 ? hookTarget(g) : -1, can = g.chain.length >= 3, others = menu ? 1 - lens : show;
  for (const st of g.stars) {
    const a = st.id === s.star ? 1 : others; if (a <= 0) continue;
    const lit = g.chain.includes(st.id), z = st.born * (0.9 + (st.id % 3) * 0.08) * (lit ? 1.12 : 0.78);
    c.save(); c.translate(st.x, st.y); c.globalAlpha = a * Math.min(1, st.born * 1.5); const sp = st.kind && wKit.special[st.kind], hot = st.fuse > 0 ? 1 + 0.12 * Math.sin(now * (14 + (B.special.fuse - st.fuse) * 9)) : 1;
    if (st.fuse > 0) { // alcance de la explosión y mecha
      const u = st.fuse / B.special.fuse, col = '#d070ff'; c.globalAlpha = 0.1 + 0.12 * (1 - u); c.fillStyle = col; c.beginPath(); c.arc(0, 0, B.special.blast, 0, TAU); c.fill(); c.globalAlpha = 0.9; c.strokeStyle = col; c.lineWidth = 2; c.setLineDash([6, 8]); c.stroke(); c.setLineDash([]); c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 34, -TAU / 4, -TAU / 4 + TAU * u); c.stroke(); c.globalAlpha = 1;
    }
    drawSun(c, sp ? sp.sun : lit ? wKit.litSun : wKit.suns[st.id % wKit.suns.length], now + st.id * 1.7, sp ? z * hot * (lit ? 1 : 1.3) : z, !rich && !lit && !sp);
    if (sp) c.drawImage(sp.mark, -17 * z * hot * 1.15, -17 * z * hot * 1.15, 34 * z * hot * 1.15, 34 * z * hot * 1.15);
    if (lit && !sp) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * (0.6 + 0.25 * Math.sin(now * 3 + st.id)); const q = wKit.flare.size * z * (0.72 + 0.06 * Math.sin(now * 2.1 + st.id)); c.drawImage(wKit.flare, -q / 2, -q / 2, q, q); }
    c.restore();
    if (st.id === s.star || st.id === near) { c.globalAlpha = a * (st.id === near ? 0.45 : 0.8); c.strokeStyle = rgba(sky.ink, 0.28); c.lineWidth = 1; circle(st.x, st.y, O); c.stroke(); c.strokeStyle = rgba(sky.ink, 0.7); c.lineWidth = 1.6; c.beginPath(); for (let j = 0; j < 3; j++) { const b = now * 0.5 * s.dir + j * TAU / 3; c.moveTo(st.x + Math.cos(b) * O, st.y + Math.sin(b) * O); c.arc(st.x, st.y, O, b, b + 0.5); } c.stroke(); }
    if (can && !menu && g.chain.includes(st.id) && st.id !== s.star && st.id !== g.chain[g.chain.length - 2]) { const u = (now * 0.9 + st.id * 0.2) % 1; c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = sky.lit; c.lineWidth = 2; circle(st.x, st.y, 20 + u * 22); c.stroke(); }
  }
  c.globalAlpha = 1;
}
function parallax(g, menu) {
  const s = g.ship, tx = rot ? s.y / g.h - 0.5 : s.x / g.w - 0.5, ty = rot ? 0.5 - s.x / g.w : s.y / g.h - 0.5, q = menu ? 0.4 : 1;
  px += px > 1e8 ? tx * q - px : (tx * q - px) * 0.06; py += py > 1e8 ? ty * q - py : (ty * q - py) * 0.06;
  bg.style.transform = `translate3d(${(-px * 12).toFixed(1)}px,${(-py * 12).toFixed(1)}px,0)`; wd.style.transform = `translate3d(${(-px * 34).toFixed(1)}px,${(-py * 34).toFixed(1)}px,0)`; nr.style.transform = `translate3d(${(-px * 72).toFixed(1)}px,${(-py * 72).toFixed(1)}px,0)`;
}
export function render(g, { aim, clock, menu, dt = 0.016 }) {
  g0 = g; now = clock; if (!(g.freeze > 0)) foeT += dt * (g.calm > 0 ? 0.5 : 1); const S = dpr * k, s = g.ship;
  lens += ((menu ? 1 : 0) - lens) * Math.min(1, dt * 5.5); if (!menu && lens < 0.004) lens = 0;
  parallax(g, menu);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, cv.width, cv.height);
  const jx = shake ? (Math.random() - 0.5) * shake : 0, jy = shake ? (Math.random() - 0.5) * shake : 0, X = (ox + jx) * dpr, Y = (oy + jy) * dpr;
  if (rot) c.setTransform(0, -S, S, 0, X, Y + g.w * S); else c.setTransform(S, 0, 0, S, X, Y);
  if (lens) { const z = 1 + (ZOOM - 1) * lens; c.translate(g.w / 2, g.h / 2); c.scale(z, z); c.translate(-g.w / 2, -g.h / 2); }
  const pts = chainPoints(g), can = pts.length >= 3, show = 1 - lens;
  if (show > 0.02) { // campo de contención: los bordes rebotan
    c.globalAlpha = show; c.strokeStyle = rgba(sky.ink, 0.13); c.lineWidth = 1.2; c.strokeRect(1, 1, g.w - 2, g.h - 2); c.strokeStyle = rgba(sky.ink, 0.6); c.lineWidth = 2; const w = g.w - 2, h = g.h - 2, q = 20; c.beginPath();
    for (const [x, y, a, b] of [[2, 2, 1, 1], [w, 2, -1, 1], [w, h, -1, -1], [2, h, 1, -1]]) { c.moveTo(x + a * q, y); c.lineTo(x, y); c.lineTo(x, y + b * q); } c.stroke(); c.globalAlpha = 1;
  }
  if (lens > 0.02) { c.globalAlpha = lens; for (let i = 0; i < 9; i++) { const a = now * 0.12 + i * 2.4, r = 122 + (i * 37) % 26; drawRock(c, wKit, i, now * 0.6, g.w / 2 + Math.cos(a) * r, g.h / 2 + Math.sin(a) * r * 0.94, 0.16 + (i % 4) * 0.08); } c.globalAlpha = 1; }
  drawUnder(c, wKit);
  if (can && !g.over) {
    c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.closePath(); c.fillStyle = rgba(sky.lit, 0.09 + 0.025 * Math.sin(now * 4)); c.fill();
    c.setLineDash([3, 10]); c.lineDashOffset = -now * 34; c.lineCap = 'round'; c.strokeStyle = rgba(sky.lit, 0.9); c.lineWidth = 2.2; c.beginPath(); c.moveTo(pts[pts.length - 1].x, pts[pts.length - 1].y); c.lineTo(pts[0].x, pts[0].y); c.stroke(); c.setLineDash([]);
  }
  drawThread(pts, s, g.over); drawStars(g, menu, show);
  const target = aim ? aimAt(g) : null;
  if (aim && show > 0.3 && !g.over) drawAim(target, show, dt);
  let n = 0;
  if (!menu) for (const e of g.enemies) { const m = can && e.warn <= 0 && (e.kind !== 'titan' || pts.length >= titanNeed(g)) && caught(e.x, e.y, e.r, pts); if (m) n += e.kind === 'titan' ? B.enemy.titan.worth : 1; drawEnemy(e, dt, m); }
  if (!g.over) {
    c.globalCompositeOperation = 'lighter'; drawTrail(s); c.globalAlpha = 0.45; c.drawImage(sKit.halo, s.x - 40, s.y - 40, 80, 80); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    bank += ((s.star >= 0 ? s.dir : 0) - bank) * Math.min(1, dt * 9); thrust += ((s.star >= 0 ? 0.45 : 1) - thrust) * Math.min(1, dt * 10);
    // La torreta busca el objetivo; sin él, mira al frente.
    const head = Math.atan2(s.vy, s.vx), want = target ? wrap(Math.atan2(target.y - s.y, target.x - s.x) - head) : 0; gunA = wrap(gunA + wrap(want - gunA) * Math.min(1, dt * 13));
    c.save(); c.translate(s.x, s.y); c.rotate(head); c.scale(SHIP, SHIP); drawKit(c, sKit, now, thrust, bank, gunA, head + (rot ? -TAU / 4 : 0)); c.restore();
    if (s.inv > 0 && !menu) { c.globalAlpha = Math.min(1, s.inv * 2) * (0.75 + 0.25 * Math.sin(now * 22)); put(wKit.shield, s.x, s.y, now * 0.8, 1.2); c.globalAlpha = 1; }
  }
  drawOver(c, wKit, drawFoe, text);
  if (n && aim) { const x = pts.reduce((a, p) => a + p.x, 0) / pts.length, y = pts.reduce((a, p) => a + p.y, 0) / pts.length; text(String(B.score.base * n * n * (pts.some((p) => p.kind === 'double') ? 2 : 1)), x, y, Math.min(50, 24 + n * 3), sky.lit); }
}
