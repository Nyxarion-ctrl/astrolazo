export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// Matiz (0-360) y pureza (0-1) de un color.
export function hue(h) { const [r, g, b] = rgb(h), M = Math.max(r, g, b), d = M - Math.min(r, g, b); if (!d) return [0, 0]; const q = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [q * 60, d / M]; }
export const rgba = (h, a) => `rgba(${rgb(h).join(',')},${a})`;
export function mix(a, b, k) { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
