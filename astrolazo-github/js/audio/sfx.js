import { note, noise, ctx } from './engine.js';
import { chordNote } from './music.js';
const at = (s) => (ctx()?.currentTime ?? 0) + s;
export const SFX = {
  hook: (n) => { note(chordNote(n - 1), 0.5, { type: 'triangle', v: 0.2, echo: 0.5 }); note(chordNote(n - 1) * 2, 0.18, { v: 0.05 }); },
  launch: () => noise(0.16, { v: 0.07, f: 700, to: 2600, q: 1.2 }),
  close: (n) => {
    for (let i = 0; i < Math.min(n + 2, 9); i++) note(chordNote(i), 0.6, { type: 'triangle', v: 0.13, at: at(i * 0.04), echo: 0.6 });
    note(130, 0.5, { v: 0.4, to: 38 }); noise(0.35, { v: 0.1, f: 3200, to: 400 });
  },
  empty: () => note(220, 0.16, { v: 0.1, to: 165 }),
  gnaw: () => { for (let i = 0; i < 3; i++) note(1150, 0.05, { type: 'square', v: 0.035, at: at(i * 0.11) }); },
  cut: () => { note(620, 0.3, { type: 'sawtooth', to: 95, v: 0.09 }); noise(0.12, { v: 0.14, f: 4200, to: 1500, q: 2 }); },
  hit: () => { note(170, 0.55, { type: 'triangle', to: 36, v: 0.45 }); noise(0.4, { v: 0.28, f: 900, to: 120, q: 0.6 }); },
  ui: () => note(660, 0.07, { v: 0.07 }),
  buy: () => [0, 2, 4, 6].forEach((n, i) => note(chordNote(n), 0.5, { type: 'triangle', v: 0.14, at: at(i * 0.07), echo: 0.6 })),
  no: () => note(180, 0.14, { v: 0.12, to: 140 }),
};
