// Soles: fotosfera con granulación que gira, oscurecimiento del limbo, manchas y corona.
import { rgb, rgba } from './color.js';
import { fbm, smooth, sphereMap } from './noise.js';
import { canvas, sprite, TAU } from './paint.js';
export const SUN = { frames: 24, cols: 6, size: 40, r: 16 };
// Colores por temperatura: [profundo, superficie, caliente] y halo.
export const CLASSES = [
  { ramp: ['#1b3fa8', '#8fb8ff', '#ffffff'], halo: '#7fa9ff' },  // azul, tipo B
  { ramp: ['#8a4a10', '#ffc65a', '#fffbe0'], halo: '#ffca73' },  // amarilla, tipo G
  { ramp: ['#5a0e06', '#f0642c', '#ffd9a0'], halo: '#ff7d45' },  // roja, tipo M
  { ramp: ['#4c5f95', '#dfe8ff', '#ffffff'], halo: '#cfdcff' },  // blanca, tipo A
];
let surf = null;
export function sunSheet(S, cls) {
  surf ||= sphereMap(160, 80, (x, y, z) => { const g = fbm(x * 9, y * 9, z * 9, 3), f = fbm(x * 2.2 + 3, y * 2.2, z * 2.2, 3), rg = 1 - Math.abs(2 * fbm(x * 5 + 9, y * 5, z * 5, 2) - 1); return 0.45 * g + 0.4 * rg + 0.35 * f - 0.55 * smooth(0.36, 0.27, f); });
  const px = Math.ceil(SUN.size * S), cv = canvas(px * SUN.cols, px * (SUN.frames / SUN.cols)), c = cv.getContext('2d'), im = c.createImageData(px, px), R = (SUN.r * px) / SUN.size, h = px / 2, [A, B, C] = cls.ramp.map(rgb);
  for (let f = 0; f < SUN.frames; f++) {
    const a = (f / SUN.frames) * TAU, ca = Math.cos(a), sa = Math.sin(a); im.data.fill(0);
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
      const x = (i + 0.5 - h) / R, y = (j + 0.5 - h) / R, q = Math.sqrt(x * x + y * y), al = (1 - q) * R + 0.5; if (al <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - q * q)), yy = y * 0.95 - z * 0.31, zz = y * 0.31 + z * 0.95;
      const v = surf(x * ca - zz * sa, yy, x * sa + zz * ca), I = (smooth(0.28, 0.92, v) * 0.95 + 0.1) * (0.42 + 0.72 * Math.pow(z, 0.55)) + 0.35 * Math.pow(q, 9), t = (j * px + i) * 4;
      const k = Math.min(1, I * 1.7), m = Math.max(0, I * 1.7 - 1) / 0.9;
      for (let n = 0; n < 3; n++) im.data[t + n] = Math.min(255, A[n] + (B[n] - A[n]) * k + (C[n] - B[n]) * Math.min(1, m)); im.data[t + 3] = Math.min(1, al) * 255;
    }
    c.putImageData(im, (f % SUN.cols) * px, Math.floor(f / SUN.cols) * px);
  }
  cv.px = px; return cv;
}
// Corona con penachos: máscara única, teñida para cada color.
let mask = null;
export function corona(col) {
  const n = 220;
  if (!mask) {
    mask = canvas(n, n); const c = mask.getContext('2d'), im = c.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, r = Math.sqrt(x * x + y * y), u = x / (r || 1), v = y / (r || 1); if (r > 1) continue;
      const ray = fbm(u * 3.2 + 5, v * 3.2, r * 1.6, 3), fine = fbm(u * 11, v * 11 + 3, r * 2, 2), e = Math.max(0, r - 0.27) / 0.73, fall = Math.exp(-e * (7.5 - 5.5 * smooth(0.45, 0.75, ray)));
      const a = r < 0.24 ? 1 : fall * (0.5 + 0.8 * ray * (0.55 + fine)) * (1 - e) ** 1.3, t = (j * n + i) * 4; im.data[t] = im.data[t + 1] = im.data[t + 2] = 255; im.data[t + 3] = Math.min(255, a * 235);
    }
    c.putImageData(im, 0, 0);
  }
  const cv = canvas(n, n), c = cv.getContext('2d'); c.drawImage(mask, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, n, n); cv.size = 122; return cv;
}
// Destello con espigas de difracción, como en una foto de telescopio.
export function flare(col) {
  return sprite(170, 1.6, (c) => {
    let g = c.createRadialGradient(0, 0, 0, 0, 0, 60); g.addColorStop(0, rgba(col, 0.4)); g.addColorStop(0.35, rgba(col, 0.12)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-85, -85, 170, 170);
    for (let i = 0; i < 4; i++) { c.save(); c.rotate((i * TAU) / 4 + 0.001); g = c.createLinearGradient(0, 0, 82, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.25, rgba(col, 0.6)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(0, -1.8); c.lineTo(82, 0); c.lineTo(0, 1.8); c.fill(); c.restore(); }
  });
}
