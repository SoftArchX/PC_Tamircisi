/* extra3.js : v5 — ZOR MOD. Sıra serbest, her şeyi sen yaparsın (söküm, takım,
   konnektör, vida). Yanlış hareketler engellenmez: hata KALIR ve son testte
   cihaz çalışmaz → iş başarısız, ücret yok. main.js ve extra2.js'ten sonra yüklenir. */
'use strict';
(function () {
  const J = G.jobs, S = G.steps, T = S.types, D = G.devices, C = G.C, U = G.ui, wb = G.wb;
  const $ = id => document.getElementById(id);
  const R = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const LS = 'pcTamircisi404.hard', HB = { x: 400, y: 241, w: 74, h: 26 };
  const MECH = { unscrew: 1, screw: 1, remove: 1, place: 1, tap: 1 };
  try { G.hard = localStorage.getItem(LS) === '1'; } catch (e) { G.hard = false; }

  /* ---------------------------------------------- adımları serbest bloklara çevir --- */
  const bs = J.buildSteps;
  J.buildSteps = function (key, c, w) {
    const list = bs(key, c, w);
    if (!G.hardNow) return list;
    const out = []; let seg = null;
    for (const f of list) {
      if (MECH[f.t]) {
        if (!seg) { seg = []; out.push({ t: 'free', tool: 'el', txt: 'Serbest tezgah', seg: seg, log: [] }); }
        seg.push(f); if (f.log) out[out.length - 1].log = out[out.length - 1].log.concat(f.log);
      } else { seg = null; out.push(f); }
    }
    return out;
  };

  /* --------------------------------------------------------- serbest tezgah --- */
  function devFor(w, f) {
    if (f.part) return w.devs[w.findPart(f.part).dev];
    if (f.g) return Object.values(w.devs).find(d => d.screws.some(x => x.gid === f.g));
    return w.devs[w.findPart(f.ids[0]).dev];
  }
  const fault = t => { if (wb.faults.indexOf(t) < 0) wb.faults.push(t); };

  T.free = {
    enter(w, s) {
      const d = s.d = devFor(w, s.cfg.seg[0]) || w.dev; w.setDev(d.id);
      const tg = s.tg = { scr: {}, part: {}, flag: {} };
      s.cfg.seg.forEach(f => {
        if (f.t === 'unscrew') tg.scr[f.g] = 'out'; else if (f.t === 'screw') tg.scr[f.g] = 'in';
        else if (f.t === 'remove') tg.part[f.part] = 'tray'; else if (f.t === 'place') tg.part[f.part] = 'in';
        else f.ids.forEach(id => { tg.flag[id] = f.value; });
      });
      s.snap = { part: {}, scr: {}, flag: {} };
      d.parts.forEach(p => { s.snap.part[p.id] = p.state; if (p.tap) s.snap.flag[p.id] = d.flags[p.flag]; });
      d.screws.forEach(x => { s.snap.scr[x.id] = x.state; });
      s.moved = {}; s.ft = {}; s.cur = null; s.lock = null; s.prog = 0; s.tick = 0; s.ask = 0;
    },
    /* hataları denetle; bulunanlar kalıcı olarak kaydedilir */
    check(w, s) {
      const d = s.d, tg = s.tg;
      d.parts.forEach(p => {
        const ex = tg.part[p.id] !== undefined ? tg.part[p.id] : s.snap.part[p.id];
        if (p.state !== ex) fault(p.name + ' yerinde değil');
        if (p.tap) { const fx = tg.flag[p.id] !== undefined ? tg.flag[p.id] : s.snap.flag[p.id]; if (d.flags[p.flag] !== fx) fault(p.name + ' bağlantısı hatalı'); }
      });
      const bad = {};
      d.screws.forEach(x => { const ex = tg.scr[x.gid] !== undefined ? tg.scr[x.gid] : s.snap.scr[x.id]; if (x.state !== ex) bad[x.part] = (bad[x.part] || 0) + 1; });
      Object.keys(bad).forEach(id => fault(d.byId[id].name + ': ' + bad[id] + ' vida hatalı'));
      s.cfg.seg.forEach(f => {
        if (f.t === 'remove' && !s.moved[f.part]) fault(d.byId[f.part].name + ' değiştirilmedi');
        if (f.t === 'tap' && f.ids.some(id => !s.ft[id])) fault('Konnektör işlemi yapılmadı');
      });
    },
    pickScrew(s, x, y) {
      let best = null, bd = 12;
      for (const c of s.d.screws) { if (!D.screwReachable(s.d, c)) continue; const k = G.dist(x, y, c.x, c.y); if (k < bd) { bd = k; best = c; } }
      if (s.lock) { if (G.dist(x, y, s.lock.x, s.lock.y) > 16) s.lock = null; else if (best === s.lock) return null; }
      return best;
    },
    down(w, s, x, y) {
      if (!w.inArea(x, y)) {
        const p = w.trayHit(x, y);
        if (p && p.dev === s.d.id) { if (w.tool !== 'el') { w.needTool('el'); return; } w.drag = { part: p, from: 'tray' }; G.audio.sfx.click(); }
        return;
      }
      const sc = T.free.pickScrew(s, x, y);
      if (sc) {
        if (w.tool !== 'tornavida') { w.needTool('tornavida'); return; }
        if (sc.state === 'out' && w.dish <= 0) { w.say('Vida kabı boş!', C.red); G.audio.sfx.deny(); return; }
        s.cur = sc; s.prog = 0; return;
      }
      const tp = s.d.parts.find(q => q.tap && q.state === 'in' && S.hit(x, y, { x: q.x - 8, y: q.y - 8, w: q.w + 16, h: q.h + 16 }));
      if (tp) {
        const top = D.topAt(s.d, tp.x + tp.w / 2, tp.y + tp.h / 2);
        if (!top || top.id !== tp.id) { w.say('Üstünde parça var.', C.red); G.audio.sfx.deny(); return; }
        if (w.tool !== 'el') { w.needTool('el'); return; }
        s.d.flags[tp.flag] = !s.d.flags[tp.flag]; s.ft[tp.id] = 1;
        G.audio.sfx.snap(); w.pop(tp.x + tp.w / 2, tp.y + tp.h / 2, s.d.flags[tp.flag] ? '#8ac926' : '#ef6f6c', 8, 30); return;
      }
      const top = D.topAt(s.d, x, y);
      if (!top || top.tap) return;
      if (w.tool !== 'el') { w.needTool('el'); return; }
      if (!D.partReachable(s.d, top)) { w.say('Başka bir parçanın altında.', C.red); G.audio.sfx.deny(); return; }
      if (!(top.held || []).every(g => D.groupDone(s.d, g, 'out'))) {   // zorla çekmek: hata kalır
        fault(top.name + ' vidaları sökülmeden zorla çıkarıldı');
        w.say('Çıt! ' + top.name + ' zarar gördü.', C.red, 2.2); G.audio.sfx.buzz();
      }
      w.drag = { part: top, from: 'dev', dx: x - top.x, dy: y - top.y }; G.audio.sfx.click();
    },
    move(w, s, x, y) {
      if (!w.ptr.down || w.tool !== 'tornavida') return;
      const sc = T.free.pickScrew(s, x, y);
      if (sc !== s.cur) { if (sc && sc.state === 'out' && w.dish <= 0) return; s.cur = sc; s.prog = 0; }
    },
    up(w, s, x, y) {
      s.cur = null; s.lock = null;
      if (!w.drag) return;
      const p = w.drag.part;
      if (w.drag.from === 'dev') { if (w.inTray(x, y)) { w.sendToTray(p); s.moved[p.id] = 1; } return; }
      if (S.hit(x, y, { x: p.x - 26, y: p.y - 26, w: p.w + 52, h: p.h + 52 })) {
        const par = p.on && s.d.byId[p.on];
        if (par && par.state !== 'in') { w.say('Önce ' + par.name + ' takılmalı.', C.red); G.audio.sfx.deny(); return; }   // havada parça olmaz
        p.state = 'in'; D.uncarry(s.d, p); G.audio.sfx.snap(); w.pop(p.x + p.w / 2, p.y + p.h / 2, '#ffd166', 8, 34);
      }
    },
    update(w, s, dt) {
      if (s.ask > 0) s.ask -= dt;
      if (s.cur && w.ptr.down && w.tool === 'tornavida') {
        s.prog += dt / ((G.perk && G.perk.screw) || 0.3); s.cur.ang += dt * 16; s.tick -= dt;
        if (s.tick <= 0) { s.tick = 0.07; G.audio.sfx.ratchet(Math.min(1, s.prog)); }
        if (s.prog >= 1) {
          const c = s.cur, out = c.state === 'in';
          c.state = out ? 'out' : 'in'; c.ang = 0; w.dish += out ? 1 : -1;
          w.flyScrew(c.x, c.y, out); w.pop(c.x, c.y, '#ffd166', 5, 26); s.lock = c; s.cur = null; s.prog = 0;
        }
      } else s.prog = Math.max(0, s.prog - dt * 3);
    }
  };

  /* ------------------------------------------------- son test: hata kalıcıdır --- */
  const pu = T.power.update, pd = T.power.draw;
  T.power.update = function (w, s, dt) {
    if (w.hard && s.phase === 2 && s.fail === undefined) {
      if (w.mistakes >= 2) fault('Çok fazla işçilik hatası');
      s.fail = w.faults.length > 0; s.hold = 0;
      if (s.fail) { w.say('ÇALIŞMIYOR! Bir hata kalmış...', C.red, 3); G.audio.sfx.buzz(); }
    }
    if (s.fail && s.phase === 2) { s.hold += dt; if (s.hold < 4) { pu.call(T.power, w, s, 0); return; } }
    pu.call(T.power, w, s, dt);
  };
  T.power.draw = function (w, s, ctx) {
    pd.call(T.power, w, s, ctx);
    if (!s.fail || s.phase !== 2) return;
    R(ctx, '#2a0c14', 118, 44, 208, 120);
    G.text(ctx, 'ARIZA!', 222, 48, { size: 20, align: 'center', color: C.red, font: G.FONT });
    ctx.font = '12px ' + G.FONT;
    let y = 74;
    w.faults.slice(0, 5).forEach(t => G.wrap(ctx, '• ' + t, 196).slice(0, 2).forEach(l => { G.text(ctx, l, 126, y, { size: 12, color: C.cream }); y += 12; }));
  };

  const wf = wb.finish;
  wb.finish = function () {
    wf.call(wb);
    if (!wb.hard || !wb.faults.length) return;
    const r = wb.result; r.stars = 0; r.base = r.tip = r.bonus = r.total = 0; r.mistakes = wb.mistakes;
    wb.log.pop(); wb.log.push('İŞ BAŞARISIZ: cihaz çalışmıyor.');
    wb.faults.forEach(t => wb.log.push('Hata: ' + t)); wb.manual = false;
  };

  /* ---------------------------------------------------------------- başlat --- */
  const ws = wb.start, wk = wb.key, wd = wb.down, wr = wb.draw;
  wb.start = function (cfg) {
    const hard = !!G.hard, m = G.manual;
    wb.hard = hard; wb.faults = []; G.hardNow = hard;
    if (hard) { G.manual = true; cfg.pay = Math.round(cfg.pay * 1.35); }
    ws.call(wb, cfg);
    G.manual = m; G.hardNow = false;
    if (hard) wb.say('ZOR MOD: her şeyi sen yap · hata geri alınmaz!', C.red, 3.5);
  };
  wb.key = function (k) {
    if (wb.hard && wb.mode === 'work' && String(k).toLowerCase() === 'h') { wb.say('Zor modda ipucu yok!', C.red); return; }
    wk.call(wb, k);
  };
  wb.down = function (x, y) {
    const s = wb.step;
    if (wb.hard && wb.mode === 'work' && !wb.confirm && G.inRect(x, y, HB)) {
      if (s && s.cfg.t === 'free' && !s.done) {
        if (s.ask > 0) { T.free.check(wb, s); G.audio.sfx.click(); wb.complete(); }
        else { s.ask = 2.5; wb.say('Emin misin? Bitirmek için tekrar bas.', C.amber, 2.5); G.audio.sfx.click(); }
      }
      return;
    }
    wd.call(wb, x, y);
  };
  wb.draw = function (ctx) {
    wr.call(wb, ctx);
    if (!wb.hard) return;
    const s = wb.step;
    if (wb.mode === 'work' && !wb.confirm) {
      const i = wb.L.info, free = s && s.cfg.t === 'free';
      R(ctx, C.paper, i.x, i.y, i.w, i.h); R(ctx, C.edge, i.x, i.y, i.w, 1);
      G.text(ctx, 'ZOR MOD', 8, i.y + 3, { size: 14, color: C.red });
      G.text(ctx, free ? 'Sırayı sen belirle. Eksik bıraktığın her şey testte patlar.' : 'İpucu yok. Hata geri alınmaz.', 8, i.y + 17, { size: 12, color: C.dim });
      if (free) {
        G.pbox(ctx, HB.x, HB.y, HB.w, HB.h, s.ask > 0 ? '#5a2a3a' : '#2f5a3a', s.ask > 0 ? C.red : C.green);
        G.text(ctx, s.ask > 0 ? 'EMİN MİSİN?' : 'BİTTİ', HB.x + HB.w / 2, HB.y + 5, { size: 13, align: 'center', color: C.cream });
        if (s.cur) S.arcp(ctx, s.cur.x, s.cur.y, 9.5, Math.min(1, s.prog), C.green, 2.5);
      }
    }
    if (wb.mode === 'result' && wb.result && wb.faults.length) {
      R(ctx, C.paper, 150, 13, 180, 24); G.text(ctx, 'İŞ BAŞARISIZ', 240, 16, { size: 20, align: 'center', color: C.red, font: G.FONT });
    }
  };

  /* ------------------------------------------------------------ mod düğmesi --- */
  const label = () => 'Zor Mod: ' + (G.hard ? 'AÇIK (x1.6 ücret)' : 'Kapalı');
  function toggle(parent, before) {
    const b = document.createElement('button');
    b.className = 'btn hardBtn'; b.textContent = label();
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); G.audio.unlock();
      G.hard = !G.hard;
      try { localStorage.setItem(LS, G.hard ? '1' : '0'); } catch (x) { /* yoksay */ }
      G.audio.sfx.click(); refresh();
    });
    parent.insertBefore(b, before || null);
  }
  function refresh() { document.querySelectorAll('.hardBtn').forEach(n => { n.textContent = label(); n.classList.toggle('on', !!G.hard); }); }
  toggle(document.querySelector('#title .btns'), $('btnHow'));
  toggle(document.querySelector('#pause .col'), $('pTitle'));
  refresh();
})();
