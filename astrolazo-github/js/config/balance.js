// Todos los números que definen cómo se siente el juego. Distancias en unidades de
// mundo, tiempos en segundos, velocidades en unidades por segundo.
export const B = {
  step: 1 / 120,            // paso fijo de simulación
  world: {
    area: 921600,           // superficie del campo (igual en vertical y horizontal)
    touchArea: 560000,      // campo más chico en pantallas pequeñas: todo se ve más grande
    starGap: 175,           // distancia mínima entre estrellas
    edge: 95,              // margen de las estrellas al borde
    areaPerStar: 88000,     // una estrella por cada tanto de superficie
  },
  ship: {
    r: 10,
    speed: 330, speedMax: 430, speedRamp: 1.0, // sube 1 unidad por segundo de partida
    hook: 165,              // alcance del enganche
    orbit: 72,              // radio de giro
    ease: 9,                // qué tan rápido se ajusta al radio de giro
    lives: 3, invuln: 1.8,
  },
  star: { r: 13, relight: 0.7 },
  enemy: {
    warn: 1.1,              // aviso en el borde antes de entrar (no daña)
    spawnClear: 230,        // nunca aparece más cerca de la nave que esto
    first: 1.2, every: 1.75, everyMin: 0.6, everyRamp: 0.008,
    cap: 11, capMax: 28, capRamp: 0.1,
    warnClear: 135,         // no se activa con la nave más cerca que esto
    push: 230, pushV: 260,  // onda al cerrar una figura con capturas: aparta lo que quedó cerca
    hitScale: 0.78,         // zona de golpe más chica que el dibujo
    drift:  { r: 13, speed: 42 },
    hunter: { r: 12, speed: 52, speedMax: 92, speedRamp: 0.25, from: 12 },
    cutter: { r: 11, speed: 88, from: 22, gnaw: 1.3 },
  },
  score: { base: 10 },      // puntos = base × atrapados²
  revive: { cost: 40 },     // luz para continuar una partida (una vez)
  daily: { bonus: 25, streak: 5, streakMax: 7 }, // luz del primer intento del día y extra por racha
};
