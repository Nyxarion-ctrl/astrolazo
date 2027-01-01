// Planos de las naves. Proa a la derecha, unidades del mundo, media nave en y ≥ 0.
//   back / front: capas fijas · parts: piezas móviles (flap aletea, leg bascula, spin gira, pulse late)
//   jets: toberas [x, y, tamaño] · lamps: luces de posición [x, y]
//   gun: apuntado. at = eje, draw = la pieza que gira hacia la estrella objetivo
//   mark / sight: trazo y mira con el carácter de cada nave
import { plates, torus, orb, TAU } from './paint.js';
import { mix } from './color.js';
const ring = (c, r, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); };
const fill = (c, col, pts) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
const spin = (c, n, f) => { for (let i = 0; i < n; i++) { c.save(); c.rotate((i / n) * TAU); f(i); c.restore(); } };
const A = {
  // Interceptor: torreta doble
  needle: {
    jets: [[-21, 4.3, 1]], lamps: [[-23, 20], [13, 12.3]],
    back: [{ d: 'M-3 5L-20 22L-26 21.500L-19 6Z', m: 'dark', y: 22 }, { l: 'M-8 8L-21 20M-13 7L-23 19' }, { d: 'M-17 15L-27 16L-28 18L-19 18Z', m: 'trim', y: 19 }, { d: 'M10 4L-7 20L-16 21L-12 5Z', m: 'hull', y: 21 }, { d: 'M4 9.600L-7.600 19.600L-11 20L-2.600 9Z', m: 'trim', y: 21 },
      { l: 'M-1 6L-9 17M-6 6L-12.500 16M5 6.500L-10 9M1 10.500L-12 13', dots: [[2, 7], [-3, 12.500], [-10, 9], [-9, 17.500], [-13, 18]], vent: [[-8, 10, 4.500, 2, 4]] }, { d: 'M-1 11.500L14 11.300L14.500 12.300L14 13.300L-2 13.400Z', m: 'dark', y: 14 }, { d: 'M12 11L16 11L16 13.600L12 13.600Z', m: 'hull', y: 14 }, { d: 'M-16 2L-22 1.300L-22 7.300L-16 7Z', m: 'dark', y: 8 }, { l: 'M-18 2L-18 7M-20 2L-20 7' }],
    front: [{ d: 'M32 0C24 2.600 13 5.700 2 6.900L-14 7L-19 4.700L-19 0Z', m: 'hull', y: 8 }, { d: 'M8 6.100L-13 6.900L-16 5.900L-8 4.700L8 4.300Z', m: 'trim', y: 8 }, { d: 'M32 0L24 2.400L23 0Z', m: 'trim', y: 3 }, { l: 'M22 2.300L10 3L6 4.200M14 .2L14 4.700M-2 2.600L-2 6.300M-12 2.600L-13 6', dots: [[19, 1.700], [16, 3.600], [-5, 3.400], [-15, 3.400], [8, 3.600]], vent: [[-11, 2.800, 5, 1.400, 5]], num: ['07', 3.500, 5.200, 2.600] }, { d: 'M20 0C16 2.500 11 3 7 2.400L5 0Z', m: 'glass', y: 3 }, { l: 'M12.500 .1L12 2.700' }, { lit: 'M-7 5.500L-13 5.800' }],
    gun: { at: [-3, 0], draw: (c, p) => { plates(c, [{ d: 'M2 1L13 1.300L13 2.700L2 3Z', m: 'dark', y: 3 }, { d: 'M12 1L15 1L15 3L12 3Z', m: 'trim', y: 3 }, { d: 'M5 0C5 3 2.500 4.700 -.500 4.700C-4 4.700 -5.500 2.500 -5.500 0Z', m: 'hull', y: 5 }, { l: 'M1 .1L1 4.400', dots: [[-3, 2.400]] }], p); c.save(); c.scale(0.42, 0.42); orb(c, 4.4, p); c.restore(); } },
    mark: (c, p) => fill(c, p, [[4, 0], [-2, -3], [-0.5, 0], [-2, 3]]),
    sight: (c, p) => { spin(c, 4, () => { c.strokeStyle = p; c.lineWidth = 2; c.beginPath(); c.moveTo(29, -7); c.lineTo(29, -1); c.moveTo(24, 0); c.lineTo(34, 0); c.stroke(); }); ring(c, 29, 1, p); },
  },
  // Corredor solar: prisma que concentra luz
  kite: {
    jets: [[-18, 0, 1.5]], lamps: [[0, 21], [-23, 12]],
    back: [{ d: 'M-6 6L-23 14L-25 11L-14 3Z', m: 'dark', y: 14 }, { l: 'M-10 7L-21 12.300' }, { d: 'M28 0L6 21L-1 22.500L-16 9.500L-13 0Z', m: 'hull', y: 23 }, { d: 'M28 0L6 21L2 21.800L9 8Z', m: 'trim', y: 23 }, { d: 'M2 9L0 22L-15 10L-9 5.500Z', m: 'dark', y: 23 },
      { l: 'M22 2.500L9 8L-1 22M9 8L-9 5.500M14 7L4 17M19 5L6 19.500M-3 8.500L-4 18M-8 7L-8.500 14.500M-13 9L1 13M-9 14L0 17.500', dots: [[11, 11], [5, 13], [-1, 6.800], [7, 17.500], [13, 9]], haz: [[-7, 5.600, 7, 1.300]] }, { lit: 'M4 18.500L17 6.300' }],
    front: [{ d: 'M23 0L10 4.800L-13 5.200L-19 3L-19 0Z', m: 'hull', y: 6 }, { d: 'M-12 2L-20 1.500L-20 4L-12 5.300Z', m: 'dark', y: 6 }, { l: 'M6 2.900L5 4.900M-8 1L-8 5M-14 2.300L-14 4.800M-17 2L-17 4', dots: [[1, 3.800], [-4, 3.800], [-10, 3.800]], vent: [[-6, 2.800, 4, 1.400, 4]] }, { d: 'M18 0L11 3L6 2.900L4 0Z', m: 'glass', y: 3 }, { l: 'M11 .1L11 2.900' }],
    gun: { at: [-3, 0], draw: (c, p) => { torus(c, 5, 1.8, p, 'dark'); plates(c, [{ d: 'M12 0L1 4.200L-5 0Z', m: 'trim', y: 5 }, { d: 'M9 0L1 2L-2 0Z', m: 'glow' }], p); } },
    mark: (c, p) => fill(c, p, [[4, 0], [0, -2.6], [-4, 0], [0, 2.6]]),
    sight: (c, p) => { c.strokeStyle = p; c.lineWidth = 1.8; c.strokeRect(-20, -20, 40, 40); spin(c, 4, () => fill(c, p, [[33, 0], [26, -4], [26, 4]])); },
  },
  // Manta: ojo orgánico
  manta: {
    jets: [[-16, 3.7, 1.1]], lamps: [[-22, 28]],
    back: [{ d: 'M-14 1.700L-26 1.300L-36 .400L-36 0L-14 0Z', m: 'dark', y: 3 }, { l: 'M-20 .1L-20 1.500M-24 .1L-24 1.300M-28 .1L-28 1' }],
    parts: [{ kind: 'flap', list: [{ d: 'M15 4C9 7 5 10 2 15C-3 23 -11 28 -24 30C-17 23 -15 16 -17 5Z', m: 'hull', y: 30 }, { d: 'M2 15C-3 23 -11 28 -24 30C-19 25 -17 21 -16.500 16C-10 18 -4 17 2 15Z', m: 'dark', y: 30 }, { d: 'M15 4C9 7 5 10 2 15L-1 15.500C2 10 6 7 11 4.500Z', m: 'trim', y: 16 }, { l: 'M10 6C4 10 0 15 -4 22M5 6C0 10 -5 16 -11 25M-1 6C-5 10 -10 17 -15.500 26M-7 6C-10 10 -13 15 -16 19M-15 10C-9 12 -3 12 4 10', dots: [[6, 9], [0, 14], [-7, 11], [-12, 13], [-8, 20], [-15, 23]] }, { lit: 'M3 13.500C-1 20 -7 24.500 -16 28', w: 0.9 }] }],
    front: [{ d: 'M28 0C24 5.700 11 8.300 -3 8.300C-12 8.300 -17 5 -19 0Z', m: 'hull', y: 9 }, { d: 'M28 0C25.500 3.600 20 5.800 14 7L17 10L20.500 9C25 6.300 28 3 28 0Z', m: 'trim', y: 10 }, { d: 'M-4 5L-14 4L-17 1L-6 2Z', m: 'dark', y: 6 }, { lit: 'M6 4.400L3.500 7M2 4.400L-.500 7.200M-2 4.400L-4.500 7.300', w: 0.9 }, { l: 'M12 3.500L-3 3.300M-9 5L-12 7M22 3.500L19 8.500', dots: [[9, 5.200], [-14, 2.500], [-8, 7]] }, { d: 'M23 0C20 3 14 3.700 10 3L7.500 0Z', m: 'glass', y: 4 }],
    gun: { at: [-3, 0], draw: (c, p) => { torus(c, 4.6, 2.2, p, 'dark'); orb(c, 3.8, p); fill(c, '#04101c', [[4, 0], [0.6, -1.5], [-0.6, 0], [0.6, 1.5]]); plates(c, [{ d: 'M5 1.500C9 1.800 12 3 14 5.500C10 5.500 6 5 3.500 4Z', m: 'trim', y: 5 }], p); } },
    mark: (c, p) => { c.strokeStyle = p; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(-3, 0, 4, -0.9, 0.9); c.stroke(); },
    sight: (c, p) => { for (const r of [20, 27]) { c.strokeStyle = p; c.lineWidth = r === 20 ? 2.2 : 1.2; spin(c, 3, () => { c.beginPath(); c.arc(0, 0, r, 0, 1.3); c.stroke(); }); } },
  },
  // Compás: la aguja magnética marca el rumbo
  compass: {
    jets: [[-24, 13.5, 0.9]], lamps: [[-25, 16]],
    back: [{ l: 'M-6 0.100L-6 9', w: 2 }, { l: 'M-7.500 0.100L-7.500 9', w: 0.8 }],
    parts: [{ kind: 'leg', at: [15, 0], list: [{ d: 'M18 2L11 7L-19 17.500L-26 16.500L-25 12.500L-4 4Z', m: 'hull', y: 18 }, { d: 'M4 9.400L-19 17.500L-26 16.500L-25 14.700L0 7.200Z', m: 'dark', y: 18 }, { d: 'M9 5L0 8L-3 7.400L5 4Z', m: 'trim', y: 10 }, { d: 'M-21 11.200L-26 12L-26 17L-21 17Z', m: 'dark', y: 18 }, { l: 'M-7 6.800L-6 11.500M-10 7.800L-9 12.600M-13 9.200L-12 13.700M-16 10.200L-15 14.700M-23 12L-23 16.500M7 6.500L8 8.300', dots: [[2, 6], [-10, 10], [-17.500, 13], [11, 4.500]], haz: [[-6, 9.600, 4, 1.200]] }, { lit: 'M-4 8L-17 12.600', w: 0.8 }] }],
    front: [{ d: 'M33 0L25 1.900L20 0Z', m: 'trim', y: 2 }],
    top: (c, p) => { c.translate(15, 0); torus(c, 7, 4.4, p); spin(c, 12, (i) => { c.fillStyle = i % 3 ? 'rgba(4,8,16,.8)' : '#ffffff'; c.fillRect(6.2, -0.3, i % 3 ? 1.2 : 2, 0.6); }); c.fillStyle = '#0a0f16'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); },
    gun: { at: [15, 0], draw: (c, p) => { fill(c, p.trim, [[13, 0], [0, -2.2], [0, 2.2]]); fill(c, mix(p.trim, '#ffffff', 0.45), [[13, 0], [0, -2.2], [0, 0]]); fill(c, '#e8edf2', [[-7, 0], [0, -2.2], [0, 2.2]]); c.save(); c.scale(0.4, 0.4); orb(c, 5, p); c.restore(); } },
    mark: (c, p) => { c.fillStyle = p; c.fillRect(-0.9, -4, 1.8, 8); },
    sight: (c, p) => { ring(c, 23, 1.4, p); spin(c, 24, (i) => { c.fillStyle = p; c.fillRect(23, -0.8, i % 6 ? 4 : 10, 1.6); }); },
  },
  // Farol: lente que proyecta el haz
  lantern: {
    jets: [[-20, 5.2, 1.05]], lamps: [[-25, 13], [12, 12]],
    back: [{ d: 'M-5 9L-22 16L-26 12L-17 3L-10 0Z', m: 'dark', y: 16 }, { l: 'M-10 9L-22 13.500M-12 6L-20 9', haz: [[-15, 9.800, 4, 1.300]] }, { d: 'M-8 5L-21 8.300L-21 1.700L-10 1Z', m: 'hull', y: 9 }, { l: 'M-14 2L-14 6.200M-17 2L-17 7' }, { d: 'M28 0L18 8.500L10 14L12 5L12 0Z', m: 'hull', y: 14 }, { d: 'M28 0L18 8.500L16.500 9.500L20 0Z', m: 'trim', y: 10 }, { l: 'M22 2L14 6L13 11.500M16 1L16 8', dots: [[14, 3], [14.500, 8.500], [-18, 4]] }],
    parts: [{ kind: 'pulse', orb: 8.4 }, { kind: 'spin', speed: 0.9, ring: [11.4, 2.8], studs: 6 }],
    front: [{ d: 'M8 11.300C2 16 -6 15.600 -11.500 10.400L-9 8.700C-5 12.300 1 12.800 6 9.700Z', m: 'trim', y: 16 }, { l: 'M-2 11.800L-2.500 15M3 11L4.500 13.600M-7 10.700L-8.500 13', dots: [[0.500, 13], [-5, 12.800]] }, { lit: 'M19 4.800L25.500 1.300', w: 0.9 }],
    gun: { at: [0, 0], draw: (c, p) => { const g = c.createLinearGradient(4, 0, 26, 0); g.addColorStop(0, 'rgba(255,240,190,.75)'); g.addColorStop(1, 'rgba(255,240,190,0)'); fill(c, g, [[5, -2.5], [26, -7], [26, 7], [5, 2.5]]); plates(c, [{ d: 'M4 0L9 0L9 4L5 5.500L3 4Z', m: 'hull', y: 6 }], p); } },
    mark: (c, p) => { c.globalAlpha = 0.35; c.fillStyle = p; c.beginPath(); c.arc(0, 0, 4.4, 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, 2, 0, TAU); c.fill(); },
    sight: (c, p) => { ring(c, 24, 2.4, p); spin(c, 8, () => fill(c, p, [[33, 0], [27, -2.4], [27, 2.4]])); },
  },
  // Astrolabio: la alidada gira hasta el astro
  astrolabe: {
    jets: [[-20, 0, 1.5]], lamps: [[-23, 8]],
    back: [{ d: 'M-12 4L-23 10L-25.500 7.500L-18 0Z', m: 'dark', y: 10 }, { l: 'M-15 4L-22 8' }, { d: 'M33 0L21 3.300L15 6L14 0Z', m: 'hull', y: 6 }, { d: 'M33 0L26 2L25 0Z', m: 'trim', y: 3 }, { l: 'M24 .6L17 1.900M20 1L19 3.800', dots: [[17.500, 3.500]] }],
    parts: [{ kind: 'spin', speed: 0.5, ring: [15.4, 4], studs: 24 }, { kind: 'spin', speed: -1.1, ring: [10, 2.2], bar: 10, studs: 8 }, { kind: 'pulse', orb: 4.4 }],
    front: [],
    gun: { at: [0, 0], draw: (c, p) => { plates(c, [{ d: 'M21 0L15 1.700L5 1.300L5 0Z', m: 'trim', y: 2 }, { d: 'M-18 0L-13 1.700L-5 1.300L-5 0Z', m: 'trim', y: 2 }, { d: 'M13 0L16.500 3.600L18 0Z', m: 'glow' }], p); ring(c, 5.4, 1, mix(p.trim, '#000000', 0.25)); } },
    mark: (c, p) => ring(c, 2.8, 1.6, p),
    sight: (c, p) => { ring(c, 21, 1.6, p); ring(c, 30, 1.2, p); spin(c, 12, (i) => { c.fillStyle = p; c.beginPath(); c.arc(25.5, 0, i % 3 ? 1.1 : 2.5, 0, TAU); c.fill(); }); },
  },
};
export const artOf = (id) => A[id];
export function paintPart(c, p, pal) {
  if (p.list) plates(c, p.list, pal, 1);
  if (p.orb) orb(c, p.orb, pal);
  if (p.ring) {
    torus(c, p.ring[0], p.ring[1], pal); c.strokeStyle = 'rgba(4,6,16,.75)'; c.lineWidth = 0.5; for (const k of [-0.5, 0.5]) { c.beginPath(); c.arc(0, 0, p.ring[0] + p.ring[1] * k, 0, TAU); c.stroke(); }
    if (p.bar) for (const a of [0.4, 1.97]) { c.save(); c.rotate(a); c.fillStyle = pal.trim; c.strokeStyle = 'rgba(4,6,16,.7)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(-p.bar, 0); c.lineTo(0, -1); c.lineTo(p.bar, 0); c.lineTo(0, 1); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    for (let i = 0; i < p.studs; i++) { c.save(); c.rotate((i / p.studs) * TAU); c.translate(p.ring[0], 0); if (i % 3) { c.fillStyle = 'rgba(6,8,18,.75)'; c.fillRect(-p.ring[1] * 0.3, -0.25, p.ring[1] * 0.6, 0.5); } else { c.shadowColor = pal.glow; c.shadowBlur = 5; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, p.ring[1] * 0.26, 0, TAU); c.fill(); } c.restore(); }
  }
}
