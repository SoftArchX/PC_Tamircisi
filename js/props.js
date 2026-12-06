/* props.js : sokak/dükkan eşyaları ve bina cepheleri (hepsi kodla çizilir) */
'use strict';

G.props = (function () {
  const P = { defs: {}, _bcache: {} };
  let cx = null;
  const r = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };
  const disc = (x, y, rad, c) => G.disc(cx, x, y, rad, c);
  const sh = G.shade;
  const C = G.C;

  function def(name, w, h, solid, draw, extra) {
    P.defs[name] = Object.assign({ w: w, h: h, solid: solid || [], draw: draw }, extra || {});
  }

  /* ============================================================ SOKAK == */
  def('tree', 32, 44, [[12, 34, 8, 8]], (x0, x, y) => {
    r('rgba(0,0,0,.22)', x + 6, y + 39, 20, 5);
    r('#6b4526', x + 13, y + 26, 6, 16); r('#4d3019', x + 13, y + 26, 2, 16);
    disc(x + 16, y + 15, 13, '#2f6b2e'); disc(x + 10, y + 19, 9, '#3b7f36'); disc(x + 22, y + 18, 9, '#3b7f36');
    disc(x + 15, y + 11, 8, '#4a9444'); disc(x + 19, y + 8, 4, '#5fae54');
    r('#7ec86a', x + 11, y + 7, 3, 2); r('#7ec86a', x + 21, y + 14, 2, 2);
  });
  def('bush', 16, 12, [[1, 4, 14, 7]], (x0, x, y) => {
    r('rgba(0,0,0,.2)', x + 1, y + 10, 14, 2);
    disc(x + 8, y + 7, 6, '#3a7a34'); disc(x + 5, y + 8, 4, '#4a9444'); disc(x + 11, y + 8, 4, '#4a9444');
    r('#7ec86a', x + 6, y + 3, 2, 1);
  });
  def('flowers', 16, 10, null, (x0, x, y, t, o) => {
    const cols = o.cols || ['#ff9db5', '#fff3b0', '#ffffff', '#ffb35c'];
    for (let i = 0; i < 5; i++) {
      const fx = x + 1 + i * 3, fy = y + 3 + (i % 2) * 3;
      r('#3f7a35', fx, fy + 2, 1, 5); r(cols[i % cols.length], fx - 1, fy, 3, 2); r('#f2c14e', fx, fy, 1, 1);
    }
  });
  def('bench', 28, 14, [[0, 6, 28, 8]], (x0, x, y) => {
    r('rgba(0,0,0,.2)', x + 1, y + 12, 27, 2);
    r(C.wood2, x + 1, y, 26, 4); r(C.wood3, x + 1, y, 26, 1);
    r(C.wood1, x, y + 5, 28, 4); r(C.wood3, x, y + 5, 28, 1);
    r('#3a3a48', x + 2, y + 9, 3, 5); r('#3a3a48', x + 23, y + 9, 3, 5);
  });
  def('lamp', 10, 38, [[3, 33, 4, 4]], (x0, x, y) => {
    r('rgba(0,0,0,.2)', x + 1, y + 36, 8, 2);
    r('#3a3a4c', x + 4, y + 7, 2, 28); r('#2a2a3a', x + 2, y + 34, 6, 3);
    r('#2a2a3a', x + 1, y + 4, 8, 3); r('#ffe08a', x + 2, y + 1, 6, 4); r('#fff7cf', x + 3, y + 2, 2, 2);
  }, { light: { ox: 5, oy: 4, r: 52 } });
  def('crate', 16, 16, [[0, 4, 16, 12]], (x0, x, y) => {
    r(C.wood2, x, y + 3, 16, 13); r(C.wood3, x + 1, y + 4, 14, 11);
    r(C.woodD, x, y + 3, 16, 1); r(C.woodD, x + 7, y + 4, 2, 11); r(C.woodD, x, y + 9, 16, 1);
    r('rgba(0,0,0,.25)', x, y + 14, 16, 2);
  });
  def('barrel', 12, 14, [[0, 4, 12, 10]], (x0, x, y) => {
    r('#7a4a2a', x + 1, y + 1, 10, 13); r('#8f5a34', x + 2, y + 1, 3, 13);
    r('#3a3a48', x, y + 3, 12, 1); r('#3a3a48', x, y + 10, 12, 1);
    r('#5b3a20', x + 1, y, 10, 2);
  });
  def('fence', 16, 14, [[0, 6, 16, 6]], (x0, x, y) => {
    r(C.wood3, x, y + 4, 16, 2); r(C.wood3, x, y + 9, 16, 2);
    r(C.wood2, x + 1, y + 1, 3, 12); r(C.wood2, x + 11, y + 1, 3, 12);
    r(C.woodD, x + 1, y, 3, 1); r(C.woodD, x + 11, y, 3, 1);
  });
  def('trash', 10, 14, [[1, 5, 8, 9]], (x0, x, y) => {
    r('#4a5a52', x + 1, y + 3, 8, 11); r('#5f7268', x + 1, y + 3, 3, 11); r('#39443f', x, y + 2, 10, 2);
    r('#39443f', x + 2, y + 6, 6, 1); r('#39443f', x + 2, y + 9, 6, 1);
  });
  def('car', 58, 30, [[2, 12, 54, 16]], (x0, x, y, t, o) => {
    const c = o.color || '#c94f4f';
    r('rgba(0,0,0,.28)', x + 2, y + 26, 54, 4);
    r(c, x + 2, y + 12, 54, 13); r(sh(c, -0.25), x + 2, y + 21, 54, 4);
    r(c, x + 12, y + 4, 32, 10); r(sh(c, 0.25), x + 12, y + 4, 32, 2);
    r('#9fd4e8', x + 15, y + 6, 12, 7); r('#9fd4e8', x + 29, y + 6, 12, 7); r('#dff4fb', x + 16, y + 7, 3, 2);
    r('#ffe08a', x + 53, y + 15, 4, 4); r('#ef6f6c', x + 1, y + 15, 3, 4);
    r('#1d1d28', x + 9, y + 22, 10, 7); r('#1d1d28', x + 39, y + 22, 10, 7);
    r('#9a9aa8', x + 12, y + 24, 4, 3); r('#9a9aa8', x + 42, y + 24, 4, 3);
  });
  def('fountain', 44, 40, [[3, 16, 38, 22]], (x0, x, y, t) => {
    r('rgba(0,0,0,.25)', x + 2, y + 36, 40, 4);
    r('#8c8371', x + 2, y + 20, 40, 16); r('#aaa18b', x + 2, y + 18, 40, 4); r('#726a59', x + 2, y + 34, 40, 2);
    r('#4a90b8', x + 5, y + 21, 34, 11); r('#6cb4d4', x + 5, y + 21, 34, 2);
    const rip = Math.floor(t * 3) % 4;
    r('#8ac6de', x + 8 + rip, y + 26, 6, 1); r('#8ac6de', x + 26 - rip, y + 29, 7, 1);
    r('#aaa18b', x + 19, y + 8, 6, 16); r('#8c8371', x + 17, y + 6, 10, 3);
    r('#bfe6f5', x + 21, y + 1 + (Math.floor(t * 4) % 2), 2, 8);
    r('#bfe6f5', x + 18, y + 6, 1, 8); r('#bfe6f5', x + 25, y + 6, 1, 8);
  });
  def('stand', 46, 34, [[3, 14, 40, 18]], (x0, x, y, t) => {
    r('rgba(0,0,0,.22)', x + 2, y + 31, 42, 3);
    r(C.wood1, x + 3, y + 14, 40, 6); r(C.wood3, x + 3, y + 14, 40, 1); r(C.woodD, x + 5, y + 20, 3, 11); r(C.woodD, x + 38, y + 20, 3, 11);
    r('#c9ccd6', x + 6, y + 6, 9, 9); r('#9096a6', x + 6, y + 12, 9, 3); r('#5d6273', x + 9, y + 3, 3, 3);
    for (let i = 0; i < 3; i++) { r('#a8402e', x + 20 + i * 7, y + 10, 4, 5); r('#e8d9b0', x + 20 + i * 7, y + 10, 4, 1); }
    const s = Math.floor(t * 2) % 2;
    r('rgba(255,255,255,.55)', x + 10 + s, y - 1, 1, 3); r('rgba(255,255,255,.4)', x + 12 - s, y - 3, 1, 3);
    r('#a8402e', x + 2, y + 24, 7, 3); r('#a8402e', x + 37, y + 24, 7, 3);
  });
  def('signpost', 20, 30, [[8, 22, 4, 6]], (x0, x, y, t, o) => {
    r(C.woodD, x + 9, y + 8, 2, 22); r(C.wood3, x + 1, y + 2, 18, 8); r(C.woodD, x + 1, y + 9, 18, 1);
    const st = o.text || 'ÇARŞI', sl = (G.t || (z => z))(st).length;
    G.text(cx, st, x + 10, y + 3, { size: sl > 5 ? 6 : 8, align: 'center', color: '#3a2410', shadow: false });
  });
  def('cloud', 40, 14, null, (x0, x, y) => { r('rgba(255,255,255,.12)', x, y + 4, 40, 8); r('rgba(255,255,255,.12)', x + 8, y, 22, 6); });

  /* ========================================================= İÇ MEKÂN == */
  function stock(x, y, cols, rows, seed, w) {
    const pal = ['#c94f4f', '#4f8fc9', '#c9a44f', '#7a4fc9', '#4fc98d', '#d8d2c0', '#e08a3a'];
    for (let ro = 0; ro < rows; ro++) for (let i = 0; i < cols; i++) {
      const hh = G.hash(seed + i * 3, ro * 7 + seed), bw = (w || 6), bh = 4 + Math.floor(hh * 4);
      const c = pal[Math.floor(hh * 100) % pal.length];
      r(c, x + i * (bw + 1), y + ro * 9 + (8 - bh), bw, bh); r(sh(c, 0.3), x + i * (bw + 1), y + ro * 9 + (8 - bh), bw, 1);
    }
  }
  def('shelf', 32, 30, [[0, 14, 32, 16]], (x0, x, y, t, o) => {
    r(C.woodD, x, y + 2, 32, 28); r('#3f2a1a', x + 1, y + 3, 30, 26);
    r(C.wood3, x, y + 11, 32, 2); r(C.wood3, x, y + 20, 32, 2); r(C.wood2, x, y + 28, 32, 2); r(C.wood3, x, y + 2, 32, 1);
    stock(x + 2, y + 3, 4, 1, (o.seed || 1), 6); stock(x + 2, y + 12, 4, 1, (o.seed || 1) + 5, 6); stock(x + 2, y + 21, 4, 1, (o.seed || 1) + 9, 6);
  });
  def('counter', 64, 28, [[0, 9, 64, 19]], (x0, x, y) => {
    r('rgba(0,0,0,.25)', x + 1, y + 26, 63, 2);
    r('#3d5a73', x, y + 10, 64, 18); r('#2f475c', x, y + 22, 64, 6);
    r('#69b3d6', x, y + 7, 64, 5); r('#9bd4ec', x, y + 7, 64, 1); r('#2a4358', x, y + 12, 64, 1);
    for (let i = 4; i < 64; i += 16) r('#33506a', x + i, y + 14, 1, 8);
    r('#2a2f45', x + 6, y - 1, 15, 9); r('#4cc9f0', x + 8, y, 11, 4); r('#5d6273', x + 11, y + 7, 5, 1);
    r('#c9ccd6', x + 44, y + 1, 11, 7); r('#20242e', x + 46, y + 2, 7, 4); r('#ffb703', x + 47, y + 3, 2, 1);
  });
  def('workbench', 80, 36, [[0, 14, 80, 22]], (x0, x, y, t) => {
    r('rgba(0,0,0,.25)', x + 1, y + 34, 79, 2);
    r('#4a4f66', x, y + 18, 80, 18); r('#3a3f52', x, y + 30, 80, 6);
    r('#7c8398', x, y + 12, 80, 7); r('#a5adc2', x, y + 12, 80, 1); r('#5d6273', x, y + 18, 80, 1);
    for (let i = 8; i < 80; i += 26) { r('#333849', x + i, y + 21, 22, 8); r('#8a90a3', x + i + 8, y + 24, 6, 1); }
    r('#20242e', x + 5, y - 2, 19, 13); r('#4cc9f0', x + 7, y, 15, 8); r('#2a8aa8', x + 7, y + 4, 15, 1); r('#5d6273', x + 12, y + 11, 5, 2);
    r('#c9ccd6', x + 30, y + 6, 22, 7); r('#20242e', x + 32, y + 2, 18, 5);
    r('#3a3f52', x + 58, y + 6, 9, 6); r('#d98a4e', x + 60, y + 2, 2, 5); r('#ffb703', x + 60, y + 1, 2, 1);
    r('#8ac926', x + 70, y + 8, 6, 4); r('#4a6a1a', x + 70, y + 11, 6, 1);
    const glow = Math.floor(t * 2) % 2;
    r(glow ? '#ef476f' : '#a23050', x + 62, y + 9, 1, 1);
  });
  def('sofa', 40, 24, [[0, 9, 40, 15]], (x0, x, y) => {
    r('rgba(0,0,0,.22)', x + 1, y + 22, 39, 2);
    r('#a3403a', x, y + 4, 40, 13); r('#c9564f', x + 2, y + 2, 36, 8); r('#d9706a', x + 2, y + 2, 36, 1);
    r('#8a332e', x, y + 8, 5, 14); r('#8a332e', x + 35, y + 8, 5, 14); r('#c9564f', x + 5, y + 12, 30, 8);
    r('#a3403a', x + 5, y + 19, 30, 2); r('#7a2a26', x + 20, y + 12, 1, 8);
    r('#3a2410', x + 2, y + 22, 3, 2); r('#3a2410', x + 35, y + 22, 3, 2);
  });
  def('lamp2', 14, 34, [[4, 28, 6, 5]], (x0, x, y) => {
    r('rgba(0,0,0,.2)', x + 2, y + 32, 10, 2);
    r('#3a3a4c', x + 6, y + 10, 2, 22); r('#2a2a3a', x + 3, y + 31, 8, 2);
    r('#ffd166', x + 1, y + 1, 12, 10); r('#fff0b0', x + 3, y + 2, 4, 6); r('#e0a840', x + 1, y + 9, 12, 2);
  }, { light: { ox: 7, oy: 6, r: 62 } });
  def('shelf2', 30, 32, [[0, 14, 30, 18]], (x0, x, y, t, o) => {
    r('#3f6a3a', x, y + 2, 30, 30); r('#2b4a28', x + 1, y + 3, 28, 28);
    r('#6a9a5a', x, y + 11, 30, 2); r('#6a9a5a', x, y + 21, 30, 2); r('#6a9a5a', x, y + 2, 30, 1);
    stock(x + 2, y + 3, 3, 1, 21, 8); stock(x + 2, y + 12, 3, 1, 33, 8); stock(x + 2, y + 22, 3, 1, 47, 8);
    r('#ffb703', x + 4, y + 28, 22, 2);
  });
  def('rug', 52, 32, null, (x0, x, y) => {
    r('#3a5ea3', x, y, 52, 32); r('#4f7ac9', x + 2, y + 2, 48, 28); r('#d9c27a', x + 4, y + 4, 44, 1); r('#d9c27a', x + 4, y + 27, 44, 1);
    r('#d9c27a', x + 4, y + 4, 1, 24); r('#d9c27a', x + 47, y + 4, 1, 24);
    for (let i = 0; i < 4; i++) r('#f3e7c8', x + 10 + i * 10, y + 13, 5, 5);
    for (let i = 0; i < 6; i++) { r('#f3e7c8', x + i * 9 + 1, y - 1, 1, 1); r('#f3e7c8', x + i * 9 + 3, y + 32, 1, 1); }
  }, { floor: true });
  def('doormat', 32, 14, null, (x0, x, y) => {
    r('#5a3a28', x, y, 32, 14); r('#7a5238', x + 2, y + 2, 28, 10);
    G.text(cx, 'HOŞGELDİN', x + 16, y + 4, { size: 8, align: 'center', color: '#e8d2a0', shadow: false });
  }, { floor: true });
  def('plant', 14, 26, [[3, 18, 8, 7]], (x0, x, y, t) => {
    const sw = Math.floor(t * 1.5) % 2;
    r('#6b3f26', x + 3, y + 17, 8, 8); r('#8a5232', x + 3, y + 17, 8, 2); r('#4a2a18', x + 4, y + 24, 6, 1);
    r('#2f6b2e', x + 6, y + 6, 2, 12);
    disc(x + 4 + sw, y + 9, 3, '#3b7f36'); disc(x + 10 - sw, y + 8, 3, '#4a9444'); disc(x + 7, y + 4, 3, '#5fae54'); disc(x + 7, y + 12, 3, '#3b7f36');
  });
  def('tea', 16, 24, [[1, 10, 14, 14]], (x0, x, y, t) => {
    r('#c9ccd6', x + 1, y + 8, 14, 16); r('#9096a6', x + 1, y + 20, 14, 4); r('#e0e3ec', x + 1, y + 8, 14, 2);
    r('#a8402e', x + 4, y + 1, 8, 8); r('#d9c27a', x + 4, y + 1, 8, 1); r('#5d6273', x + 6, y - 1, 4, 2);
    r('#20242e', x + 5, y + 12, 6, 5); r(Math.floor(t * 2) % 2 ? '#ef6f6c' : '#8a3a3a', x + 12, y + 11, 2, 2);
  });
  def('poster', 20, 24, null, (x0, x, y) => {
    r('#1a1a2e', x, y, 20, 24); r('#26264a', x + 2, y + 2, 16, 20);
    r('#ffb703', x + 5, y + 6, 10, 2);
    r('#4cc9f0', x + 4, y + 15, 12, 1); G.text(cx, 'Tamir', x + 10, y + 17, { size: 7, align: 'center', color: '#9096a6', shadow: false });
  }, { wall: true });
  def('window', 28, 26, null, (x0, x, y, t, o) => {
    r('#e8dcc0', x, y, 28, 26); r(o.night ? '#1a2440' : '#9fd4e8', x + 2, y + 2, 24, 22);
    r(o.night ? '#26325a' : '#c9ecf7', x + 2, y + 2, 24, 6); r('#e8dcc0', x + 13, y + 2, 2, 22); r('#e8dcc0', x + 2, y + 12, 24, 2);
    r('#c9bea3', x - 2, y + 24, 32, 3);
    r(o.night ? '#38467a' : '#ffffff', x + 4, y + 4, 3, 1);
  }, { wall: true });
  def('clock', 14, 14, null, (x0, x, y) => {
    disc(x + 7, y + 7, 7, '#2a2236'); disc(x + 7, y + 7, 6, '#f3e7c8');
    const tm = G.state ? G.state.time : 540, mn = tm % 60, hr = (tm / 60) % 12;
    const ma = mn / 60 * Math.PI * 2 - Math.PI / 2, ha = hr / 12 * Math.PI * 2 - Math.PI / 2;
    cx.strokeStyle = '#2a2236'; cx.lineWidth = 1; cx.beginPath();
    cx.moveTo(x + 7, y + 7); cx.lineTo(x + 7 + Math.cos(ma) * 5, y + 7 + Math.sin(ma) * 5);
    cx.moveTo(x + 7, y + 7); cx.lineTo(x + 7 + Math.cos(ha) * 3.4, y + 7 + Math.sin(ha) * 3.4); cx.stroke();
  }, { wall: true });
  def('neon', 40, 12, null, (x0, x, y, t, o) => {
    const on = Math.floor(t * 1.4) % 9 !== 0;
    r('#1a1a2e', x, y, 40, 12);
    G.text(cx, o.text || 'AÇIK', x + 20, y + 1, { size: 11, align: 'center', color: on ? (o.color || '#ef476f') : '#5a2a38', shadow: false });
  }, { wall: true });

  /* ------------------------------------------------------- MOBİLYACI --- */
  def('flatrack', 44, 36, [[0, 14, 44, 22]], (x0, x, y, t, o) => {
    r('#4a4f66', x, y + 2, 3, 34); r('#4a4f66', x + 41, y + 2, 3, 34);
    r('#8a90a3', x, y + 12, 44, 2); r('#8a90a3', x, y + 24, 44, 2); r('#8a90a3', x, y + 34, 44, 2);
    const cols = ['#d8b070', '#c9a060', '#e0bc80'];
    for (let ro = 0; ro < 3; ro++) for (let i = 0; i < 3; i++) {
      const c = cols[(i + ro) % 3];
      r(c, x + 4 + i * 12, y + 3 + ro * 11, 11, 9); r('#2c5fa8', x + 4 + i * 12, y + 5 + ro * 11, 11, 2); r('#ffd447', x + 4 + i * 12, y + 7 + ro * 11, 11, 1);
    }
  });
  def('cart', 22, 16, [[0, 6, 22, 10]], (x0, x, y) => {
    r('#9096a6', x, y + 3, 20, 8); r('#5d6273', x, y + 3, 20, 1); r('#5d6273', x + 3, y + 5, 1, 5); r('#5d6273', x + 9, y + 5, 1, 5); r('#5d6273', x + 15, y + 5, 1, 5);
    r('#5d6273', x + 20, y, 2, 5); r('#1d1d28', x + 3, y + 12, 3, 3); r('#1d1d28', x + 14, y + 12, 3, 3);
  });
  /* ---- lüks mobilyalar ---- */
  def('aquarium', 30, 34, [[0, 20, 30, 14]], (x0, x, y, t) => {
    r('rgba(0,0,0,.22)', x + 1, y + 32, 29, 2);
    r('#5a3a28', x + 1, y + 20, 28, 14); r('#7a5238', x + 1, y + 20, 28, 2); r('#3a2410', x + 3, y + 32, 3, 2); r('#3a2410', x + 24, y + 32, 3, 2);
    r('#9096a6', x, y + 2, 30, 19); r('#2a8aa8', x + 2, y + 4, 26, 15); r('#4cc9f0', x + 2, y + 4, 26, 4); r('#7ee0f7', x + 2, y + 4, 26, 1);
    r('#3b7f36', x + 5, y + 12, 2, 7); r('#4a9444', x + 8, y + 14, 2, 5); r('#3b7f36', x + 23, y + 13, 2, 6); r('#d9c27a', x + 2, y + 18, 26, 1);
    const fx = 6 + Math.round((Math.sin(t * 1.1) * 0.5 + 0.5) * 14), fy = 9 + Math.round(Math.sin(t * 2.3));
    r('#ff9f1c', x + fx, y + fy, 4, 2); r('#ffbf69', x + fx + 4, y + fy, 1, 2); r('#ff9f1c', x + fx - 1, y + fy - 1, 1, 4);
    const gx = 22 - Math.round((Math.sin(t * 0.8 + 2) * 0.5 + 0.5) * 12);
    r('#ef476f', x + gx, y + 14, 3, 2); r('#ef476f', x + gx + 3, y + 13, 1, 4);
    r('#bfefff', x + 20 + Math.floor(t * 3) % 3, y + 6 + Math.floor(t * 2) % 5, 1, 1);
  });
  def('vitrin', 24, 36, [[0, 12, 24, 24]], (x0, x, y) => {
    r('rgba(0,0,0,.22)', x + 1, y + 34, 24, 2);
    r('#6b4a2e', x, y + 2, 24, 34); r('#7a5238', x, y + 2, 24, 2); r('#4a321e', x + 1, y + 3, 22, 1);
    r('#bfe3f0', x + 2, y + 5, 20, 20); r('#d9f1f8', x + 3, y + 6, 4, 14); r('#8aa6b4', x + 2, y + 15, 20, 1);
    r('#ffd447', x + 7, y + 8, 5, 6); r('#e0a840', x + 8, y + 14, 3, 1); r('#c9ccd6', x + 14, y + 17, 6, 5); r('#20242e', x + 15, y + 18, 4, 3);
    r('#4cc9f0', x + 4, y + 18, 5, 4);
    r('#7a5238', x + 2, y + 27, 9, 7); r('#7a5238', x + 13, y + 27, 9, 7); r('#ffd447', x + 10, y + 30, 1, 2); r('#ffd447', x + 13, y + 30, 1, 2);
  });
  def('tvstand', 40, 30, [[0, 16, 40, 14]], (x0, x, y, t) => {
    r('rgba(0,0,0,.22)', x + 2, y + 28, 38, 2);
    r('#3a3f52', x + 2, y + 21, 36, 9); r('#4a4f66', x + 2, y + 21, 36, 2); r('#20242e', x + 5, y + 24, 12, 4); r('#20242e', x + 23, y + 24, 12, 4);
    r('#8a90a3', x + 17, y + 18, 6, 3);
    r('#0d0e1a', x + 3, y + 1, 34, 18); r('#1a1c2a', x + 4, y + 2, 32, 16);
    const ph = Math.floor(t * 0.7) % 3;
    r(ph === 0 ? '#2a6aa8' : ph === 1 ? '#7b3fa8' : '#2a8a5a', x + 5, y + 3, 30, 14);
    r('rgba(255,255,255,.18)', x + 5, y + 3, 30, 3); r('#ffd447', x + 9 + (Math.floor(t * 2) % 8) * 2, y + 9, 4, 3); r('#ffffff', x + 24, y + 12, 6, 2);
    r(Math.floor(t * 2) % 2 ? '#ef476f' : '#5a2a38', x + 34, y + 17, 2, 1);
  });
  def('klima', 14, 30, [[1, 18, 12, 11]], (x0, x, y, t) => {
    r('rgba(0,0,0,.2)', x + 1, y + 29, 13, 1);
    r('#e8ebf5', x + 1, y + 1, 12, 28); r('#c9ccd6', x + 1, y + 1, 12, 2); r('#9096a6', x + 12, y + 3, 1, 26);
    for (let i = 0; i < 5; i++) r('#9096a6', x + 3, y + 12 + i * 3, 8, 1);
    r('#20242e', x + 3, y + 4, 8, 4); r('#4cc9f0', x + 4, y + 5, 3, 2); r(Math.floor(t * 1.6) % 2 ? '#8ac926' : '#4a6a1a', x + 9, y + 5, 1, 1);
    r('#5d6273', x + 2, y + 27, 3, 2); r('#5d6273', x + 9, y + 27, 3, 2);
  });
  def('koltuk', 28, 24, [[0, 10, 28, 14]], (x0, x, y) => {
    r('rgba(0,0,0,.22)', x + 1, y + 22, 28, 2);
    r('#3a1f10', x + 2, y + 3, 24, 11); r('#5a2f1a', x + 3, y + 2, 22, 9); r('#7a4224', x + 3, y + 2, 22, 1);
    r('#4a2614', x, y + 9, 6, 13); r('#4a2614', x + 22, y + 9, 6, 13); r('#6b3a20', x + 1, y + 9, 4, 2); r('#6b3a20', x + 23, y + 9, 4, 2);
    r('#6b3a20', x + 6, y + 11, 16, 9); r('#7a4224', x + 6, y + 11, 16, 1); r('#3a1f10', x + 14, y + 12, 1, 8);
    r('#2a1408', x + 2, y + 22, 3, 2); r('#2a1408', x + 23, y + 22, 3, 2);
    r('#d9b24e', x + 5, y + 7, 1, 1); r('#d9b24e', x + 22, y + 7, 1, 1);
  });
  def('avize', 32, 22, null, (x0, x, y, t) => {
    const sp = Math.floor(t * 3);
    r('#c9ccd6', x + 15, y, 2, 6); r('#d9b24e', x + 6, y + 6, 20, 2); r('#e8c35a', x + 7, y + 6, 18, 1); r('#d9b24e', x + 14, y + 5, 4, 4);
    for (let i = 0; i < 5; i++) { const cx0 = x + 5 + i * 5; r('#ffe9a8', cx0, y + 8, 2, 3); r('#fff6d6', cx0, y + 8, 1, 2); }
    for (let i = 0; i < 7; i++) { const cx0 = x + 3 + i * 4; r(((i + sp) % 3) ? '#bfe8ff' : '#ffffff', cx0, y + 12 + (i % 2) * 3, 2, 4); }
    r('#d9b24e', x + 4, y + 9, 1, 3); r('#d9b24e', x + 27, y + 9, 1, 3);
  }, { wall: true, light: { ox: 16, oy: 12, r: 78 } });
  def('pricetag', 28, 14, null, (x0, x, y, t, o) => {
    r('#ffd447', x, y, 28, 12); r('#2c5fa8', x, y + 10, 28, 2);
    G.text(cx, o.text || '◎0', x + 14, y, { size: 11, align: 'center', color: '#1a2a4a', shadow: false });
  }, { sortOff: 30 });

  /* --------------------------------------------------------- TOPTANCI --- */
  function jar(x, y, c, lid) { r(c, x, y + 2, 5, 6); r(lid, x, y, 5, 3); r('rgba(255,255,255,.35)', x + 1, y + 3, 1, 4); }
  def('rack_termal', 46, 38, [[0, 16, 46, 22]], (x0, x, y) => {
    r('#4a3a68', x, y + 2, 3, 36); r('#4a3a68', x + 43, y + 2, 3, 36);
    r('#8a7ab0', x, y + 14, 46, 2); r('#8a7ab0', x, y + 26, 46, 2); r('#8a7ab0', x, y + 36, 46, 2);
    for (let ro = 0; ro < 3; ro++) for (let i = 0; i < 5; i++) jar(x + 5 + i * 8, y + 5 + ro * 11 - (ro === 0 ? 2 : 0), '#d8d8e8', ro === 1 ? '#4cc9f0' : '#ef476f');
    r('#4cc9f0', x + 8, y - 2, 30, 4); G.text(cx, 'TERMAL', x + 23, y - 3, { size: 9, align: 'center', color: '#0d0e1a', shadow: false });
  });
  def('rack_sivi', 46, 38, [[0, 16, 46, 22]], (x0, x, y) => {
    r('#4a3a68', x, y + 2, 3, 36); r('#4a3a68', x + 43, y + 2, 3, 36);
    r('#8a7ab0', x, y + 14, 46, 2); r('#8a7ab0', x, y + 26, 46, 2); r('#8a7ab0', x, y + 36, 46, 2);
    for (let ro = 0; ro < 3; ro++) for (let i = 0; i < 5; i++) { const sx = x + 5 + i * 8, sy = y + 4 + ro * 11; r('#e8e8f4', sx, sy, 3, 8); r('#b8c4d8', sx, sy + 3, 3, 4); r('#5d6273', sx - 1, sy, 5, 1); r('#5d6273', sx + 1, sy + 8, 1, 2); }
    r('#c9ccd6', x + 8, y - 2, 30, 4); G.text(cx, 'SIVI METAL', x + 23, y - 3, { size: 9, align: 'center', color: '#0d0e1a', shadow: false });
  });
  def('rack_parca', 46, 38, [[0, 16, 46, 22]], (x0, x, y) => {
    r('#4a3a68', x, y + 2, 3, 36); r('#4a3a68', x + 43, y + 2, 3, 36);
    r('#8a7ab0', x, y + 14, 46, 2); r('#8a7ab0', x, y + 26, 46, 2); r('#8a7ab0', x, y + 36, 46, 2);
    for (let ro = 0; ro < 3; ro++) for (let i = 0; i < 4; i++) {
      const bx = x + 5 + i * 10, by = y + 5 + ro * 11;
      r('#3a3a52', bx, by, 9, 8); r(C.pcb3, bx + 1, by + 1, 7, 3); r(C.gold, bx + 2, by + 6, 5, 1); r('#20242e', bx + 3, by + 2, 2, 1);
    }
    r('#ffb703', x + 8, y - 2, 30, 4); G.text(cx, 'YEDEK PARÇA', x + 23, y - 3, { size: 9, align: 'center', color: '#0d0e1a', shadow: false });
  });
  def('pallet', 34, 26, [[0, 8, 34, 18]], (x0, x, y) => {
    r('rgba(0,0,0,.22)', x + 1, y + 24, 33, 2);
    r(C.wood2, x, y + 20, 34, 5); r(C.woodD, x + 2, y + 24, 6, 2); r(C.woodD, x + 26, y + 24, 6, 2);
    r('#c9a060', x + 1, y + 6, 15, 14); r('#e0bc80', x + 1, y + 6, 15, 2); r('#b58a4e', x + 17, y + 8, 15, 12); r('#c9a060', x + 17, y + 8, 15, 2);
    r('#4a3a68', x + 4, y + 11, 9, 3); r('#4a3a68', x + 20, y + 13, 9, 3);
  });

  /* ====================================================== BİNALAR ====== */
  /* o: {wt, ht, wall, roof, trim, flat, awn:[c1,c2], doorX, win, sign, signBg, signFg} */
  function buildingCanvas(o) {
    const key = JSON.stringify(o);
    if (P._bcache[key]) return P._bcache[key];
    const w = o.wt * 16, h = o.ht * 16;
    const cv = G.canvas(w, h), prev = cx; cx = cv.x;
    const roofH = o.flat ? 26 : 32;
    // duvar
    r(o.wall, 0, roofH - 4, w, h - roofH + 4);
    r(sh(o.wall, -0.2), 0, roofH - 4, 2, h - roofH + 4); r(sh(o.wall, -0.2), w - 2, roofH - 4, 2, h - roofH + 4);
    r(sh(o.wall, 0.1), 2, roofH - 4, 1, h - roofH + 4);
    for (let i = 0; i < 40; i++) { const a = G.hash(i * 3, o.wt), b = G.hash(o.ht, i * 5); r(sh(o.wall, i % 2 ? 0.08 : -0.08), 4 + Math.floor(a * (w - 8)), roofH + Math.floor(b * (h - roofH - 8)), 2, 1); }
    r(o.base || sh(o.wall, -0.4), 0, h - 6, w, 6); r(sh(o.base || sh(o.wall, -0.4), 0.2), 0, h - 6, w, 1);
    // çatı
    if (!o.flat) {
      r(o.roof, 0, 0, w, roofH);
      for (let y = 3; y < roofH - 3; y += 4) { r(sh(o.roof, -0.2), 0, y, w, 1); const off = ((y / 4) | 0) % 2 ? 4 : 0; for (let x = off; x < w; x += 8) r(sh(o.roof, -0.2), x, y - 3, 1, 3); }
      r(sh(o.roof, 0.3), 0, 0, w, 3); r(sh(o.roof, -0.45), 0, roofH - 3, w, 3); r('rgba(0,0,0,.28)', 0, roofH, w, 3);
      r(sh(o.roof, -0.3), w - 20, -0, 8, 4);
    } else {
      r(o.roof, 0, 0, w, roofH - 2); r(sh(o.roof, 0.2), 0, 0, w, 3); r(sh(o.roof, -0.35), 0, roofH - 5, w, 3); r(sh(o.roof, -0.6), 0, roofH - 2, w, 2); r('rgba(0,0,0,.28)', 0, roofH, w, 3);
      for (let i = 0; i < Math.floor(o.wt / 3); i++) { r('#9096a6', 8 + i * 44, 6, 14, 9); r('#c9ccd6', 8 + i * 44, 6, 14, 2); r('#5d6273', 10 + i * 44, 9, 10, 4); }
    }
    // kapı
    const dw = 32, dh = 30, dx = o.doorX * 16;
    r(o.trim, dx - 3, h - dh - 3, dw + 6, dh + 3); r(C.woodD, dx, h - dh, dw, dh);
    r('#8a5a34', dx + 1, h - dh + 1, 14, dh - 1); r('#8a5a34', dx + 17, h - dh + 1, 14, dh - 1);
    r('#9fd4e8', dx + 3, h - dh + 4, 10, 12); r('#9fd4e8', dx + 19, h - dh + 4, 10, 12);
    r('#dff4fb', dx + 4, h - dh + 5, 3, 3); r('#dff4fb', dx + 20, h - dh + 5, 3, 3);
    r(C.woodD, dx + 8, h - dh + 4, 1, 12); r(C.woodD, dx + 24, h - dh + 4, 1, 12);
    r('#ffd166', dx + 13, h - 14, 2, 3); r('#ffd166', dx + 17, h - 14, 2, 3);
    r('#5a3a28', dx - 2, h - 3, dw + 4, 3);
    // pencereler
    const wy = roofH + (o.awn ? 15 : 12);
    const spans = [[8, dx - 10], [dx + dw + 10, w - 8]];
    for (const sp of spans) {
      const n = Math.max(0, Math.floor((sp[1] - sp[0]) / 26));
      const used = n * 26 - 10, start = sp[0] + ((sp[1] - sp[0]) - used) / 2;
      for (let i = 0; i < n; i++) {
        const wx = Math.round(start + i * 26);
        r(o.trim, wx - 2, wy - 2, 20, 20); r('#9fd4e8', wx, wy, 16, 16); r('#c9ecf7', wx, wy, 16, 5);
        r(o.trim, wx + 7, wy, 2, 16); r(o.trim, wx, wy + 7, 16, 2); r('#ffffff', wx + 2, wy + 2, 3, 1);
        r(sh(o.trim, -0.3), wx - 3, wy + 18, 22, 2);
      }
    }
    // tente
    if (o.awn) {
      const ay = roofH + 4;
      for (let x = 4; x < w - 4; x += 8) {
        const c = ((x - 4) / 8) % 2 ? o.awn[1] : o.awn[0];
        r(c, x, ay, 8, 8); r(sh(c, -0.25), x, ay + 6, 8, 2); r(c, x + 1, ay + 8, 6, 2);
      }
      r('rgba(0,0,0,.25)', 4, ay + 10, w - 8, 2);
    }
    cx = prev;
    P._bcache[key] = cv.c;
    return cv.c;
  }

  /* bina prop'u: {x, y, w, h, solids, door:{x,y,w,h}} */
  P.makeBuilding = function (x, y, o) {
    const w = o.wt * 16, h = o.ht * 16, dx = o.doorX * 16, dw = 32;
    return {
      kind: 'building', x: x, y: y, w: w, h: h, opt: o, sortY: y + h,
      solids: [
        { x: x, y: y, w: w, h: h - 16 },
        { x: x, y: y + h - 16, w: dx, h: 16 },
        { x: x + dx + dw, y: y + h - 16, w: w - dx - dw, h: 16 }
      ],
      door: { x: x + dx, y: y + h - 14, w: dw, h: 14 },
      floor: false, wall: false, light: null
    };
  };

  P.drawBuilding = function (ctx, p) {
    const o = p.opt;
    ctx.drawImage(buildingCanvas(o), Math.round(p.x), Math.round(p.y));
    cx = ctx;
    const cxm = p.x + o.doorX * 16 + 16;
    const roofH = o.flat ? 26 : 32;
    if (o.sign) {
      ctx.font = '13px ' + G.FONT;
      const tw = Math.ceil(ctx.measureText((G.t || (x => x))(o.sign)).width) + 12;
      const sx = Math.round(cxm - tw / 2), sy = Math.round(p.y + roofH + 1);
      r(o.signBg || '#ffb703', sx, sy, tw, 14); r(sh(o.signBg || '#ffb703', -0.35), sx, sy + 12, tw, 2); r(sh(o.signBg || '#ffb703', 0.35), sx, sy, tw, 1);
      G.text(ctx, o.sign, cxm, sy, { size: 13, align: 'center', color: o.signFg || '#20242e', shadow: false });
    }
  };

  /* --------------------------------------------------------- oluşturucu --- */
  P.make = function (kind, x, y, opt) {
    const d = P.defs[kind];
    if (!d) throw new Error('bilinmeyen prop: ' + kind);
    return {
      kind: kind, x: x, y: y, w: d.w, h: d.h, opt: opt || {}, def: d,
      sortY: y + (d.sortOff != null ? d.sortOff : d.h),
      solids: (d.solid || []).map(s => ({ x: x + s[0], y: y + s[1], w: s[2], h: s[3] })),
      floor: !!d.floor, wall: !!d.wall,
      light: d.light ? { x: x + d.light.ox, y: y + d.light.oy, r: d.light.r } : null
    };
  };

  P.draw = function (ctx, p, t) {
    if (p.kind === 'building') { P.drawBuilding(ctx, p); return; }
    cx = ctx;
    p.def.draw(null, Math.round(p.x), Math.round(p.y), t, p.opt);
  };

  return P;
})();
