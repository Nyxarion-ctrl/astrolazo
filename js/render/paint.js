// Herramientas para pintar sprites una sola vez con acabado de metal, vidrio y luz.
import { rgba, mix } from './color.js';
export const TAU = Math.PI * 2;
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
export function sprite(size, S, draw) {
  const cv = canvas(size * S, size * S), c = cv.getContext('2d'); c.scale(cv.width / size, cv.height / size); c.translate(size / 2, size / 2); c.lineJoin = c.lineCap = 'round';
  draw(c); cv.size = size; return cv;
}
export function glowDot(size, col, core = '#ffffff') {
  return sprite(size, 64 / size, (c) => { const r = size / 2, g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, core); g.addColorStop(0.14, rgba(col, 0.85)); g.addColorStop(0.4, rgba(col, 0.22)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-r, -r, size, size); });
}
const cache = new Map();
const P2 = (d) => { let p = cache.get(d); if (!p) { p = new Path2D(d); cache.set(d, p); } return p; };

// Una pieza: volumen por degradado, sombra de contacto, filo iluminado y contorno.
function piece(c, q, pal, low) {
  const p = P2(q.d), base = pal[q.m] || pal.hull, reach = q.y || 14;
  if (q.m === 'glow') { c.save(); c.shadowColor = pal.glow; c.shadowBlur = 9; c.fillStyle = mix(pal.glow, '#ffffff', 0.45); c.fill(p); c.fill(p); c.restore(); return; }
  const g = c.createLinearGradient(0, 0, 0, reach);
  if (q.m === 'glass') { g.addColorStop(0, mix(pal.glow, '#ffffff', 0.55)); g.addColorStop(0.35, mix(pal.glow, '#08122c', 0.45)); g.addColorStop(1, '#060a18'); }
  else if (low) { g.addColorStop(0, mix(base, '#ffffff', 0.1)); g.addColorStop(0.35, mix(base, pal.dark, 0.35)); g.addColorStop(1, mix(base, '#05070f', 0.68)); }
  else { g.addColorStop(0, mix(base, '#ffffff', 0.42)); g.addColorStop(0.3, base); g.addColorStop(0.75, mix(base, pal.dark, 0.3)); g.addColorStop(1, mix(base, '#ffffff', 0.3)); }
  c.fillStyle = g; c.fill(p);
  c.save(); c.clip(p);
  c.strokeStyle = 'rgba(2,4,12,.42)'; c.lineWidth = 2.6; c.stroke(p);
  c.translate(0, -0.55); c.strokeStyle = low ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.85)'; c.lineWidth = low ? 1.2 : 0.8; c.stroke(p);
  c.translate(-0.5, 0.9); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.5; c.stroke(p);
  c.restore();
  c.strokeStyle = 'rgba(3,5,14,.75)'; c.lineWidth = 0.55; c.stroke(p);
}
// Media pieza en y ≥ 0 y su espejo. solo: 1 = solo abajo, -1 = solo arriba.
export function plates(c, list, pal, only = 0) {
  for (const q of list) for (const m of only ? [only] : [-1, 1]) {
    c.save(); c.scale(1, m);
    if (q.d) piece(c, q, pal, m > 0);
    if (q.l) { const p = P2(q.l); c.strokeStyle = 'rgba(4,6,16,.7)'; c.lineWidth = q.w || 0.6; c.stroke(p); c.translate(0.25, 0.35 * -m); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 0.35; c.stroke(p); }
    if (q.lit) { c.save(); c.shadowColor = pal.glow; c.shadowBlur = 6; c.strokeStyle = mix(pal.glow, '#ffffff', 0.4); c.lineWidth = q.w || 0.9; const p = P2(q.lit); c.stroke(p); c.stroke(p); c.restore(); }
    if (q.dots) for (const [x, y] of q.dots) { c.fillStyle = 'rgba(4,6,16,.7)'; c.beginPath(); c.arc(x, y, 0.55, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x - 0.15, y - 0.2 * m, 0.25, 0, TAU); c.fill(); }
    if (q.vent) for (const [x, y, w, h, n] of q.vent) { c.fillStyle = 'rgba(4,6,14,.85)'; c.fillRect(x, y, w, h); for (let i = 0; i < n; i++) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + ((i + 0.25) * w) / n, y + 0.25, (w / n) * 0.35, h - 0.5); } }
    if (q.haz) for (const [x, y, w, h] of q.haz) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = pal.trim; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(6,8,18,.85)'; c.lineWidth = 0.9; c.beginPath(); for (let i = -h; i < w; i += 2.2) { c.moveTo(x + i, y + h); c.lineTo(x + i + h, y); } c.stroke(); c.restore(); }
    if (q.num) { const [txt, x, y, z] = q.num; c.save(); c.translate(x, y); c.scale(1, m); c.font = `600 ${z}px Jost,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(6,8,18,.7)'; c.fillText(txt, 0, 0); c.restore(); }
    c.restore();
  }
}
// Silueta oscurecida de un sprite: el canto que da grosor a las piezas (2.5D).
export function edgeOf(s, col) { const cv = canvas(s.width, s.height), c = cv.getContext('2d'); c.drawImage(s, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height); cv.size = s.size; return cv; }
// Aro metálico con volumen: varias pasadas concéntricas.
export function torus(c, r, w, pal, m = 'hull') {
  const b = pal[m];
  for (const [k, col] of [[1, mix(b, '#05070f', 0.75)], [0.78, mix(b, pal.dark, 0.5)], [0.5, b], [0.2, mix(b, '#ffffff', 0.5)]]) { c.strokeStyle = col; c.lineWidth = w * k; c.beginPath(); c.arc(-0.12 * w * (1 - k), -0.2 * w * (1 - k), r, 0, TAU); c.stroke(); }
}
export function orb(c, r, pal) {
  c.save(); c.shadowColor = pal.glow; c.shadowBlur = 14; let g = c.createRadialGradient(-r * 0.25, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, mix(pal.glow, '#ffffff', 0.4)); g.addColorStop(0.8, pal.glow); g.addColorStop(1, mix(pal.glow, pal.dark, 0.5));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.48, r * 0.38, r * 0.17, -0.5, 0, TAU); c.fill();
}
