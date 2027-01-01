// Un solo botón: dedo, ratón o teclado. Perder el foco cuenta como soltar.
export function initInput(el, { down, up }) {
  let id = null, key = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault(); id = e.pointerId; key = false; // el último dedo manda: uno perdido nunca bloquea
    try { el.setPointerCapture(id); } catch { /* puntero sintético */ }
    down();
  });
  const end = (e) => { if (e.pointerId === id) { id = null; up(); } };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  const isKey = (e) => e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp';
  addEventListener('keydown', (e) => {
    if (!isKey(e) || e.target.closest?.('button,input')) return;
    e.preventDefault(); if (e.repeat || key) return; key = true; id = null; down();
  });
  addEventListener('keyup', (e) => { if (isKey(e) && key) { key = false; up(); } });
  const drop = () => { if (id !== null || key) { id = null; key = false; up(); } };
  addEventListener('blur', drop);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  return { drop };
}
