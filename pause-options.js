'use strict';
(function () {
  const KEY = 'tetris-start-level';
  const MIN = 1, MAX = 15;

  function getStartLevel() {
    let v = 1;
    try { v = parseInt(localStorage.getItem(KEY), 10); } catch (e) { /* ignore */ }
    return Number.isFinite(v) ? Math.min(MAX, Math.max(MIN, v)) : 1;
  }
  window.getStartLevel = getStartLevel;

  const overlay = document.getElementById('overlay');
  if (!overlay) return;
  const title = document.getElementById('overlay-title');

  let box = document.getElementById('pause-options');
  const standalone = !box;
  if (standalone) {
    box = document.createElement('div');
    box.id = 'pause-options';
    overlay.querySelector('.overlay-box').appendChild(box);
  }

  const levelRow = document.createElement('label');
  levelRow.className = 'po-row';
  levelRow.textContent = 'Nivel inicial ';
  const select = document.createElement('select');
  select.id = 'start-level';
  for (let i = MIN; i <= MAX; i++) {
    const o = document.createElement('option');
    o.value = i; o.textContent = i;
    select.appendChild(o);
  }
  select.value = getStartLevel();
  const hint = document.createElement('small');
  hint.className = 'po-hint';
  select.addEventListener('change', () => {
    try { localStorage.setItem(KEY, select.value); } catch (e) { /* ignore */ }
    hint.textContent = 'Se aplica en la próxima partida';
  });
  select.addEventListener('keydown', e => e.stopPropagation());
  levelRow.appendChild(select);

  const btn = document.createElement('button');
  btn.id = 'controls-btn';
  btn.type = 'button';
  btn.textContent = 'Ver controles';
  const panel = document.createElement('ul');
  panel.id = 'controls-panel';
  panel.hidden = true;
  [['← →', 'mover'], ['↑ / X', 'rotar'], ['↓', 'bajar'], ['Space', 'caída'], ['P / Esc', 'pausa']]
    .forEach(([k, d]) => {
      const li = document.createElement('li');
      const kbd = document.createElement('kbd');
      kbd.textContent = k;
      li.append(kbd, ' ' + d);
      panel.appendChild(li);
    });
  btn.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    btn.blur();
  });

  box.append(levelRow, hint, btn, panel);

  function sync() {
    const show = !overlay.classList.contains('hidden') && title.textContent === 'PAUSA';
    box.style.display = show ? '' : 'none';
    if (show) { select.value = getStartLevel(); hint.textContent = ''; }
  }
  if (standalone) {
    new MutationObserver(sync).observe(overlay, { attributes: true, childList: true, subtree: true, characterData: true });
    sync();
  }
})();
