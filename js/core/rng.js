// Azar con semilla guardada DENTRO del estado: misma semilla y mismos toques, misma
// partida. Permite clonar partidas en las pruebas y, más adelante, el reto diario.
export function rand(g) {
  g.seed = (g.seed + 0x6d2b79f5) | 0;
  const s = g.seed;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const range = (g, a, b) => a + (b - a) * rand(g);
