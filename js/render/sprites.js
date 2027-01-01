// Taller: reúne y guarda todos los sprites. Se rehacen solo al cambiar de nave, de cielo o de escala.
import { rgba, mix } from './color.js';
import { sprite, plates, glowDot, edgeOf, canvas, TAU } from './paint.js';
import { artOf, paintPart } from './shipart.js';
import { rockSheet, hunterArt, cutterArt, titanArt, iceArt, riftArt, ROCK } from './enemyart.js';
import { dormant, SPECIAL, sunKit, emblem, flare } from './starart.js';

const BOX = 78;
export function shipKit(ship, S) {
  const a = artOf(ship.id), kit = {
    art: a, glow: ship.glow,
    back: sprite(BOX, S, (c) => plates(c, a.back, ship)),
    parts: (a.parts || []).map((p) => ({ ...p, s: sprite(BOX, S, (c) => { if (p.at) c.translate(0, 0); paintPart(c, p, ship); }) })),
    front: sprite(BOX, S, (c) => { plates(c, a.front, ship); if (a.top) a.top(c, ship); }),
    flame: [0, 1, 2].map((i) => sprite(40, Math.max(1, S * 0.7), (c) => {
      const L = 17 - i * 2.5, g = c.createRadialGradient(8, 0, 0, 4, 0, L + 4); g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, mix(ship.glow, '#ffffff', 0.6)); g.addColorStop(0.5, rgba(ship.glow, 0.55)); g.addColorStop(1, rgba(ship.glow, 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(10, -3.4); c.bezierCurveTo(4, -5.5 - i, -6, -2.5, 8 - L * 1.5, i - 1); c.bezierCurveTo(-6, 2.5, 4, 5.500 + i, 10, 3.4); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(6, 0, 5.5 - i, 1.6, 0, 0, TAU); c.fill();
    })),
    halo: glowDot(110, ship.glow, rgba(ship.glow, 0.5)), lamp: glowDot(11, ship.glow),
    gun: sprite(60, S, (c) => a.gun.draw(c, ship)),
    mark: sprite(12, 4, (c) => a.mark(c, mix(ship.glow, '#ffffff', 0.35))), sight: sprite(76, 2.5, (c) => a.sight(c, mix(ship.glow, '#ffffff', 0.3))),
  };
  // Canto: la misma nave en silueta oscura, se dibuja debajo para dar grosor.
  const flat = canvas(BOX * S, BOX * S), f = flat.getContext('2d'); f.scale(flat.width / BOX, flat.height / BOX); f.translate(BOX / 2, BOX / 2); flat.size = BOX; layers(f, kit, 0, 0, 0);
  kit.gunEdge = edgeOf(kit.gun, 'rgba(2,4,12,.7)'); kit.edge = edgeOf(flat, mix(ship.dark, '#02030a', 0.6)); return kit;
}
const blit = (c, s) => c.drawImage(s, -s.size / 2, -s.size / 2, s.size, s.size);
// Dibuja la nave en el origen mirando a la derecha. thrust 0-1, bank -1..1, aim = giro del
// apuntado respecto de la proa, turn = rumbo en pantalla (para que el canto caiga siempre abajo).
export function drawKit(c, kit, t, thrust = 0.6, bank = 0, aim = 0, turn = 0) {
  c.save(); c.scale(1 + 0.06 * Math.max(0, thrust - 0.7), 1 - 0.16 * Math.abs(bank));
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, z] of kit.art.jets) for (const m of y ? [1, -1] : [1]) {
    const f = kit.flame[Math.floor(t * 24 + (m > 0 ? 0 : 1)) % 3], k = z * (0.55 + 0.75 * thrust + 0.1 * Math.sin(t * 50 + m)); c.save(); c.translate(x - 7 * k, y * m * (kit.art.parts?.[0].kind === 'leg' ? 1 + 0.12 * thrust : 1)); c.scale(k, z); c.drawImage(f, -20, -20, 40, 40); c.restore();
  }
  c.globalCompositeOperation = 'source-over';
  for (const d of [3.2, 1.7]) { c.save(); c.translate(Math.sin(turn) * d, Math.cos(turn) * d); blit(c, kit.edge); c.restore(); }
  layers(c, kit, t, thrust, bank);
  const g = kit.art.gun.at; c.save(); c.translate(g[0] - 1.6 * Math.max(0, thrust - 0.8) * 5, g[1]); c.rotate(aim); c.save(); c.translate(Math.sin(turn + aim) * 1.3, Math.cos(turn + aim) * 1.3); blit(c, kit.gunEdge); c.restore(); blit(c, kit.gun); c.restore();
  if (Math.sin(t * 5.2) > 0.2) { c.globalCompositeOperation = 'lighter'; for (const [x, y] of kit.art.lamps) for (const m of [1, -1]) c.drawImage(kit.lamp, x - 5.5, y * m - 5.5, 11, 11); c.globalCompositeOperation = 'source-over'; }
  c.restore();
}
function layers(c, kit, t, thrust, bank) {
  blit(c, kit.back);
  for (const p of kit.parts) {
    if (p.kind === 'flap') for (const m of [-1, 1]) { c.save(); c.scale(1, m * (0.9 + 0.12 * Math.sin(t * 4.2) + bank * m * 0.12)); blit(c, p.s); c.restore(); }
    else if (p.kind === 'leg') for (const m of [-1, 1]) { c.save(); c.scale(1, m); c.translate(p.at[0], p.at[1]); c.rotate(-0.1 * thrust + 0.03 * Math.sin(t * 3)); c.translate(-p.at[0], -p.at[1]); blit(c, p.s); c.restore(); }
    else if (p.kind === 'spin') { c.save(); c.rotate(t * p.speed * (1 + thrust)); blit(c, p.s); c.restore(); }
    else { const k = 1 + 0.07 * Math.sin(t * 5); c.save(); c.scale(k, k); blit(c, p.s); c.restore(); }
  }
  blit(c, kit.front);
}
export function worldKit(sky, S) {
  const R = Math.min(2.4, S);
  return {
    rocks: [1, 2, 3, 4].map((n) => rockSheet(R, sky, n)), hunter: hunterArt(S, sky), cutter: cutterArt(S, sky), titan: titanArt(S, sky), ice: iceArt(),
    special: Object.fromEntries(Object.entries(SPECIAL).map(([n, k], i) => [n, { sun: sunKit(S, k, 20 + i), mark: emblem(n, S), glow: glowDot(32, k[2]) }])),
    rift: { drift: riftArt(sky.drift), hunter: riftArt(sky.hunter), cutter: riftArt(sky.cutter), titan: riftArt(sky.cutter) },
    suns: dormant(sky.lit).map((k, i) => sunKit(S, k, i + 1)), litSun: sunKit(S, [mix(sky.lit, '#1a0a06', 0.72), mix(sky.lit, '#a03a10', 0.35), sky.lit, mix(sky.lit, '#ffffff', 0.5), '#ffffff'], 9), flare: flare(sky.lit),
    glow: { lit: glowDot(32, sky.lit), hot: glowDot(32, sky.cutter), hunter: glowDot(32, sky.hunter), frost: glowDot(32, SPECIAL.frost[2]), nova: glowDot(32, SPECIAL.nova[2]), ink: glowDot(32, '#cfe0ff') },
    shard: [0, 1, 2, 3].map((i) => sprite(12, S, (c) => { c.rotate(i * 1.3); const g = c.createLinearGradient(-4, -4, 4, 4); g.addColorStop(0, mix(sky.drift, '#ffffff', 0.35)); g.addColorStop(1, mix(sky.drift, '#000000', 0.7)); c.fillStyle = g; c.beginPath(); c.moveTo(-4, -1 - i % 2); c.lineTo(0, -3.500); c.lineTo(4, -0.5); c.lineTo(1.5, 3); c.lineTo(-3, 2.200); c.closePath(); c.fill(); })),
    streak: sprite(40, 2, (c) => { const g = c.createLinearGradient(-20, 0, 18, 0); g.addColorStop(0, rgba(sky.lit, 0)); g.addColorStop(0.8, rgba(sky.lit, 0.9)); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.beginPath(); c.moveTo(-20, 0); c.lineTo(16, -1.5); c.lineTo(20, 0); c.lineTo(16, 1.5); c.fill(); }),
    wave: sprite(200, 1.4, (c) => { const g = c.createRadialGradient(0, 0, 58, 0, 0, 98); g.addColorStop(0, rgba(sky.lit, 0)); g.addColorStop(0.72, rgba(sky.lit, 0.22)); g.addColorStop(0.9, '#ffffff'); g.addColorStop(0.94, rgba(sky.lit, 0.8)); g.addColorStop(1, rgba(sky.lit, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 98, 0, TAU); c.fill(); }),
    shield: sprite(92, S, (c) => {
      c.beginPath(); c.arc(0, 0, 41, 0, TAU); c.clip(); const g = c.createRadialGradient(0, 0, 18, 0, 0, 41); g.addColorStop(0, 'rgba(140,200,255,0)'); g.addColorStop(0.75, 'rgba(120,190,255,.16)'); g.addColorStop(1, 'rgba(190,230,255,.85)'); c.fillStyle = g; c.fillRect(-46, -46, 92, 92);
      c.strokeStyle = 'rgba(190,228,255,.34)'; c.lineWidth = 0.7; for (let q = -5; q <= 5; q++) for (let r = -5; r <= 5; r++) { const x = q * 12, y = (r + (q % 2 ? 0.5 : 0)) * 13.8; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(x + Math.cos((i * TAU) / 6) * 7.2, y + Math.sin((i * TAU) / 6) * 7.2); c.stroke(); }
    }),
  };
}
const cell = (c, sh, f, cols, size, x, y, z) => { const p = sh.px, d = size * z; c.drawImage(sh, (f % cols) * p, Math.floor(f / cols) * p, p, p, x - d / 2, y - d / 2, d, d); };
export const drawRock = (c, kit, id, t, x, y, z = 1) => { const n = Math.floor(t * (5 + (id % 4) * 1.6) + id * 7) % ROCK.frames; cell(c, kit.rocks[id % 4], id % 2 ? n : ROCK.frames - 1 - n, ROCK.cols, ROCK.size, x, y, z); };
// Sol en capas: halo, dos coronas a contragiro, disco con remolinos y brillo fijo.
export function drawSun(c, k, t, z = 1, calm = false) {
  const put = (s, a, q = 1) => { const d = s.size * z * q; c.save(); c.rotate(a); c.drawImage(s, -d / 2, -d / 2, d, d); c.restore(); };
  put(k.halo, 0); put(k.back, t * 0.22, 1 + 0.05 * Math.sin(t * 2.3)); if (!calm) put(k.front, -t * 0.34, 1 + 0.04 * Math.sin(t * 3.1 + 1)); put(k.disc, t * 0.12); put(k.shine, 0);
}
