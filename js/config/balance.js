// Todos los números que definen cómo se siente el juego. Distancias en unidades de
// mundo, tiempos en segundos, velocidades en unidades por segundo.
export const B = {
  step: 1 / 120,            // paso fijo de simulación
  world: {
    area: 921600,           // superficie del campo (igual en vertical y horizontal)
    touchArea: 560000,      // campo más chico en pantallas pequeñas: todo se ve más grande
    starGap: 175,           // distancia mínima entre estrellas
    edge: 95,               // margen de las estrellas al borde
    areaPerStar: 88000,     // una estrella por cada tanto de superficie
  },
  ship: {
    r: 10,
    speed: 270, speedMax: 430, speedRamp: 1.35, // empieza en 1,7 s por vuelta y llega al máximo a los 2 min
    hook: 165,              // alcance del enganche
    orbit: 72,              // radio de giro
    ease: 9,                // qué tan rápido se ajusta al radio de giro
    lives: 3, invuln: 2.1, startShield: 3.5,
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
    titan:  { r: 30, speed: 30, need: 5, worth: 6 }, // estrellas que hacen falta y enemigos que vale
  },
  // Mezcla de enemigos por fase (desde qué segundo). Cada fase cambia rocas por amenazas.
  phases: [
    { at: 0,   hunter: 0.35, cutter: 0.12, cutters: 2 },
    { at: 45,  hunter: 0.38, cutter: 0.16, cutters: 3 },
    { at: 90,  hunter: 0.42, cutter: 0.2,  cutters: 3 },
    { at: 135, hunter: 0.46, cutter: 0.23, cutters: 4 },
    { at: 180, hunter: 0.5,  cutter: 0.26, cutters: 4 },
  ],
  rockLife: 30,             // una roca que nadie atrapa se marcha tras estos segundos
  // Arranque suave: velocidad y ritmo suben hasta lo normal. En campo chico, desde más abajo
  warm: { time: 35, pc: 0.88, small: 0.68 },
  // Pasados los 3 minutos no hay más enemigos, pero sí más rápidos y eventos mayores, sin tope fijo
  late: { from: 180, pace: 0.17, doubling: 60, everyMin: 23 },
  // Primeras partidas: enemigos más espaciados y los peligrosos llegan después
  ease: { runs: 4, every: 1.55, delay: 14, k: 0.8 },
  director: { opening: 4, first: 30, every: 33, rain: 11, rainSpeed: 2.7, rainGap: 0.28, swarm: 7, calm: 7, calmSpeed: 0.5, titanFirst: 72, titanEvery: 65 },
  special: { afterRuns: 3, from: 16, chance: 0.34, max: 2, freeze: 2.6, fuse: 3, blast: 175, hurt: 100 },
  heal: 5,                  // atrapar tantos de una vez devuelve una vida
  score: { base: 10 },      // puntos = base × atrapados²
  revive: { cost: 40 },     // luz para continuar una partida (una vez)
  daily: { bonus: 25, streak: 5, streakMax: 7 }, // luz del primer intento del día y extra por racha
};
