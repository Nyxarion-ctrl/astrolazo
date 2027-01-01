// Capa de portales (adaptada de Debris Surge 2.0). Carga SOLO el SDK del sitio donde corre.
//   crazygames, poki: anuncio entre partidas y con recompensa · itch, web: sin anuncios
// Pruebas: ?platform=crazygames|poki|itch|web fuerza el sitio · ?adtest=1 simula anuncios.
// Si el SDK no carga, no hay anuncios y el juego funciona igual.
import { emit } from '../core/events.js';
const Q = new URLSearchParams(location.search);
const AD_TEST = Q.get('adtest') === '1';
function detect() {
  const f = Q.get('platform');
  if (['crazygames', 'poki', 'itch', 'web'].includes(f)) return f;
  let w = location.hostname;
  try { w += ` ${location.ancestorOrigins?.[0] ?? ''} ${document.referrer}`; } catch { /* sin acceso al marco */ }
  return /crazygames/i.test(w) ? 'crazygames' : /poki(-gdn)?\.(com|io|dev)/i.test(w) ? 'poki' : /itch\.(io|zone)/i.test(w) ? 'itch' : 'web';
}
export const PLATFORM = detect();
const CG = PLATFORM === 'crazygames', PK = PLATFORM === 'poki';
let ready = false, blocked = false, playing = false, want = false;
const cg = () => window.CrazyGames.SDK, pk = () => window.PokiSDK;
const quiet = (f) => { try { return f(); } catch { return undefined; } };

function script(src, ms = 6000) {
  return new Promise((ok, no) => {
    const s = document.createElement('script'), t = setTimeout(() => no(new Error('timeout')), ms);
    s.src = src; s.onload = () => { clearTimeout(t); ok(); }; s.onerror = () => { clearTimeout(t); no(new Error('load')); };
    document.head.appendChild(s);
  });
}
// No bloquea: el juego ya se puede jugar mientras el SDK arranca.
export async function initPlatform() {
  try {
    if (CG) { await script('https://sdk.crazygames.com/crazygames-sdk-v3.js'); await cg().init(); ready = true; quiet(() => cg().game.loadingStop()); blocked = !!(await cg().ad.hasAdblock().catch(() => false)); }
    if (PK) { await script('https://game-cdn.poki.com/scripts/v2/poki-sdk.js'); await pk().init(); ready = true; quiet(() => pk().gameLoadingFinished()); }
  } catch { /* sin SDK */ }
  if (ready && want) gameplay(true);
}
export function gameplay(on) {
  want = on;
  if (!ready || on === playing) return;
  playing = on; const k = on ? 'gameplayStart' : 'gameplayStop';
  quiet(() => (CG ? cg().game[k]() : pk()[k]()));
}
export const happy = () => { if (ready && CG) quiet(() => cg().game.happytime()); };
export const hasAds = () => AD_TEST || ready;
export const canReward = () => AD_TEST || (ready && !blocked);

function fake() {
  return new Promise((ok) => { const e = document.createElement('div'); e.className = 'adtest'; e.textContent = 'AD TEST'; document.body.append(e); setTimeout(() => { e.remove(); ok(true); }, 900); });
}
async function run(kind) {
  let ok = false, shown = false;
  const begin = () => { if (!shown) { shown = true; emit('ad', true); } };
  try {
    if (AD_TEST) { begin(); ok = await fake(); }
    else if (CG) ok = await new Promise((r) => cg().ad.requestAd(kind, { adStarted: begin, adFinished: () => r(true), adError: () => r(false) }));
    else if (PK) ok = kind === 'rewarded' ? !!(await pk().rewardedBreak({ onStart: begin })) : (await pk().commercialBreak(begin), true);
  } catch { ok = false; }
  if (shown) emit('ad', false);
  return ok;
}
export const midgame = () => (hasAds() ? run('midgame') : Promise.resolve());
export const rewarded = () => (canReward() ? run('rewarded') : Promise.resolve(false));
