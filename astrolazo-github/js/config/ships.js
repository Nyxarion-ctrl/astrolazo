// Naves: solo cambian el aspecto, así todos los récords son comparables. El dibujo está en render/shipart.js
export const SHIPS = [
  { id: 'needle', price: 0, hull: '#c9d3e4', dark: '#46536e', trim: '#2f6fd0', glow: '#6fe8ff' },
  { id: 'kite', price: 60, hull: '#e2b27a', dark: '#7a3f22', trim: '#f4e3c4', glow: '#ffc65c' },
  { id: 'manta', price: 150, hull: '#5f86d8', dark: '#1d2b66', trim: '#a9ccff', glow: '#7dfbff' },
  { id: 'compass', price: 300, hull: '#b9c2c8', dark: '#3e4a50', trim: '#c2402f', glow: '#ff7a5c' },
  { id: 'lantern', price: 600, hull: '#8d6fd6', dark: '#33205f', trim: '#e0cfff', glow: '#ffe27a' },
  { id: 'astrolabe', price: 1000, hull: '#e6bd62', dark: '#6d4a16', trim: '#fff0c0', glow: '#8ff5ff' },
];
export const shipOf = (id) => SHIPS.find((s) => s.id === id) || SHIPS[0];
