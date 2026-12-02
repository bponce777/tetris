'use strict';
// Records UI: panel de inicio, tabla en game over y formulario de nombre.
(function () {
  // Stub con localStorage, solo si la unidad de datos no está presente.
  const R = window.Records || (function () {
    const KEY = 'tetris-records', SKEY = 'tetris-record-stats';
    const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
    const get = () => load(KEY, []);
    return {
      get,
      qualifies(s) { const l = get(); return s > 0 && (l.length < 5 || s > l[l.length - 1].score); },
      add(name, s) {
        const l = get();
        const e = { name, score: s, date: new Date().toISOString() };
        l.push(e);
        l.sort((a, b) => b.score - a.score);
        l.length = Math.min(l.length, 5);
        localStorage.setItem(KEY, JSON.stringify(l));
        return l.indexOf(e);
      },
      reset() { localStorage.removeItem(KEY); localStorage.removeItem(SKEY); },
      stats() { return Object.assign({ bestCombo: 0, maxLines: 0 }, load(SKEY, {})); }
    };
  })();

  const panel = document.getElementById('records-panel');
  const box = document.getElementById('records-gameover');

  function buildTable(hl) {
    const list = R.get();
    const st = R.stats() || {};
    const wrap = document.createElement('div');
    const table = document.createElement('table');
    table.className = 'rec-table';
    for (let i = 0; i < 5; i++) {
      const e = list[i];
      const tr = document.createElement('tr');
      if (i === hl) tr.className = 'rec-hl';
      const cells = e
        ? [i + 1, e.name, Number(e.score).toLocaleString(), e.date ? new Date(e.date).toLocaleDateString('es') : '']
        : [i + 1, '-', '-', ''];
      cells.forEach(v => { const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); });
      table.appendChild(tr);
    }
    const p = document.createElement('p');
    p.className = 'rec-stats';
    p.textContent = `Mejor combo: ${st.bestCombo || 0} · Líneas máx: ${st.maxLines || 0}`;
    wrap.appendChild(table);
    wrap.appendChild(p);
    return wrap;
  }

  function resetButton(after) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rec-reset';
    b.textContent = 'Resetear records';
    b.addEventListener('click', () => {
      b.blur();
      if (!confirm('¿Borrar todos los records?')) return;
      R.reset();
      after();
    });
    return b;
  }

  function renderPanel() {
    if (!panel) return;
    panel.innerHTML = '<span class="label">RECORDS</span>';
    panel.appendChild(buildTable(-1));
    panel.appendChild(resetButton(renderPanel));
  }

  function renderGameOver(hl) {
    box.innerHTML = '';
    box.appendChild(buildTable(hl));
    box.appendChild(resetButton(() => renderGameOver(-1)));
    box.classList.remove('hidden');
    renderPanel();
  }

  function showGameOver(score) {
    if (!box) return;
    if (!R.qualifies(score)) { renderGameOver(-1); return; }
    box.innerHTML = '';
    const form = document.createElement('form');
    form.className = 'rec-form';
    form.innerHTML = '<label>¡Nuevo record! Tu nombre:</label>' +
      '<input type="text" maxlength="12" autocomplete="off" />' +
      '<button type="submit">Guardar</button>';
    const input = form.querySelector('input');
    // las teclas del campo no deben llegar a los atajos del juego
    ['keydown', 'keyup', 'keypress'].forEach(t =>
      input.addEventListener(t, e => e.stopPropagation()));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = input.value.trim() || 'ANON';
      renderGameOver(R.add(name, score));
    });
    box.appendChild(form);
    box.classList.remove('hidden');
    setTimeout(() => input.focus(), 0);
  }

  function refresh() {
    if (box) { box.classList.add('hidden'); box.innerHTML = ''; }
    renderPanel();
  }

  window.RecordsUI = { showGameOver, refresh };
  refresh();
})();
