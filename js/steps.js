/* steps.js : cihaz üzerindeki adımlar — vida sök/tak, parça çıkar/yerleştir,
   konnektöre dokun, görünüm değiştir. (Yakın çekim adımları macro.js'te) */
'use strict';

G.steps = (function () {
  const S = { types: {} };
  const T = S.types;
  const C = G.C, D = G.devices;

  /* --------------------------------------------------------- ortak araçlar --- */
  S.pulse = t => 0.5 + 0.5 * Math.sin(t * 6);

  S.ring = function (ctx, x, y, r, col, w) {
    ctx.strokeStyle = col; ctx.lineWidth = w || 1.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  };
  S.arcp = function (ctx, x, y, r, p, col, w) {
    ctx.strokeStyle = col; ctx.lineWidth = w || 2.5;
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, p)); ctx.stroke();
  };
  S.dashRect = function (ctx, x, y, w, h, col, t) {
    ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
    ctx.lineDashOffset = -(t * 14) % 7;
    ctx.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, w, h);
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
  };
  S.button = function (ctx, x, y, w, h, label, col, size) {
    G.pbox(ctx, x, y, w, h, G.shade(col, -0.55), col);
    G.text(ctx, label, x + w / 2, y + Math.round((h - (size || 14)) / 2) - 1, { size: size || 14, align: 'center', color: C.cream });
  };
  S.hit = (x, y, rc) => x >= rc.x && x <= rc.x + rc.w && y >= rc.y && y <= rc.y + rc.h;

  /* ============================================================== VİDA ===== */
  function screwStep(out) {
    const from = out ? 'in' : 'out', to = out ? 'out' : 'in';

    function pick(wb, s, x, y) {
      let best = null, bd = 12;
      for (const sc of s.list) {
        if (sc.state !== from || !D.screwReachable(wb.dev, sc)) continue;
        const d = G.dist(x, y, sc.x, sc.y);
        if (d < bd) { bd = d; best = sc; }
      }
      return best;
    }

    return {
      enter(wb, s) { s.list = D.groupScrews(wb.dev, s.cfg.g); s.cur = null; s.prog = 0; s.tick = 0; },
      down(wb, s, x, y) {
        if (!wb.inArea(x, y)) return;
        const sc = pick(wb, s, x, y);
        if (!sc) return;
        if (wb.tool !== 'tornavida') { wb.needTool('tornavida'); return; }
        if (!out && wb.dish <= 0) { wb.say('Vida kabı boş!', C.red); G.audio.sfx.deny(); return; }
        s.cur = sc; s.prog = 0;
      },
      move(wb, s, x, y) {
        if (!wb.ptr.down || wb.tool !== 'tornavida') return;
        const sc = pick(wb, s, x, y);
        if (sc !== s.cur) {
          if (sc && !out && wb.dish <= 0) return;
          s.cur = sc; s.prog = 0;
        }
      },
      up(wb, s) { s.cur = null; },
      update(wb, s, dt) {
        if (s.cur && wb.ptr.down && wb.tool === 'tornavida') {
          s.prog += dt / ((G.perk && G.perk.screw) || 0.3); s.cur.ang += dt * 16; s.tick -= dt;
          if (s.tick <= 0) { s.tick = 0.07; G.audio.sfx.ratchet(Math.min(1, s.prog)); }
          if (s.prog >= 1) {
            const sc = s.cur;
            sc.state = to; sc.ang = 0;
            if (out) wb.dish++; else wb.dish--;
            wb.flyScrew(sc.x, sc.y, out);
            wb.pop(sc.x, sc.y, '#ffd166', 5, 26);
            s.cur = null; s.prog = 0;
            if (D.groupDone(wb.dev, s.cfg.g, to)) wb.complete();
          }
        } else s.prog = Math.max(0, s.prog - dt * 3);
      },
      draw(wb, s, ctx) {
        const p = S.pulse(wb.time);
        for (const sc of s.list) {
          if (sc.state !== from || !D.screwReachable(wb.dev, sc)) continue;
          S.ring(ctx, sc.x, sc.y, 7 + p * 2, s.cur === sc ? C.green : C.amber, 1.5);
        }
        if (s.cur) S.arcp(ctx, s.cur.x, s.cur.y, 9.5, s.prog, C.green, 2.5);
      },
      status(wb, s) { return (out ? 'Kalan vida: ' : 'Takılacak vida: ') + s.list.filter(x => x.state === from).length; }
    };
  }
  T.unscrew = screwStep(true);
  T.screw = screwStep(false);

  /* ======================================================= PARÇA ÇIKAR ===== */
  T.remove = {
    enter(wb, s) { s.part = wb.dev.byId[s.cfg.part]; },
    down(wb, s, x, y) {
      const p = s.part;
      if (!S.hit(x, y, { x: p.x - 2, y: p.y - 2, w: p.w + 4, h: p.h + 4 })) return;
      if (wb.tool !== 'el') { wb.needTool('el'); return; }
      for (const g of p.held) {
        if (!D.groupDone(wb.dev, g, 'out')) { wb.say('Önce vidaları sökmelisin!', C.red); G.audio.sfx.deny(); return; }
      }
      if (!D.partReachable(wb.dev, p)) { wb.say('Başka bir parçanın altında.', C.red); G.audio.sfx.deny(); return; }
      wb.drag = { part: p, from: 'dev', dx: x - p.x, dy: y - p.y };
      G.audio.sfx.click();
    },
    up(wb, s, x, y) {
      if (!wb.drag) return;
      if (wb.inTray(x, y)) { wb.sendToTray(wb.drag.part); wb.drag = null; wb.complete(); }
    },
    draw(wb, s, ctx) {
      const p = s.part;
      if (wb.drag) { S.dashRect(ctx, p.x - 1, p.y - 1, p.w + 2, p.h + 2, C.dim, wb.time); }
      else {
        const ok = p.held.every(g => D.groupDone(wb.dev, g, 'out'));
        if (ok) S.dashRect(ctx, p.x - 1, p.y - 1, p.w + 2, p.h + 2, C.amber, wb.time);
      }
      // tepsiye ok
      if (wb.drag || p.held.every(g => D.groupDone(wb.dev, g, 'out'))) {
        const a = 383 + Math.round(S.pulse(wb.time) * 3);
        ctx.fillStyle = C.amber; ctx.fillRect(a, 129, 6, 4); ctx.beginPath(); ctx.moveTo(a + 6, 125); ctx.lineTo(a + 12, 131); ctx.lineTo(a + 6, 137); ctx.fill();
      }
    }
  };

  /* ==================================================== PARÇA YERLEŞTİR ===== */
  T.place = {
    enter(wb, s) {
      s.part = wb.findPart(s.cfg.part);
      if (s.part.dev !== wb.dev.id) wb.setDev(s.part.dev);
    },
    down(wb, s, x, y) {
      const p = wb.trayHit(x, y);
      if (!p) return;
      if (p !== s.part) { wb.say('Şimdi sırası: ' + s.part.name, C.amber); G.audio.sfx.deny(); return; }
      if (wb.tool !== 'el') { wb.needTool('el'); return; }
      wb.drag = { part: p, from: 'tray' };
      G.audio.sfx.click();
    },
    up(wb, s, x, y) {
      if (!wb.drag) return;
      const p = wb.drag.part;
      if (S.hit(x, y, { x: p.x - 26, y: p.y - 26, w: p.w + 52, h: p.h + 52 })) {
        p.state = 'in'; wb.drag = null; D.uncarry(wb.devOf(p), p);
        G.audio.sfx.snap(); wb.pop(p.x + p.w / 2, p.y + p.h / 2, '#ffd166', 8, 34);
        wb.complete();
      }
    },
    draw(wb, s, ctx) {
      const p = s.part;
      S.dashRect(ctx, p.x - 1, p.y - 1, p.w + 2, p.h + 2, wb.drag ? C.green : C.amber, wb.time);
      G.text(ctx, p.name, p.x + p.w / 2, Math.max(28, p.y - 14), { size: 12, align: 'center', color: C.amber });
    }
  };

  /* ===================================================== KONNEKTÖRE DOKUN == */
  T.tap = {
    enter(wb, s) {
      s.targets = s.cfg.ids.map(id => wb.dev.byId[id]);
      s.count = 0;
    },
    down(wb, s, x, y) {
      for (const t of s.targets) {
        if (wb.dev.flags[t.flag] === s.cfg.value) continue;
        if (!S.hit(x, y, { x: t.x - 8, y: t.y - 8, w: t.w + 16, h: t.h + 16 })) continue;
        const top = D.topAt(wb.dev, t.x + t.w / 2, t.y + t.h / 2);
        if (!top || top.id !== t.id) { wb.say('Önce üstündeki parçayı çıkar.', C.red); G.audio.sfx.deny(); return; }
        if (wb.tool !== 'el') { wb.needTool('el'); return; }
        wb.dev.flags[t.flag] = s.cfg.value;
        G.audio.sfx.snap(); wb.pop(t.x + t.w / 2, t.y + t.h / 2, s.cfg.value ? '#8ac926' : '#ef6f6c', 8, 30);
        if (s.targets.every(q => wb.dev.flags[q.flag] === s.cfg.value)) wb.complete();
        return;
      }
    },
    draw(wb, s, ctx) {
      const p = S.pulse(wb.time);
      for (const t of s.targets) {
        if (wb.dev.flags[t.flag] === s.cfg.value) continue;
        S.ring(ctx, t.x + t.w / 2, t.y + t.h / 2, 12 + p * 3, C.amber, 1.5);
        G.text(ctx, t.name, t.x + t.w / 2, t.y - 16, { size: 11, align: 'center', color: C.amber });
      }
    },
    status(wb, s) { return s.targets.filter(t => wb.dev.flags[t.flag] !== s.cfg.value).length + ' konnektör kaldı'; }
  };

  /* ==================================================== GÖRÜNÜM DEĞİŞTİR ==== */
  T.view = {
    enter(wb, s) {
      const to = s.cfg.to;
      if (to === 'gpu') {
        const g = wb.devs.pc.byId.gpu; g.state = 'table';
        wb.setDev('gpu');
        G.audio.sfx.door();
        wb.say('Ekran kartı masaya alındı', C.teal, 1.6);
      } else {
        const g = wb.devs.pc.byId.gpu; g.state = 'tray'; g.tstamp = Date.now();
        wb.setDev('pc');
        G.audio.sfx.door();
        wb.say('Ekran kartı tepsiye kondu', C.teal, 1.6);
      }
      wb.complete();
    }
  };

  return S;
})();
