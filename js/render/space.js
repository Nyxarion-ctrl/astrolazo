// El escenario en capas planas (2.5D): cielo pintado, astro cercano y rocas de primer término.
// Cada capa se pinta una vez, por tramos para no trabar el inicio; luego solo se desplaza.
import { rgb, rgba } from './color.js';
import { fbm, smooth, tones } from './noise.js';
import { canvas, TAU } from './paint.js';
import { paintRock } from './enemyart.js';

const jobs = new Map();
// Recorre filas en ratos cortos. Un trabajo nuevo con el mismo nombre cancela al anterior.
function sliced(name, rows, row, done, budget = 7) {
  const id = {}; jobs.set(name, id); let j = 0;
  const go = () => { if (jobs.get(name) !== id) return; const t = performance.now(); while (j < rows && performance.now() - t < budget) row(j++); if (j < rows) setTimeout(go, 0); else { jobs.delete(name); done(); } };
  go();
}
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const band = (x, y) => { const d = (x * 0.52 + y * 0.85 - 0.62) + 0.16 * (fbm(x * 2.2 + 4, y * 2.2, 1, 3) - 0.5); return Math.exp(-d * d * 22); };
const TINT = ['#9db4ff', '#cfdcff', '#ffffff', '#ffffff', '#fff0d8', '#ffd59c', '#ffab7a'];

// Estrella dibujada: punto, rombo de cuatro puntas o destello con halo, según tamaño.
function spark(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, rgba(col, 0.55)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  c.fillStyle = col; for (const [k, a] of [[1, 0], [0.5, TAU / 8]]) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = (i % 2 ? 0.16 : 1) * r * 1.9 * k, b = a + (i * TAU) / 8; c.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } c.fill(); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * 0.42, 0, TAU); c.fill();
}
function starfield(c, sky, W, H) {
  const r = rnd(424242), M = Math.max(W, H), cl = sky.world === 'cluster', n = Math.min(4200, Math.round((W * H) / 300) * (cl ? 1.7 : 1));
  for (let i = 0; i < n; i++) {
    let x = r(), y = r(); const m = r() ** 7;
    if (cl && r() < 0.66) { const a = r() * TAU, q = 0.4 * r() ** 2.4; x = 0.72 + (Math.cos(a) * q * M) / W; y = 0.32 + (Math.sin(a) * q * M) / H; if (x < 0 || x > 1 || y < 0 || y > 1) continue; }
    else if (r() > 0.3 + 0.8 * sky.band * band((x * W) / M, (y * H) / M) + (1 - sky.band) * 0.25) continue;
    c.globalAlpha = 0.3 + 0.6 * r(); c.fillStyle = TINT[Math.floor(r() * 7)]; const q = 0.45 + 0.4 * r() + m; c.beginPath(); c.arc(x * W, y * H, q, 0, TAU); c.fill();
  }
  c.globalAlpha = 0.95; for (let i = 0; i < 7 + (W * H) / 130000; i++) spark(c, r() * W, r() * H, 1.3 + r() ** 2 * 2.6, TINT[Math.floor(r() * 7)]); c.globalAlpha = 1;
}
export function paintSky(cv, sky, W, H, dpr, name = 'sky', detail = 1) {
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, sky.bg[0]); g.addColorStop(1, sky.bg[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); starfield(c, sky, W, H);
  // Nubes por tonos, como pintadas con pincel: cada escalón tiene un filo suave y claro.
  const M = Math.max(W, H), q = Math.min(1, (520 * detail) / M), w = Math.ceil(W * q), h = Math.ceil(H * q), lo = canvas(w, h), l = lo.getContext('2d'), im = l.createImageData(w, h), [E, R, C] = sky.neb.map(rgb), sd = sky.id.length * 7.3 + sky.id.charCodeAt(0) * 0.61;
  sliced(name, h, (j) => {
    for (let i = 0; i < w; i++) {
      const x = i / (M * q), y = j / (M * q), a = fbm(x * 2.4 + sd, y * 2.4, 0.5, 3), b = fbm(x * 2.4 + sd + 5, y * 2.4 + 4, 2.5, 3), f = fbm(x * 3.6 + a * 2.6 + sd, y * 3.6 + b * 2.6, 5, 4), mw = sky.band * band(x, y);
      const raw = smooth(0.36, 0.76, f) * (0.25 + 0.75 * smooth(0.38, 0.62, a)) * (1.05 - sky.band * 0.35) + mw * (0.25 + 0.35 * f), e = tones(raw, 7, 0.34) * 0.74, edge = Math.max(0, 1 - Math.abs(((raw * 7) % 1) - 0.75) / 0.3) * smooth(0.25, 0.7, raw) * 0.05, u = tones(smooth(0.4, 0.7, b), 3), dust = tones(smooth(0.5, 0.7, fbm(x * 5 + b * 2, y * 5 + a * 2, 8 + sd, 4)), 3) * 0.55, t = (j * w + i) * 4;
      for (let n = 0; n < 3; n++) im.data[t + n] = Math.min(255, ((E[n] * (1 - u * 0.5) + R[n] * u * 0.5) * e * 0.62 + C[n] * (Math.pow(e, 3) * 0.5 + edge)) * (1 - dust)); im.data[t + 3] = 255;
    }
  }, () => { l.putImageData(im, 0, 0); c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(lo, 0, 0, w, h, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; });
}

// --- Astros: discos ilustrados por tonos, con sombra escalonada, filo de luz y contorno ---
const WORLD = {
  ringed: { R: 0.26, n: 6, ramp: ['#6b3f2c', '#9c6540', '#c98f58', '#e6b97c', '#f6dca8', '#fff2d2'], ink: '#2a1420', rim: '#ffe9c0', f: (x, y) => 0.5 + 0.5 * Math.sin(y * 10.5 + 1.1 * fbm(x * 2.4, y * 3, 1, 3) * 4 + Math.sin(x * 2) * 0.3) * 0.72 + 0.4 * (fbm(x * 5, y * 16, 4, 3) - 0.5) },
  ice: { R: 0.4, n: 5, ramp: ['#0d3f66', '#17688f', '#3aa0b6', '#a9e6e4', '#f2ffff'], ink: '#062036', rim: '#a8fbff', f: (x, y) => smooth(0.3, 0.74, fbm(x * 2.3 + 2 + fbm(x * 3, y * 3, 7, 3), y * 2.3, 3, 4)) },
  lava: { R: 0.4, n: 4, ramp: ['#2a1016', '#42191d', '#652a28', '#8d4234'], ink: '#160509', rim: '#ffb07a', crack: 1, f: (x, y) => smooth(0.3, 0.72, fbm(x * 2.8 + 6, y * 2.8, 3, 4)) },
};
export function paintWorld(cv, sky, D, job = 'world') {
  const n = Math.min(720, Math.round(D)), h = n / 2, c = ((cv.width = cv.height = n), cv.getContext('2d')); jobs.delete(job);
  if (sky.world === 'cluster') return; if (sky.world === 'hole') return hole(c, n, sky, job);
  const s = WORLD[sky.world], R = n * s.R, col = s.ramp.map(rgb), im = c.createImageData(n, n), tl = -0.34, ct = Math.cos(tl), st = Math.sin(tl), N = s.n;
  sliced(job, n, (j) => {
    for (let i = 0; i < n; i++) {
      const X = (i + 0.5 - h) / R, Y = (j + 0.5 - h) / R, q = Math.sqrt(X * X + Y * Y); if (q > 1.01) continue;
      const k = 1 / (0.62 + 0.38 * Math.sqrt(Math.max(0, 1 - q * q))), x = (X * ct + Y * st) * k, y = (-X * st + Y * ct) * k, v = Math.max(0, Math.min(0.9999, s.f(x, y))) * N, lv = Math.floor(v), fr = v - lv, t = (j * n + i) * 4, A = col[Math.min(N - 1, lv)], line = smooth(0.1, 0.02, fr) * (lv ? 0.28 : 0);
      let r = A[0], g = A[1], b = A[2]; const up = smooth(0.86, 0.98, fr) * 0.35; r += (255 - r) * up * 0.5; g += (255 - g) * up * 0.5; b += (255 - b) * up * 0.45; r *= 1 - line; g *= 1 - line; b *= 1 - line;
      if (s.crack) { const w = 1 - Math.abs(2 * fbm(x * 2.6 + 5, y * 2.6, 4, 4) - 1), a = smooth(0.9, 0.93, w), m = smooth(0.95, 0.97, w), o = smooth(0.78, 0.92, w) * 0.5; r += (255 - r) * Math.max(a, o); g += ((m ? 226 : 110) - g) * Math.max(a, o * 0.45); b += ((m ? 140 : 36) - b) * a; }
      // Sombra en tres escalones: el volumen de una ilustración
      const d = Math.sqrt((X + 0.34) ** 2 + (Y + 0.3) ** 2), sh = 1 - 0.3 * smooth(0.9, 0.915, d) - 0.3 * smooth(1.08, 1.095, d) - 0.22 * smooth(1.25, 1.265, d), li = 0.14 * smooth(0.56, 0.545, Math.sqrt((X + 0.42) ** 2 + (Y + 0.4) ** 2));
      im.data[t] = (r + (255 - r) * li) * sh; im.data[t + 1] = (g + (255 - g) * li) * sh; im.data[t + 2] = (b + (255 - b) * li) * (sh + (1 - sh) * 0.18); im.data[t + 3] = Math.min(1, (1.005 - q) * R + 0.5) * 255;
    }
  }, () => {
    const ball = canvas(n, n); ball.getContext('2d').putImageData(im, 0, 0); c.lineCap = 'round';
    const air = c.createRadialGradient(h, h, R * 0.96, h, h, R * 1.2); air.addColorStop(0, rgba(s.rim, 0.34)); air.addColorStop(1, rgba(s.rim, 0)); c.fillStyle = air; c.fillRect(0, 0, n, n);
    const rings = (front) => {
      if (sky.world !== 'ringed') return; c.save(); c.translate(h, h); c.rotate(tl); c.beginPath(); c.rect(-n, front ? 0 : -n, n * 2, n); c.clip(); c.scale(1, 0.3);
      for (const [a, b, k, o] of [[1.26, 1.34, '#a9794f', 0.85], [1.36, 1.55, '#e8c08a', 0.95], [1.57, 1.62, '#8a5a40', 0.9], [1.63, 1.74, '#f5dcae', 0.95], [1.81, 1.9, '#c99765', 0.85], [1.91, 1.94, '#f5dcae', 0.7]]) { c.globalAlpha = o; c.strokeStyle = k; c.lineWidth = (b - a) * R; c.beginPath(); c.arc(0, 0, ((a + b) / 2) * R, 0, TAU); c.stroke(); c.globalAlpha = 0.4; c.strokeStyle = '#fff5dc'; c.lineWidth = R * 0.008; c.beginPath(); c.arc(0, 0, a * R, 0, TAU); c.stroke(); c.globalAlpha = 0.55; c.strokeStyle = s.ink; c.beginPath(); c.arc(0, 0, b * R, 0, TAU); c.stroke(); }
      if (!front) { c.globalAlpha = 0.55; c.fillStyle = s.ink; c.beginPath(); c.ellipse(R * 0.95, -R * 1.2, R * 0.8, R * 1.1, 0.4, 0, TAU); c.globalCompositeOperation = 'source-atop'; c.fill(); } c.restore();
    };
    rings(false); c.drawImage(ball, 0, 0);
    if (sky.world === 'ringed') { c.save(); c.beginPath(); c.arc(h, h, R, 0, TAU); c.clip(); c.translate(h, h); c.rotate(tl); c.globalAlpha = 0.34; c.strokeStyle = s.ink; c.lineWidth = R * 0.13; c.beginPath(); c.ellipse(0, -R * 0.16, R * 1.5, R * 0.4, 0, 0, Math.PI); c.stroke(); c.restore();
      c.save(); c.translate(h - R * 0.28, h + R * 0.42); c.rotate(tl); for (const [k, o] of [[1, '#8f4a32'], [0.76, '#d27a4a'], [0.5, '#f0ad74'], [0.22, '#8f4a32']]) { c.fillStyle = o; c.beginPath(); c.ellipse(0, 0, R * 0.2 * k, R * 0.1 * k, 0, 0, TAU); c.fill(); } c.restore(); }
    c.strokeStyle = s.ink; c.lineWidth = Math.max(1.5, R * 0.014); c.beginPath(); c.arc(h, h, R, 0, TAU); c.stroke();
    c.strokeStyle = s.rim; c.lineWidth = Math.max(1.5, R * 0.022); c.beginPath(); c.arc(h, h, R * 0.978, Math.PI * 0.86, Math.PI * 1.62); c.stroke();
    rings(true);
  });
}
// Agujero negro ilustrado: disco de acreción en vetas planas que pasa por delante y por detrás.
function hole(c, n, sky) {
  const h = n / 2, R = n * 0.13, P = ['#4a1408', '#a1300f', '#e8641e', '#ffa64a', '#ffe0a0', '#fffaf0'], r = rnd(77); c.lineCap = 'round'; c.translate(h, h); c.rotate(-0.24);
  const g = c.createRadialGradient(0, 0, R, 0, 0, R * 3.6); g.addColorStop(0, rgba(P[2], 0.5)); g.addColorStop(1, rgba(P[1], 0)); c.fillStyle = g; c.fillRect(-h, -h, n, n);
  const swirl = (sy, a0, a1, r0, r1, m) => { for (let i = 0; i < m; i++) { const u = r() ** 0.8, q = r0 + (r1 - r0) * u, a = a0 + r() * (a1 - a0), k = Math.max(0, Math.min(5, Math.floor((1 - u) * 5.2 + r() * 1.2 - 0.3))); c.strokeStyle = P[k]; c.globalAlpha = 0.5 + 0.5 * (1 - u); c.lineWidth = R * (0.02 + 0.07 * r() * (0.4 + u)); c.save(); c.scale(1, sy); c.beginPath(); c.arc(0, 0, q * R, a, Math.min(a1, a + 0.35 + r() * 1.3)); c.stroke(); c.restore(); } c.globalAlpha = 1; };
  swirl(0.2, Math.PI, TAU, 1.5, 3.5, 190); swirl(0.94, Math.PI, TAU, 1.12, 1.75, 150); swirl(0.9, 0, Math.PI, 1.1, 1.45, 70);
  c.fillStyle = '#020103'; c.beginPath(); c.arc(0, 0, R * 1.03, 0, TAU); c.fill(); c.strokeStyle = P[4]; c.lineWidth = R * 0.05; c.beginPath(); c.arc(0, 0, R * 1.06, 0, TAU); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = R * 0.018; c.stroke();
  swirl(0.2, 0, Math.PI, 1.42, 3.5, 240); c.setTransform(1, 0, 0, 1, 0, 0);
}
// Primer término: rocas oscuras junto a los bordes. Dan profundidad sin confundirse con enemigos.
export function paintNear(cv, sky, W, H, dpr) {
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const c = cv.getContext('2d'), k = Math.min(W, H) / 420;
  for (const [x, y, z, s] of [[0.02, 0.86, 4.2, 5], [0.13, 0.97, 2, 2], [0.985, 0.1, 2.6, 7], [0.9, 0.015, 1.3, 4], [0.97, 0.98, 2.9, 9], [0.03, 0.08, 1.4, 6]]) { c.setTransform(dpr * z * k, 0, 0, dpr * z * k, x * W * dpr, y * H * dpr); paintRock(c, s, s, sky); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgba(sky.bg[0], 0.66); c.fillRect(0, 0, cv.width, cv.height);
}
