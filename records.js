'use strict';

// API global de records y estadísticas (localStorage, prefijo tetris-)
window.Records = (function () {
  const KEY_RECORDS = 'tetris-records';
  const KEY_COMBO = 'tetris-best-combo';
  const KEY_LINES = 'tetris-best-lines';
  const MAX = 5;
  let combo = 0; // líneas acumuladas en piezas consecutivas con limpieza

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { /* ignorar */ }
  }
  function readInt(key) {
    const n = parseInt(read(key), 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function load() {
    let data;
    try { data = JSON.parse(read(KEY_RECORDS)); } catch (e) { data = null; }
    if (!Array.isArray(data)) return [];
    return data
      .filter(r => r && typeof r === 'object' && Number.isFinite(Number(r.score)))
      .map(r => ({
        name: String(r.name == null ? '' : r.name),
        score: Number(r.score),
        date: r.date
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX);
  }

  function get() { return load(); }

  function qualifies(score) {
    score = Number(score);
    if (!Number.isFinite(score) || score <= 0) return false;
    const list = load();
    return list.length < MAX || score > list[list.length - 1].score;
  }

  function add(name, score) {
    score = Number(score);
    if (!qualifies(score)) return -1;
    const list = load();
    const entry = {
      name: String(name == null ? '' : name).trim().slice(0, 12) || 'AAA',
      score: score,
      date: new Date().toISOString()
    };
    // empates: la entrada nueva va después de las existentes con igual puntaje
    let idx = list.findIndex(r => r.score < score);
    if (idx === -1) idx = list.length;
    list.splice(idx, 0, entry);
    list.length = Math.min(list.length, MAX);
    write(KEY_RECORDS, JSON.stringify(list));
    return idx;
  }

  function stats() {
    return { bestCombo: readInt(KEY_COMBO), maxLines: readInt(KEY_LINES) };
  }

  function reset() {
    try {
      localStorage.removeItem(KEY_RECORDS);
      localStorage.removeItem(KEY_COMBO);
      localStorage.removeItem(KEY_LINES);
    } catch (e) { /* ignorar */ }
    combo = 0;
  }

  function saveBestCombo() {
    if (combo > readInt(KEY_COMBO)) write(KEY_COMBO, String(combo));
  }

  function onLinesCleared(cleared) {
    if (cleared > 0) {
      combo += cleared;
      saveBestCombo();
    } else {
      combo = 0;
    }
  }

  function onGameOver(lines) {
    lines = Number(lines);
    if (Number.isFinite(lines) && lines > readInt(KEY_LINES)) write(KEY_LINES, String(lines));
    saveBestCombo();
  }

  function resetCombo() { combo = 0; }

  return { get, qualifies, add, reset, stats, onLinesCleared, onGameOver, resetCombo };
})();
