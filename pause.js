'use strict';

// Menú de pausa: overlay propio (#pause-menu). Usa togglePause/init/paused de game.js (se resuelven en tiempo de ejecución).
window.PauseMenu = (function () {
  const BLOCK_MS = 150;
  const menu = document.getElementById('pause-menu');
  const resumeBtn = document.getElementById('pause-resume');
  const restartBtn = document.getElementById('pause-restart');
  let opened = false;
  let blockUntil = 0;

  function isOpen() { return opened; }
  function isBlocked() { return opened || performance.now() < blockUntil; }

  function open() {
    if (opened) return;
    opened = true;
    menu.classList.remove('hidden');
    resumeBtn.focus();
    if (typeof paused !== 'undefined' && !paused) togglePause();
  }

  function hide() {
    opened = false;
    menu.classList.add('hidden');
    blockUntil = performance.now() + BLOCK_MS;
    if (document.activeElement && menu.contains(document.activeElement)) document.activeElement.blur();
  }

  function close() {
    if (!opened) return;
    hide();
    if (typeof paused !== 'undefined' && paused) togglePause();
  }

  function restart() {
    hide();
    init();
  }

  resumeBtn.addEventListener('click', close);
  restartBtn.addEventListener('click', restart);

  // Con el menú abierto, Espacio no debe activar el botón enfocado.
  document.addEventListener('keydown', e => {
    if (opened && e.code === 'Space') e.preventDefault();
  });

  return { open, close, isOpen, isBlocked };
})();
