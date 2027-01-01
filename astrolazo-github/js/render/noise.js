// Ruido de valor en 3D y mapas esféricos: la base de rocas, soles, planetas y nebulosas.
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

// Textura esférica: se calcula una vez y se consulta por dirección en cada cuadro de giro.
export function sphereMap(w, h, f) {
  const m = new Float32Array(w * h);
  for (let j = 0; j < h; j++) { const la = ((j + 0.5) / h - 0.5) * Math.PI, c = Math.cos(la), y = Math.sin(la); for (let i = 0; i < w; i++) { const lo = (i / w) * 2 * Math.PI; m[j * w + i] = f(Math.cos(lo) * c, y, Math.sin(lo) * c); } }
  return (x, y, z) => {
    let u = (Math.atan2(z, x) / (2 * Math.PI)) * w, v = (Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI + 0.5) * h - 0.5; if (u < 0) u += w; if (v < 0) v = 0; if (v > h - 1.001) v = h - 1.001;
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, i0 = i % w, i1 = (i + 1) % w, p = j * w, q = p + w;
    return (m[p + i0] * (1 - a) + m[p + i1] * a) * (1 - b) + (m[q + i0] * (1 - a) + m[q + i1] * a) * b;
  };
}
