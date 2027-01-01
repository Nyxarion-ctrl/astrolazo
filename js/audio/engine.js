// Contexto y buses de audio: música y efectos por separado, con eco compartido.
let ac = null, master, music, sfx, wet, tone;
let vm = 1, vs = 1, mode = 2, held = false; // 2 todo · 1 solo efectos · 0 silencio
export const ctx = () => ac;
export const bus = () => ({ music, sfx, wet });
export function unlock() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const g = (v, to) => { const n = ac.createGain(); n.gain.value = v; n.connect(to); return n; };
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
      master = g(0, comp); sfx = g(0.8, master);
      tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 14000; tone.connect(master);
      music = g(0, tone);
      const d = ac.createDelay(1), fb = ac.createGain(); d.delayTime.value = 0.3125; fb.gain.value = 0.38;
      wet = ac.createGain(); wet.gain.value = 0.35; wet.connect(d); d.connect(fb); fb.connect(d); d.connect(tone);
      apply();
    }
    if (ac.state !== 'running') ac.resume();
  } catch { ac = null; }
}
function apply() {
  if (!ac) return;
  const t = ac.currentTime;
  master.gain.setTargetAtTime(mode && !held ? 0.7 : 0, t, 0.06);
  music.gain.setTargetAtTime(mode === 2 ? 0.55 * vm : 0, t, 0.15); sfx.gain.setTargetAtTime(0.8 * vs, t, 0.05); wet.gain.setTargetAtTime(mode === 2 ? 0.35 : 0, t, 0.1);
}
export function setVolumes(m, s) { vm = m; vs = s; apply(); }
export function setMode(m) { mode = m; apply(); }
export function hold(v) { held = v; apply(); }
// En pausa y al terminar, la música sigue pero apagada, como detrás de una puerta.
export function muffle(v) { if (ac) tone.frequency.setTargetAtTime(v ? 520 : 14000, ac.currentTime, 0.18); }
document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()); });

export function note(f, d, { type = 'sine', v = 0.2, to = f, at = 0, out = sfx, echo = 0, a = 0.004 } = {}) {
  if (!ac || !mode) return;
  const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(out);
  if (echo) { const e = ac.createGain(); e.gain.value = echo; g.connect(e).connect(wet); }
  o.start(t); o.stop(t + d + 0.03);
}
let buf = null;
export function noise(d, { v = 0.2, f = 1200, to = f, q = 1, type = 'bandpass', at = 0, out = sfx } = {}) {
  if (!ac || !mode) return;
  if (!buf) { buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = buf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const t = Math.max(ac.currentTime, at || ac.currentTime), s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(b).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.03);
}
