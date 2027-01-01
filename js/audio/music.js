// Música generativa: cuatro acordes y capas que entran según la tensión de la partida.
// Las notas de los enganches salen del acorde que suena, así jugar completa la melodía.
import { ctx, bus, note, noise } from './engine.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const CHORDS = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 60, 64, 71], [55, 59, 62, 64, 69]]; // la m9 · fa maj7 · do maj7 · sol 6
const EIGHTH = 60 / 96 / 2, BAR = 16; // dos compases por acorde
let next = 0, i = 0, timer = 0, level = 0, light = false;
export const chordNote = (n) => { const c = CHORDS[Math.floor(i / BAR) % 4]; return hz(c[n % 5] + 12 * (1 + Math.floor(n / 5))); };
export const setLevel = (v) => { level = v; };
export function startMusic(lightVersion) {
  if (timer || !ctx()) return;
  light = lightVersion; next = ctx().currentTime + 0.1; i = 0;
  timer = setInterval(tick, 70);
}
function tick() {
  const ac = ctx(); if (ac.state !== 'running') return;
  if (next < ac.currentTime - 0.2) next = ac.currentTime + 0.05; // volvió de otra pestaña
  while (next < ac.currentTime + 0.28) { beat(next); next += EIGHTH; i++; }
}
function beat(at) {
  const out = bus().music, s = i % BAR, c = CHORDS[Math.floor(i / BAR) % 4], len = EIGHTH * BAR;
  if (s === 0) {
    for (const m of light ? c.slice(0, 3) : c.slice(0, 4)) note(hz(m), len * 1.15, { type: 'triangle', v: 0.05, at, out, a: 1.1 });
    note(hz(c[0] - 12), len, { v: 0.13, at, out, a: 0.25 });
  }
  const dense = level >= 2 ? 1 : level === 1 ? 2 : 4;
  if (s % dense === 0) note(hz(c[(i * 3 + (s >> 2)) % 5] + 12 + (s % 8 === 6 ? 12 : 0)), 0.55, { v: 0.055, at, out, echo: 0.7 });
  if (level >= 1 && s % 8 === 0) note(105, 0.24, { v: 0.3, to: 42, at, out });
  if (level >= 2 && s % 8 === 4) noise(0.13, { v: 0.05, f: 1900, q: 0.8, at, out });
  if (level >= 3) { noise(0.04, { v: 0.028, f: 8500, type: 'highpass', at, out }); if (s % 4 === 2) note(hz(c[0] - 12), 0.2, { type: 'triangle', v: 0.12, at, out }); }
}
