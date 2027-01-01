// El escenario: cielo profundo (nebulosa, Vía Láctea, miles de estrellas) y un astro cercano.
// Cada capa se pinta una vez, por tramos para no trabar el inicio; luego no cuesta nada.
import { rgb, rgba } from './color.js';
import { fbm, noise, smooth, sphereMap } from './noise.js';
import { canvas, TAU } from './paint.js';

const jobs = new Map();
// Recorre filas en ratos cortos. Un trabajo nuevo con el mismo nombre cancela al anterior.
function sliced(name, rows, row, done, budget = 7) {
  const id = {}; jobs.set(name, id); let j = 0;
  const go = () => { if (jobs.get(name) !== id) return; const t = performance.now(); while (j < rows && performance.now() - t < budget) row(j++); if (j < rows) setTimeout(go, 0); else { jobs.delete(name); done(); } };
  go();
}
// Franja de la galaxia: cuánto brilla en (x, y) normalizados.
const band = (x, y) => { const d = (x * 0.52 + y * 0.85 - 0.62) + 0.16 * (fbm(x * 2.2 + 4, y * 2.2, 1, 3) - 0.5); return Math.exp(-d * d * 22); };
const TEMP = ['#9db4ff', '#b9caff', '#dfe6ff', '#ffffff', '#fff4e2', '#ffe2b8', '#ffc48a', '#ff9d6b'];

function starfield(c, sky, W, H, k) {
  let s = 424242; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const M = Math.max(W, H), cl = sky.world === 'cluster', n = Math.min(7000, Math.round((W * H) / 170) * (cl ? 1.6 : 1));
  if (cl) { const g = c.createRadialGradient(W * 0.72, H * 0.3, 0, W * 0.72, H * 0.3, M * 0.2); g.addColorStop(0, 'rgba(255,236,205,.42)'); g.addColorStop(0.2, 'rgba(255,225,190,.14)'); g.addColorStop(1, 'rgba(255,220,180,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  for (let i = 0; i < n; i++) {
    let x = r(), y = r(); const m = r() ** 9;
    if (cl && r() < 0.72) { const a = r() * TAU, u = r(), q = 0.42 * u ** 2.3 + 0.012 * r(); x = 0.72 + (Math.cos(a) * q * M) / W; y = 0.3 + (Math.sin(a) * q * M) / H; if (x < 0 || x > 1 || y < 0 || y > 1) continue; }
    else if (r() > 0.22 + 0.9 * sky.band * band(x * (W / M), y * (H / M)) + (cl ? 0.1 : 0) + (1 - sky.band) * 0.3) continue;
    c.globalAlpha = 0.2 + 0.55 * r() + m * 0.4; c.fillStyle = TEMP[Math.floor(r() ** 0.8 * 8)]; const q = 0.35 + 0.35 * r() + m * 0.9;
    if (q < 0.8) c.fillRect(x * W, y * H, q * 1.7, q * 1.7); else { c.beginPath(); c.arc(x * W, y * H, q, 0, TAU); c.fill(); }
  }
  // Las más cercanas, con halo y espigas finas
  for (let i = 0; i < Math.round(7 + (W * H) / 90000); i++) {
    const x = r() * W, y = r() * H, q = 3 + r() ** 3 * 10, col = TEMP[Math.floor(r() * 8)], g = c.createRadialGradient(x, y, 0, x, y, q * 1.7);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.12, rgba(col, 0.9)); g.addColorStop(0.35, rgba(col, 0.18)); g.addColorStop(1, rgba(col, 0)); c.globalAlpha = 0.85; c.fillStyle = g; c.fillRect(x - q * 2, y - q * 2, q * 4, q * 4);
    if (q > 5) { c.strokeStyle = rgba(col, 0.35); c.lineWidth = 0.5; c.beginPath(); c.moveTo(x - q * 1.8, y); c.lineTo(x + q * 1.8, y); c.moveTo(x, y - q * 1.8); c.lineTo(x, y + q * 1.8); c.stroke(); }
  }
  c.globalAlpha = 1;
}
function base(c, sky, W, H) { const g = c.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, sky.bg[0]); g.addColorStop(1, sky.bg[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); }

export function paintSky(cv, sky, W, H, dpr, name = 'sky', detail = 1) {
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  base(c, sky, W, H); starfield(c, sky, W, H);
  // Gas y polvo en baja resolución: son difusos, al ampliarlos no se pierde nada.
  const M = Math.max(W, H), q = Math.min(1, (420 * detail) / M), w = Math.ceil(W * q), h = Math.ceil(H * q), lo = canvas(w, h), l = lo.getContext('2d'), im = l.createImageData(w, h), [E, R, C] = sky.neb.map(rgb), sd = sky.id.length * 7.3 + sky.id.charCodeAt(0) * 0.61, gas = 1.05 - sky.band * 0.45;
  sliced(name, h, (j) => {
    for (let i = 0; i < w; i++) {
      const x = i / (M * q), y = j / (M * q), a = fbm(x * 2.6 + sd, y * 2.6, 0.5, 4), b = fbm(x * 2.6 + sd + 5, y * 2.6 + 4, 2.5, 4);
      const f = fbm(x * 3.4 + a * 3.2 + sd, y * 3.4 + b * 3.2, 5, 6), fil = 1 - Math.abs(2 * fbm(x * 6 + b * 3, y * 6 + a * 3 + sd, 9, 4) - 1), mask = smooth(0.4, 0.66, fbm(x * 1.5 + sd * 2, y * 1.5 + 3, 1, 3));
      const mw = sky.band * band(x, y), dust = smooth(0.48, 0.68, fbm(x * 6 + b * 2.6, y * 6 + a * 2.6, 8 + sd, 5));
      const e = smooth(0.4, 0.78, f) * mask * gas, k = Math.pow(e, 2.2) * 0.75 + e * Math.pow(fil, 9) * 0.55 + mw * mw * (0.2 + 0.5 * f), g = smooth(0.42, 0.75, a) * 0.3 + e * 0.35, sh = 1 - dust * (0.5 + 0.42 * mw), t = (j * w + i) * 4;
      for (let n = 0; n < 3; n++) im.data[t + n] = Math.min(255, (E[n] * e * 0.7 + R[n] * (g * 0.34 + mw * 0.16) + C[n] * k * 0.6) * sh + (noise(i * 0.9, j * 0.9, n) - 0.5) * 3);
      im.data[t + 3] = 255;
    }
  }, () => { l.putImageData(im, 0, 0); c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(lo, 0, 0, w, h, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; });
}

// --- Astros cercanos -------------------------------------------------------------------
const SURF = {
  ringed: { map: (x, y, z) => { const w = fbm(x * 2, y * 5, z * 2, 3) - 0.5; return fbm(3, y * 7 + w * 1.3, 2, 4) * 0.75 + 0.25 * fbm(x * 5, y * 14, z * 5, 3); }, ramp: ['#4a3324', '#a9825a', '#e8cfa4', '#fff3dc'], air: '#ffdcb0', amb: 0.01 },
  ice: { map: (x, y, z) => { const a = fbm(x * 2.4, y * 2.4, z * 2.4, 5); return a * 0.95 + 0.42 * Math.pow(1 - Math.abs(2 * fbm(x * 4 + a * 2, y * 4, z * 4, 5) - 1), 5) - 0.06; }, ramp: ['#04203a', '#0f4f70', '#4f9fb4', '#cfe9ee'], air: '#7ff0ff', amb: 0.015 },
  lava: { map: (x, y, z) => fbm(x * 2.6, y * 2.6, z * 2.6, 5), ramp: ['#150a0c', '#3a1d1e', '#6b3a34', '#a86450'], air: '#ff8a5c', amb: 0.01, crack: '#ff6a24' },
};
const ramp = (R, v) => { const p = Math.max(0, Math.min(0.999, v)) * (R.length - 1), i = Math.floor(p), k = p - i; return [0, 1, 2].map((n) => R[i][n] + (R[i + 1][n] - R[i][n]) * k); };

export function paintWorld(cv, sky, D, job = 'world') {
  const kind = sky.world, n = Math.min(560, Math.round(D)); cv.width = cv.height = n; const c = cv.getContext('2d');
  jobs.delete(job); if (kind === 'cluster') return;
  if (kind === 'hole') return hole(cv, c, n, sky, job);
  const s = SURF[kind], R = n * (kind === 'ringed' ? 0.235 : 0.4), h = n / 2, map = sphereMap(256, 128, s.map), cr = s.crack && sphereMap(256, 128, (x, y, z) => 1 - Math.abs(2 * fbm(x * 3.4 + 5, y * 3.4, z * 3.4, 4) - 1)), col = s.ramp.map(rgb), air = rgb(s.air), hot = rgb(s.crack || '#000000'), im = c.createImageData(n, n);
  const L = [-0.78, -0.42, 0.46], tilt = -0.42, ct = Math.cos(tilt), st = Math.sin(tilt);
  sliced(job, n, (j) => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - h) / R, y = (j + 0.5 - h) / R, q = Math.sqrt(x * x + y * y), t = (j * n + i) * 4; if (q > 1.25) continue;
      const lit = (x * L[0] + y * L[1]) / (q || 1);
      if (q >= 1) { const a = Math.exp(-(q - 1) * 26) * smooth(-0.35, 0.75, lit) * 0.75; im.data[t] = air[0]; im.data[t + 1] = air[1]; im.data[t + 2] = air[2]; im.data[t + 3] = a * 255; if ((q - 1) * R > 1) continue; }
      const z = Math.sqrt(Math.max(0, 1 - q * q)), X = x * ct + y * st, Y = -x * st + y * ct, v = map(X, Y, z), d = x * L[0] + y * L[1] + z * L[2], k = smooth(-0.12, 0.85, d) * 1.12 + s.amb, p = ramp(col, (v - 0.26) * 2), f = Math.pow(1 - z, 2.6) * smooth(-0.2, 0.7, d) * 0.85, al = Math.min(1, (1 - q) * R + 0.5);
      let g = 0; if (cr) g = Math.pow(smooth(0.86, 0.985, cr(X, Y, z)), 1.6) * (0.35 + 0.65 * smooth(0.5, -0.1, d));
      if (kind === 'ringed') { /* sombra del anillo sobre el planeta */ const b = Math.abs(Y + 0.2 + 0.12 * (1 - z)); const w = smooth(0.1, 0.03, b) * 0.55; for (let m = 0; m < 3; m++) p[m] *= 1 - w; }
      if (al <= 0) continue;
      for (let m = 0; m < 3; m++) im.data[t + m] = Math.min(255, p[m] * k + air[m] * f + hot[m] * g * 1.3); im.data[t + 3] = Math.max(im.data[t + 3], al * 255);
    }
  }, () => {
    const ball = canvas(n, n); ball.getContext('2d').putImageData(im, 0, 0);
    if (kind !== 'ringed') { c.drawImage(ball, 0, 0); return; }
    const rings = canvas(n, n), r = rings.getContext('2d'); r.translate(h, h); r.rotate(tilt); r.scale(1, 0.3);
    for (let a = 1.32; a < 2.08; a += 0.006) { const v = fbm(a * 34, 2, 2, 3), gap = a > 1.75 && a < 1.8 ? 0.08 : 1; r.globalAlpha = smooth(0.25, 0.75, v) * 0.75 * gap * smooth(1.3, 1.42, a) * smooth(2.09, 2.02, a); r.strokeStyle = v > 0.55 ? '#f3dfc0' : '#b99a78'; r.lineWidth = R * 0.0075; r.beginPath(); r.arc(0, 0, R * a, 0, TAU); r.stroke(); }
    // Sombra del planeta sobre el anillo, del lado contrario a la luz
    r.globalAlpha = 1; r.globalCompositeOperation = 'destination-out'; r.setTransform(1, 0, 0, 1, h, h); const g = r.createLinearGradient(0, 0, R * 1.9, R * 1.0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); r.save(); r.rotate(0.49); r.fillStyle = g; r.fillRect(0, -R * 0.75, R * 3, R * 1.5); r.restore();
    const half = (front) => { c.save(); c.translate(h, h); c.rotate(tilt); c.beginPath(); c.rect(-n, front ? 0 : -n, n * 2, n); c.restore(); c.save(); c.clip(); c.drawImage(rings, 0, 0); c.restore(); };
    half(false); c.drawImage(ball, 0, 0); half(true);
  });
}
// Agujero negro: disco de acreción con la luz curvada por encima y por debajo.
function hole(cv, c, n, sky, job) {
  const h = n / 2, R = n * 0.12, im = c.createImageData(n, n), hot = rgb('#fff1d6'), mid = rgb(sky.neb[2]), deep = rgb('#c23a10');
  sliced(job, n, (j) => {
    for (let i = 0; i < n; i++) {
      const X = (i + 0.5 - h) / R, Y0 = (j + 0.5 - h) / R, x = X * 0.95 + Y0 * 0.31, y = -X * 0.31 + Y0 * 0.95, q = Math.sqrt(x * x + y * y), t = (j * n + i) * 4;
      let I = 0; const swirl = (r, a) => 0.45 + 0.9 * fbm(Math.cos(a - r * 1.6) * 2.6 + 4, Math.sin(a - r * 1.6) * 2.6, r * 3.2, 4);
      const e = Math.sqrt(x * x + (y / 0.17) ** 2); // disco visto casi de canto
      if (e > 1.45 && e < 4.1 && (y > 0 || q > 1.02)) I = smooth(1.45, 1.9, e) * Math.pow(smooth(4.1, 1.7, e), 1.6) * swirl(e, Math.atan2(y / 0.17, x)) * 1.5 * (1 - 0.42 * (x / 3.6));
      const w = Math.abs(q - 1.42); if (w < 0.5) I = Math.max(I, Math.pow(1 - w / 0.5, 1.5) * swirl(q, Math.atan2(y, x)) * 1.05 * (1 - 0.3 * x / 1.5)); // disco trasero, curvado
      I += Math.exp(-(((q - 1.07) / 0.028) ** 2)) * 0.95 + Math.exp(-Math.max(0, q - 1.1) * 1.1) * 0.13 * (q > 1.04 ? 1 : 0);
      const a = q < 1.03 && !(e > 1.45 && e < 4.1 && y > 0) ? 1 : Math.min(1, I * 1.25), k = Math.min(1, I), m = Math.max(0, Math.min(1, I - 0.75));
      for (let v = 0; v < 3; v++) im.data[t + v] = q < 1.03 && I < 0.05 ? 0 : Math.min(255, deep[v] + (mid[v] - deep[v]) * k + (hot[v] - mid[v]) * m); im.data[t + 3] = a * 255;
    }
  }, () => c.putImageData(im, 0, 0));
}
