// Enemigos ilustrados: asteroides, cazador articulado y sierra orbital.
import { mix, rgba } from './color.js';
import { canvas, sprite, plates, torus, orb, edgeOf, TAU } from './paint.js';

export const ROCK = { frames: 32, cols: 8, size: 48 };

// Asteroide ilustrado: silueta facetada, tres tonos, cráteres y contorno. Gira en el plano,
// pero la luz se queda quieta: por eso se pinta un cuadro por cada ángulo.
function rockDef(seed) {
  let s = seed * 7919 + 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, n = 11;
  const out = [], mid = [], pits = [], dust = [];
  for (let i = 0; i < n; i++) out.push([(i / n) * TAU + (r() - 0.5) * 0.3, 15.2 + r() * 4.6]);
  for (let i = 0; i < 6; i++) mid.push([(i / 6) * TAU + r() * 0.6, 7 + r() * 3.6]);
  for (let i = 0; i < 7; i++) pits.push([r() * TAU, 3 + r() * 10, 1.5 + r() * 2.9]);
  for (let i = 0; i < 16; i++) dust.push([r() * TAU, r() * 16, 0.35 + r() * 0.5]);
  return { out, mid, pits, dust };
}
const at = ([a, r], t) => [Math.cos(a + t) * r, Math.sin(a + t) * r];
function rock(c, d, t, col, sky) {
  const O = d.out.map((p) => at(p, t)), M = d.mid.map((p) => at(p, t)), body = new Path2D(); O.forEach((p, i) => (i ? body.lineTo(p[0], p[1]) : body.moveTo(p[0], p[1]))); body.closePath();
  const ink = mix(col, '#04060e', 0.86), low = mix(col, '#0b1026', 0.66), half = mix(col, '#141a34', 0.36), hi = mix(col, '#fff6e6', 0.5);
  c.fillStyle = ink; c.save(); c.translate(0, 2.4); c.fill(body); c.restore(); // canto inferior
  c.save(); c.clip(body); c.fillStyle = low; c.fillRect(-24, -24, 48, 48);
  c.save(); c.translate(-2.4, -2.8); c.fillStyle = half; c.fill(body); c.translate(-2.8, -3.2); c.fillStyle = col; c.fill(body); c.restore();
  // Facetas: cada cara según hacia dónde mira
  for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length], m = M.reduce((q, p) => (Math.hypot(p[0] - (a[0] + b[0]) / 2, p[1] - (a[1] + b[1]) / 2) < Math.hypot(q[0] - (a[0] + b[0]) / 2, q[1] - (a[1] + b[1]) / 2) ? p : q)), l = Math.cos(Math.atan2(a[1] + b[1], a[0] + b[0]) + 2.28);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(m[0], m[1]); c.closePath(); c.fillStyle = l > 0 ? rgba(hi, 0.05 + l * 0.3) : rgba(ink, 0.04 - l * 0.22); c.fill(); c.strokeStyle = rgba(ink, 0.2); c.lineWidth = 0.5; c.stroke(); }
  c.strokeStyle = rgba(ink, 0.22); c.lineWidth = 0.6; c.beginPath(); M.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.stroke();
  for (const q of d.pits) { const [x, y] = at(q, t), r = q[2]; c.fillStyle = rgba(hi, 0.75); c.beginPath(); c.arc(x + 0.55, y + 0.65, r, 0, TAU); c.fill(); c.fillStyle = low; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(x - r * 0.2, y - r * 0.24, r * 0.68, 0, TAU); c.fill(); }
  for (const q of d.dust) { const [x, y] = at(q, t); c.fillStyle = rgba(x + y < 0 ? hi : ink, 0.55); c.fillRect(x, y, q[2] * 1.5, q[2] * 1.5); }
  c.restore();
  c.save(); c.clip(body); c.translate(-0.9, -1); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba(sky.neb[1], 0.5); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 18.5, 0.15, 1.5); c.stroke(); c.restore();
  c.strokeStyle = ink; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(body);
}
export function rockSheet(S, sky, seed) {
  const px = Math.ceil(ROCK.size * S), cv = canvas(px * ROCK.cols, px * (ROCK.frames / ROCK.cols)), c = cv.getContext('2d'), d = rockDef(seed), k = px / ROCK.size;
  for (let f = 0; f < ROCK.frames; f++) { c.setTransform(k, 0, 0, k, (f % ROCK.cols) * px + px / 2, Math.floor(f / ROCK.cols) * px + px / 2); rock(c, d, (f / ROCK.frames) * TAU, sky.drift, sky); }
  cv.px = px; return cv;
}
export function paintRock(c, seed, t, sky) { rock(c, rockDef(seed), t, sky.drift, sky); }
export function hunterArt(S, sky) {
  const p = { hull: mix(sky.hunter, '#ffffff', 0.1), dark: mix(sky.hunter, '#1b1c26', 0.6), trim: sky.hunter, glow: sky.hunter };
  const k = {
    body: sprite(64, S, (c) => { plates(c, [{ d: 'M-8 2L-21 4L-25 0Z', m: 'dark', y: 5 }, { d: 'M16 0C13 5 5 7.500 -4 7L-14 4.500L-18 0Z', m: 'hull', y: 8 }, { d: 'M8 5.900L-4 7L-13 4.700L-4 4Z', m: 'trim', y: 8 }, { l: 'M4 0.100L3 6.600M-2 0.100L-3.500 6.900M-8 0.100L-9.500 5.800M-13 0.100L-14 4.300', dots: [[1, 3], [-5, 3], [-11, 2.500]] }, { d: 'M19 0C18 4 13 6 8 5L6 0Z', m: 'dark', y: 6 }], p); plates(c, [{ d: 'M16.500 1.300C15 3.600 12 4 10 3.200L12.500 1.200Z', m: 'glow' }], p); }),
    jaw: sprite(40, S, (c) => plates(c, [{ d: 'M-2 -1C5 5 12 5 18 -1C15 1.500 8 1 3 -3Z', m: 'trim', y: 5 }], p, 1)),
    wing: sprite(64, S, (c) => plates(c, [{ d: 'M7 5L-3 17L-24 26L-15 14L-13 5Z', m: 'dark', y: 26 }, { d: 'M7 5L-3 17L-24 26L-8 15L0 6Z', m: 'hull', y: 26 }, { l: 'M-2 7L-10 17M-7 7L-14 15', dots: [[1, 8]] }, { lit: 'M-4 15.500L-17 22', w: 0.8 }], p, 1)),
  };
  k.bodyEdge = edgeOf(k.body, 'rgba(4,5,14,.9)'); k.wingEdge = edgeOf(k.wing, 'rgba(4,5,14,.9)');
  k.bodyRim = edgeOf(k.body, mix(sky.hunter, '#ffffff', 0.55)); k.wingRim = edgeOf(k.wing, mix(sky.hunter, '#ffffff', 0.55)); return k;
}
export function cutterArt(S, sky) {
  const p = { hull: '#a9afbd', dark: '#2a2c38', trim: sky.cutter, glow: sky.cutter };
  const k = {
    blade: sprite(52, S, (c) => {
      const steel = c.createRadialGradient(-5, -6, 2, 0, 0, 22); steel.addColorStop(0, '#f2f4fa'); steel.addColorStop(0.5, '#8a91a3'); steel.addColorStop(1, '#3b3f4e');
      for (let i = 0; i < 9; i++) { c.save(); c.rotate((i / 9) * TAU); c.beginPath(); c.moveTo(11, -5); c.quadraticCurveTo(19, -6, 23, 3); c.quadraticCurveTo(17, 0, 12, 4); c.closePath(); c.fillStyle = steel; c.fill(); c.strokeStyle = 'rgba(4,6,14,.8)'; c.lineWidth = 0.6; c.stroke(); c.beginPath(); c.moveTo(13, -4.600); c.quadraticCurveTo(19.500, -5, 23, 3); c.strokeStyle = mix(sky.cutter, '#ffffff', 0.45); c.lineWidth = 1; c.shadowColor = sky.cutter; c.shadowBlur = 5; c.stroke(); c.restore(); }
      torus(c, 11.5, 4.2, p, 'hull'); for (let i = 0; i < 9; i++) { c.save(); c.rotate((i / 9) * TAU + 0.2); c.fillStyle = 'rgba(4,6,14,.75)'; c.beginPath(); c.arc(11.5, 0, 0.9, 0, TAU); c.fill(); c.restore(); }
    }),
    hub: sprite(30, S, (c) => { c.fillStyle = '#12131c'; c.beginPath(); c.arc(0, 0, 9.6, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { c.save(); c.rotate((i / 3) * TAU - 0.5); plates(c, [{ d: 'M10 3.500L4 6.500L1 3L4 0L10 0Z', m: 'trim', y: 7 }], p); c.restore(); } torus(c, 5.2, 2, p); orb(c, 3.4, p); }),
    blur: sprite(56, S, (c) => { const g = c.createRadialGradient(0, 0, 9, 0, 0, 27); g.addColorStop(0, rgba(sky.cutter, 0)); g.addColorStop(0.55, rgba(sky.cutter, 0.3)); g.addColorStop(0.86, rgba(sky.cutter, 0.6)); g.addColorStop(1, rgba(sky.cutter, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.fill(); }),
  };
  k.edge = edgeOf(k.blade, 'rgba(4,5,14,.9)'); return k;
}
// Grieta por la que entran: espiral de luz.
export function riftArt(col) {
  return sprite(80, 2, (c) => { for (let k = 0; k < 3; k++) { c.save(); c.rotate((k / 3) * TAU); for (let i = 0; i < 40; i++) { const u = i / 40, a = u * 4.2, r = 5 + u * 31; c.globalAlpha = (1 - u) * 0.5; c.fillStyle = u < 0.25 ? '#ffffff' : col; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 0.8 + (1 - u) * 3.4, 0, TAU); c.fill(); } c.restore(); } });
}
// Titán: bestia acorazada que encara a la nave. Pinzas, mandíbulas y cola son piezas aparte.
export function titanArt(S, sky) {
  const p = { hull: mix(sky.cutter, '#565c70', 0.62), dark: '#191b28', trim: sky.cutter, glow: sky.hunter }, k = {
    body: sprite(100, S, (c) => {
      plates(c, [{ d: 'M-22 22L-33 35L-26 20Z', m: 'trim', y: 35 }, { d: 'M-8 26L-15 42L-15 24Z', m: 'trim', y: 42 }, { d: 'M8 23L6 38L0 25Z', m: 'trim', y: 38 }, { d: 'M28 9L45 17L40 7L31 1Z', m: 'dark', y: 17 },
        { d: 'M33 0C32 12 20 24 0 27C-20 28 -34 16 -38 0Z', m: 'hull', y: 28 }, { d: 'M-38 0C-34 16 -20 28 0 27C-10 22 -18 12 -20 0Z', m: 'dark', y: 28 },
        { d: 'M20 0C19 9 10 17 -2 18C-9 14 -13 7 -14 0Z', m: 'hull', y: 18 }, { d: 'M8 0C7 5 3 9 -3 9.500C-6 7 -8 3.500 -8 0Z', m: 'trim', y: 10 },
        { l: 'M33 3C24 8 19 15 16 21M24 6C17 12 10 19 7 25M-14 6L-2 18M-20 5C-17 14 -10 21 -2 26M-27 3C-24 13 -17 21 -9 26M-33 2C-30 10 -24 18 -17 22M12 3L3 12', dots: [[26, 11], [18, 18], [9, 22], [-4, 23], [-15, 20], [-23, 14], [-30, 7], [2, 14], [-6, 13], [12, 11]], vent: [[-19, 3, 5, 3, 4]] },
        { lit: 'M4 1L-4 4.500M4 5L-3 8', w: 1.1 }, { d: 'M37 0C36 6 31 10 24 9.500C22 6 21 3 21 0Z', m: 'dark', y: 10 }, { l: 'M30 .1L28 9M25 1L24 8' }], p);
    }),
    eyes: sprite(100, S, (c) => plates(c, [{ d: 'M34 2.500L28 6.500L26.500 3.200L31 1.600Z', m: 'glow' }, { d: 'M25 7.500L21.500 10L21 7.400Z', m: 'glow' }, { d: 'M20 11.500L17.500 13.500L17 11.300Z', m: 'glow' }], p)),
    jaw: sprite(40, S, (c) => plates(c, [{ d: 'M-2 -1C6 7 15 8 19 -1C15 2 10 2 7 0L6 3L3 -1L1 1Z', m: 'trim', y: 7 }], p, 1)),
    claw: sprite(92, S, (c) => plates(c, [{ d: 'M-8 -4C-6 8 4 14 14 13L18 6L2 -2Z', m: 'dark', y: 14 }, { d: 'M12 2C18 14 30 18 44 6C37 8 31 7 28 3C33 1 38 -3 40 -8C31 -5 19 -5 12 2Z', m: 'hull', y: 16 }, { d: 'M12 2C18 14 30 18 44 6C36 12 24 11 16 1Z', m: 'trim', y: 16 }, { l: 'M0 0L10 9M4 -1L14 6M18 3L24 11M23 0L27 3', dots: [[15, 4], [3, 6], [21, 3]] }], p, 1)),
    tail: sprite(44, S, (c) => plates(c, [{ d: 'M14 0L10 9L-6 8L-13 4L-15 0Z', m: 'hull', y: 9 }, { d: 'M4 8L-4 15L-5 7.500Z', m: 'trim', y: 15 }, { l: 'M4 .1L3 8.500M-4 .1L-5 7.500', dots: [[8, 4], [0, 4]] }, { lit: 'M-8 1.500L-11 2.500', w: 1 }], p)),
  };
  for (const n of ['body', 'claw', 'tail']) k[`${n}Edge`] = edgeOf(k[n], 'rgba(4,5,14,.92)');
  return k;
}
// Costra de hielo para los enemigos congelados.
export function iceArt() {
  return sprite(44, 3, (c) => { for (let i = 0; i < 7; i++) { c.save(); c.rotate((i / 7) * TAU + (i % 2) * 0.2); const L = 13 + (i % 3) * 3.4; c.beginPath(); c.moveTo(3, -4); c.lineTo(L, -2.4); c.lineTo(L + 4, 0); c.lineTo(L - 1, 3); c.lineTo(3, 4); c.closePath(); c.fillStyle = 'rgba(170,225,255,.42)'; c.fill(); c.strokeStyle = 'rgba(235,250,255,.85)'; c.lineWidth = 0.8; c.stroke(); c.beginPath(); c.moveTo(4, -2); c.lineTo(L, -1); c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke(); c.restore(); } });
}
