// Guardado local tolerante a fallos (modo privado, iframes de portales).
// Las partidas guardadas de versiones anteriores se conservan: solo se suman campos.
const KEY = 'astrolazo.v1', OLD_KEY = 'constelacion.v1'; // nombre anterior del juego: su progreso se conserva
const DEF = {
  best: 0, big: 0, runs: 0, time: 0, taught: 0, cards: [], audio: 2, lang: '', music: 1, sfx: 1, buzz: true, shake: true,
  light: 0, ship: 'needle', sky: 'night', own: ['needle', 'night'],
  missions: null, levels: {}, daily: { day: 0, best: 0, last: 0, streak: 0 },
};
export const save = structuredClone(DEF);
try {
  const old = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || '{}');
  if (old.sound === false && old.audio === undefined) old.audio = 0;
  delete old.sound;
  Object.assign(save, old);
} catch { /* sin guardado */ }
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* sin guardado */ } }
export function set(patch) { Object.assign(save, patch); persist(); }
