// Interfaz en HTML sobre el canvas. No conoce la simulación: recibe datos y avisa de clics.
import { t, lang, LANGS } from '../core/i18n.js';
import { save } from '../core/storage.js';
import { B } from '../config/balance.js';
import { SHIPS, shipOf } from '../config/ships.js';
import { SKIES, skyOf } from '../config/skies.js';
import { shipKit, drawKit } from '../render/sprites.js';
import { paintSky, paintWorld } from '../render/space.js';
import { canvas } from '../render/paint.js';
import { paintIcon } from '../render/renderer.js';
import { rgba } from '../render/color.js';
import { I } from './icons.js';
const $ = (id) => document.getElementById(id), TAU = Math.PI * 2;
const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const label = (id, icon, k) => { $(id).innerHTML = icon; $(id).append(t(k)); };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
// Al soltar el foco tras el clic, la barra espaciadora sigue siendo del juego.
const click = (id, f) => { $(id).onclick = (e) => { e.currentTarget.blur(); f(); }; };
let H = null;

export function initUI(h) {
  H = h; relabel();
  for (const [id, k] of Object.entries({ bPause: 'pause', bSound: 'sound', bGear: 'settings', bHelp: 'guide', nShips: 'ships', nMiss: 'missions', nDaily: 'daily', sClose: 'close', oMenu: 'menu', pMenu: 'menu', oCont: 'cont', oShare: 'share' })) click(id, h[k]);
}
// Textos fijos. Se llama también al cambiar de idioma.
export function relabel() {
  document.documentElement.lang = lang;
  for (const [id, k] of Object.entries({ oTitle: 'over', again: 'again', pTitle: 'pause', resume: 'resume', start: 'start' })) $(id).textContent = t(k);
  label('nShips', I.ship, 'hangar'); label('nDaily', I.cal, 'daily'); label('nMiss', I.list, 'missions');
  label('oMenu', I.home, 'menu'); label('pMenu', I.home, 'menu'); label('oShare', I.copy, 'share');
  $('sClose').innerHTML = I.x; $('sClose').setAttribute('aria-label', t('close')); $('bPause').setAttribute('aria-label', t('pause'));
  $('bHelp').innerHTML = I.help; $('bHelp').setAttribute('aria-label', t('guide')); $('bHelp').title = t('guide'); $('cGo').textContent = t('got'); $('cNew').textContent = t('newstar');
  $('bGear').innerHTML = I.gear; $('bGear').setAttribute('aria-label', t('settings')); $('bGear').title = t('settings');
}
export function applySky(id) {
  const s = skyOf(id), r = document.documentElement.style;
  for (const k of ['ink', 'dim', 'panel', 'lit']) r.setProperty(`--${k}`, s[k]);
  r.setProperty('--bg', s.bg[0]); r.setProperty('--veil', rgba(s.bg[0], 0.82)); r.setProperty('--edge', rgba(s.ink, 0.16)); r.setProperty('--glass', rgba(s.panel, 0.82));
  document.querySelector('meta[name=theme-color]').content = s.bg[0];
}
export function setSoundIcon(m) { $('bSound').innerHTML = I[`snd${m}`]; $('bSound').setAttribute('aria-label', t(`snd${m}`)); $('bSound').title = t(`snd${m}`); }
export function show(state, daily) {
  document.body.dataset.state = state;
  for (const id of ['menu', 'over', 'pause', 'card', 'sheet']) $(id).hidden = id !== state;
  const inRun = state === 'play' || state === 'pause' || state === 'card';
  $('bPause').hidden = !inRun; $('bGear').hidden = $('bHelp').hidden = state !== 'menu' && state !== 'pause'; $('bPause').innerHTML = state === 'pause' ? I.play : I.pause;
  $('score').style.visibility = inRun ? '' : 'hidden'; $('lives').style.display = inRun ? '' : 'none'; $('light').style.display = inRun ? 'none' : '';
  $('light').innerHTML = I.light; $('light').append(save.light); $('light').setAttribute('aria-label', `${t('light')}: ${save.light}`);
  if (state !== 'sheet') hero = null;
  if (state !== 'menu') return;
  $('nDaily').setAttribute('aria-pressed', !!daily); $('tag').textContent = t(daily ? 'dtag' : 'tag');
  $('mbest').textContent = daily ? [daily.best ? `${t('today')}: ${daily.best}` : '', daily.streak > 1 ? t('streak', daily.streak) : ''].filter(Boolean).join(' · ') : save.best ? `${t('best')}: ${save.best}` : '';
}
// Las vidas son la propia nave en miniatura.
export function lifeIcon(kit) { const cv = canvas(80, 80), c = cv.getContext('2d'); c.translate(42, 40); c.rotate(-TAU / 4); c.scale(1.12, 1.12); drawKit(c, kit, 0, 0); $('lives').style.setProperty('--ship', `url(${cv.toDataURL()})`); }
let ls = 0, ll = -1;
export function hud(score, lives) {
  if (score !== ls) { const e = $('score'); e.textContent = score; if (score > ls) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } ls = score; }
  if (lives !== ll) { ll = lives; $('lives').innerHTML = Array.from({ length: B.ship.lives }, (_, i) => `<i class="${i < lives ? '' : 'off'}"></i>`).join(''); $('lives').setAttribute('aria-label', `${t('lives')}: ${lives}`); }
}
let lh = null;
export function hint(k) { if (k === lh) return; lh = k; if (k) $('hint').textContent = t(k); $('hint').classList.toggle('on', !!k); }

const missionRow = (m, ok) => `<li class="${ok ? 'ok' : ''}"><i class="dial" style="--p:${Math.min(100, (100 * m.have) / m.goal)}">${I[m.k]}</i><span>${t(`m_${m.k}`, m.goal)}<small>${ok ? t('done') : `${Math.min(m.have, m.goal)} / ${m.goal}`}</small></span><b>${I.light}${m.pay}</b></li>`;
// La mejor figura de la partida, dibujada como constelación.
function shape(poly) {
  if (!poly) return '';
  const xs = poly.map((p) => p.x), ys = poly.map((p) => p.y), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.min(210 / Math.max(1, Math.max(...xs) - x0), 84 / Math.max(1, Math.max(...ys) - y0)), q = poly.map((p) => [((p.x - x0) * k + 14).toFixed(1), ((p.y - y0) * k + 14).toFixed(1)]), w = (Math.max(...xs) - x0) * k + 28, h = (Math.max(...ys) - y0) * k + 28;
  return `<svg viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" style="width:${w.toFixed(0)}px;height:${h.toFixed(0)}px"><polygon points="${q.join(' ')}" pathLength="1"/>${q.map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="9" opacity=".25"/><circle r="4"/><path d="M0-12L1-1 12 0 1 1 0 12-1 1-12 0-1-1z"/></g>`).join('')}</svg>`;
}
export function results(g, r, { daily, cont }) {
  $('oShape').innerHTML = shape(g.bigPoly); $('oScore').textContent = g.score;
  $('oBest').textContent = r.isNew ? t('newbest') : `${t(daily ? 'today' : 'best')}: ${daily ? save.daily.best : save.best}`; $('oBest').classList.toggle('new', r.isNew);
  $('oStats').innerHTML = [[t('big'), g.big], [t('time'), time(g.t)], [t('closes'), g.closes - g.empties], [t('light'), `+${r.light}`, 'lit']].map(([a, b, c]) => `<div class="${c || ''}"><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('oMiss').innerHTML = [...r.done.map((m) => missionRow(m, true)), ...save.missions.map((m) => missionRow(m))].slice(0, 3).join('');
  $('oCont').hidden = !cont; if (cont) { $('oCont').innerHTML = cont === 'ad' ? I.play : I.light; $('oCont').append(cont === 'ad' ? t('contad') : `${t('cont')} · ${B.revive.cost}`); }
  $('oShare').hidden = !daily; label('oShare', I.copy, 'share');
}
export const shared = () => label('oShare', I.copy, 'copied');

// --- Hangar: vista grande animada del elemento elegido y miniaturas ---------------------
const SLOTS = { ship: { list: SHIPS, pre: 's_', of: shipOf }, sky: { list: SKIES, pre: 'k_', of: skyOf } };
const kits = new Map(), kitOf = (id) => { if (!kits.has(id)) kits.set(id, shipKit(shipOf(id), 3)); return kits.get(id); };
let slot = 'ship', pick = null, hero = null;
const D = () => Math.min(2, devicePixelRatio || 1);
export function animate(clock) {
  if (!hero) return; const { cv, kit, sky } = hero, w = cv.width, h = cv.height, c = cv.getContext('2d'), u = Math.min(h / 150, w / 230);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.translate(w / 2, h * 0.5);
  c.save(); c.scale(u, u); // plataforma holográfica
  c.save(); c.translate(0, 34); c.scale(1, 0.26); c.strokeStyle = rgba(sky.lit, 0.55); c.lineWidth = 1.4; for (const [r, d, q] of [[92, 1, 5], [76, -1.6, 3], [52, 0.8, 8]]) { c.beginPath(); for (let i = 0; i < q; i++) { const a = clock * 0.35 * d + (i / q) * TAU; c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.arc(0, 0, r, a, a + (TAU / q) * 0.7); } c.stroke(); }
  const g = c.createRadialGradient(0, 0, 4, 0, 0, 96); g.addColorStop(0, rgba(sky.lit, 0.26)); g.addColorStop(1, rgba(sky.lit, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 96, 0, TAU); c.fill(); c.restore();
  c.fillStyle = rgba(sky.ink, 0.5); for (let i = 0; i < 14; i++) { const v = (clock * (0.5 + (i % 4) * 0.22) + i * 0.37) % 1; c.globalAlpha = Math.sin(v * Math.PI) * 0.7; c.fillRect(130 - v * 260, -58 + (i * 41) % 116, 10 + (i % 3) * 8, 0.7); } c.globalAlpha = 1;
  // Objetivo de práctica: la torreta lo sigue
  const tx = 104 * Math.cos(clock * 0.5), ty = -26 + 30 * Math.sin(clock * 0.83), aimNow = Math.atan2(ty + 4, tx) + 0.32; c.save(); c.translate(tx, ty); c.rotate(clock * 0.9); c.drawImage(kit.sight, -11, -11, 22, 22); c.restore();
  c.globalAlpha = 0.8; for (let i = 0; i < 6; i++) { const u = 0.45 + (i + (clock * 2) % 1) * 0.08; c.save(); c.translate(tx * u, ty * u); c.rotate(Math.atan2(ty, tx)); c.drawImage(kit.mark, -2.5, -2.5, 5, 5); c.restore(); } c.globalAlpha = 1;
  c.translate(0, -4 + Math.sin(clock * 1.6) * 3); const ang = -0.32 + Math.sin(clock * 0.9) * 0.07; c.rotate(ang); c.scale(1.85, 1.85); drawKit(c, kit, clock, 0.6 + 0.3 * Math.sin(clock * 0.8), Math.sin(clock * 0.9) * 0.8, aimNow, ang); c.restore();
}
function hangar() {
  const b = $('sBody'), S = SLOTS[slot]; if (!pick || !S.list.some((x) => x.id === pick)) pick = save[slot]; const x = S.of(pick), own = save.own.includes(x.id), used = save[slot] === x.id;
  b.textContent = ''; const tabs = el('div', 'tabs');
  for (const k of ['ship', 'sky']) { const n = el('button', '', t(k === 'ship' ? 'ships' : 'skies')); n.type = 'button'; n.setAttribute('aria-pressed', k === slot); n.onclick = () => { slot = k; pick = null; hangar(); }; tabs.append(n); }
  const stage = el('div', 'stage'), cv = el('canvas'), info = el('div', 'info'), act = el('button', `act${used ? ' used' : own || save.light >= x.price ? ' go' : ''}`);
  act.type = 'button'; act.disabled = used; if (used) act.textContent = t('using'); else if (own) act.textContent = t('use'); else { act.innerHTML = `${I.light}<b>${x.price}</b>`; act.append(t('buy')); }
  act.onclick = () => H.take(slot, x.id, act); info.append(el('strong', '', t(S.pre + x.id)), act); stage.append(cv, info);
  const row = el('div', 'thumbs');
  for (const q of S.list) {
    const n = el('button', `thumb${q.id === pick ? ' on' : ''}${save.own.includes(q.id) ? '' : ' locked'}`), v = el('canvas'); n.type = 'button'; n.setAttribute('aria-label', t(S.pre + q.id)); n.append(v);
    if (save[slot] === q.id) n.append(el('i', 'dot')); else if (!save.own.includes(q.id)) { const e = el('em'); e.innerHTML = I.light; e.append(q.price); n.append(e); }
    n.onclick = () => { pick = q.id; hangar(); }; row.append(n);
    requestAnimationFrame(() => { const w = v.clientWidth, h = v.clientHeight; if (!w) return; if (slot === 'ship') { v.width = w * D(); v.height = h * D(); const c = v.getContext('2d'); c.translate(v.width / 2 + 3, v.height / 2); c.rotate(-0.5); const z = (h * D()) / 66; c.scale(z, z); drawKit(c, kitOf(q.id), 0, 0.5); } else paintSky(v, q, w, h, D(), `t_${q.id}`, 0.4); });
  }
  b.append(tabs, stage, row); hero = null;
  requestAnimationFrame(() => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    if (slot === 'ship') { cv.width = w * D(); cv.height = h * D(); hero = { cv, kit: kitOf(x.id), sky: skyOf(save.sky) }; animate(performance.now() / 1000); }
    else { paintSky(cv, x, w, h, D(), 'hero'); const p = el('canvas', 'planet'); stage.insertBefore(p, info); paintWorld(p, x, Math.min(w, h * 1.3) * D(), 'heroW'); }
  });
}
// Guía: pasos, estrellas y enemigos con su propio dibujo del juego.
function guide() {
  const b = $('sBody'), list = (k, ids) => { b.append(el('h3', '', t(k))); const u = el('ul', 'guide'); for (const id of ids) { const li = el('li'), cv = el('canvas'), d = el('div'); d.append(el('strong', '', t(`n_${id}`)), el('p', '', t(`d_${id}`))); li.append(cv, d); u.append(li); paintIcon(cv, id, 64); } b.append(u); };
  b.textContent = ''; b.append(el('h3', '', t('g_how'))); const o = el('ol', 'steps'); for (const k of ['g1', 'g2', 'g3', 'g4']) o.append(el('li', '', t(k))); b.append(o);
  list('g_stars', ['star', 'lit', 'frost', 'double', 'nova']); list('g_foes', ['drift', 'hunter', 'cutter', 'titan']); b.scrollTop = 0;
}
// Tarjeta que presenta una estrella especial la primera vez que aparece.
export function card(kind) { paintIcon($('cArt'), kind, 150); $('cName').textContent = t(`n_${kind}`); $('cText').textContent = t(`d_${kind}`); }
const NAMES = { es: 'Español', en: 'English', pt: 'Português', ja: '日本語' };
function settings() {
  const b = $('sBody'), row = (k, e) => { const d = el('div', 'set'); d.append(el('span', '', t(k)), e); return d; };
  const pick = (opts, cur, f) => { const d = el('div', 'seg'); for (const [v, n] of opts) { const x = el('button', '', n); x.type = 'button'; x.setAttribute('aria-pressed', v === cur); x.onclick = () => f(v); d.append(x); } return d; };
  const range = (k) => { const x = el('input'); x.type = 'range'; x.min = 0; x.max = 100; x.step = 5; x.value = save[k] * 100; x.setAttribute('aria-label', t(k === 'sfx' ? 'effects' : 'music')); x.oninput = () => H.change(k, x.value / 100); return x; };
  const yes = [[true, t('on')], [false, t('off')]];
  b.textContent = ''; b.append(row('music', range('music')), row('effects', range('sfx')), row('vibration', pick(yes, save.buzz, (v) => H.change('buzz', v))), row('shake', pick(yes, save.shake, (v) => H.change('shake', v))), row('language', pick(LANGS.map((l) => [l, NAMES[l]]), lang, (v) => H.change('lang', v))));
}
let bt = 0;
export function banner(text, kind = '') { const e = $('banner'); e.textContent = text; e.className = `${kind}`; void e.offsetWidth; e.classList.add('on'); clearTimeout(bt); bt = setTimeout(() => e.classList.remove('on'), 2100); }
export function sheet(kind) {
  $('sLight').innerHTML = I.light; $('sLight').append(save.light); $('sTitle').textContent = t(kind === 'ships' ? 'hangar' : kind); hero = null;
  if (kind === 'settings') { settings(); return; }
  if (kind === 'guide') { guide(); return; }
  if (kind === 'ships') { hangar(); return; }
  $('sBody').innerHTML = `<ul class="miss">${save.missions.map((m) => missionRow(m)).join('')}</ul><dl class="stats">${[[t('best'), save.best], [t('big'), save.big], [t('runs'), save.runs], [t('avg'), time(save.time / Math.max(1, save.runs))]].map(([a, v]) => `<div><dt>${a}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
export function openHangar() { slot = 'ship'; pick = null; }
export function need(btn, n) { btn.textContent = t('need', n); }
