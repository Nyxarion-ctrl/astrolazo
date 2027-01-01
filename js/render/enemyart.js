// Enemigos: rocas en 3D pre-giradas, cazador articulado y sierra orbital.
import { rgb, mix, rgba } from './color.js';
import { fbm, sphereMap } from './noise.js';
import { canvas, sprite, plates, torus, orb, TAU } from './paint.js';

const LX = -0.56, LY = -0.62, LZ = 0.55; // misma luz para todo el juego
export const ROCK = { frames: 24, cols: 6, size: 46, r: 17.5 };

// Asteroide: superficie r(dirección) con cráteres; cada cuadro la proyecta girada e iluminada.
export function rockSheet(S, col, seed) {
  const N = ROCK.size, px = Math.ceil(N * S), cv = canvas(px * ROCK.cols, px * Math.ceil(ROCK.frames / ROCK.cols)), c = cv.getContext('2d'), R = ROCK.r * (px / N), base = rgb(col), o = seed * 13.7;
  const cr = []; let s = seed * 7919 + 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 9; i++) { const z = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - z * z); cr.push([q * Math.cos(a), z, q * Math.sin(a), 0.2 + rnd() * 0.34]); }
  const shape = sphereMap(96, 48, (x, y, z) => {
    let r = 0.66 + 0.5 * fbm(x * 1.5 + o, y * 1.5, z * 1.5, 3) + 0.1 * (fbm(x * 7 + o, y * 7, z * 7, 2) - 0.5);
    for (const k of cr) { const d = Math.acos(Math.min(1, x * k[0] + y * k[1] + z * k[2])) / k[3]; if (d < 1.35) r += d < 1 ? -0.1 * k[3] * 2.4 * (1 - d * d) + 0.02 : 0.02 * (1.35 - d) * 2.8; }
    return Math.min(1, r);
  });
  const tone = sphereMap(96, 48, (x, y, z) => fbm(x * 4.5 + o, y * 4.5, z * 4.5, 3));
  const Z = new Float32Array(px * px), D = new Float32Array(px * px * 3), im = c.createImageData(px, px), h = px / 2, tl = 0.42, ct = Math.cos(tl), st = Math.sin(tl);
  for (let f = 0; f < ROCK.frames; f++) {
    const a = (f / ROCK.frames) * TAU, ca = Math.cos(a), sa = Math.sin(a); Z.fill(-9); im.data.fill(0);
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      const x = (i + 0.5 - h) / R, y = (j + 0.5 - h) / R, q = x * x + y * y; if (q > 1.04) continue;
      // Avanza desde el frente hasta tocar la roca y afina el punto: siluetas limpias.
      let z = -1, X = 0, Y = 0, W = 0, r = 0, hit = false, zo = 0; const zm = Math.sqrt(Math.max(0, 1 - q)), n0 = q < 0.42 ? 5 : 9;
      const at = (zz) => { const l = Math.sqrt(q + zz * zz) || 1, vy = (y * ct - zz * st) / l, vz = (y * st + zz * ct) / l; X = (x / l) * ca - vz * sa; W = (x / l) * sa + vz * ca; Y = vy; r = shape(X, Y, W); return r - l; };
      zo = zm; for (let n = 0; n <= n0; n++) { const zz = zm - (n / n0) * (zm + (q > 0.42 ? 0.25 : 0)); if (at(zz) >= 0) { let lo = zz, hi = zo; for (let m = 0; m < 4; m++) { const md = (lo + hi) / 2; if (at(md) >= 0) lo = md; else hi = md; } z = lo; at(z); hit = true; break; } zo = zz; }
      const al = hit ? 1 : 0; if (!hit) continue;
      const p = j * px + i; Z[p] = z; D[p * 3] = X; D[p * 3 + 1] = Y; D[p * 3 + 2] = W; im.data[p * 4 + 3] = Math.min(1, al) * 255;
    }
    for (let j = 1; j < px - 1; j++) for (let i = 1; i < px - 1; i++) {
      const p = j * px + i, t = p * 4; if (!im.data[t + 3]) continue;
      const z = Z[p], zl = Z[p - 1] > -5 ? Z[p - 1] : z - 0.05, zr = Z[p + 1] > -5 ? Z[p + 1] : z - 0.05, zu = Z[p - px] > -5 ? Z[p - px] : z - 0.05, zd = Z[p + px] > -5 ? Z[p + px] : z - 0.05;
      let nx = (zl - zr) * R * 0.5, ny = (zu - zd) * R * 0.5; const l = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= l; ny *= l;
      const d = Math.max(0, nx * LX + ny * LY + l * LZ), g = 0.62 + 0.75 * tone(D[p * 3], D[p * 3 + 1], D[p * 3 + 2]), rim = (1 - l) ** 2 * 0.32 * Math.max(0, nx * 0.7 + ny * 0.5), k = (0.07 + 1.25 * d) * g;
      im.data[t] = Math.min(255, base[0] * k * 1.04 + 60 * rim); im.data[t + 1] = Math.min(255, base[1] * k + 110 * rim); im.data[t + 2] = Math.min(255, base[2] * k * 0.95 + 200 * rim);
    }
    for (let j = 1; j < px - 1; j++) for (let i = 1; i < px - 1; i++) { const p = j * px + i, t = p * 4; if (Z[p] < -5) continue; const e = (Z[p - 1] < -5) + (Z[p + 1] < -5) + (Z[p - px] < -5) + (Z[p + px] < -5); if (e) im.data[t + 3] = e > 1 ? 105 : 175; }
    c.putImageData(im, (f % ROCK.cols) * px, Math.floor(f / ROCK.cols) * px);
  }
  cv.px = px; return cv;
}
export function hunterArt(S, sky) {
  const p = { hull: mix(sky.hunter, '#5a5d6a', 0.3), dark: mix(sky.hunter, '#1b1c26', 0.72), trim: sky.hunter, glow: sky.hunter };
  return {
    body: sprite(64, S, (c) => { plates(c, [{ d: 'M-8 2L-21 4L-25 0Z', m: 'dark', y: 5 }, { d: 'M16 0C13 5 5 7.500 -4 7L-14 4.500L-18 0Z', m: 'hull', y: 8 }, { d: 'M8 5.900L-4 7L-13 4.700L-4 4Z', m: 'trim', y: 8 }, { l: 'M4 0.100L3 6.600M-2 0.100L-3.500 6.900M-8 0.100L-9.500 5.800M-13 0.100L-14 4.300', dots: [[1, 3], [-5, 3], [-11, 2.500]] }, { d: 'M19 0C18 4 13 6 8 5L6 0Z', m: 'dark', y: 6 }], p); plates(c, [{ d: 'M16.500 1.300C15 3.600 12 4 10 3.200L12.500 1.200Z', m: 'glow' }], p); }),
    jaw: sprite(40, S, (c) => plates(c, [{ d: 'M-2 -1C5 5 12 5 18 -1C15 1.500 8 1 3 -3Z', m: 'trim', y: 5 }], p, 1)),
    wing: sprite(64, S, (c) => plates(c, [{ d: 'M7 5L-3 17L-24 26L-15 14L-13 5Z', m: 'dark', y: 26 }, { d: 'M7 5L-3 17L-24 26L-8 15L0 6Z', m: 'hull', y: 26 }, { l: 'M-2 7L-10 17M-7 7L-14 15', dots: [[1, 8]] }, { lit: 'M-4 15.500L-17 22', w: 0.8 }], p, 1)),
  };
}
export function cutterArt(S, sky) {
  const p = { hull: '#a9afbd', dark: '#2a2c38', trim: sky.cutter, glow: sky.cutter };
  return {
    blade: sprite(52, S, (c) => {
      const steel = c.createRadialGradient(-5, -6, 2, 0, 0, 22); steel.addColorStop(0, '#f2f4fa'); steel.addColorStop(0.5, '#8a91a3'); steel.addColorStop(1, '#3b3f4e');
      for (let i = 0; i < 9; i++) { c.save(); c.rotate((i / 9) * TAU); c.beginPath(); c.moveTo(11, -5); c.quadraticCurveTo(19, -6, 23, 3); c.quadraticCurveTo(17, 0, 12, 4); c.closePath(); c.fillStyle = steel; c.fill(); c.strokeStyle = 'rgba(4,6,14,.8)'; c.lineWidth = 0.6; c.stroke(); c.beginPath(); c.moveTo(13, -4.600); c.quadraticCurveTo(19.500, -5, 23, 3); c.strokeStyle = mix(sky.cutter, '#ffffff', 0.45); c.lineWidth = 1; c.shadowColor = sky.cutter; c.shadowBlur = 5; c.stroke(); c.restore(); }
      torus(c, 11.5, 4.2, p, 'hull'); for (let i = 0; i < 9; i++) { c.save(); c.rotate((i / 9) * TAU + 0.2); c.fillStyle = 'rgba(4,6,14,.75)'; c.beginPath(); c.arc(11.5, 0, 0.9, 0, TAU); c.fill(); c.restore(); }
    }),
    hub: sprite(30, S, (c) => { c.fillStyle = '#12131c'; c.beginPath(); c.arc(0, 0, 9.6, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { c.save(); c.rotate((i / 3) * TAU - 0.5); plates(c, [{ d: 'M10 3.500L4 6.500L1 3L4 0L10 0Z', m: 'trim', y: 7 }], p); c.restore(); } torus(c, 5.2, 2, p); orb(c, 3.4, p); }),
    blur: sprite(56, S, (c) => { const g = c.createRadialGradient(0, 0, 9, 0, 0, 27); g.addColorStop(0, rgba(sky.cutter, 0)); g.addColorStop(0.55, rgba(sky.cutter, 0.3)); g.addColorStop(0.86, rgba(sky.cutter, 0.6)); g.addColorStop(1, rgba(sky.cutter, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.fill(); }),
  };
}
// Grieta por la que entran: espiral de luz.
export function riftArt(col) {
  return sprite(80, 2, (c) => { for (let k = 0; k < 3; k++) { c.save(); c.rotate((k / 3) * TAU); for (let i = 0; i < 40; i++) { const u = i / 40, a = u * 4.2, r = 5 + u * 31; c.globalAlpha = (1 - u) * 0.5; c.fillStyle = u < 0.25 ? '#ffffff' : col; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 0.8 + (1 - u) * 3.4, 0, TAU); c.fill(); } c.restore(); } });
}
