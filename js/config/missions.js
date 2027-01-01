// Plantillas de misión. `run`: hay que lograrlo en una sola partida; si no, se acumula.
// La meta sube cada vez que completas una del mismo tipo: goal(nivel).
const step = (base, add) => (n) => base + add * n;
export const MISSIONS = {
  kills:  { goal: step(15, 15), pay: step(20, 5) },
  closes: { goal: step(8, 6), pay: step(20, 5) },
  big:    { run: true, goal: step(3, 1), pay: step(20, 10) },
  score:  { run: true, goal: (n) => [100, 250, 500, 800, 1200, 1800, 2500][n] ?? 2500 + (n - 6) * 1000, pay: step(20, 10) },
  chain:  { run: true, goal: (n) => Math.min(7, 4 + n), pay: step(20, 8) },
  time:   { run: true, goal: step(40, 15), pay: step(20, 8) },
  hunter: { goal: step(6, 6), pay: step(25, 5) },
  cutter: { goal: step(3, 3), pay: step(25, 8) },
};
export const MISSION_ORDER = ['kills', 'big', 'closes', 'score', 'hunter', 'chain', 'time', 'cutter'];
