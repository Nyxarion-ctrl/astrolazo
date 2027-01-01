// Cielos: escenarios de espacio profundo. neb: gas en emisión, gas en reflexión y núcleo.
// `world` elige el astro del fondo; `band` cuánta Vía Láctea se ve.
export const SKIES = [
  { id: 'night', price: 0, bg: ['#03050c', '#070b18'], neb: ['#2c4f9e', '#7a4a9a', '#d8c3a0'], band: 1, world: 'ringed',
    lit: '#ffcb6b', ink: '#f1f4ff', dim: '#a9b4d0', panel: '#141c33', drift: '#8a8f9c', hunter: '#ff8a3c', cutter: '#ff4766' },
  { id: 'aurora', price: 80, bg: ['#020a0d', '#051519'], neb: ['#12806f', '#2a5fa8', '#a9e8c8'], band: 0.35, world: 'ice',
    lit: '#a8ff8f', ink: '#ecfff9', dim: '#93b9b2', panel: '#0f2a2e', drift: '#7d9a9c', hunter: '#ffa53a', cutter: '#ff5288' },
  { id: 'dusk', price: 200, bg: ['#0d0408', '#1a0810'], neb: ['#b23a48', '#6a3a94', '#ffb98a'], band: 0.3, world: 'lava',
    lit: '#ffd98a', ink: '#fff2ec', dim: '#cfa6a8', panel: '#33161f', drift: '#a08a90', hunter: '#5fe0e8', cutter: '#ff4040' },
  { id: 'paper', price: 400, bg: ['#04060d', '#0a0f1c'], neb: ['#3f5f8f', '#8a7a5c', '#ffe9c4'], band: 0, world: 'cluster',
    lit: '#8fd8ff', ink: '#f4f8ff', dim: '#a8b5c8', panel: '#17202f', drift: '#a09684', hunter: '#ffb03a', cutter: '#ff4f9a' },
  { id: 'eclipse', price: 700, bg: ['#020202', '#060505'], neb: ['#6b2c14', '#3a2620', '#ffb072'], band: 0.2, world: 'hole',
    lit: '#ff7a45', ink: '#ffffff', dim: '#b3aaa6', panel: '#1f1a18', drift: '#8b8580', hunter: '#ffd84d', cutter: '#d24bff' },
];
export const skyOf = (id) => SKIES.find((s) => s.id === id) || SKIES[0];
