// Soles ilustrados: disco por tonos, remolinos de plasma y dos coronas de llamas que giran
// en sentidos opuestos. Son capas planas; el movimiento entre ellas da la profundidad.
import { rgba, mix, hue } from './color.js';
import { sprite, TAU } from './paint.js';
// [contorno, borde, superficie, claro, núcleo]
export const CLASSES = [
  ['#10246e', '#2f62d8', '#6aa2ff', '#b5d6ff', '#f6fbff'],  // azul
  ['#7a3206', '#e0801a', '#ffb93c', '#ffdf85', '#fffbe6'],  // dorada
  ['#5a0c10', '#c2321c', '#f2683a', '#ffa46a', '#ffe9cf'],  // roja
  ['#3a4a7c', '#8b9fd6', '#cfdcff', '#eef3ff', '#ffffff'],  // blanca
];
// Estrellas sin encender: tonos apagados, y nunca del mismo color que las encendidas de ese cielo.
export function dormant(lit) {
  const [L] = hue(lit), far = (k) => { const [h, s] = hue(k[2]), d = Math.abs(h - L) % 360; return s < 0.3 || Math.min(d, 360 - d) > 42; };
  return CLASSES.filter(far).map((k) => [mix(k[0], '#05070f', 0.25), mix(k[1], '#10142a', 0.38), mix(k[2], '#1a2040', 0.3), mix(k[3], '#2a3050', 0.24), mix(k[4], k[2], 0.35)]);
}
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function flames(c, col, r, n, len, lean, seed) {
  const q = seeded(seed); c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, m = (a + b) / 2, l = r + len * (0.45 + q() * 0.75), P = (g, k) => [Math.cos(g) * k, Math.sin(g) * k], p0 = P(a, r), p1 = P(b, r), tip = P(m + lean, l), c0 = P(a + 0.02, r + (l - r) * 0.55), c1 = P(m + lean * 0.35 + 0.04, r + (l - r) * 0.35);
    if (!i) c.moveTo(p0[0], p0[1]); c.quadraticCurveTo(c0[0], c0[1], tip[0], tip[1]); c.quadraticCurveTo(c1[0], c1[1], p1[0], p1[1]);
  }
  c.closePath(); c.fillStyle = col; c.fill();
}
export function sunKit(S, k, seed) {
  const [ink, rim, mid, light, core] = k, q = seeded(seed * 131 + 7);
  return {
    halo: sprite(130, 1.5, (c) => { const g = c.createRadialGradient(0, 0, 10, 0, 0, 62); g.addColorStop(0, rgba(mid, 0.6)); g.addColorStop(0.35, rgba(rim, 0.22)); g.addColorStop(1, rgba(rim, 0)); c.fillStyle = g; c.fillRect(-65, -65, 130, 130); }),
    back: sprite(70, S, (c) => { flames(c, ink, 15.5, 13, 15.5, 0.26, seed + 3); flames(c, rim, 15, 13, 13, 0.26, seed + 3); }),
    front: sprite(60, S, (c) => { flames(c, rim, 15.4, 17, 9.5, -0.2, seed + 9); flames(c, mid, 15, 17, 7.4, -0.2, seed + 9); flames(c, light, 14.6, 17, 3.8, -0.16, seed + 9); }),
    disc: sprite(38, S, (c) => {
      c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fillStyle = mid; c.fill(); c.save(); c.clip();
      c.fillStyle = rim; c.fillRect(-18, -18, 36, 36); c.fillStyle = mid; c.beginPath(); c.arc(-1.8, -2, 15.4, 0, TAU); c.fill();
      c.lineCap = 'round'; for (let i = 0; i < 15; i++) { const a = q() * TAU, r = 2.5 + q() * 12, w = 0.8 + q() * 1.7, l = 0.45 + q() * 0.9; c.strokeStyle = [rgba(rim, 0.75), light, rgba(core, 0.8)][i % 3]; c.lineWidth = w; c.beginPath(); c.arc(Math.cos(a * 2) * 1.5, Math.sin(a * 3) * 1.5, r, a, a + l); c.stroke(); if (i % 4 === 0) { c.beginPath(); c.arc(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, 1.5 + q() * 1.6, a, a + 4.4); c.lineWidth = 0.9; c.stroke(); } }
      for (let i = 0; i < 3; i++) { const a = q() * TAU, r = 5 + q() * 7; c.fillStyle = ink; c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 1.9, 1.2, a, 0, TAU); c.fill(); c.fillStyle = rgba(rim, 0.9); c.beginPath(); c.ellipse(Math.cos(a) * r + 0.4, Math.sin(a) * r + 0.3, 1.1, 0.6, a, 0, TAU); c.fill(); }
      c.restore();
    }),
    // Brillo fijo: no gira con el disco, así el volumen se mantiene
    shine: sprite(38, S, (c) => {
      c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.save(); c.clip(); c.fillStyle = rgba(ink, 0.34); c.beginPath(); c.rect(-18, -18, 36, 36); c.arc(-3.2, -3.6, 16, 0, TAU, true); c.fill();
      c.fillStyle = rgba(core, 0.5); c.beginPath(); c.ellipse(-4.6, -5.4, 7.6, 6.2, -0.6, 0, TAU); c.fill(); c.fillStyle = rgba(core, 0.9); c.beginPath(); c.ellipse(-6.4, -7.4, 3.6, 2.3, -0.75, 0, TAU); c.fill(); c.restore();
      c.strokeStyle = mix(rim, ink, 0.45); c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.stroke();
    }),
  };
}
export function flare(col) {
  return sprite(150, 1.6, (c) => {
    for (let i = 0; i < 8; i++) { const L = i % 2 ? 38 : 70, w = i % 2 ? 1.6 : 2.6; c.save(); c.rotate((i * TAU) / 8); const g = c.createLinearGradient(12, 0, L, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.4, rgba(col, 0.75)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(8, -w); c.lineTo(L, 0); c.lineTo(8, w); c.fill(); c.restore(); }
  });
}
// Estrellas especiales: color propio y emblema, para reconocerlas también sin distinguir colores.
export const SPECIAL = {
  frost: ['#0b3a5e', '#2f9fd0', '#8fe3ff', '#d8f8ff', '#ffffff'],
  double: ['#0c4a2a', '#1fa860', '#6ff09a', '#ccffd8', '#ffffff'],
  nova: ['#3a0a5a', '#8a2ad0', '#d070ff', '#f2c4ff', '#ffffff'],
};
export function emblem(kind, S) {
  return sprite(34, S, (c) => {
    c.fillStyle = 'rgba(5,8,20,.82)'; c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fill(); c.strokeStyle = SPECIAL[kind][2]; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = c.fillStyle = '#ffffff'; c.lineWidth = 1.6;
    if (kind === 'frost') for (let i = 0; i < 6; i++) { c.save(); c.rotate((i * TAU) / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(7.6, 0); c.moveTo(4.4, 0); c.lineTo(6.6, -2.2); c.moveTo(4.4, 0); c.lineTo(6.6, 2.2); c.stroke(); c.restore(); }
    else if (kind === 'double') { c.font = '600 12px Jost,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×2', 0, 0.8); }
    else { c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 3.6 : 8, a = (i * TAU) / 16; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }
  });
}
