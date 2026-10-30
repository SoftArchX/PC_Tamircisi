/* sprites.js : kod ile çizilen piksel karakterler, kedi ve zemin karoları */
'use strict';

(function () {
  let cx = null;
  const r = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
  const OUT = '#1c1424';

  /* --------------------------------------------------------- karakter --- */
  /* 16x24 kutu. dir: down|up|left|right — frame: 0 dur, 1-2 yürü
     pal: {shirt, pants, hair, skin, shoe}  o: {cap, apron, beard, tie} */
  G.drawChar = function (ctx, x, y, pal, dir, frame, o) {
    cx = ctx; o = o || {};
    x = Math.round(x); y = Math.round(y);
    const skin = pal.skin, hair = pal.hair, shirt = pal.shirt, pants = pal.pants, shoe = pal.shoe || '#2a1c1a';
    const sw = frame === 1 ? 1 : (frame === 2 ? -1 : 0);
    const shirtD = G.shade(shirt, -0.25), skinD = G.shade(skin, -0.15);

    r('rgba(0,0,0,.26)', x + 3, y + 21, 10, 3);

    if (dir === 'left' || dir === 'right') {
      const f = dir === 'right' ? 1 : -1;
      const l1 = sw * f, l2 = -sw * f;
      // bacaklar
      r(G.shade(pants, -0.2), x + 7 + l2, y + 16, 3, 5);
      r(pants, x + 6 + l1, y + 16, 3, 5);
      r(shoe, x + 6 + l1 + (f > 0 ? 0 : -1), y + 20, 4, 2);
      r(shoe, x + 7 + l2 + (f > 0 ? 0 : -1), y + 20, 4, 2);
      // gövde
      r(shirt, x + 4, y + 9, 8, 8);
      r(shirtD, x + 4, y + 15, 8, 2);
      if (o.apron) { r(o.apron, x + (f > 0 ? 7 : 4), y + 11, 5, 6); r(G.shade(o.apron, -0.25), x + (f > 0 ? 9 : 5), y + 13, 2, 2); }
      // kol
      const ax = x + 6 + (-sw * f);
      r(shirtD, ax, y + 10, 3, 6); r(skin, ax, y + 15, 3, 2);
      // kafa
      r(skin, x + 4, y + 1, 8, 8);
      r(skinD, x + 4, y + 8, 8, 1);
      r(hair, x + 3, y, 9, 3);
      r(hair, f > 0 ? x + 3 : x + 9, y + 3, 3, 4);
      r(OUT, f > 0 ? x + 9 : x + 6, y + 5, 1, 2);
      if (o.beard) r(hair, f > 0 ? x + 6 : x + 4, y + 7, 5, 2);
      if (o.cap) { r(o.cap, x + 3, y - 1, 9, 3); r(G.shade(o.cap, -0.3), f > 0 ? x + 11 : x + 1, y + 2, 3, 1); }
    } else if (dir === 'up') {
      r(pants, x + 4, y + 16, 3, 5 - (sw === 1 ? 1 : 0));
      r(pants, x + 9, y + 16, 3, 5 - (sw === -1 ? 1 : 0));
      r(shoe, x + 4, y + 20 - (sw === 1 ? 1 : 0), 3, 2);
      r(shoe, x + 9, y + 20 - (sw === -1 ? 1 : 0), 3, 2);
      r(shirt, x + 3, y + 9, 10, 8);
      r(shirtD, x + 3, y + 15, 10, 2);
      if (o.apron) { r(o.apron, x + 5, y + 12, 6, 1); }
      r(shirtD, x + 1, y + 10 + (sw === -1 ? -1 : 0), 2, 6); r(skin, x + 1, y + 15 + (sw === -1 ? -1 : 0), 2, 2);
      r(shirtD, x + 13, y + 10 + (sw === 1 ? -1 : 0), 2, 6); r(skin, x + 13, y + 15 + (sw === 1 ? -1 : 0), 2, 2);
      r(skin, x + 4, y + 1, 8, 8);
      r(hair, x + 3, y, 10, 8);
      r(skin, x + 6, y + 8, 4, 1);
      if (o.cap) r(o.cap, x + 3, y - 1, 10, 4);
    } else {
      r(pants, x + 4, y + 16, 3, 5 - (sw === 1 ? 1 : 0));
      r(pants, x + 9, y + 16, 3, 5 - (sw === -1 ? 1 : 0));
      r(shoe, x + 4, y + 20 - (sw === 1 ? 1 : 0), 3, 2);
      r(shoe, x + 9, y + 20 - (sw === -1 ? 1 : 0), 3, 2);
      r(shirt, x + 3, y + 9, 10, 8);
      r(shirtD, x + 3, y + 15, 10, 2);
      if (o.apron) { r(o.apron, x + 4, y + 11, 8, 6); r(G.shade(o.apron, -0.25), x + 5, y + 13, 3, 2); }
      if (o.tie) r(o.tie, x + 7, y + 9, 2, 5);
      r(shirtD, x + 1, y + 10 + (sw === 1 ? -1 : 0), 2, 6); r(skin, x + 1, y + 15 + (sw === 1 ? -1 : 0), 2, 2);
      r(shirtD, x + 13, y + 10 + (sw === -1 ? -1 : 0), 2, 6); r(skin, x + 13, y + 15 + (sw === -1 ? -1 : 0), 2, 2);
      r(skin, x + 4, y + 1, 8, 8);
      r(skinD, x + 4, y + 8, 8, 1);
      r(hair, x + 4, y, 8, 3);
      r(hair, x + 3, y + 2, 1, 4); r(hair, x + 12, y + 2, 1, 4);
      r(OUT, x + 6, y + 5, 1, 2); r(OUT, x + 9, y + 5, 1, 2);
      r('rgba(255,120,120,.35)', x + 5, y + 7, 2, 1); r('rgba(255,120,120,.35)', x + 9, y + 7, 2, 1);
      if (o.beard) r(hair, x + 5, y + 7, 6, 2);
      if (o.cap) { r(o.cap, x + 3, y - 1, 10, 3); r(G.shade(o.cap, -0.3), x + 4, y + 2, 8, 1); }
    }
  };

  /* müşteri renk paletleri */
  G.PALS = [
    { shirt: '#c94f4f', pants: '#2b2540', hair: '#241a12', skin: '#f0c090' },
    { shirt: '#4f8fc9', pants: '#1c2438', hair: '#3a2a1a', skin: '#e8b083' },
    { shirt: '#c9a44f', pants: '#332b1c', hair: '#111111', skin: '#f2d0a8' },
    { shirt: '#7a4fc9', pants: '#241c38', hair: '#4a2f1a', skin: '#d9a878' },
    { shirt: '#4fc98d', pants: '#20301f', hair: '#1a1a1a', skin: '#f0c8a0' },
    { shirt: '#d8d2c0', pants: '#4a3f36', hair: '#8a8a8a', skin: '#e6b98e' },
    { shirt: '#e08a3a', pants: '#2a3348', hair: '#6a3a1a', skin: '#f4d2b0' }
  ];
  G.PLAYER_PAL = { shirt: '#3aa9b8', pants: '#26324f', hair: '#2a1c12', skin: '#f0c090', shoe: '#3a2418' };
  G.PLAYER_OPT = { cap: '#e05a3a', apron: '#4a4560' };

  /* ------------------------------------------------------------- kedi --- */
  G.drawCat = function (ctx, x, y, frame, dir, color) {
    cx = ctx; x = Math.round(x); y = Math.round(y);
    const c = color || '#d8893a', d = G.shade(c, -0.3), f = dir === 'left' ? -1 : 1;
    const ox = f > 0 ? 0 : 0;
    r('rgba(0,0,0,.25)', x + 1, y + 10, 13, 2);
    // gövde
    r(c, x + 2, y + 5, 10, 5); r(d, x + 2, y + 8, 10, 2);
    // bacaklar
    const s = frame === 1 ? 1 : 0;
    r(d, x + 3 + s, y + 9, 2, 2); r(d, x + 9 - s, y + 9, 2, 2);
    // kafa
    const hx = f > 0 ? x + 11 : x - 1;
    r(c, hx, y + 2, 5, 5);
    r(c, hx + (f > 0 ? 0 : 0), y + 1, 1, 2); r(c, hx + 4, y + 1, 1, 2);
    r(OUT, hx + (f > 0 ? 3 : 1), y + 4, 1, 1);
    // kuyruk
    const tx = f > 0 ? x : x + 11;
    const wag = frame === 1 ? -1 : 0;
    r(c, tx + (f > 0 ? -1 : 2), y + 3 + wag, 2, 5); r(d, tx + (f > 0 ? -1 : 2), y + 3 + wag, 2, 1);
    void ox;
  };

  /* ------------------------------------------------------ zemin karoları --- */
  /* theme: {wall, wallTrim} — iç mekân duvarları için */
  G.drawTile = function (ctx, ch, x, y, tx, ty, theme) {
    cx = ctx; theme = theme || {};
    const h = G.hash(tx, ty), h2 = G.hash(tx + 91, ty + 17);
    switch (ch) {
      case 'g': {
        const base = ['#5f9440', '#69a047', '#5a8b3c'][Math.floor(h * 3)];
        r(base, x, y, 16, 16);
        for (let i = 0; i < 4; i++) {
          const a = G.hash(tx * 5 + i, ty * 11 + i), b = G.hash(tx * 13 + i, ty * 3 + i);
          r(i % 2 ? '#86bb56' : '#467232', x + Math.floor(a * 14), y + Math.floor(b * 13), 1, 2);
        }
        if (h2 > 0.94) { const fx = x + Math.floor(h * 12) + 2, fy = y + Math.floor(h2 * 100) % 12 + 2; r(['#fff3b0', '#ff9db5', '#ffffff'][Math.floor(h * 3) % 3], fx, fy, 2, 2); r('#f2c14e', fx, fy, 1, 1); }
        break;
      }
      case 'p': {
        r(['#b48a55', '#ad834f', '#bb9260'][Math.floor(h * 3)], x, y, 16, 16);
        if (h > 0.5) r('#8f6a3e', x + Math.floor(h2 * 12), y + Math.floor(h * 12), 2, 1);
        if (h2 > 0.6) r('#cfae7e', x + Math.floor(h * 10) + 2, y + Math.floor(h2 * 10) + 2, 1, 1);
        break;
      }
      case 'c': case 'b': {
        r('#aaa18b', x, y, 16, 16);
        r('#8c8371', x, y + 7, 16, 1); r('#8c8371', x, y + 15, 16, 1);
        const off = (ty & 1) ? 4 : 0;
        r('#8c8371', x + off, y, 1, 7); r('#8c8371', x + off + 8, y, 1, 7);
        r('#8c8371', x + (off + 4) % 8, y + 8, 1, 7); r('#8c8371', x + (off + 4) % 8 + 8, y + 8, 1, 7);
        r('rgba(255,255,255,.10)', x, y, 16, 1);
        if (h > 0.7) r('#b8af9a', x + 2 + Math.floor(h2 * 8), y + 2, 4, 3);
        if (ch === 'b') { r('#726a59', x, y + 13, 16, 3); r('#c8bfa9', x, y + 12, 16, 1); }
        break;
      }
      case 'a': case 'l': {
        r('#4a4a5a', x, y, 16, 16);
        if (h > 0.4) r('#565667', x + Math.floor(h2 * 12), y + Math.floor(h * 12), 2, 1);
        if (h2 > 0.6) r('#3e3e4c', x + Math.floor(h * 12), y + Math.floor(h2 * 12), 3, 1);
        if (ch === 'l' && (tx % 2 === 0)) r('#e8d27a', x + 1, y + 7, 14, 2);
        break;
      }
      case 'i': {
        r('#d6d0c2', x, y, 16, 16);
        r('#c4bdad', x + 15, y, 1, 16); r('#c4bdad', x, y + 15, 16, 1);
        if (h > 0.85) r('#e4dfd2', x + 3, y + 3, 5, 3);
        break;
      }
      case 'f': {
        r('#a5703f', x, y, 16, 16);
        r('#8a5a32', x, y + 7, 16, 1); r('#8a5a32', x, y + 15, 16, 1);
        const jx = Math.floor(h * 12) + 2, jx2 = Math.floor(h2 * 12) + 2;
        r('#8a5a32', jx, y, 1, 7); r('#8a5a32', jx2, y + 8, 1, 7);
        r('rgba(255,255,255,.08)', x, y, 16, 1); r('rgba(255,255,255,.08)', x, y + 8, 16, 1);
        if (h > 0.8) r('#b98550', x + 4, y + 3, 6, 1);
        break;
      }
      case 'q': {
        r('#8b8a97', x, y, 16, 16);
        r('#7a7987', x + 15, y, 1, 16); r('#7a7987', x, y + 15, 16, 1);
        if (h > 0.78) { r('#6f6e7c', x + 3, y + 4, 5, 1); r('#6f6e7c', x + 7, y + 5, 3, 1); }
        break;
      }
      case 'k': {                                 // koyu dükkan halısı
        r('#5b3a4f', x, y, 16, 16);
        r((tx + ty) & 1 ? '#6a4560' : '#553449', x + 2, y + 2, 12, 12);
        break;
      }
      case 'W': {                                 // iç duvar yüzü
        r(theme.wall || '#3d7096', x, y, 16, 16);
        r('rgba(0,0,0,.14)', x, y, 16, 1);
        if (ty >= 2) { r(theme.trim || '#2c5470', x, y + 6, 16, 10); r('rgba(255,255,255,.12)', x, y + 6, 16, 1); r('rgba(0,0,0,.2)', x + 7, y + 6, 1, 10); }
        else r('rgba(0,0,0,.06)', x + 7, y, 1, 16);
        break;
      }
      case 'X': {
        r('#2a2236', x, y, 16, 16);
        r('#3a3050', x, y, 16, 3);
        r('#1d1728', x, y + 13, 16, 3);
        break;
      }
      case 'v': {
        r('#3f7fa8', x, y, 16, 16);
        r('#4a90b8', x + 2 + Math.floor(h * 4), y + 3 + Math.floor(h2 * 4), 6, 1);
        r('#367098', x + 6, y + 10 + Math.floor(h * 3), 7, 1);
        if (h2 > 0.8) r('#8ac6de', x + 9, y + 5, 2, 1);
        break;
      }
      case 'h': {
        r('#2b5a2b', x, y, 16, 16);
        for (let i = 0; i < 5; i++) { const a = G.hash(tx * 3 + i, ty * 7); const b = G.hash(tx * 9, ty * 5 + i); r(i % 2 ? '#3d7a38' : '#20461f', x + Math.floor(a * 13), y + Math.floor(b * 13), 3, 3); }
        break;
      }
      case 'd': {
        r('#7a5a44', x, y, 16, 16);
        r('#5e4230', x + 1, y + 1, 14, 14); r('#7a5a44', x + 2, y + 2, 12, 12);
        for (let i = 3; i < 14; i += 3) r('#6a4c38', x + 3, y + i, 10, 1);
        break;
      }
      default:
        r('#ff00ff', x, y, 16, 16);
    }
  };

  /* çarpışma yaratan zemin karoları */
  G.SOLID_TILES = new Set(['W', 'X', 'v', 'h']);
})();
