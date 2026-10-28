/* macro.js : "yakın çekim" adımları — masanın üstüne eğilip ince iş yaparız:
   bez ile silme, macun sürme, fırçalama, multimetre, lehim, teşhis, format,
   parça seçimi ve son test. */
'use strict';

(function () {
  const S = G.steps, T = S.types;
  const C = G.C;
  const CX = 222, CY = 131;
  const R = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

  /* ------------------------------------------------------------ arka plan --- */
  function macroBg(ctx, wb, label) {
    const a = wb.L.area;
    ctx.fillStyle = '#10161f'; ctx.fillRect(a.x, a.y, a.w, a.h);
    ctx.fillStyle = 'rgba(76,201,240,.06)';
    for (let x = a.x + 6; x < a.x + a.w; x += 12) ctx.fillRect(x, a.y, 1, a.h);
    for (let y = a.y + 6; y < a.y + a.h; y += 12) ctx.fillRect(a.x, y, a.w, 1);
    ctx.fillStyle = '#4cc9f0';
    [[a.x + 3, a.y + 3, 1, 1], [a.x + a.w - 3, a.y + 3, -1, 1], [a.x + 3, a.y + a.h - 3, 1, -1], [a.x + a.w - 3, a.y + a.h - 3, -1, -1]].forEach(c => {
      ctx.fillRect(c[2] > 0 ? c[0] : c[0] - 10, c[1] - (c[3] > 0 ? 0 : 0), 10, 1);
      ctx.fillRect(c[0], c[3] > 0 ? c[1] : c[1] - 10, 1, 10);
    });
    G.text(ctx, 'YAKIN ÇEKİM  ·  ' + label, a.x + 10, a.y + 6, { size: 11, color: '#4cc9f0' });
  }

  function needTool(wb, s) {
    if (wb.tool !== s.cfg.tool) { if (!s.warnT || wb.time - s.warnT > 1.2) { s.warnT = wb.time; wb.needTool(s.cfg.tool); } return true; }
    return false;
  }

  /* ============================================================ DİE ÇİZİMİ == */
  const DIE = { x: 172, y: 81, w: 100, h: 100 };
  const inDie = (x, y, m) => x >= DIE.x - m && x <= DIE.x + DIE.w + m && y >= DIE.y - m && y <= DIE.y + DIE.h + m;

  function drawDie(ctx, o) {
    const sub = { x: 147, y: 56, w: 150, h: 150 };
    R(ctx, 'rgba(0,0,0,.35)', sub.x + 4, sub.y + 5, sub.w, sub.h);
    R(ctx, o.gpu ? '#0f4a3a' : '#1f7a4c', sub.x, sub.y, sub.w, sub.h);
    R(ctx, o.gpu ? '#12604a' : '#2a9a62', sub.x + 3, sub.y + 3, sub.w - 6, sub.h - 6);
    for (let i = 0; i < 12; i++) {
      R(ctx, '#15171e', sub.x + 10 + i * 11, sub.y + 8, 6, 4); R(ctx, '#15171e', sub.x + 10 + i * 11, sub.y + sub.h - 12, 6, 4);
      if (i < 10) { R(ctx, '#15171e', sub.x + 8, sub.y + 20 + i * 12, 4, 6); R(ctx, '#15171e', sub.x + sub.w - 12, sub.y + 20 + i * 12, 4, 6); }
    }
    R(ctx, '#4a4f66', DIE.x - 4, DIE.y - 4, DIE.w + 8, DIE.h + 8);
    R(ctx, '#8c93a5', DIE.x, DIE.y, DIE.w, DIE.h);
    R(ctx, '#a9b0c2', DIE.x, DIE.y, DIE.w, 2); R(ctx, '#a9b0c2', DIE.x, DIE.y, 2, DIE.h);
    R(ctx, '#6d7488', DIE.x, DIE.y + DIE.h - 2, DIE.w, 2); R(ctx, '#6d7488', DIE.x + DIE.w - 2, DIE.y, 2, DIE.h);
    for (let i = 0; i < 6; i++) { R(ctx, '#7a8194', DIE.x + 8, DIE.y + 12 + i * 14, DIE.w - 16, 1); R(ctx, 'rgba(255,255,255,.08)', DIE.x + 8 + i * 14, DIE.y + 8, 6, DIE.h - 16); }
    // kirli eski macun
    if (o.cells) {
      for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
        const d = o.cells[j * 10 + i]; if (d <= 0.02) continue;
        const n = G.hash(i + 3, j + 5);
        ctx.fillStyle = (o.gpu ? 'rgba(160,170,190,' : 'rgba(126,108,84,') + ((0.55 + 0.4 * n) * d).toFixed(2) + ')';
        ctx.fillRect(DIE.x + i * 10, DIE.y + j * 10, 10, 10);
        ctx.fillStyle = 'rgba(58,48,36,' + (0.35 * d * n).toFixed(2) + ')';
        ctx.fillRect(DIE.x + i * 10 + 2, DIE.y + j * 10 + 3, 5, 4);
      }
    }
    // yeni macun / sıvı metal damlası
    if (o.r > 0) {
      const rr = Math.round(o.r);
      if (o.liquid) {
        G.disc(ctx, o.cx + 1, o.cy + 2, rr, '#5a647c'); G.disc(ctx, o.cx, o.cy, rr, '#cfd8e6'); G.disc(ctx, o.cx - 2, o.cy - 2, Math.max(1, Math.round(rr * 0.55)), '#eef4fb');
        R(ctx, '#ffffff', o.cx - Math.round(rr * 0.5), o.cy - Math.round(rr * 0.5), 3, 2);
      } else {
        G.disc(ctx, o.cx + 1, o.cy + 2, rr, '#9aa4bd'); G.disc(ctx, o.cx, o.cy, rr, '#eef2fa'); G.disc(ctx, o.cx - 2, o.cy - 2, Math.max(1, Math.round(rr * 0.5)), '#ffffff');
      }
    }
  }

  /* ================================================================ SİL ==== */
  T.wipe = {
    macro: true,
    enter(wb, s) { s.cells = new Array(100).fill(1); s.tick = 0; s.lx = null; s.ly = 0; },
    down(wb, s, x, y) {
      s.lx = x; s.ly = y;
      if (inDie(x, y, 14)) needTool(wb, s);
    },
    update(wb, s, dt) {
      if (!wb.ptr.down || wb.tool !== s.cfg.tool) { s.lx = null; return; }
      const px = wb.ptr.x, py = wb.ptr.y;
      if (!inDie(px, py, 14)) { s.lx = null; return; }
      const moved = s.lx == null ? 0 : G.dist(px, py, s.lx, s.ly);
      s.lx = px; s.ly = py;
      if (moved < 0.4) return;
      let sum = 0;
      for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
        const k = j * 10 + i, cx = DIE.x + i * 10 + 5, cy = DIE.y + j * 10 + 5;
        if (G.dist(cx, cy, px, py) < 14) s.cells[k] = Math.max(0, s.cells[k] - dt * 3.4);
        sum += s.cells[k];
      }
      s.tick -= dt; if (s.tick <= 0) { s.tick = 0.09; G.audio.sfx.rub(); }
      if (Math.random() < 0.3) wb.pop(px + G.rand(-8, 8), py + G.rand(-8, 8), s.cfg.gpu ? '#a0aabe' : '#7e6c54', 1, 16);
      if (sum <= 3.5) {
        s.cells.fill(0);
        const p = wb.findPart(s.cfg.part);
        if (p && p.paste) p.paste.old = 0;
        wb.say('Pırıl pırıl!', C.green); G.audio.sfx.success();
        wb.complete();
      }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, s.cfg.gpu ? 'Ekran kartı çekirdeği' : 'İşlemci çekirdeği');
      drawDie(ctx, { cells: s.cells, gpu: s.cfg.gpu, r: 0 });
      if (!wb.ptr.down) G.text(ctx, 'Bezi çekirdeğin üstünde gezdir', CX, 214, { size: 13, align: 'center', color: C.amber });
    },
    status(wb, s) { const sum = s.cells.reduce((a, b) => a + b, 0); return 'Temizlik %' + Math.round((1 - sum / 100) * 100); }
  };

  /* =============================================================== MACUN ==== */
  T.paste = {
    macro: true,
    enter(wb, s) {
      s.r = 0; s.hold = false; s.cx = CX; s.cy = CY; s.tick = 0;
      s.rate = s.cfg.liquid ? 8 : 15; s.min = s.cfg.ideal * 0.78; s.max = s.cfg.ideal * 1.32;
    },
    down(wb, s, x, y) {
      if (!inDie(x, y, 18)) return;
      if (needTool(wb, s)) return;
      if (s.r === 0) { s.cx = G.clamp(x, CX - 16, CX + 16); s.cy = G.clamp(y, CY - 16, CY + 16); }
      s.hold = true;
    },
    up(wb, s) {
      if (!s.hold) return;
      s.hold = false;
      const p = wb.findPart(s.cfg.part);
      if (s.r < s.min) { wb.say('Biraz daha sık — bas ve tut', C.amber); return; }
      if (p && p.paste) { p.paste.old = 0; p.paste.nr = Math.min(1.3, s.r / 50); }
      if (s.r > s.max) { wb.mistake('Fazla sıktın! Kenarlara taştı.'); }
      else { wb.say('Tam kıvamında!', C.green); G.audio.sfx.success(); }
      wb.complete();
    },
    update(wb, s, dt) {
      if (s.hold && wb.ptr.down && wb.tool === s.cfg.tool) {
        s.r = Math.min(s.cfg.ideal * 1.7, s.r + dt * s.rate);
        s.tick -= dt; if (s.tick <= 0) { s.tick = 0.11; G.audio.sfx.squeeze(); }
      } else if (s.hold) s.hold = false;
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, s.cfg.liquid ? 'Sıvı metal uygula' : 'Termal macun uygula');
      drawDie(ctx, { r: s.r, cx: s.cx, cy: s.cy, liquid: s.cfg.liquid, gpu: s.cfg.gpu });
      const ok = s.r >= s.min && s.r <= s.max;
      ctx.strokeStyle = ok ? C.green : 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(CX, CY, s.cfg.ideal, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      G.text(ctx, ok ? 'Şimdi bırak!' : 'Ekrana basılı tut, halkaya kadar sık', CX, 214, { size: 13, align: 'center', color: ok ? C.green : C.amber });
      if (s.r > s.max) G.text(ctx, 'Çok fazla!', CX, 200, { size: 14, align: 'center', color: C.red });
    },
    status(wb, s) { return s.r < s.min ? 'Az' : (s.r <= s.max ? 'İyi' : 'Fazla'); }
  };

  /* ============================================================= FIRÇALA ==== */
  const FANS = {
    lap_fan: { fans: [{ x: 222, y: 131, R: 72, n: 9 }], parts: ['fan'], title: 'Laptop fanı' },
    pc_cooler: { fans: [{ x: 222, y: 131, R: 70, n: 9 }], sq: true, parts: ['cooler'], title: 'CPU soğutucusu' },
    case_fans: { fans: [{ x: 146, y: 86, R: 40, n: 7 }, { x: 298, y: 86, R: 40, n: 7 }, { x: 146, y: 178, R: 40, n: 7 }, { x: 298, y: 178, R: 40, n: 7 }], parts: ['fanR', 'fanF1', 'fanF2', 'fanF3'], title: 'Kasa fanları' },
    gpu_fans: { fans: [{ x: 150, y: 131, R: 64, n: 11 }, { x: 294, y: 131, R: 64, n: 11 }], parts: ['gpu_shroud'], title: 'Ekran kartı fanları' }
  };

  function macroFan(ctx, f, ang) {
    G.disc(ctx, f.x, f.y, f.R, '#22252f'); G.disc(ctx, f.x, f.y, f.R - 4, '#0c0e14');
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(ang); ctx.fillStyle = '#3f4560';
    for (let i = 0; i < f.n; i++) {
      ctx.rotate(Math.PI * 2 / f.n);
      ctx.beginPath(); ctx.moveTo(3, -2); ctx.lineTo(f.R - 6, -f.R * 0.42); ctx.lineTo(f.R - 6, f.R * 0.1); ctx.lineTo(3, f.R * 0.3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    G.disc(ctx, f.x, f.y, Math.round(f.R * 0.25), '#20242e'); G.disc(ctx, f.x, f.y, Math.round(f.R * 0.12), '#4a4f66');
  }

  T.brush = {
    macro: true,
    enter(wb, s) {
      const t = FANS[s.cfg.target]; s.t = t; s.cells = []; s.tick = 0; s.lx = null; s.ly = 0;
      t.fans.forEach(f => {
        for (let y = -f.R; y < f.R; y += 8) for (let x = -f.R; x < f.R; x += 8) {
          if (Math.hypot(x + 4, y + 4) < f.R - 3) s.cells.push({ x: f.x + x, y: f.y + y, d: 1 });
        }
      });
    },
    down(wb, s, x, y) { s.lx = x; s.ly = y; if (wb.inArea(x, y)) needTool(wb, s); },
    update(wb, s, dt) {
      if (s.done) return;
      if (!wb.ptr.down || wb.tool !== s.cfg.tool || !wb.inArea(wb.ptr.x, wb.ptr.y)) { s.lx = null; return; }
      const px = wb.ptr.x, py = wb.ptr.y, moved = s.lx == null ? 0 : G.dist(px, py, s.lx, s.ly);
      s.lx = px; s.ly = py;
      if (moved < 0.4) return;
      let sum = 0;
      for (const c of s.cells) {
        if (G.dist(c.x + 4, c.y + 4, px, py) < 15) c.d = Math.max(0, c.d - dt * 4.6);
        sum += c.d;
      }
      s.tick -= dt; if (s.tick <= 0) { s.tick = 0.08; G.audio.sfx.brush(); }
      if (Math.random() < 0.5) wb.pop(px + G.rand(-6, 6), py + G.rand(-6, 6), 'rgba(190,180,166,1)', 1, 26);
      if (sum <= s.cells.length * 0.04) {
        s.cells.forEach(c => { c.d = 0; });
        s.t.parts.forEach(id => { const p = wb.findPart(id); if (p) p.dust = 0; });
        wb.say('Tertemiz!', C.green); G.audio.sfx.success();
        wb.complete();
      }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, s.t.title);
      const spin = s.done ? wb.time * 9 : 0.4;
      if (s.t.sq) {
        R(ctx, 'rgba(0,0,0,.35)', CX - 78, CY - 76, 160, 160);
        R(ctx, '#20242e', CX - 80, CY - 80, 160, 160); R(ctx, '#2e3342', CX - 78, CY - 78, 156, 156);
        for (let i = 0; i < 14; i++) R(ctx, '#4a5068', CX - 76 + i * 11, CY - 78, 2, 156);
        R(ctx, '#ffb703', CX - 80, CY + 76, 160, 4);
      }
      s.t.fans.forEach(f => macroFan(ctx, f, spin));
      for (const c of s.cells) {
        if (c.d <= 0.03) continue;
        const n = G.hash(c.x | 0, c.y | 0);
        ctx.fillStyle = 'rgba(158,148,134,' + (0.55 * c.d).toFixed(2) + ')'; ctx.fillRect(c.x, c.y, 8, 8);
        if (n > 0.45) { ctx.fillStyle = 'rgba(206,196,182,' + (0.7 * c.d).toFixed(2) + ')'; ctx.fillRect(c.x + 1 + Math.floor(n * 4), c.y + 2, 3, 2); }
      }
      if (!wb.ptr.down && !s.done) G.text(ctx, 'Fırçayla tozları süpür', CX, 220, { size: 13, align: 'center', color: C.amber });
    },
    status(wb, s) { const sum = s.cells.reduce((a, c) => a + c.d, 0); return 'Toz %' + Math.round(sum / s.cells.length * 100); }
  };

  /* =================================================== BİLEŞEN SİMGELERİ ==== */
  function comp(ctx, kind, x, y, k) {
    k = k || 1;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(k, k);
    if (kind === 'flex') { R(ctx, '#e8c35a', -10, -4, 20, 8); R(ctx, '#20242e', -12, -2, 4, 4); R(ctx, '#ffb35c', 10, -2, 8, 4); }
    else if (kind === 'conn') { R(ctx, '#20242e', -18, -5, 36, 10); for (let i = 0; i < 12; i++) R(ctx, '#e8c35a', -16 + i * 3, -3, 1, 6); }
    else if (kind === 'ic') { R(ctx, '#15171e', -8, -8, 16, 16); R(ctx, '#3a3f52', -7, -7, 14, 1); for (let i = 0; i < 4; i++) { R(ctx, '#c9ccd6', -10, -6 + i * 4, 2, 2); R(ctx, '#c9ccd6', 8, -6 + i * 4, 2, 2); } R(ctx, '#5d6273', -5, -5, 2, 2); }
    else if (kind === 'cap') { G.disc(ctx, 0, 0, 7, '#20242e'); G.disc(ctx, 0, 0, 6, '#c9ccd6'); R(ctx, '#20242e', -1, -5, 2, 10); R(ctx, '#5d6273', -5, 0, 10, 1); }
    else if (kind === 'fuse') { R(ctx, '#e8dcc0', -8, -3, 16, 6); R(ctx, '#c9ccd6', -9, -3, 3, 6); R(ctx, '#c9ccd6', 6, -3, 3, 6); R(ctx, '#7a3a2a', -4, 0, 8, 1); }
    else if (kind === 'cpu') { R(ctx, '#3a3f52', -13, -13, 26, 26); R(ctx, '#c9ccd6', -10, -10, 20, 20); R(ctx, '#eef0f8', -10, -10, 20, 1); for (let i = 0; i < 6; i++) { R(ctx, '#e8c35a', -15, -10 + i * 4, 2, 2); R(ctx, '#e8c35a', 13, -10 + i * 4, 2, 2); } }
    else if (kind === 'gpu') { R(ctx, '#15171e', -24, -10, 48, 20); R(ctx, '#2a2d38', -23, -9, 46, 18); G.disc(ctx, -9, 0, 7, '#0c0e14'); G.disc(ctx, -9, 0, 3, '#4a5068'); G.disc(ctx, 10, 0, 7, '#0c0e14'); G.disc(ctx, 10, 0, 3, '#4a5068'); R(ctx, '#ef476f', 17, -8, 5, 2); }
    else if (kind === 'ram') { R(ctx, '#15171e', -22, -6, 44, 12); R(ctx, '#7a4fc9', -20, -4, 40, 6); for (let i = 0; i < 4; i++) R(ctx, '#20242e', -18 + i * 10, -3, 8, 4); R(ctx, '#e8c35a', -22, 5, 44, 2); }
    else if (kind === 'bios') { G.disc(ctx, 0, 0, 11, '#7a8194'); G.disc(ctx, 0, 0, 9, '#c9ccd6'); G.text(ctx, 'CR2032', 0, -4, { size: 8, align: 'center', color: '#3a3f52', shadow: false }); }
    ctx.restore();
  }

  /* =========================================================== MULTİMETRE == */
  T.multi = {
    macro: true,
    enter(wb, s) {
      const pts = [
        { id: 'btn', label: 'Açma butonu flexi', x: 120, y: 86, kind: 'flex' },
        { id: 'lcd', label: 'Ekran konnektörü', x: 318, y: 86, kind: 'conn' },
        { id: 'q1', label: 'Şarj MOSFET (Q1)', x: 156, y: 160, kind: 'ic' },
        { id: 'c12', label: 'Kondansatör C12', x: 236, y: 118, kind: 'cap' },
        { id: 'reg', label: 'RAM regülatörü', x: 296, y: 172, kind: 'ic' },
        { id: 'f1', label: 'Sigorta F1', x: 128, y: 192, kind: 'fuse' }
      ];
      const fi = G.randi(2, 5);
      pts[fi].fault = true;
      s.pts = pts; s.hold = null; s.prog = 0; s.reading = 'Bir noktaya dokun'; s.readCol = C.dim; s.foundT = 0; s.found = false; s.tick = 0;
      wb.fault = { id: pts[fi].id, label: pts[fi].label };
    },
    pick(s, x, y) {
      let best = null, bd = 20;
      for (const p of s.pts) { const d = G.dist(x, y, p.x, p.y); if (d < bd && !p.tested) { bd = d; best = p; } }
      return best;
    },
    down(wb, s, x, y) {
      if (s.found) return;
      const p = T.multi.pick(s, x, y);
      if (!p) return;
      if (needTool(wb, s)) return;
      s.hold = p; s.prog = 0;
    },
    move(wb, s, x, y) {
      if (!wb.ptr.down || s.found) return;
      const p = T.multi.pick(s, x, y);
      if (p !== s.hold) { s.hold = p; s.prog = 0; }
    },
    up(wb, s) { s.hold = null; s.prog = 0; },
    update(wb, s, dt) {
      if (s.found) { s.foundT -= dt; if (s.foundT <= 0) wb.complete(); return; }
      if (!s.hold || !wb.ptr.down || wb.tool !== s.cfg.tool) { s.prog = Math.max(0, s.prog - dt * 3); if (!wb.ptr.down) s.hold = null; return; }
      s.prog += dt / 0.55;
      s.tick -= dt; if (s.tick <= 0) { s.tick = 0.1; G.audio.sfx.tick(); }
      if (s.prog >= 1) {
        const p = s.hold; p.tested = true; s.hold = null; s.prog = 0;
        if (p.fault) {
          s.reading = '0.00 Ω  KISA DEVRE!'; s.readCol = C.red; s.found = true; s.foundT = 1.3;
          G.audio.sfx.buzz(); G.audio.sfx.beep(1200); wb.pop(p.x, p.y, '#ef6f6c', 14, 50);
          wb.say('Arızayı buldun: ' + p.label, C.red, 2.4);
        } else {
          const v = (3 + Math.random() * 0.4).toFixed(2);
          s.reading = p.label.split(' ')[0] + ': normal  ' + v + ' V'; s.readCol = C.green;
          G.audio.sfx.beep(880); wb.pop(p.x, p.y, '#8ac926', 6, 30);
        }
      }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, 'Anakart kontrolü');
      R(ctx, 'rgba(0,0,0,.35)', 96, 57, 260, 160);
      R(ctx, '#175e3a', 92, 51, 260, 160); R(ctx, '#1f7a4c', 95, 54, 254, 154);
      for (let i = 0; i < 22; i++) {
        const x = 100 + Math.floor(G.hash(i, 1) * 230), y = 58 + Math.floor(G.hash(1, i) * 140);
        R(ctx, '#2a9a62', x, y, 12 + Math.floor(G.hash(i, 5) * 34), 1); R(ctx, '#2a9a62', x, y, 1, 6 + Math.floor(G.hash(5, i) * 22));
      }
      R(ctx, '#15171e', 190, 150, 28, 28); R(ctx, '#15171e', 260, 70, 22, 22);
      const p = S.pulse(wb.time);
      for (const pt of s.pts) {
        comp(ctx, pt.kind, pt.x, pt.y, 1.5);
        if (pt.tested) {
          const bad = pt.fault;
          if (bad) { G.disc(ctx, pt.x, pt.y, 14, 'rgba(239,111,108,.35)'); }
          G.text(ctx, bad ? '✕' : '✓', pt.x + 12, pt.y - 20, { size: 16, color: bad ? C.red : C.green });
        } else if (!s.found) S.ring(ctx, pt.x, pt.y, 13 + p * 2, 'rgba(255,200,87,.7)', 1);
        ctx.font = '11px ' + G.FONT;
        const w = ctx.measureText(pt.label).width + 6;
        ctx.fillStyle = 'rgba(10,8,18,.72)'; ctx.fillRect(Math.round(pt.x - w / 2), pt.y + 12, Math.round(w), 11);
        G.text(ctx, pt.label, pt.x, pt.y + 12, { size: 11, align: 'center', color: pt.tested ? (pt.fault ? C.red : C.green) : C.cream, shadow: false });
      }
      if (s.hold) S.arcp(ctx, s.hold.x, s.hold.y, 16, s.prog, C.teal, 2.5);
      // multimetre LCD
      R(ctx, '#20242e', 232, 30, 156, 18); R(ctx, '#9bd6a8', 234, 32, 152, 14);
      G.text(ctx, s.reading, 310, 32, { size: 13, align: 'center', color: s.found ? '#8a1a1a' : '#173a24', shadow: false });
    },
    status(wb, s) { return s.pts.filter(p => p.tested).length + '/' + s.pts.length + ' nokta'; }
  };

  /* ================================================================ LEHİM == */
  T.solder = {
    macro: true,
    enter(wb, s) {
      s.mode = s.cfg.mode || 'replace';
      s.label = (wb.fault && wb.fault.label) || 'Parça';
      s.comp = { lift: 0, on: s.mode === 'replace' };
      s.phase = s.mode === 'replace' ? 0 : 2;
      s.pads = s.mode === 'replace'
        ? [{ x: 178, y: 131, heat: 0, st: 'old' }, { x: 266, y: 131, heat: 0, st: 'old' }]
        : [{ x: 178, y: 111, heat: 0, st: 'cracked' }, { x: 178, y: 151, heat: 0, st: 'cracked' }, { x: 266, y: 111, heat: 0, st: 'cracked' }, { x: 266, y: 151, heat: 0, st: 'cracked' }];
      s.hold = null; s.tick = 0; s.newX = 338; s.newY = 196; s.dragging = false; s.popT = 0;
      wb.tool = s.phase === 0 ? 'lehim' : (s.phase === 1 ? 'el' : 'lehim');
      wb.heat = 0;
    },
    pickPad(s, x, y) {
      for (const p of s.pads) if (G.dist(x, y, p.x, p.y) < 18) return p;
      return null;
    },
    down(wb, s, x, y) {
      if (s.phase === 1) {
        if (G.dist(x, y, s.newX, s.newY) < 26) { if (needTool(wb, { cfg: { tool: 'el' }, warnT: 0 })) return; s.dragging = true; s.dx = x; s.dy = y; G.audio.sfx.click(); }
        return;
      }
      const p = T.solder.pickPad(s, x, y);
      if (!p || p.st === 'done') return;
      if (wb.tool !== 'lehim') { wb.needTool('lehim'); return; }
      s.hold = p;
    },
    move(wb, s, x, y) {
      if (s.phase === 1 && s.dragging) { s.dx = x; s.dy = y; return; }
      if (!wb.ptr.down) return;
      const p = T.solder.pickPad(s, x, y);
      if (p !== s.hold && (!p || p.st !== 'done')) s.hold = p;
    },
    up(wb, s, x, y) {
      if (s.phase === 1 && s.dragging) {
        s.dragging = false;
        if (G.dist(x, y, CX, CY) < 34) {
          s.comp.on = true; s.comp.lift = 0; s.phase = 2; wb.tool = 'lehim';
          s.pads.forEach(p => { p.heat = 0; p.st = 'cold'; });
          G.audio.sfx.snap(); wb.pop(CX, CY, '#ffd166', 10, 40); wb.say('Şimdi ayakları lehimle', C.teal);
        }
        return;
      }
      // lehim fazında bırakınca: ideal aralıktaysa tamam
      if (s.phase === 2 && s.hold && s.hold.heat >= 1 && s.hold.heat <= 1.9) {
        s.hold.st = 'done'; G.audio.sfx.snap(); wb.pop(s.hold.x, s.hold.y, '#c9ccd6', 8, 30);
        if (s.pads.every(p => p.st === 'done')) { wb.say('Lehimler parlak, tam!', C.green); G.audio.sfx.success(); wb.complete(); }
      }
      s.hold = null; wb.heat = 0;
    },
    update(wb, s, dt) {
      if (s.phase === 0 && s.comp.lift > 0) { /* sökülen parça uçuyor */ }
      if (s.comp.on === false && s.phase === 1) s.comp.lift = Math.min(1, s.comp.lift + dt * 2);
      const h = s.hold;
      const heating = h && wb.ptr.down && wb.tool === 'lehim' && (s.phase === 0 || s.phase === 2);
      s.pads.forEach(p => { if (p !== h || !heating) { if (p.st !== 'done') p.heat = Math.max(0, p.heat - dt * (s.phase === 0 && p.st === 'melt' ? 0 : 0.8)); } });
      wb.heat = heating ? Math.min(1, h.heat) : 0;
      if (!heating) return;
      s.tick -= dt; if (s.tick <= 0) { s.tick = 0.1; G.audio.sfx.solder(); }
      if (Math.random() < 0.4) wb.spark(h.x + G.rand(-4, 4), h.y);
      if (s.phase === 0) {
        h.heat = Math.min(1.2, h.heat + dt / 1.1);
        if (h.heat >= 1 && h.st !== 'melt') { h.st = 'melt'; G.audio.sfx.beep(660); }
        if (s.pads.every(p => p.st === 'melt')) {
          s.comp.on = false; s.phase = 1; s.hold = null; wb.tool = 'el'; wb.heat = 0;
          wb.say('Eski parça söküldü — yenisini yerine sürükle', C.teal, 2.4); G.audio.sfx.pop();
        }
      } else if (s.phase === 2) {
        h.heat += dt / 0.9;
        if (h.heat > 1.9) {
          h.heat = 0; s.hold = null; wb.heat = 0;
          wb.mistake('Fazla ısıttın! Pad yandı — tekrar dene.');
        }
      }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, s.mode === 'replace' ? 'Parça değişimi: ' + s.label : 'Lehim tamiri: ' + s.label);
      R(ctx, 'rgba(0,0,0,.35)', 124, 76, 200, 120);
      R(ctx, '#175e3a', 120, 72, 200, 120); R(ctx, '#1f7a4c', 123, 75, 194, 114);
      for (let i = 0; i < 12; i++) R(ctx, '#2a9a62', 128 + i * 15, 82 + (i % 3) * 30, 10, 1);
      R(ctx, '#2a9a62', 178, 131, 88, 3);
      // bileşen
      if (s.comp.on) {
        const lift = s.comp.lift;
        R(ctx, '#15171e', 190, 116, 64, 30); R(ctx, '#3a3f52', 190, 116, 64, 2);
        R(ctx, '#c9ccd6', 187, 120, 6, 22); R(ctx, '#c9ccd6', 251, 120, 6, 22);
        G.text(ctx, s.label.split(' ')[0], 222, 122, { size: 13, align: 'center', color: '#9096a6', shadow: false });
        void lift;
      } else if (s.phase === 1) {
        // sökülen eski parça yana düşer
        const k = s.comp.lift;
        R(ctx, '#3a1a1a', 190 - Math.round(k * 60), 116 + Math.round(k * 50), 64, 30);
      }
      // pad'ler
      const p = S.pulse(wb.time);
      for (const pd of s.pads) {
        const col = pd.st === 'done' ? '#dfe6f2' : (pd.st === 'melt' ? '#ff9a4a' : (pd.st === 'cracked' ? '#6a5a44' : '#c9ccd6'));
        G.disc(ctx, pd.x, pd.y, 8, '#0c0e14'); G.disc(ctx, pd.x, pd.y, 6, col);
        if (pd.st === 'done') { G.disc(ctx, pd.x, pd.y, 5, '#eef4fb'); R(ctx, '#ffffff', pd.x - 2, pd.y - 3, 2, 2); }
        if (pd.st === 'cracked') { R(ctx, '#0c0e14', pd.x - 4, pd.y - 1, 8, 1); }
        if (pd.st === 'melt') G.disc(ctx, pd.x, pd.y, 4, '#ffd166');
        if (pd.st !== 'done' && (s.phase === 0 || s.phase === 2)) S.ring(ctx, pd.x, pd.y, 13 + p * 2, s.hold === pd ? C.green : C.amber, 1.5);
        if (pd.heat > 0.02 && pd.st !== 'done') {
          ctx.fillStyle = '#15121e'; ctx.fillRect(pd.x - 16, pd.y - 22, 32, 6);
          ctx.fillStyle = pd.heat >= 1 && pd.heat <= 1.9 ? C.green : (pd.heat > 1.9 ? C.red : C.amber);
          ctx.fillRect(pd.x - 15, pd.y - 21, Math.round(30 * Math.min(1, pd.heat / 1.9)), 4);
          if (s.phase === 2) { ctx.fillStyle = 'rgba(138,201,38,.6)'; ctx.fillRect(pd.x - 15 + Math.round(30 * (1 / 1.9)), pd.y - 22, 1, 6); }
        }
      }
      // yeni parça kutusu
      if (s.phase === 1) {
        R(ctx, '#20243a', 296, 172, 84, 48); ctx.strokeStyle = C.edge; ctx.lineWidth = 1; ctx.strokeRect(296.5, 172.5, 83, 47);
        G.text(ctx, 'YENİ PARÇA', 338, 174, { size: 10, align: 'center', color: C.dim });
        const px = s.dragging ? s.dx : s.newX, py = s.dragging ? s.dy : s.newY;
        R(ctx, '#15171e', px - 32, py - 15, 64, 30); R(ctx, '#3a3f52', px - 32, py - 15, 64, 2);
        R(ctx, '#c9ccd6', px - 35, py - 11, 6, 22); R(ctx, '#c9ccd6', px + 29, py - 11, 6, 22);
        if (!s.dragging) S.dashRect(ctx, CX - 34, CY - 18, 68, 36, C.amber, wb.time);
      }
      const hint = s.phase === 0 ? 'Havyayı pad\'lere bas: lehim erisin' : (s.phase === 1 ? 'Yeni parçayı yerine sürükle' : 'Basılı tut, yeşil bölgede bırak');
      G.text(ctx, hint, CX, 218, { size: 13, align: 'center', color: C.amber });
    },
    status(wb, s) { return s.pads.filter(p => p.st === 'done').length + '/' + s.pads.length; }
  };

  /* ============================================================== TEŞHİS ==== */
  T.diag = {
    macro: true,
    enter(wb, s) {
      const comps = [
        { id: 'cpu', name: 'İşlemci (CPU)', kind: 'cpu', test: 'Başka bilgisayarda deneniyor...' },
        { id: 'gpu', name: 'Ekran kartı', kind: 'gpu', test: 'Test yuvasına takıldı...' },
        { id: 'ram', name: 'RAM', kind: 'ram', test: 'Memtest çalışıyor...' },
        { id: 'bios', name: 'BIOS pili', kind: 'bios', test: 'Voltaj ölçülüyor...' }
      ];
      const fi = G.randi(0, 3);
      comps[fi].fault = true;
      wb.fault = { id: comps[fi].id, label: comps[fi].name, repairable: comps[fi].id !== 'bios' && Math.random() < 0.55 };
      s.comps = comps; s.testing = null; s.prog = 0; s.foundT = 0; s.found = false;
      comps.forEach((c, i) => { c.rect = { x: 62 + (i % 2) * 160, y: 40 + Math.floor(i / 2) * 96, w: 150, h: 86 }; c.btn = { x: c.rect.x + 82, y: c.rect.y + 60, w: 62, h: 20 }; c.res = null; });
    },
    down(wb, s, x, y) {
      if (s.testing || s.found) return;
      for (const c of s.comps) {
        if (c.res || !S.hit(x, y, c.btn)) continue;
        if (needTool(wb, s)) return;
        s.testing = c; s.prog = 0; G.audio.sfx.click();
      }
    },
    update(wb, s, dt) {
      if (s.found) { s.foundT -= dt; if (s.foundT <= 0) wb.complete(); return; }
      if (!s.testing) return;
      s.prog += dt / 1.0;
      if (Math.floor(s.prog * 10) !== Math.floor((s.prog - dt) * 10)) G.audio.sfx.tick();
      if (s.prog >= 1) {
        const c = s.testing; s.testing = null;
        if (c.fault) { c.res = 'bad'; s.found = true; s.foundT = 1.2; G.audio.sfx.buzz(); wb.say('Arıza: ' + c.name, C.red, 2.2); wb.pop(c.rect.x + 40, c.rect.y + 30, '#ef6f6c', 14, 50); }
        else { c.res = 'ok'; G.audio.sfx.beep(880); wb.pop(c.rect.x + 40, c.rect.y + 30, '#8ac926', 8, 30); }
      }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, 'Test tezgahı');
      for (const c of s.comps) {
        const r = c.rect;
        G.pbox(ctx, r.x, r.y, r.w, r.h, '#1a2030', c.res === 'bad' ? C.red : (c.res === 'ok' ? C.green : C.edge));
        R(ctx, '#0f131c', r.x + 6, r.y + 6, 62, 40);
        comp(ctx, c.kind, r.x + 37, r.y + 26, c.kind === 'gpu' || c.kind === 'ram' ? 1.05 : 1.4);
        G.text(ctx, c.name, r.x + 74, r.y + 8, { size: 13, color: C.cream });
        const resTxt = c.res === 'ok' ? 'SAĞLAM' : (c.res === 'bad' ? 'ARIZALI' : (s.testing === c ? 'test...' : 'bekliyor'));
        G.text(ctx, resTxt, r.x + 74, r.y + 24, { size: 13, color: c.res === 'ok' ? C.green : (c.res === 'bad' ? C.red : C.dim) });
        if (s.testing === c) {
          R(ctx, '#0f131c', r.x + 6, r.y + 52, 66, 8); R(ctx, C.teal, r.x + 7, r.y + 53, Math.round(64 * s.prog), 6);
          G.text(ctx, c.test, r.x + 6, r.y + 64, { size: 11, color: C.dim });
        } else if (!c.res) {
          S.button(ctx, c.btn.x, c.btn.y, c.btn.w, c.btn.h, 'TEST ET', C.teal, 13);
        }
      }
      G.text(ctx, 'Parçaları tek tek test et, arızalıyı bul', CX, 224, { size: 13, align: 'center', color: C.amber });
    },
    status(wb, s) { return s.comps.filter(c => c.res).length + '/4 test'; }
  };

  /* ========================================================= PARÇA DEĞİŞTİR == */
  T.swap = {
    macro: true,
    enter(wb, s) {
      s.phase = 0; s.t = 0; s.dragging = false; s.dx = 0; s.dy = 0;
      s.f = wb.fault || { id: 'ram', label: 'RAM' };
      s.kind = s.f.id === 'bios' ? 'bios' : s.f.id;
      wb.tool = 'el';
    },
    down(wb, s, x, y) {
      if (s.phase === 0 && G.dist(x, y, CX, CY) < 40) {
        if (needTool(wb, { cfg: { tool: 'el' }, warnT: 0 })) return;
        s.phase = 1; s.t = 0; G.audio.sfx.pop(); wb.pop(CX, CY, '#ef6f6c', 12, 50);
        wb.say('Bozuk parça sökülüp atıldı', C.teal);
      } else if (s.phase === 2 && G.dist(x, y, 338, 196) < 36) { s.dragging = true; s.dx = x; s.dy = y; G.audio.sfx.click(); }
    },
    move(wb, s, x, y) { if (s.dragging) { s.dx = x; s.dy = y; } },
    up(wb, s, x, y) {
      if (!s.dragging) return;
      s.dragging = false;
      if (G.dist(x, y, CX, CY) < 40) {
        s.phase = 3; G.audio.sfx.snap(); wb.pop(CX, CY, '#8ac926', 12, 40); wb.say('Yeni parça takıldı', C.green); G.audio.sfx.success();
        wb.complete();
      }
    },
    update(wb, s, dt) { if (s.phase === 1) { s.t += dt; if (s.t > 0.6) { s.phase = 2; wb.say('Yeni parçayı yuvaya sürükle', C.teal); } } },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, 'Parça değişimi: ' + s.f.label);
      R(ctx, '#175e3a', 122, 76, 200, 110); R(ctx, '#1f7a4c', 125, 79, 194, 104);
      G.disc(ctx, CX, CY, 34, '#0f131c'); G.disc(ctx, CX, CY, 31, '#151b28');
      if (s.phase === 0) { comp(ctx, s.kind, CX, CY, 1.8); G.disc(ctx, CX, CY, 36, 'rgba(239,111,108,.22)'); S.ring(ctx, CX, CY, 38 + S.pulse(wb.time) * 3, C.amber, 1.5); }
      if (s.phase === 1) { comp(ctx, s.kind, CX + s.t * 200, CY - Math.sin(s.t * 5) * 30 + s.t * 60, 1.8 * (1 - s.t * 0.4)); }
      if (s.phase === 3) comp(ctx, s.kind, CX, CY, 1.8);
      if (s.phase === 2) {
        S.dashRect(ctx, CX - 36, CY - 36, 72, 72, C.amber, wb.time);
        R(ctx, '#20243a', 296, 168, 84, 56); ctx.strokeStyle = C.edge; ctx.lineWidth = 1; ctx.strokeRect(296.5, 168.5, 83, 55);
        G.text(ctx, 'YEDEK PARÇA', 338, 170, { size: 10, align: 'center', color: C.dim });
        if (s.dragging) comp(ctx, s.kind, s.dx, s.dy, 1.8); else comp(ctx, s.kind, 338, 196, 1.5);
      }
      const hint = s.phase === 0 ? 'Bozuk parçaya dokun (sök)' : (s.phase === 2 ? 'Yedek parçayı yuvaya sürükle' : '');
      G.text(ctx, hint, CX, 220, { size: 13, align: 'center', color: C.amber });
    }
  };

  /* Tamir: teşhisin sonucuna göre lehim ya da parça değişimi */
  T.fix = {
    macro: true,
    enter(wb, s) {
      const rep = !!(wb.fault && wb.fault.repairable);
      if (rep) s.cfg.mode = 'repair';
      s.impl = rep ? T.solder : T.swap;
      s.cfg.txt = rep ? 'Arıza tamir edilebiliyor: anakartı lehimle onar.' : 'Arıza tamir edilemiyor: yeni parça tak.';
      s.impl.enter(wb, s);
    },
    down(wb, s, x, y) { if (s.impl.down) s.impl.down(wb, s, x, y); },
    move(wb, s, x, y) { if (s.impl.move) s.impl.move(wb, s, x, y); },
    up(wb, s, x, y) { if (s.impl.up) s.impl.up(wb, s, x, y); },
    update(wb, s, dt) { if (s.impl.update) s.impl.update(wb, s, dt); },
    draw(wb, s, ctx) { s.impl.draw(wb, s, ctx); },
    status(wb, s) { return s.impl.status ? s.impl.status(wb, s) : ''; }
  };

  /* ================================================================ FORMAT == */
  T.format = {
    macro: true,
    enter(wb, s) { s.phase = 0; s.prog = 0; s.tick = 0; s.doneT = 0; wb.tool = 'el'; },
    down(wb, s, x, y) {
      if (s.phase === 0 && S.hit(x, y, { x: 190, y: 172, w: 64, h: 34 })) { s.phase = 1; G.audio.sfx.snap(); wb.say('USB bellek takıldı', C.teal); }
      else if (s.phase === 1 && S.hit(x, y, { x: 182, y: 176, w: 80, h: 30 })) { s.phase = 2; G.audio.sfx.boot(); }
    },
    update(wb, s, dt) {
      if (s.phase !== 2) return;
      s.prog += dt / 4.6;
      s.tick -= dt; if (s.tick <= 0) { s.tick = 0.25; G.audio.sfx.tick(); }
      if (s.prog >= 1) { s.phase = 3; wb.say('Sistem kuruldu!', C.green); G.audio.sfx.success(); wb.complete(); }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, 'Format ve kurulum');
      R(ctx, '#15171e', 108, 40, 228, 128); R(ctx, '#0a0c12', 114, 46, 216, 112);
      R(ctx, '#3a3f52', 200, 168, 44, 10); R(ctx, '#3a3f52', 184, 176, 76, 4);
      const scr = { x: 114, y: 46 };
      if (s.phase === 0) {
        G.text(ctx, 'Format için USB belleği tak', 222, 92, { size: 14, align: 'center', color: C.cream });
        G.text(ctx, 'Sistem: SoftArchX PC', 222, 110, { size: 12, align: 'center', color: C.dim });
        R(ctx, '#c9ccd6', 196, 180, 52, 20); R(ctx, '#4cc9f0', 200, 183, 22, 14); R(ctx, '#e8c35a', 244, 184, 8, 12);
        S.dashRect(ctx, 190, 174, 64, 32, C.amber, wb.time);
      } else if (s.phase === 1) {
        G.text(ctx, 'BIOS — Boot menüsü', 222, 62, { size: 14, align: 'center', color: C.teal });
        G.text(ctx, 'Açılışta F12 tuşuna bas', 222, 92, { size: 14, align: 'center', color: C.cream });
        R(ctx, '#c9ccd6', 190, 178, 64, 26); R(ctx, '#eef0f8', 190, 178, 64, 3); G.text(ctx, 'F12', 222, 182, { size: 16, align: 'center', color: '#2a2d38', shadow: false });
        S.dashRect(ctx, 182, 174, 80, 34, C.amber, wb.time);
      } else {
        G.text(ctx, 'Kurulum sürüyor', 222, 56, { size: 14, align: 'center', color: C.teal });
        const lines = ['Dosyalar kopyalanıyor...', 'Özellikler yükleniyor...', 'Sürücüler kuruluyor...', 'Güncellemeler yapılıyor...', 'Son dokunuşlar...'];
        lines.forEach((ln, i) => { if (s.prog * 5 >= i) G.text(ctx, (s.prog * 5 > i + 1 ? '✓ ' : '› ') + ln, scr.x + 14, 78 + i * 14, { size: 12, color: s.prog * 5 > i + 1 ? C.green : C.cream }); });
        R(ctx, '#20243a', 130, 146, 184, 8); R(ctx, C.green, 131, 147, Math.round(182 * Math.min(1, s.prog)), 6);
        G.text(ctx, '%' + Math.round(Math.min(1, s.prog) * 100), 222, 130, { size: 14, align: 'center', color: C.amber });
      }
    }
  };

  /* ================================================================ SEÇİM ==== */
  const OPTS = {
    cpu: ['4 çekirdek', '6 çekirdek', '8 çekirdek'],
    gpu: ['4 GB kart', '8 GB kart', '16 GB kart'],
    ram: ['8 GB RAM', '16 GB RAM', '32 GB RAM']
  };
  T.pick = {
    macro: true,
    enter(wb, s) { s.sel = [-1, -1, -1]; s.profile = (wb.customer && wb.customer.profile) || { name: 'Genel kullanım', want: [1, 1, 1], text: 'Dengeli bir bilgisayar istiyor.' }; wb.tool = 'el'; s.doneOnce = false; },
    cols: ['cpu', 'gpu', 'ram'],
    colX: [62, 170, 278],
    down(wb, s, x, y) {
      if (s.doneOnce) return;
      for (let c = 0; c < 3; c++) for (let o = 0; o < 3; o++) {
        if (S.hit(x, y, { x: T.pick.colX[c], y: 84 + o * 34, w: 104, h: 30 })) { s.sel[c] = o; G.audio.sfx.click(); return; }
      }
      if (S.hit(x, y, { x: 152, y: 192, w: 140, h: 26 }) && s.sel.every(v => v >= 0)) {
        let bad = 0;
        s.sel.forEach((v, i) => { if (v !== s.profile.want[i]) bad++; });
        s.doneOnce = true;
        if (bad === 0) { wb.say('Tam istediği gibi bir set!', C.green); G.audio.sfx.success(); }
        else { wb.mistakes += bad; G.audio.sfx.deny(); wb.say(bad + ' parça müşterinin isteğine tam uymuyor', C.amber, 2.4); }
        wb.complete();
      }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, 'Parça seçimi');
      G.text(ctx, 'Müşteri: ' + s.profile.name, CX, 34, { size: 15, align: 'center', color: C.cream });
      G.text(ctx, s.profile.text, CX, 52, { size: 13, align: 'center', color: C.dim });
      const heads = ['İŞLEMCİ', 'EKRAN KARTI', 'BELLEK'];
      for (let c = 0; c < 3; c++) {
        G.text(ctx, heads[c], T.pick.colX[c] + 52, 70, { size: 12, align: 'center', color: C.teal });
        for (let o = 0; o < 3; o++) {
          const on = s.sel[c] === o, rc = { x: T.pick.colX[c], y: 84 + o * 34, w: 104, h: 30 };
          G.pbox(ctx, rc.x, rc.y, rc.w, rc.h, on ? '#3a5a3a' : '#1a2030', on ? C.green : C.edge);
          G.text(ctx, OPTS[T.pick.cols[c]][o], rc.x + 52, rc.y + 8, { size: 14, align: 'center', color: on ? C.cream : C.dim });
          G.text(ctx, ['₺', '₺₺', '₺₺₺'][o], rc.x + rc.w - 4, rc.y + 1, { size: 10, align: 'right', color: C.amber, shadow: false });
        }
      }
      const ready = s.sel.every(v => v >= 0);
      S.button(ctx, 152, 192, 140, 26, ready ? 'ONAYLA' : 'Seçim yap', ready ? C.green : '#4a4560', 14);
    },
    status(wb, s) { return s.sel.filter(v => v >= 0).length + '/3 seçildi'; }
  };

  /* ================================================================ TEST ==== */
  T.power = {
    macro: true,
    enter(wb, s) {
      s.phase = 0; s.t = 0; s.line = 0; s.lt = 0;
      const dev = s.cfg.kind === 'pc' ? 'PC' : 'Laptop';
      s.lines = ['BIOS ' + dev + ' V1.4 ......... OK', 'CPU sıcaklığı: ' + G.randi(36, 44) + ' °C', 'Fan devri: ' + G.randi(1900, 2600) + ' rpm', 'RAM testi ............. OK', 'Depolama bulundu ...... OK', 'Sistem açılıyor...'];
      wb.tool = 'el';
    },
    down(wb, s, x, y) { if (s.phase === 0 && S.hit(x, y, { x: 172, y: 184, w: 100, h: 30 })) { s.phase = 1; G.audio.sfx.boot(); wb.rgb = true; } },
    update(wb, s, dt) {
      if (s.phase === 1) {
        s.lt += dt;
        if (s.lt > 0.55) { s.lt = 0; s.line++; G.audio.sfx.tick(); if (s.line >= s.lines.length) { s.phase = 2; s.t = 0; wb.say('Çalışıyor!', C.green, 2); G.audio.sfx.success(); } }
      } else if (s.phase === 2) { s.t += dt; if (s.t > 1.0) { wb.rgb = false; wb.complete(); } }
    },
    draw(wb, s, ctx) {
      macroBg(ctx, wb, 'Son test');
      R(ctx, '#15171e', 112, 38, 220, 132); R(ctx, s.phase === 0 ? '#0a0c12' : '#0b1626', 118, 44, 208, 120);
      R(ctx, '#3a3f52', 204, 170, 36, 8); R(ctx, '#3a3f52', 188, 178, 68, 4);
      if (s.phase === 0) {
        G.text(ctx, 'Ekran kapalı', 222, 94, { size: 15, align: 'center', color: '#3a4a60' });
        S.button(ctx, 172, 184, 100, 30, 'GÜCÜ AÇ', C.green, 16);
        S.dashRect(ctx, 170, 182, 104, 34, C.amber, wb.time);
      } else {
        for (let i = 0; i < Math.min(s.line + 1, s.lines.length); i++) G.text(ctx, s.lines[i], 128, 50 + i * 13, { size: 12, color: i === s.lines.length - 1 ? C.amber : '#8aff9a' });
        if (s.phase === 2) {
          R(ctx, 'rgba(0,0,0,.55)', 118, 44, 208, 120);
          G.text(ctx, 'ÇALIŞIYOR!', 222, 88, { size: 22, align: 'center', color: C.green, font: G.FONT });
          G.text(ctx, 'SoftArchX', 222, 116, { size: 14, align: 'center', color: C.amber });
        }
        const k = Math.floor(wb.time * 8) % 2; R(ctx, k ? '#4cc9f0' : '#2a8aa8', 320, 160, 4, 3);
      }
    }
  };
})();
