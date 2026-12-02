'use strict';

// Skins: motor de dibujo. Contrato: window.Skins = { list, current, name, set(name) }
(function () {
  const PAL = [null, '#4dd0e1', '#ffd54f', '#ba68c8', '#81c784', '#e57373', '#90caf9', '#ffb74d', '#9e9e9e'];

  function retro(ctx, x, y, i, s, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = retroSkin.colors[i];
    ctx.fillRect(x * s + 1, y * s + 1, s - 2, s - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x * s + 1, y * s + 1, s - 2, 4);
    ctx.globalAlpha = 1;
  }

  function neon(ctx, x, y, i, s, alpha) {
    const c = neonSkin.colors[i];
    const px = x * s + 2, py = y * s + 2, w = s - 4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = c;
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(px, py, w, w);
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, py + 1, w - 2, w - 2);
    ctx.shadowBlur = 0;
    ctx.fillStyle = c;
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillRect(px + 4, py + 4, w - 8, w - 8);
    ctx.restore();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else {
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  function pastel(ctx, x, y, i, s, alpha) {
    const px = x * s + 2, py = y * s + 2, w = s - 4;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pastelSkin.colors[i];
    rrect(ctx, px, py, w, w, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    rrect(ctx, px + 4, py + 3, w - 8, 5, 2.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,110,0.35)';
    ctx.lineWidth = 1.5;
    rrect(ctx, px, py, w, w, 8);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function pixel(ctx, x, y, i, s, alpha) {
    const px = x * s, py = y * s;
    const n = 6, u = s / n;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pixelSkin.colors[i];
    ctx.fillRect(px, py, s, s);
    // patron: pixeles claros arriba/izquierda, oscuros abajo/derecha, damero interior
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(px, py, s, u);
    ctx.fillRect(px, py, u, s);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(px, py + s - u, s, u);
    ctx.fillRect(px + s - u, py, u, s);
    for (let r = 1; r < n - 1; r++)
      for (let c = 1; c < n - 1; c++) {
        if ((r + c) % 2) continue;
        ctx.fillStyle = (r + c) % 4 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)';
        ctx.fillRect(px + c * u, py + r * u, u, u);
      }
    ctx.fillStyle = '#000';
    ctx.globalAlpha = alpha * 0.8;
    ctx.fillRect(px, py, s, 1);
    ctx.fillRect(px, py + s - 1, s, 1);
    ctx.fillRect(px, py, 1, s);
    ctx.fillRect(px + s - 1, py, 1, s);
    ctx.globalAlpha = 1;
  }

  function wrap(fn) {
    return function (ctx, x, y, i, s, alpha) {
      if (!i) return;
      fn(ctx, x, y, i, s, alpha == null ? 1 : alpha);
    };
  }

  const retroSkin = { name: 'retro', label: 'Retro', colors: PAL, drawBlock: wrap(retro), background: null, gridColor: null };
  const neonSkin = {
    name: 'neon', label: 'Neon',
    colors: [null, '#00f0ff', '#ffee00', '#d500f9', '#39ff14', '#ff1744', '#2979ff', '#ff9100', '#c0c0c0'],
    drawBlock: wrap(neon),
    background(ctx, w, h) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); },
    gridColor: 'rgba(0,240,255,0.12)',
  };
  const pastelSkin = {
    name: 'pastel', label: 'Pastel',
    colors: [null, '#a8e6ef', '#fff1a8', '#d9b8f0', '#b8e8c0', '#f5b5b5', '#b5d3f5', '#fbd0a3', '#cfd3d8'],
    drawBlock: wrap(pastel), background: null, gridColor: null,
  };
  const pixelSkin = {
    name: 'pixel', label: 'Pixel art',
    colors: [null, '#29b6f6', '#fbc02d', '#8e24aa', '#43a047', '#e53935', '#3949ab', '#fb8c00', '#757575'],
    drawBlock: wrap(pixel), background: null, gridColor: null,
  };

  const all = { retro: retroSkin, neon: neonSkin, pastel: pastelSkin, pixel: pixelSkin };

  const Skins = {
    list: ['retro', 'neon', 'pastel', 'pixel'],
    current: retroSkin,
    name: 'retro',
    set(name) {
      if (!all[name]) return false;
      Skins.current = all[name];
      Skins.name = name;
      window.dispatchEvent(new CustomEvent('skinchange', { detail: { name } }));
      return true;
    },
  };
  window.Skins = Skins;

  let saved = null;
  try { saved = localStorage.getItem('tetris-skin'); } catch (e) { /* ignore */ }
  if (saved && all[saved]) { Skins.current = all[saved]; Skins.name = saved; }
})();
