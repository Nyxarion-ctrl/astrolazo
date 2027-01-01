// Planos de las naves. Proa a la derecha, unidades del mundo, media nave en y ≥ 0.
//   back / front: capas fijas · parts: piezas móviles (kind: flap | spin | leg | pulse)
//   jets: toberas [x, y, tamaño]
import { plates, torus, orb, TAU } from './paint.js';
const A = {
  needle: {
    jets: [[-20, 4.2, 1]],
    back: [{ d: 'M-3 5L-20 21L-25 20.5L-19 6Z', m: 'dark', y: 22 }, { d: 'M9 4L-7 19L-15 20L-12 5Z', m: 'hull', y: 20 }, { d: 'M3 9.6L-7.6 18.6L-10.5 18.9L-2.6 9Z', m: 'trim', y: 20 },
      { l: 'M-1 6L-9 16M-6 6L-12.500 15', dots: [[2, 7], [-3, 12.500], [-10, 9]] }, { d: 'M1 11.5L13 11.500L13.500 12.300L13 13L0 13.200Z', m: 'dark', y: 14 }, { d: 'M-16 2L-21 1.500L-21 7L-16 7Z', m: 'dark', y: 8 }],
    front: [{ d: 'M30 0C23 2.500 13 5.500 2 6.600L-14 6.800L-19 4.500L-19 0Z', m: 'hull', y: 8 }, { d: 'M8 5.900L-13 6.700L-16 5.700L-8 4.600L8 4.200Z', m: 'trim', y: 8 }, { l: 'M22 2.200L10 2.900L6 4M-2 0.100L-2 6M-9 3L-16 3', dots: [[14, 3.900], [-5, 3], [-12, 2]] },
      { d: 'M-3 0L-5 1.900L-16 1.900L-17 0Z', m: 'dark', y: 3 }, { d: 'M18.500 0C15 2.300 9 2.800 4 2.200L1.500 0Z', m: 'glass', y: 3 }, { lit: 'M-7 5.200L-13 5.500' }],
  },
  kite: {
    jets: [[-17, 0, 1.45]],
    back: [{ d: 'M-6 6L-22 13L-24 10L-14 3Z', m: 'dark', y: 14 }, { d: 'M27 0L6 20L-1 21.500L-15 9L-13 0Z', m: 'hull', y: 22 }, { d: 'M27 0L6 20L2 20.800L9 8Z', m: 'trim', y: 22 }, { d: 'M2 9L0 21L-14 9.500L-9 5.500Z', m: 'dark', y: 22 },
      { l: 'M22 2L9 8L-1 21M9 8L-9 5.500M14 6.500L4 16M-3 8.500L-4 17M-8 7L-8.500 13', dots: [[11, 11], [5, 12], [-1, 6.500]] }, { lit: 'M4 17.500L16 6.500' }],
    front: [{ d: 'M22 0L10 4.600L-13 5L-18 2.800L-18 0Z', m: 'hull', y: 6 }, { l: 'M4 0.100L4 4.700M-8 1L-8 5M-13 2L-16 2', dots: [[0, 3], [-4, 3], [-11, 3.300]] }, { d: 'M16 0L9 2.800L-1 2.700L-4 0Z', m: 'glass', y: 3 }],
  },
  manta: {
    jets: [[-15, 3.6, 1.05]],
    back: [{ d: 'M-14 1.500L-33 .5L-33 0L-14 0Z', m: 'dark', y: 3 }],
    parts: [{ kind: 'flap', list: [{ d: 'M15 4C9 7 5 10 2 15C-3 23 -11 28 -24 29.500C-17 23 -15 16 -17 5Z', m: 'hull', y: 30 }, { d: 'M2 15C-3 23 -11 28 -24 29.500C-19 25 -17 21 -16.500 16C-10 18 -4 17 2 15Z', m: 'dark', y: 30 }, { l: 'M10 6C4 10 0 15 -4 22M5 6C0 10 -5 16 -11 25M-1 6C-5 10 -10 17 -15.500 26', dots: [[6, 9], [0, 14], [-7, 11]] }, { lit: 'M3 13.500C-1 20 -7 24.500 -16 27.500', w: 0.8 }] }],
    front: [{ d: 'M27 0C23 5.500 11 8 -3 8C-12 8 -17 5 -19 0Z', m: 'hull', y: 9 }, { d: 'M27 0C24.500 3.500 20 5.600 14 6.800L17 9.500L20 8.500C24 6 27 3 27 0Z', m: 'trim', y: 9 }, { lit: 'M4 4.200L1.500 6.800M0 4.200L-2.500 6.900M-4 4.200L-6.500 6.900', w: 0.9 }, { l: 'M12 1L-14 1.800M-9 2L-12 6.500', dots: [[9, 5], [-14, 3]] }, { d: 'M21 0C18 2.800 12 3.400 7 2.700L4.500 0Z', m: 'glass', y: 4 }],
  },
  compass: {
    jets: [[-23, 13.5, 0.85]],
    back: [{ l: 'M-6 0.100L-6 9', w: 1.6 }],
    parts: [{ kind: 'leg', at: [15, 0], list: [{ d: 'M18 2L11 7L-19 17L-25 16L-24 12.500L-4 4Z', m: 'hull', y: 17 }, { d: 'M4 9.200L-19 17L-25 16L-24 14.500L0 7Z', m: 'dark', y: 17 }, { d: 'M9 5L0 8L-3 7.400L5 4Z', m: 'trim', y: 10 }, { l: 'M-7 6.800L-6 11.500M-13 9.200L-12 13.700M-18 11.200L-17.500 15.500', dots: [[2, 6], [-10, 10], [-15.500, 12]] }, { lit: 'M-4 8L-17 12.600', w: 0.7 }] }],
    front: [{ d: 'M31 0L24 1.600L20 0Z', m: 'trim', y: 2 }],
    top: (c, p) => { c.translate(15, 0); torus(c, 6.2, 4, p); c.fillStyle = '#0a0f16'; c.beginPath(); c.arc(0, 0, 4.4, 0, TAU); c.fill(); orb(c, 3.2, p); },
  },
  lantern: {
    jets: [[-19, 5, 1]],
    back: [{ d: 'M-5 9L-22 15L-25 11L-17 3L-10 0Z', m: 'dark', y: 16 }, { d: 'M-8 5L-20 8L-20 2L-10 1Z', m: 'hull', y: 9 }, { d: 'M27 0L18 8L10 13.500L12 5L12 0Z', m: 'hull', y: 14 }, { l: 'M22 2L14 6L13 11', dots: [[16, 3], [16, 6]] }],
    parts: [{ kind: 'pulse', orb: 8.2 }, { kind: 'spin', speed: 0.9, ring: [11, 2.6], studs: 3 }],
    front: [{ d: 'M8 11C2 15.500 -6 15 -11 10L-9 8.500C-5 12 1 12.500 6 9.500Z', m: 'trim', y: 16 }, { l: 'M-2 11.500L-2.500 14.300' }, { lit: 'M19 4.500L25 1', w: 0.8 }],
  },
  astrolabe: {
    jets: [[-19, 0, 1.4]],
    back: [{ d: 'M-12 4L-22 9L-24 7L-18 0Z', m: 'dark', y: 10 }, { d: 'M31 0L20 3L15 5.500L14 0Z', m: 'hull', y: 6 }, { l: 'M26 .6L17 1.800' }],
    parts: [{ kind: 'spin', speed: 0.5, ring: [15, 3.6], studs: 12 }, { kind: 'spin', speed: -1.1, ring: [9.8, 2.2], bar: 9.8, studs: 4 }, { kind: 'pulse', orb: 4.6 }],
    front: [],
  },
};
export const artOf = (id) => A[id];
export function paintPart(c, p, pal) {
  if (p.list) plates(c, p.list, pal, 1);
  if (p.orb) orb(c, p.orb, pal);
  if (p.ring) {
    torus(c, p.ring[0], p.ring[1], pal);
    if (p.bar) for (const a of [0.4, 1.97]) { c.save(); c.rotate(a); c.fillStyle = pal.trim; c.strokeStyle = 'rgba(4,6,16,.7)'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(-p.bar, 0); c.lineTo(0, -1); c.lineTo(p.bar, 0); c.lineTo(0, 1); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    for (let i = 0; i < p.studs; i++) { c.save(); c.rotate((i / p.studs) * TAU); c.translate(p.ring[0], 0); c.shadowColor = pal.glow; c.shadowBlur = 5; c.fillStyle = i % 3 ? pal.trim : '#ffffff'; if (i % 3) c.shadowBlur = 0; c.beginPath(); c.arc(0, 0, p.ring[1] * (i % 3 ? 0.2 : 0.32), 0, TAU); c.fill(); c.restore(); }
  }
}
