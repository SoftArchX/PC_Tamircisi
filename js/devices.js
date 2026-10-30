/* devices.js : tezgahtaki cihazlar (laptop, PC kasası, ekran kartı) —
   parçalar, vidalar, çizim ve "en üstteki parça" hesabı */
'use strict';

G.devices = (function () {
  const D = {};
  const C = G.C, sh = G.shade;
  let cx = null;
  const r = (c, x, y, w, h) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };
  const disc = (x, y, rad, c) => G.disc(cx, x, y, rad, c);

  /* ------------------------------------------------- ortak çizim araçları --- */
  function blades(x, y, R, ang, n, color, hub) {
    cx.save(); cx.translate(x, y); cx.rotate(ang);
    cx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      cx.rotate(Math.PI * 2 / n);
      cx.beginPath(); cx.moveTo(1, -1); cx.lineTo(R - 2, -R * 0.42); cx.lineTo(R - 2, R * 0.08); cx.lineTo(1, R * 0.32); cx.closePath(); cx.fill();
    }
    cx.restore();
    disc(x, y, Math.max(2, Math.round(R * 0.26)), hub || '#20242e');
    disc(x, y, Math.max(1, Math.round(R * 0.12)), '#4a4f66');
  }

  function fan(x, y, R, ang, o) {
    o = o || {};
    disc(x, y, R, o.ring || '#22252f'); disc(x, y, R - 2, '#0c0e14');
    if (o.rgb) { cx.strokeStyle = o.rgb; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y, R - 1, 0, Math.PI * 2); cx.stroke(); }
    blades(x, y, R - 2, ang || 0, o.n || 7, o.blade || '#3b4052', o.hub);
    if (o.dust > 0.02) dust(x, y, R, o.dust, o.seed || 3);
  }

  /* toz tabakası (deterministik dağılım) */
  function dust(x, y, R, amt, seed) {
    cx.fillStyle = 'rgba(160,150,138,' + (0.28 * amt).toFixed(3) + ')';
    cx.beginPath(); cx.arc(x, y, R - 1, 0, Math.PI * 2); cx.fill();
    const n = Math.floor(40 * amt);
    for (let i = 0; i < n; i++) {
      const a = G.hash(seed + i, 3) * Math.PI * 2, d = Math.sqrt(G.hash(i, seed + 7)) * (R - 2);
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      r(i % 3 ? 'rgba(184,174,160,.85)' : 'rgba(120,112,102,.8)', px, py, 2, 1 + (i % 2));
    }
  }

  function screwHead(x, y, kind, state, spin) {
    if (state === 'out') {
      disc(x, y, 3, '#0d0e14'); disc(x, y, 2, '#1e2028');
      return;
    }
    if (kind === 'thumb') {
      disc(x, y, 5, '#5d6273'); disc(x, y, 4, '#c9ccd6'); r('#8a90a3', x - 4, y, 9, 1); r('#eef0f8', x - 2, y - 3, 3, 1);
      r('#5d6273', x - 1, y - 4, 2, 8);
      return;
    }
    disc(x, y, 4, '#4a4f66'); disc(x, y, 3, '#c9ccd6'); disc(x, y, 2, '#e8ebf5');
    const a = spin || 0;
    cx.save(); cx.translate(x, y); cx.rotate(a);
    cx.fillStyle = '#4a4f66'; cx.fillRect(-2, -0.5, 4, 1); cx.fillRect(-0.5, -2, 1, 4);
    cx.restore();
  }

  /* ============================================================ PARÇALAR == */
  const PART = {};

  /* ---------------------------------------------------------- LAPTOP --- */
  PART.lap_cover = (ctx, p) => {
    r('#1c1e28', 0, 0, p.w, p.h); r('#2b2f3b', 2, 2, p.w - 4, p.h - 4);
    r('#3c4150', 2, 2, p.w - 4, 1); r('#3c4150', 2, 2, 1, p.h - 4); r('#14161d', 2, p.h - 3, p.w - 4, 1); r('#14161d', p.w - 3, 2, 1, p.h - 4);
    for (let i = 0; i < 11; i++) r('#15171e', 196, 24 + i * 5, 82, 2);
    for (let i = 0; i < 6; i++) r('#15171e', 26, 118 + i * 5, 64, 2);
    [[10, 10], [264, 10], [10, 162], [264, 162]].forEach(f => { r('#0f1015', f[0], f[1], 26, 18); r('#1b1d26', f[0] + 1, f[1] + 1, 24, 16); });
    r('#c9ccd6', 118, 146, 64, 28); r('#eef0f8', 119, 147, 62, 26);
    for (let i = 0; i < 22; i++) r('#2a2d38', 124 + i * 2 + (i % 3), 163, 1 + (i % 2), 8);
    r('#ffb703', 108, 24, 4, 4); G.text(ctx, 'SoftArchX', 32, 30, { size: 11, color: '#4a4f66', shadow: false });
  };

  PART.lap_board = (ctx, p) => {
    r(C.pcb1, 0, 0, p.w, p.h); r(C.pcb2, 2, 2, p.w - 4, p.h - 4);
    for (let i = 0; i < 26; i++) {
      const x = 8 + Math.floor(G.hash(i, 1) * 250), y = 6 + Math.floor(G.hash(1, i) * 156);
      r(C.pcb3, x, y, 14 + Math.floor(G.hash(i, 5) * 40), 1); r(C.pcb3, x, y, 1, 8 + Math.floor(G.hash(5, i) * 24));
    }
    r('#0f1118', 10, 8, 76, 18); r('#0f1118', 10, 28, 76, 18); r('#0f1118', 10, 54, 62, 18);
    r('#15171e', 100, 56, 26, 26); r('#2a2d38', 101, 57, 24, 2); r('#15171e', 52, 100, 22, 22); r('#15171e', 200, 100, 20, 14);
    r('#15171e', 130, 96, 14, 14); r('#15171e', 236, 96, 26, 12);
    for (let i = 0; i < 9; i++) { r(C.gold, 6 + i * 3, 150, 2, 12); r(C.gold, 190 + i * 3, 150, 2, 12); }
    r('#2a2a3a', 150, 26, 40, 40); r('#3a3a52', 152, 28, 36, 36);
    r('#9aa0ae', 268, 12, 12, 56); for (let i = 0; i < 18; i++) r('#6d7488', 268, 13 + i * 3, 12, 1);
    r('#d8d8e8', 224, 130, 6, 4); r('#ef6f6c', 232, 130, 4, 4); r('#e8c35a', 240, 130, 4, 4);
    r('#c9ccd6', 6, 92, 14, 10); r('#20242e', 8, 94, 10, 6);
    r('#c9ccd6', 254, 82, 18, 8);
  };

  PART.lap_battery = (ctx, p, wb, dev) => {
    r('#1a1c25', 0, 0, p.w, p.h); r('#2a2d3a', 2, 2, p.w - 4, p.h - 4); r('#3a3e50', 2, 2, p.w - 4, 1);
    for (let i = 1; i < 5; i++) r('#1a1c25', i * 35, 3, 1, p.h - 6);
    r('#c9ccd6', 40, 26, 96, 22); r('#eef0f8', 41, 27, 94, 20);
    G.text(ctx, 'LI-ION 11.4V  45Wh', 88, 29, { size: 12, align: 'center', color: '#2a2d38', shadow: false });
    r('#ef6f6c', p.w - 10, 6, 5, 5);
  };

  PART.lap_ram = (ctx, p) => {
    r('#1e8a4a', 0, 0, p.w, p.h); r('#2aa860', 0, 0, p.w, 1);
    for (let i = 0; i < 4; i++) { r('#15171e', 12 + i * 14, 3, 11, 8); r('#2a2d38', 13 + i * 14, 4, 9, 1); }
    for (let i = 0; i < 12; i++) r(C.gold, i * 2, 11, 1, 3);
    r('#0f1118', 66, 0, 2, 4);
  };

  PART.lap_ssd = (ctx, p) => {
    r('#2a2a44', 0, 0, p.w, p.h); r('#3a3a5c', 0, 0, p.w, 1);
    r('#c9ccd6', 8, 2, 30, 10); G.text(ctx, 'M.2 NVMe', 23, 2, { size: 9, align: 'center', color: '#2a2d38', shadow: false });
    r('#15171e', 42, 3, 10, 8);
    for (let i = 0; i < 4; i++) r(C.gold, i * 2, 11, 1, 3);
  };

  /* işlemci çekirdeği — eski / yeni macun durumu p.paste içinde */
  PART.lap_cpu = (ctx, p) => {
    r(C.pcb3, 0, 0, p.w, p.h); r('#1f7a4c', 1, 1, p.w - 2, p.h - 2);
    r('#8c93a5', 6, 6, 16, 16); r('#a9b0c2', 6, 6, 16, 1); r('#6d7488', 6, 21, 16, 1);
    const ps = p.paste || {};
    if (ps.old > 0.02) { cx.fillStyle = 'rgba(126,108,84,' + (0.85 * ps.old).toFixed(2) + ')'; cx.fillRect(5, 5, 18, 18); cx.fillStyle = 'rgba(90,76,58,' + (0.6 * ps.old).toFixed(2) + ')'; cx.fillRect(9, 9, 8, 7); }
    if (ps.nr > 0) disc(14, 14, Math.max(1, Math.round(ps.nr * 8)), '#eef2fa');
  };

  PART.lap_block = (ctx, p) => {
    r(C.copper2, 0, 0, 66, 52); r(C.copper1, 1, 1, 64, 50); r('#f0a870', 1, 1, 64, 2); r('#f0a870', 1, 1, 2, 50);
    r(C.copper2, 1, 49, 64, 2);
    for (let i = 0; i < 6; i++) r('#c27a40', 8, 10 + i * 6, 50, 1);
    r(C.copper2, 66, 16, 76, 9); r(C.copper1, 66, 16, 76, 3); r('#f0a870', 66, 16, 76, 1);
    r(C.copper2, 66, 30, 76, 7); r(C.copper1, 66, 30, 76, 2);
    r('#9096a6', 132, 10, 10, 34); for (let i = 0; i < 10; i++) r('#5d6273', 132, 11 + i * 3, 10, 1);
    r('#c9ccd6', 26, 22, 14, 8); G.text(ctx, 'CU', 33, 21, { size: 9, align: 'center', color: '#5a3a20', shadow: false });
  };

  PART.lap_fan = (ctx, p, wb) => {
    r('#22252f', 0, 0, p.w, p.h); r('#2e323f', 1, 1, p.w - 2, p.h - 2); r('#3a3f52', 1, 1, p.w - 2, 1);
    fan(25, 25, 20, (wb ? wb.time : 0) * (p.spin || 0), { dust: p.dust, seed: 11, n: 9, blade: '#4a5068' });
    r('#0c0e14', 42, 4, 6, 5);
  };

  PART.batt_conn = (ctx, p, wb, dev) => {
    const on = dev.flags.batt;
    r('#1a1c25', 8, 0, 8, 14);                         // soket
    r('#ffb703', 9, 3, 6, 1); r('#ffb703', 9, 6, 6, 1); r('#ffb703', 9, 9, 6, 1);
    const off = on ? 0 : -9;
    r('#d8d8e8', 0 + off, 1, 10, 12); r('#eef0f8', 0 + off, 1, 10, 2); r('#9096a6', 0 + off, 11, 10, 2);
    r('#ef6f6c', -4 + off, 4, 5, 1); r('#20242e', -4 + off, 6, 5, 1); r('#ffd166', -4 + off, 8, 5, 1);
    r(on ? '#8ac926' : '#ef6f6c', 12, -3, 3, 2);
  };

  /* -------------------------------------------------------------- PC ---- */
  PART.pc_glass = (ctx, p) => {
    cx.fillStyle = 'rgba(110,160,215,.16)'; cx.fillRect(0, 0, p.w, p.h);
    cx.fillStyle = 'rgba(255,255,255,.10)';
    cx.beginPath(); cx.moveTo(30, 0); cx.lineTo(70, 0); cx.lineTo(20, p.h); cx.lineTo(-20, p.h); cx.closePath(); cx.fill();
    cx.beginPath(); cx.moveTo(110, 0); cx.lineTo(126, 0); cx.lineTo(76, p.h); cx.lineTo(60, p.h); cx.closePath(); cx.fill();
    r('#2a2d38', 0, 0, p.w, 3); r('#2a2d38', 0, p.h - 3, p.w, 3); r('#2a2d38', 0, 0, 3, p.h); r('#2a2d38', p.w - 3, 0, 3, p.h);
    r('#3c4150', 0, 0, p.w, 1);
    [[4, 4], [p.w - 16, 4], [4, p.h - 16], [p.w - 16, p.h - 16]].forEach(f => { r('#1c1e28', f[0], f[1], 12, 12); r('#3c4150', f[0], f[1], 12, 1); });
  };

  PART.pc_mobo = (ctx, p) => {
    r('#182636', 0, 0, p.w, p.h); r('#1f3348', 2, 2, p.w - 4, p.h - 4);
    for (let i = 0; i < 24; i++) {
      const x = 6 + Math.floor(G.hash(i, 2) * 170), y = 6 + Math.floor(G.hash(2, i) * 136);
      r('#2c4a66', x, y, 10 + Math.floor(G.hash(i, 8) * 40), 1); r('#2c4a66', x, y, 1, 8 + Math.floor(G.hash(8, i) * 26));
    }
    r('#15171e', 6, 6, 40, 40); for (let i = 0; i < 6; i++) r('#2a2d38', 8, 8 + i * 6, 36, 2);
    r('#15171e', 52, 4, 60, 8); r('#2a2d38', 54, 6, 56, 2);
    r('#0f1118', 126, 10, 7, 64); r('#0f1118', 136, 10, 7, 64);
    r('#15171e', 128, 84, 34, 22); r('#4a4f66', 130, 86, 30, 2); r('#4a4f66', 130, 90, 30, 2);
    r('#0f1118', 6, 100, 150, 5); r('#0f1118', 6, 120, 150, 5);
    r('#15171e', 176, 60, 8, 30); r('#c9ccd6', 178, 62, 4, 26);
    r('#ffb703', 12, 60, 3, 3); r('#4cc9f0', 18, 60, 3, 3);
    G.text(ctx, 'B550-NF', 90, 138, { size: 10, align: 'center', color: '#4a6a88', shadow: false });
  };

  PART.pc_cpu = (ctx, p) => {
    r('#0f1118', 0, 0, p.w, p.h); r('#2a2d38', 1, 1, p.w - 2, p.h - 2);
    r('#c9ccd6', 4, 4, 20, 20); r('#eef0f8', 4, 4, 20, 1); r('#9096a6', 4, 23, 20, 1);
    G.text(ctx, 'R5', 14, 8, { size: 10, align: 'center', color: '#5d6273', shadow: false });
  };

  PART.pc_cooler = (ctx, p, wb) => {
    r('#20242e', 0, 0, p.w, p.h); r('#2e3342', 1, 1, p.w - 2, p.h - 2);
    for (let i = 0; i < 9; i++) r('#4a5068', 2 + i * 6, 1, 1, p.h - 2);
    fan(28, 28, 22, (wb ? wb.time : 0) * (p.spin || 0), { dust: p.dust, seed: 21, n: 9, blade: '#5d6a8a', hub: '#c9ccd6' });
    r('#ffb703', 0, p.h - 3, p.w, 2);
  };

  PART.pc_ram = (ctx, p, wb) => {
    r('#15171e', 0, 0, p.w, p.h); r('#2a2d38', 1, 1, p.w - 2, p.h - 2);
    const lit = wb && wb.rgb ? Math.floor(wb.time * 6) % 7 : -1;
    for (let i = 0; i < 7; i++) r(i === lit ? '#ff6ad5' : '#7a4fc9', 2, 3 + i * 8, 3, 6);
    r(C.gold, 0, p.h - 3, p.w, 3);
  };

  PART.pc_gpu = (ctx, p, wb) => {
    r('#15171e', 0, 0, p.w, p.h); r('#2a2d38', 1, 1, p.w - 2, p.h - 2); r('#3c4150', 1, 1, p.w - 2, 1);
    fan(52, 16, 13, (wb ? wb.time : 0) * (p.spin || 0), { n: 9, blade: '#4a5068', rgb: p.spin ? '#4cc9f0' : null });
    fan(112, 16, 13, (wb ? wb.time : 0) * (p.spin || 0), { n: 9, blade: '#4a5068', rgb: p.spin ? '#4cc9f0' : null });
    r('#ef476f', 152, 4, 30, 2); r('#ef476f', 152, 26, 30, 2);
    r('#c9ccd6', 0, 0, 6, p.h); r('#9096a6', 1, 4, 4, 2); r('#9096a6', 1, 26, 4, 2);
    r(C.gold, 20, p.h - 2, 90, 2);
    G.text(ctx, 'GT-404', 168, 10, { size: 11, align: 'center', color: '#9096a6', shadow: false });
  };

  PART.pc_ssd = (ctx, p) => {
    r('#2a2a44', 0, 0, p.w, p.h); r('#c9ccd6', 3, 2, 16, 6); r('#15171e', 24, 2, 8, 6);
  };

  PART.pc_psu = (ctx, p) => {
    r('#15171e', 0, 0, p.w, p.h); r('#22252f', 2, 2, p.w - 4, p.h - 4); r('#2e323f', 2, 2, p.w - 4, 2);
    for (let i = 0; i < 18; i++) r('#0c0e14', 150 + i * 6, 10, 3, 18);
    r('#4a4f66', 14, 10, 80, 18); G.text(ctx, '650W  GOLD', 54, 13, { size: 12, align: 'center', color: '#c9ccd6', shadow: false });
    r('#ffb703', 100, 12, 6, 3);
  };

  PART.pc_fan = (ctx, p, wb) => {
    r('#15171e', 0, 0, p.w, p.h); r('#22252f', 1, 1, p.w - 2, p.h - 2);
    fan(16, 16, 14, (wb ? wb.time : 0) * (p.spin || 0), { dust: p.dust, seed: 31 + (p.seed || 0), n: 7, blade: '#4a5068', rgb: p.spin ? '#ff6ad5' : null });
  };

  /* kablo konnektörleri: p.flag bağlı mı, p.path kablo yolu (mutlak koordinat) */
  PART.cable = (ctx, p, wb, dev) => {
    const on = dev.flags[p.flag];
    const c = p.color || '#1a1c25';
    if (on && p.path) {
      for (let i = 0; i < p.path.length - 1; i++) {
        const a = p.path[i], b = p.path[i + 1];
        const x0 = Math.min(a[0], b[0]) - p.x, y0 = Math.min(a[1], b[1]) - p.y, w = Math.abs(a[0] - b[0]) + 3, h = Math.abs(a[1] - b[1]) + 3;
        r('#0c0e14', x0 - 1, y0 - 1, w + 2, h + 2); r(c, x0, y0, w, h); r(p.stripe || '#ffb703', x0 + 1, y0 + 1, w > h ? w - 2 : 1, w > h ? 1 : h - 2);
      }
    }
    r('#e8ebf5', 0, 0, p.w, p.h); r(on ? '#8ac926' : '#ef6f6c', 1, 1, p.w - 2, 2);
    r('#9096a6', 0, p.h - 2, p.w, 2);
    if (!on) { r('#ffb703', -1, -3, p.w + 2, 1); }
  };

  /* --------------------------------------------------- EKRAN KARTI (masa) --- */
  PART.gpu_pcb = (ctx, p, wb) => {
    r('#0f4a3a', 0, 0, p.w, p.h); r('#12604a', 2, 2, p.w - 4, p.h - 4);
    for (let i = 0; i < 20; i++) { const x = 8 + Math.floor(G.hash(i, 4) * 240), y = 6 + Math.floor(G.hash(4, i) * 96); r('#1a7a5c', x, y, 12 + Math.floor(G.hash(i, 6) * 40), 1); r('#1a7a5c', x, y, 1, 8 + Math.floor(G.hash(6, i) * 26)); }
    for (let i = 0; i < 4; i++) { r('#15171e', 78 + i * 34, 10, 22, 14); r('#15171e', 78 + i * 34, 88, 22, 14); }
    r('#15171e', 40, 40, 16, 32); r('#15171e', 208, 40, 16, 32);
    r('#0c1a18', 100, 36, 64, 40); r('#2a2d38', 103, 39, 58, 34);
    const ps = p.paste || {};
    r('#8c93a5', 112, 44, 40, 24); r('#a9b0c2', 112, 44, 40, 1); r('#6d7488', 112, 67, 40, 1);
    if (ps.old > 0.02) { cx.fillStyle = 'rgba(160,166,180,' + (0.55 * ps.old).toFixed(2) + ')'; cx.fillRect(110, 42, 44, 28); cx.fillStyle = 'rgba(70,74,90,' + (0.6 * ps.old).toFixed(2) + ')'; cx.fillRect(118, 50, 26, 12); }
    if (ps.nr > 0) { disc(132, 56, Math.max(1, Math.round(ps.nr * 13)), '#d8e2f2'); disc(131, 55, Math.max(1, Math.round(ps.nr * 6)), '#f7fbff'); }
    r(C.gold, 0, p.h - 6, 120, 6);
  };

  PART.gpu_shroud = (ctx, p, wb) => {
    r('#15171e', 0, 0, p.w, p.h); r('#2a2d38', 2, 2, p.w - 4, p.h - 4); r('#3c4150', 2, 2, p.w - 4, 1);
    const spin = (wb ? wb.time : 0) * (p.spin || 0);
    fan(72, 56, 36, spin, { n: 11, blade: '#4a5068', dust: p.dust, seed: 41, rgb: p.spin ? '#4cc9f0' : null });
    fan(192, 56, 36, spin, { n: 11, blade: '#4a5068', dust: p.dust, seed: 43, rgb: p.spin ? '#4cc9f0' : null });
    r('#ef476f', 118, 6, 34, 3); r('#ef476f', 118, 102, 34, 3);
    r('#c9ccd6', 0, 0, 6, p.h);
  };

  /* ============================================================ CİHAZ ==== */
  let uid = 0;
  function newDev(id, w, h) {
    return { id: id, w: w, h: h, parts: [], byId: {}, screws: [], flags: {}, uid: ++uid };
  }
  function part(dev, spec) {
    const p = Object.assign({ state: 'in', z: 1, fixed: false, held: [], dust: 0, tap: false, spin: 0 }, spec);
    p.dev = dev.id; dev.parts.push(p); dev.byId[p.id] = p; return p;
  }
  function screw(dev, partId, gid, x, y, kind) {
    const s = { id: gid + '_' + dev.screws.length, part: partId, gid: gid, x: x, y: y, kind: kind || 'phil', state: 'in', ang: 0 };
    dev.screws.push(s); return s;
  }

  /* ------------------------------------------------------------ laptop --- */
  D.laptop = function () {
    const d = newDev('laptop', 300, 190);
    d.flags.batt = true;
    part(d, { id: 'board', kind: 'lap_board', name: 'Anakart', x: 80, y: 42, w: 280, h: 170, z: 1, fixed: true });
    part(d, { id: 'battery', on: 'board', kind: 'lap_battery', name: 'Batarya', x: 84, y: 142, w: 176, h: 74, z: 2, fixed: true });
    part(d, { id: 'ram1', on: 'board', kind: 'lap_ram', name: 'RAM', x: 92, y: 52, w: 72, h: 14, z: 3, fixed: true });
    part(d, { id: 'ram2', on: 'board', kind: 'lap_ram', name: 'RAM', x: 92, y: 70, w: 72, h: 14, z: 3, fixed: true });
    part(d, { id: 'ssd', on: 'board', kind: 'lap_ssd', name: 'SSD', x: 92, y: 96, w: 56, h: 14, z: 3, fixed: true });
    part(d, { id: 'cpu', on: 'board', kind: 'lap_cpu', name: 'İşlemci', x: 234, y: 74, w: 28, h: 28, z: 4, fixed: true, paste: { old: 1, nr: 0 } });
    part(d, { id: 'battc', on: 'board', kind: 'batt_conn', name: 'Batarya konnektörü', x: 258, y: 170, w: 16, h: 14, z: 4, fixed: true, tap: true, flag: 'batt' });
    const block = part(d, { id: 'block', on: 'board', kind: 'lap_block', name: 'Bakır blok', x: 208, y: 60, w: 142, h: 52, z: 5, held: ['block_s'], paste: { old: 1, nr: 0 } });
    const fanp = part(d, { id: 'fan', on: 'board', kind: 'lap_fan', name: 'Fan', x: 298, y: 52, w: 50, h: 50, z: 6, held: ['fan_s'], dust: 1 });
    const cover = part(d, { id: 'cover', kind: 'lap_cover', name: 'Arka kapak', x: 72, y: 36, w: 300, h: 190, z: 10, held: ['cover_s'] });
    [[212, 64], [268, 64], [212, 108], [268, 108]].forEach(s => screw(d, 'block', 'block_s', s[0], s[1]));
    [[302, 56], [344, 56], [323, 98]].forEach(s => screw(d, 'fan', 'fan_s', s[0], s[1]));
    [[84, 46], [222, 46], [360, 46], [84, 216], [222, 216], [360, 216], [80, 131], [364, 131]].forEach(s => screw(d, 'cover', 'cover_s', s[0], s[1]));
    void block; void fanp; void cover;
    d.title = 'Laptop (alt görünüm)';
    return d;
  };

  /* ---------------------------------------------------------------- PC --- */
  D.pc = function (mode) {
    const build = mode === 'build';
    const d = newDev('pc', 310, 204);
    ['cab24', 'cabcpu', 'cabgpu'].forEach(k => { d.flags[k] = !build; });
    const st = build ? 'tray' : 'in';
    const mobo = part(d, { id: 'mobo', kind: 'pc_mobo', name: 'Anakart', x: 118, y: 42, w: 190, h: 150, z: 1, fixed: !build, state: st, held: ['mobo_s'] });
    part(d, { id: 'cpu', on: 'mobo', kind: 'pc_cpu', name: 'İşlemci', x: 186, y: 72, w: 28, h: 28, z: 2, fixed: !build, state: st });
    part(d, { id: 'ram1', on: 'mobo', kind: 'pc_ram', name: 'RAM 1', x: 244, y: 52, w: 7, h: 62, z: 3, fixed: !build, state: st });
    part(d, { id: 'ram2', on: 'mobo', kind: 'pc_ram', name: 'RAM 2', x: 254, y: 52, w: 7, h: 62, z: 3, fixed: !build, state: st });
    part(d, { id: 'ssd', on: 'mobo', kind: 'pc_ssd', name: 'SSD', x: 262, y: 122, w: 36, h: 10, z: 3, fixed: !build, state: st });
    part(d, { id: 'gpu', on: 'mobo', kind: 'pc_gpu', name: 'Ekran kartı', x: 100, y: 140, w: 188, h: 32, z: 4, held: ['gpu_s'], state: st });
    part(d, { id: 'cooler', on: 'mobo', kind: 'pc_cooler', name: 'CPU soğutucu', x: 172, y: 58, w: 56, h: 56, z: 5, held: ['cooler_s'], dust: 1, state: st });
    part(d, { id: 'psu', kind: 'pc_psu', name: 'PSU', x: 70, y: 196, w: 310, h: 38, z: 6, fixed: true });
    part(d, { id: 'fanR', kind: 'pc_fan', name: 'Kasa fanı', x: 76, y: 48, w: 32, h: 32, z: 3, fixed: true, dust: 1, seed: 1 });
    part(d, { id: 'fanF1', kind: 'pc_fan', name: 'Kasa fanı', x: 340, y: 44, w: 32, h: 32, z: 3, fixed: true, dust: 1, seed: 2 });
    part(d, { id: 'fanF2', kind: 'pc_fan', name: 'Kasa fanı', x: 340, y: 84, w: 32, h: 32, z: 3, fixed: true, dust: 1, seed: 3 });
    part(d, { id: 'fanF3', kind: 'pc_fan', name: 'Kasa fanı', x: 340, y: 124, w: 32, h: 32, z: 3, fixed: true, dust: 1, seed: 4 });
    part(d, { id: 'cab24', on: 'mobo', kind: 'cable', name: '24 pin kablo', x: 296, y: 96, w: 10, h: 26, z: 7, fixed: true, tap: true, flag: 'cab24', color: '#1a1c25', stripe: '#ffb703', path: [[301, 122], [301, 196]] });
    part(d, { id: 'cabcpu', on: 'mobo', kind: 'cable', name: 'CPU güç kablosu', x: 188, y: 44, w: 22, h: 7, z: 7, fixed: true, tap: true, flag: 'cabcpu', color: '#1a1c25', stripe: '#4cc9f0', path: [[199, 44], [199, 36], [90, 36], [90, 196]] });
    part(d, { id: 'cabgpu', on: 'mobo', kind: 'cable', name: 'GPU güç kablosu', x: 240, y: 132, w: 16, h: 7, z: 7, fixed: true, tap: true, flag: 'cabgpu', color: '#1a1c25', stripe: '#ef6f6c', path: [[248, 132], [248, 128], [318, 128], [318, 196]] });
    part(d, { id: 'glass', kind: 'pc_glass', name: 'Temperli cam', x: 70, y: 30, w: 310, h: 204, z: 10, held: ['glass_s'] });
    [[78, 38], [370, 38], [78, 226], [370, 226]].forEach(s => screw(d, 'glass', 'glass_s', s[0], s[1], 'thumb'));
    [[175, 61], [223, 61], [175, 109], [223, 109]].forEach(s => screw(d, 'cooler', 'cooler_s', s[0], s[1]));
    [[104, 145], [104, 167]].forEach(s => screw(d, 'gpu', 'gpu_s', s[0], s[1]));
    if (build) [[124, 48], [302, 48], [124, 186], [302, 186]].forEach(s => screw(d, 'mobo', 'mobo_s', s[0], s[1]));
    void mobo;
    // temizlik işinde vidalar ilk başta takılı (build'de de cam/soğutucu/gpu vidaları hazır)
    if (build) {
      d.screws.forEach(s => { if (s.gid === 'cooler_s' || s.gid === 'gpu_s' || s.gid === 'mobo_s') s.state = 'out'; });
    }
    d.title = 'Bilgisayar kasası (yan görünüm)';
    return d;
  };

  /* ------------------------------------------------------ ekran kartı --- */
  D.gpu = function () {
    const d = newDev('gpu', 264, 112);
    part(d, { id: 'gpu_pcb', kind: 'gpu_pcb', name: 'Ekran kartı PCB', x: 108, y: 70, w: 264, h: 112, z: 1, fixed: true, paste: { old: 1, nr: 0 } });
    part(d, { id: 'gpu_shroud', kind: 'gpu_shroud', name: 'Kart kapağı', x: 108, y: 70, w: 264, h: 112, z: 5, held: ['shroud_s'], dust: 1 });
    [[118, 80], [240, 80], [362, 80], [118, 172], [240, 172], [362, 172]].forEach(s => screw(d, 'gpu_shroud', 'shroud_s', s[0], s[1]));
    d.title = 'Ekran kartı (masa üstü)';
    return d;
  };

  /* -------------------------------------------------------- yardımcılar --- */
  D.sortedParts = dev => dev.parts.slice().sort((a, b) => a.z - b.z);

  D.groupScrews = (dev, gid) => dev.screws.filter(s => s.gid === gid);
  D.groupDone = (dev, gid, state) => dev.screws.filter(s => s.gid === gid).every(s => s.state === state);

  /* bir parça sökülünce üstünde duran parçalar onunla birlikte gider ('carried'), geri takılınca yerine döner */
  D.carry = function (dev, p) {
    dev.parts.forEach(c => { if (c.on === p.id && c.state === 'in') { c.state = 'carried'; D.carry(dev, c); } });
  };
  D.uncarry = function (dev, p) {
    dev.parts.forEach(c => { if (c.on === p.id && c.state === 'carried') { c.state = 'in'; D.uncarry(dev, c); } });
  };
  D.isAbove = function (dev, p, id) {          // p, id parçasının (dolaylı) üstünde mi?
    for (let k = 0; p && p.on && k < 6; k++) { if (p.on === id) return true; p = dev.byId[p.on]; }
    return false;
  };

  /* parçanın üzerinde durduğu parça takılı mı? (değilse parça havada kalmaz: çizilmez, tıklanmaz) */
  D.hosted = (dev, p) => { const h = p.on && dev.byId[p.on]; return !h || h.state === 'in'; };

  /* (x,y) noktasındaki en üstteki takılı parça */
  D.topAt = function (dev, x, y, ignoreId) {
    const list = D.sortedParts(dev).reverse();
    for (const p of list) {
      if (p.state !== 'in' || p.id === ignoreId || !D.hosted(dev, p)) continue;
      if (x >= p.x - 1 && x <= p.x + p.w + 1 && y >= p.y - 1 && y <= p.y + p.h + 1) return p;
    }
    return null;
  };

  /* vida görünür/erişilebilir mi: ebeveyni takılı ve üstünde başka parça yok */
  D.screwReachable = function (dev, s, ignoreId) {
    const par = dev.byId[s.part];
    if (!par || par.state !== 'in' || par.id === ignoreId) return false;
    const top = D.topAt(dev, s.x, s.y, ignoreId);
    return !!top && top.id === par.id;
  };

  D.partReachable = function (dev, p) {
    const top = D.topAt(dev, p.x + p.w / 2, p.y + p.h / 2);
    if (top && top.id === p.id) return true;
    // kenar noktalarda da dene (örn. üstüne binen fan)
    const t2 = D.topAt(dev, p.x + 3, p.y + 3);
    return !!t2 && t2.id === p.id;
  };

  D.drawPart = function (ctx, p, wb, dev, x, y, alpha) {
    cx = ctx;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (alpha != null) ctx.globalAlpha = alpha;
    const fn = PART[p.kind];
    if (fn) fn(ctx, p, wb, dev);
    ctx.restore();
  };

  /* küçük simge (tepsi için) */
  D.drawIcon = function (ctx, p, wb, dev, bx, by, bw, bh) {
    cx = ctx;
    const s = Math.min(bw / p.w, bh / p.h, 1);
    const dw = p.w * s, dh = p.h * s;
    ctx.save();
    ctx.translate(Math.round(bx + (bw - dw) / 2), Math.round(by + (bh - dh) / 2));
    ctx.scale(s, s);
    const fn = PART[p.kind];
    if (fn) fn(ctx, p, wb, dev);
    ctx.restore();
  };

  D.drawScrew = function (ctx, s, x, y, kind, state, spin) {
    cx = ctx; screwHead(x, y, kind, state, spin);
  };

  /* cihazın tamamı; skipId sürüklenen parçadır */
  D.draw = function (ctx, dev, wb, skipId) {
    cx = ctx;
    const list = D.sortedParts(dev);
    for (const p of list) {
      if (p.state !== 'in' || p.id === skipId) continue;
      if (!D.hosted(dev, p)) continue;
      if (skipId && D.isAbove(dev, p, skipId)) continue;      // sürüklenen parçayla giden parçalar da çizilmez
      D.drawPart(ctx, p, wb, dev, p.x, p.y);
      cx = ctx;
      for (const s of dev.screws) if (s.part === p.id) {
        // sürüklenen parçanın vidası çizilmez; vida deliği de sadece üstü açıksa
        screwHead(s.x, s.y, s.kind, s.state, s.ang);
      }
    }
  };

  /* dış çerçeve (laptop gövdesi / kasa) — parça olmadığında da görünür */
  D.drawFrame = function (ctx, dev) {
    cx = ctx;
    if (dev.id === 'laptop') {
      r('rgba(0,0,0,.35)', 76, 42, 300, 190);
      r('#1c1e28', 70, 34, 304, 194); r('#2b2f3b', 72, 36, 300, 190);
      r('#0f1118', 78, 40, 288, 182);
    } else if (dev.id === 'pc') {
      r('rgba(0,0,0,.35)', 74, 36, 310, 204);
      r('#20242e', 68, 28, 314, 208); r('#2b2f3b', 70, 30, 310, 204);
      r('#0c0e14', 74, 34, 302, 196);
      r('#15171e', 74, 34, 302, 196);
      // arka panel ızgarası
      for (let i = 0; i < 12; i++) r('#1c1e28', 78 + i * 24, 36, 1, 190);
    } else if (dev.id === 'gpu') {
      r('rgba(0,0,0,.35)', 112, 76, 264, 112);
    }
  };

  return D;
})();
