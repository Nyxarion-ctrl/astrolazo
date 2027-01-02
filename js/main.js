// Dirige las pantallas y une simulación, dibujo, sonido, progreso y portal.
import { B } from './config/balance.js';
import { SHIPS } from './config/ships.js';
import { SKIES } from './config/skies.js';
import { SHARE_URL } from './config/edition.js';
import { on } from './core/events.js';
import { createLoop } from './core/loop.js';
import { initInput } from './core/input.js';
import { save, set, persist } from './core/storage.js';
import { t, setLang } from './core/i18n.js';
import * as snd from './audio/engine.js';
import { startMusic, setLevel } from './audio/music.js';
import { SFX } from './audio/sfx.js';
import { newGame, step, revive, fieldSize, DAILY_FIELD } from './game/sim.js';
import { stepShip } from './game/ship.js';
import { poolFor } from './game/specials.js';
import { applyRun, ensureMissions, take, dayOf, daySeed } from './game/meta.js';
import { initRenderer, dress, fit, render, watch, isRich, currentKit } from './render/renderer.js';
import { initFx, stepFx, clearFx, setShake } from './render/fx.js';
import * as pf from './platform/platform.js';
import * as ui from './ui/ui.js';

const canvas = document.getElementById('c');
let g, state = 'menu', daily = false, clock = 0, overAt = 0, cutHint = 0, slow = 0, before = null, busy = false, dying = 0, back = 'menu', tip = '';
const today = () => dayOf(Date.now());
const buzz = (p) => { if (save.buzz) try { navigator.vibrate?.(p); } catch { /* no disponible */ } };

function fresh() {
  if (daily) { const d = today(); g = newGame({ ...DAILY_FIELD, seed: daySeed(d) }); g.daily = d; }
  else g = newGame({ ...fieldSize(innerWidth / innerHeight, Math.min(innerWidth, innerHeight) < 520), seed: (Math.random() * 2 ** 31) | 0, top: 30, ease: save.runs < B.ease.runs, pool: poolFor(save.runs, save.cards) });
  clearFx(); fit(g);
}
function go(s) {
  state = s; if (s !== 'play') ui.hint(null);
  const d = save.daily; ui.show(s, daily && { best: d.day === today() ? d.best : 0, streak: d.last >= today() - 1 ? d.streak : 0 });
  pf.gameplay(s === 'play'); snd.muffle(s === 'pause' || s === 'over' || s === 'card'); if (s !== 'play') setLevel(0);
}
function begin() { cutHint = slow = dying = 0; g.hold = true; go('play'); ui.hud(g.score, g.lives); }
function toMenu() { if (busy) return; fresh(); go('menu'); }
function togglePause() {
  if (state === 'play' && g.over) return;
  if (state === 'play') { g.hold = g.ship.star >= 0; go('pause'); } else if (state === 'pause') go('play');
}
function finish() {
  before = structuredClone(save); // por si continúa: la partida se cuenta una sola vez
  const r = applyRun(save, g, g.daily || 0); persist();
  if (r.isNew && g.score) pf.happy();
  const cont = g.revived || g.daily ? '' : pf.canReward() ? 'ad' : before.light >= B.revive.cost ? 'light' : '';
  ui.results(g, r, { daily: !!g.daily, cont }); overAt = clock; go('over');
}
// La primera vez que aparece una estrella especial, el juego se detiene y la explica.
function introduce() {
  if (g.ship.star < 0) return; // nunca en pleno vuelo
  const s = g.stars.find((x) => x.kind && x.born >= 1 && !save.cards.includes(x.kind)); if (!s) return;
  set({ cards: [...save.cards, s.kind] }); ui.card(s.kind); overAt = clock; go('card'); SFX.event();
}
async function retry() {
  if (busy || clock - overAt < 0.45) return;
  if (!pf.hasAds()) { fresh(); begin(); return; }
  busy = true; await pf.midgame(); busy = false; toMenu(); // tras un anuncio se empieza al volver a pulsar
}
async function goOn() {
  if (busy) return;
  const ad = pf.canReward();
  if (ad) { busy = true; const ok = await pf.rewarded(); busy = false; if (!ok) return; }
  Object.assign(save, before); if (!ad) save.light -= B.revive.cost;
  persist(); dying = 0; revive(g); g.hold = g.ship.star >= 0; go('play'); SFX.buy();
}
async function share() {
  const d = new Date(g.daily * 864e5).toISOString().slice(0, 10);
  const text = `Astrolazo · ${t('daily')} ${d}\n${g.score} · ${t('big')}: ${g.big}${SHARE_URL ? `\n${SHARE_URL}` : ''}`;
  try { await navigator.clipboard.writeText(text); ui.shared(); } catch { /* el portal bloquea el portapapeles */ }
}
function wear() { dress(save.ship, save.sky); ui.applySky(save.sky); fit(g); ui.lifeIcon(currentKit()); }
function sound() { snd.unlock(); startMusic(!isRich()); }

const input = initInput(canvas, {
  down() {
    sound(); if (busy) return;
    if (state === 'menu') begin(); else if (state === 'over') retry(); else if (state === 'pause' || (state === 'card' && clock - overAt > 0.5)) { go('play'); g.hold = true; } else if (state === 'play') g.hold = true;
  },
  up() { if (state === 'play') g.hold = false; },
});
const open = (k) => () => { sound(); SFX.ui(); ui.openHangar(); ensureMissions(save); back = state; go('sheet'); ui.sheet(k); };
function closeSheet() { SFX.ui(); go(back); }
// Ajustes: se aplican al momento y se guardan.
function change(k, v) {
  set({ [k]: v }); snd.setVolumes(save.music, save.sfx); setShake(save.shake);
  if (k === 'lang') { setLang(v); ui.relabel(); ui.setSoundIcon(save.audio); }
  if (k === 'sfx') SFX.ui(); if (k === 'buzz') buzz(40); if (k !== 'music' && k !== 'sfx') ui.sheet('settings');
}
ui.initUI({
  pause: togglePause, menu: toMenu, cont: goOn, share, ships: open('ships'), missions: open('missions'), settings: open('settings'), guide: open('guide'), change, close: closeSheet,
  daily() { sound(); SFX.ui(); daily = !daily; toMenu(); },
  sound() { set({ audio: (save.audio + 2) % 3 }); snd.setMode(save.audio); sound(); ui.setSoundIcon(save.audio); },
  take(slot, id, btn) {
    const r = take(save, slot, (slot === 'ship' ? SHIPS : SKIES).find((x) => x.id === id));
    if (typeof r === 'number') { SFX.no(); ui.need(btn, r); return; }
    persist(); if (r === 'buy') { SFX.buy(); pf.happy(); } else SFX.ui(); wear(); ui.sheet('ships');
  },
});
// Las ayudas aparecen solo cuando hacen falta y no vuelven tras aprender.
function hints() {
  if (cutHint > 0) return tip;
  if (save.taught & 1) return null;
  if (g.chain.length >= 3) return 'h_close';
  return g.ship.star >= 0 ? (g.chain.length < 2 ? 'h_release' : null) : 'h_hold';
}
on('link', ({ n }) => SFX.hook(n));
on('launch', () => SFX.launch());
on('gnaw', () => { SFX.gnaw(); if (!(save.taught & 2)) { tip = 'h_cut'; cutHint = 4; set({ taught: save.taught | 2 }); } });
on('cut', () => SFX.cut());
on('hit', () => { SFX.hit(); slow = 0.25; buzz(60); });
on('close', ({ n }) => { if (!n) { SFX.empty(); return; } SFX.close(n); if (n > 2) slow = 0.18; buzz(20); if (!(save.taught & 1)) set({ taught: save.taught | 1 }); });
on('event', ({ kind, n }) => { ui.banner(t(`ev_${kind}`, n), kind); if (kind === 'titan') { SFX.titan(); buzz(80); } else SFX.event(); });
on('special', ({ kind }) => (kind === 'frost' ? SFX.frost() : SFX.fuse()));
on('nova', () => { SFX.nova(); slow = 0.2; buzz(50); });
on('life', () => SFX.life());
on('ad', (v) => { snd.hold(v); if (v) input.drop(); });

if (save.lang) { setLang(save.lang); ui.relabel(); }
ensureMissions(save); snd.setMode(save.audio); snd.setVolumes(save.music, save.sfx); setShake(save.shake); ui.setSoundIcon(save.audio);
// Primero se ve el logotipo; después se pintan los sprites.
await new Promise((r) => { requestAnimationFrame(() => setTimeout(r)); setTimeout(r, 200); });
initRenderer(canvas, document.getElementById('bg'), document.getElementById('world'), document.getElementById('near')); dress(save.ship, save.sky); ui.applySky(save.sky);
initFx(() => g, t); fresh(); ui.lifeIcon(currentKit()); go('menu'); pf.initPlatform();
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (state === 'menu' || (state === 'sheet' && back === 'menu')) fresh(); else fit(g); }, 120); });
addEventListener('keydown', (e) => { if ((e.code !== 'Escape' && e.code !== 'KeyP') || e.repeat || busy) return; if (state === 'sheet') closeSheet(); else togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') { input.drop(); togglePause(); } });
addEventListener('blur', () => { if (state === 'play') togglePause(); });

createLoop({
  step: B.step,
  update(dt) {
    if (state === 'menu') { g.hold = true; stepShip(g, dt); return; }
    if (state !== 'play') return;
    if (slow > 0) { slow -= dt; dt *= 0.35; } // breve cámara lenta en golpes y capturas grandes
    if (cutHint > 0) cutHint -= dt;
    if (g.over) { if ((dying += dt) > 0.32) finish(); return; } // se ve la explosión antes del resultado
    step(g, dt);
    introduce();
  },
  render(dt) {
    clock += dt; if (state === 'sheet') { ui.animate(clock); return; }
    stepFx(dt, g.w, g.h);
    if (state === 'play') { ui.hud(g.score, g.lives); ui.hint(hints()); setLevel(Math.min(3, (g.t > 8) + (g.chain.length >= 3) + (g.chain.length >= 5 || g.t > 60))); watch(dt, g); }
    render(g, { aim: state === 'menu' || state === 'play' || state === 'pause' || state === 'card', clock, dt, menu: state === 'menu' });
  },
}).start();
if (new URLSearchParams(location.search).has('debug')) window.__c = { get g() { return g; }, get state() { return state; }, save, begin, render, finish, wear, tick: (s) => { for (let i = 0; i < s / B.step; i++) step(g, B.step); } };
