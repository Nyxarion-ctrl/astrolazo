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
  frost: () => { [0, 3, 6, 9].forEach((n, i) => note(chordNote(n) * 2, 0.7, { v: 0.07, at: at(i * 0.05), echo: 0.8 })); noise(0.6, { v: 0.09, f: 6500, to: 2200, q: 1.5 }); },
  fuse: () => { for (let i = 0; i < 9; i++) note(420 + i * 55, 0.06, { type: 'square', v: 0.03, at: at(3 * (1 - 0.72 ** i)) }); },
  nova: () => { note(210, 0.9, { to: 28, v: 0.5 }); noise(0.8, { v: 0.3, f: 2600, to: 90, q: 0.5 }); },
  life: () => [0, 2, 4].forEach((n, i) => note(chordNote(n + 3), 0.4, { type: 'triangle', v: 0.13, at: at(0.25 + i * 0.09), echo: 0.5 })),
  event: () => { note(196, 0.7, { type: 'triangle', v: 0.16, echo: 0.5 }); note(294, 0.7, { type: 'triangle', v: 0.12, at: at(0.14), echo: 0.5 }); },
  titan: () => { note(70, 1.4, { type: 'sawtooth', v: 0.16, to: 52 }); note(74, 1.4, { type: 'sawtooth', v: 0.12, to: 55 }); noise(1.1, { v: 0.1, f: 320, to: 120, q: 0.7 }); },
  ui: () => note(660, 0.07, { v: 0.07 }),
  buy: () => [0, 2, 4, 6].forEach((n, i) => note(chordNote(n), 0.5, { type: 'triangle', v: 0.14, at: at(i * 0.07), echo: 0.6 })),
  no: () => note(180, 0.14, { v: 0.12, to: 140 }),
};
