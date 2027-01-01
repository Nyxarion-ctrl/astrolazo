// Ruido de valor: da forma a nubes, mundos y manchas.
const T = new Float32Array(512), P = new Uint8Array(512);
{ let s = 1337; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 256; i++) { P[i] = i; T[i] = T[i + 256] = r(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = P[i]; P[i] = P[j]; P[j] = t; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i]; }
export function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), X = xi & 255, Y = yi & 255, Z = zi & 255;
  let u = x - xi, v = y - yi, w = z - zi; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
  const A = P[X] + Y, B = P[(X + 1) & 255] + Y, a0 = P[A & 255] + Z, a1 = P[(A + 1) & 255] + Z, b0 = P[B & 255] + Z, b1 = P[(B + 1) & 255] + Z;
  const k = (p, q) => T[p] + (T[q] - T[p]) * u, l = k(a0, b0), m = k(a1, b1), n = k(a0 + 1, b0 + 1), o = k(a1 + 1, b1 + 1), e = l + (m - l) * v, f = n + (o - n) * v;
  return e + (f - e) * w;
}
export function fbm(x, y, z, oct) { let s = 0, a = 0.5, t = 0; for (let i = 0; i < oct; i++) { s += noise(x, y, z) * a; t += a; a *= 0.5; x = x * 2.03 + 11.3; y = y * 2.03 + 5.7; z = z * 2.03 + 7.1; } return s / t; }
export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Escalona un valor en `n` tonos con borde suave: el acabado de ilustración.
export const tones = (v, n, soft = 0.12) => { const q = Math.max(0, Math.min(0.9999, v)) * n, i = Math.floor(q); return (i + smooth(0.5 - soft, 0.5 + soft, q - i)) / n; };
