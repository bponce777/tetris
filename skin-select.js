'use strict';
(function () {
  const KEY = 'tetris-skin';
  const DEFAULT = 'retro';
  const LABELS = { retro: 'Retro', neon: 'Neon', pastel: 'Pastel', pixel: 'Pixel art' };

  // Stub minimo si la unidad de skins (Skins) aun no esta mergeada
  if (!window.Skins) {
    window.Skins = {
      list: Object.keys(LABELS),
      current: null,
      name: DEFAULT,
      set(name) {
        if (!this.list.includes(name)) return;
        this.name = name;
        try { localStorage.setItem(KEY, name); } catch (e) { /* ignore */ }
      },
    };
  }

  const select = document.getElementById('skin-select');
  if (!select) return;

  const list = Array.isArray(window.Skins.list) && window.Skins.list.length
    ? window.Skins.list.map(s => (typeof s === 'string' ? s : s.name || s.id))
    : Object.keys(LABELS);

  list.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = LABELS[name] || name;
    select.appendChild(opt);
  });

  function applyBodyClass(name) {
    Array.from(document.body.classList)
      .filter(c => c.indexOf('skin-') === 0)
      .forEach(c => document.body.classList.remove(c));
    document.body.classList.add('skin-' + name);
  }

  function redraw() {
    try {
      if (typeof current !== 'undefined' && current && typeof draw === 'function') draw();
      if (typeof next !== 'undefined' && next && typeof drawNext === 'function') drawNext();
    } catch (e) { /* el juego aun no inicia */ }
  }

  function apply(name, persist) {
    if (!list.includes(name)) name = DEFAULT;
    window.Skins.set(name);
    select.value = name;
    applyBodyClass(name);
    if (persist) {
      try { localStorage.setItem(KEY, name); } catch (e) { /* ignore */ }
    }
    redraw();
  }

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
  apply(saved || DEFAULT, false);

  select.addEventListener('change', () => {
    apply(select.value, true);
    select.blur(); // evita que las flechas del teclado cambien el skin durante el juego
  });
})();
