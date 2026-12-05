/* extra.js : v3 eklentisi — yeni tamir işleri, MANUEL MOD ve görsel cila.
   Mevcut dosyalara dokunmadan, onları sarmalayarak çalışır. */
'use strict';
(function () {
  const J = G.jobs, S = G.steps, T = S.types, C = G.C, wb = G.wb;
  const R = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const CX = 222, CY = 131, LS = 'pcTamircisi404.manual';

  try { G.manual = localStorage.getItem(LS) === '1'; } catch (e) { G.manual = false; }

  /* ============================================================ YENİ İŞLER == */
  Object.assign(J.defs, {
    batt_swap: {
      label: 'Batarya Değişimi', icon: 'laptop', cost: { yedek: 1 }, pay: [250, 400], device: 'laptop',
      deliver: 'Laptobu yeni bataryayla teslim ettik.',
      asks: ['Laptopum şarjı tutmuyor, pil şişmiş galiba. Değiştirir misin?', 'Şarjdan çıkarınca hemen kapanıyor. Yeni batarya lazım.']
    },
    ram_upgrade: {
      label: 'RAM / SSD Yükseltme', icon: 'pc', cost: { yedek: 1 }, pay: [300, 480], device: 'pc',
      deliver: "Yükseltilmiş PC'yi müşteriye teslim ettik.",
      asks: ['Bilgisayarım çok yavaş, RAM ve SSD\'yi yenileyip sıfırdan bir hız verir misin?', 'Bellek yükseltmesi yapar mısın? Oyunlar kasıyor.']
    },
    screen_fix: {
      label: 'Ekran Değişimi', icon: 'laptop', cost: { yedek: 1 }, pay: [350, 550], device: 'laptop',
      deliver: 'Laptobu yeni ekranıyla teslim ettik.',
      asks: ['Laptopum düştü, ekran çatladı. Değiştirebilir misin?', 'Ekranda çizgiler var, panel gitmiş. Yenisini takar mısın?']
    },
    virus_clean: {
      label: 'Virüs Temizliği', icon: 'pc', cost: {}, pay: [120, 220], device: null,
      deliver: 'Temizlenmiş bilgisayarı müşteriye teslim ettik.',
      asks: ['Bilgisayara virüs bulaştı, reklamlar çıkıp duruyor. Temizler misin?', 'Her şey yavaşladı, sanırım virüs var. Taratır mısın?']
    }
  });
  J.keys = Object.keys(J.defs);

  const md = J.makeDevices;
  J.makeDevices = function (key, c) {
    if (key === 'batt_swap' || key === 'screen_fix') return { laptop: G.devices.laptop() };
    if (key === 'ram_upgrade') return { pc: G.devices.pc('clean') };
    if (key === 'virus_clean') return {};
    return md(key, c);
  };
  const ct = J.costText;
  J.costText = key => Object.keys(J.defs[key].cost).length ? ct(key) : 'malzeme gerekmez';

  const un = (g, txt, log) => ({ t: 'unscrew', g: g, tool: 'tornavida', txt: txt, log: log });
  const sc = (g, txt, log) => ({ t: 'screw', g: g, tool: 'tornavida', txt: txt, log: log });
  const rm = (part, txt, log) => ({ t: 'remove', part: part, tool: 'el', txt: txt, log: log });
  const pl = (part, txt, log) => ({ t: 'place', part: part, tool: 'el', txt: txt, log: log });
  const tap = (ids, v, txt, log) => ({ t: 'tap', ids: ids, value: v, tool: 'el', txt: txt, log: log });
  const pw = (kind, txt, log) => ({ t: 'power', kind: kind, txt: txt, log: log });

  const BUILD = {
    batt_swap: () => [
      un('cover_s', 'Arka kapağın 8 vidasını sök.', 'Arka kapağı açtık.'),
      rm('cover', 'Arka kapağı tepsiye taşı.'),
      tap(['battc'], false, 'Batarya konnektörünü çıkar.', 'Bataryanın bağlantısını kestik.'),
      rm('battery', 'Şişmiş eski bataryayı tepsiye taşı.', 'Eski bataryayı çıkardık.'),
      pl('battery', 'Yeni bataryayı yerine tak.', 'Yeni bataryayı yerleştirdik.'),
      tap(['battc'], true, 'Batarya konnektörünü tekrar tak.'),
      pl('cover', 'Arka kapağı yerine koy.'),
      sc('cover_s', 'Kapağın 8 vidasını geri tak.', 'Kapağı kapattık.'),
      pw('laptop', 'Laptobu şarja takıp test et.', 'Yeni batarya şarj oluyor... çalışıyor!')
    ],
    ram_upgrade: () => [
      un('glass_s', 'Temperli camın 4 vidasını sök.'),
      rm('glass', 'Camı tepsiye taşı.', 'Kasayı açtık.'),
      rm('ram1', '1. RAM modülünü çıkar.'),
      rm('ram2', '2. RAM modülünü çıkar.', 'Eski bellekleri çıkardık.'),
      rm('ssd', 'SSD\'yi yuvasından çıkar.', 'Eski SSD\'yi çıkardık.'),
      pl('ssd', 'Yeni SSD\'yi tak.', 'Yeni SSD taktık.'),
      pl('ram1', 'Yeni 1. RAM\'i tak.'),
      pl('ram2', 'Yeni 2. RAM\'i tak.', 'Belleği yükselttik.'),
      pl('glass', 'Camı yerine koy.'),
      sc('glass_s', 'Camın 4 vidasını tak.', 'Kasayı kapattık.'),
      pw('pc', 'PC\'yi çalıştırıp hız testi yap.', 'Test ettik... çok daha hızlı!')
    ],
    screen_fix: () => [
      un('cover_s', 'Arka kapağın 8 vidasını sök.', 'Laptobu açtık.'),
      rm('cover', 'Arka kapağı tepsiye taşı.'),
      tap(['battc'], false, 'Önce bataryanın konnektörünü çıkar.', 'Bataryanın bağlantısını kestik.'),
      { t: 'screen', tool: 'el', txt: 'Panel klipslerini aç, kırık paneli sök, yenisini tak.', log: 'Kırık ekran panelini yenisiyle değiştirdik.' },
      tap(['battc'], true, 'Batarya konnektörünü tekrar tak.'),
      pl('cover', 'Arka kapağı yerine koy.'),
      sc('cover_s', 'Kapağın 8 vidasını geri tak.'),
      pw('laptop', 'Laptobu çalıştırıp ekranı test et.', 'Test ettik... ekran tertemiz!')
    ],
    virus_clean: () => [
      { t: 'scan', tool: 'el', txt: 'Antivirüs taraması: ekrandaki virüslere dokun, kaçmadan yakala.', log: 'Antivirüs taraması yapıp virüsleri sildik.' },
      { t: 'format', txt: 'Sistemi temiz kur: USB ile formatla.', log: 'Sistemi sıfırdan kurduk.' },
      pw('pc', 'PC\'yi çalıştırıp test et.', 'Test ettik... çalışıyor!')
    ]
  };
  const bs = J.buildSteps;
  J.buildSteps = function (key, c, w) { return BUILD[key] ? BUILD[key](c) : bs(key, c, w); };

  /* ======================================================== EKRAN DEĞİŞİMİ == */
  function panel(ctx, x, y, k, cracked, lit) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(k, k);
    R(ctx, '#15171e', -90, -60, 180, 120); R(ctx, lit ? '#1d4f7a' : '#0b1626', -86, -56, 172, 112);
    if (lit) R(ctx, 'rgba(255,255,255,.12)', -86, -56, 172, 30);
    if (cracked) {
      ctx.strokeStyle = '#9bd6e8'; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(-20, -56); ctx.lineTo(-6, -18); ctx.lineTo(24, 6); ctx.lineTo(10, 56);
      ctx.moveTo(-6, -18); ctx.lineTo(-60, 0); ctx.moveTo(24, 6); ctx.lineTo(70, -10); ctx.stroke();
    }
    ctx.restore();
  }
  const CLIPS = [[114, 60], [330, 60], [114, 202], [330, 202]];

  T.screen = {
    macro: true,
    enter(wb, s) { s.clips = CLIPS.map(p => ({ x: p[0], y: p[1], on: true })); s.phase = 0; s.t = 0; s.dx = 0; s.dy = 0; s.drag = false; wb.tool = 'el'; },
    down(wb, s, x, y) {
      if (s.phase === 0) {
        for (const c of s.clips) if (c.on && G.dist(x, y, c.x, c.y) < 14) {
          c.on = false; G.audio.sfx.snap(); wb.pop(c.x, c.y, '#ffd166', 6, 30);
          if (s.clips.every(k => !k.on)) { s.phase = 1; wb.say('Kırık panele dokun: sök', C.teal, 2); }
          return;
        }
      } else if (s.phase === 1 && S.hit(x, y, { x: 130, y: 72, w: 184, h: 120 })) {
        s.phase = 2; s.t = 0; G.audio.sfx.pop(); wb.pop(CX, CY, '#ef6f6c', 14, 50);
      } else if (s.phase === 3 && G.dist(x, y, 343, 200) < 36) { s.drag = true; s.dx = x; s.dy = y; G.audio.sfx.click(); }
    },
    move(wb, s, x, y) { if (s.drag) { s.dx = x; s.dy = y; } },
    up(wb, s, x, y) {
      if (!s.drag) return;
      s.drag = false;
      if (G.dist(x, y, CX, CY) < 46) {
        s.phase = 4; s.clips.forEach(c => { c.on = true; });
        G.audio.sfx.snap(); G.audio.sfx.success(); wb.pop(CX, CY, '#8ac926', 16, 50); wb.say('Yeni panel takıldı!', C.green);
        wb.complete();
      }
    },
    update(wb, s, dt) { if (s.phase === 2) { s.t += dt; if (s.t > 0.6) { s.phase = 3; wb.say('Yeni paneli çerçeveye sürükle', C.teal, 2); } } },
    draw(wb, s, ctx) {
      const a = wb.L.area, p = S.pulse(wb.time);
      R(ctx, '#10161f', a.x, a.y, a.w, a.h);
      G.text(ctx, 'YAKIN ÇEKİM  ·  Ekran değişimi', a.x + 10, a.y + 6, { size: 11, color: '#4cc9f0' });
      R(ctx, '#2b2f3b', 108, 54, 228, 154); R(ctx, '#0f1118', 114, 60, 216, 142);
      if (s.phase <= 1) panel(ctx, CX, CY, 1, true, false);
      else if (s.phase === 2) panel(ctx, CX + s.t * 260, CY - Math.sin(s.t * 5) * 30 + s.t * 70, 1 - s.t * 0.3, true, false);
      else if (s.phase === 4) panel(ctx, CX, CY, 1, false, true);
      s.clips.forEach(c => {
        G.disc(ctx, c.x, c.y, 7, '#0c0e14'); G.disc(ctx, c.x, c.y, 5, c.on ? '#c9ccd6' : '#2a2d3a');
        if (s.phase === 0 && c.on) S.ring(ctx, c.x, c.y, 11 + p * 2, C.amber, 1.5);
      });
      if (s.phase === 3) {
        S.dashRect(ctx, 118, 64, 208, 134, C.amber, wb.time);
        R(ctx, '#20243a', 298, 168, 92, 62); G.text(ctx, 'YENİ PANEL', 344, 170, { size: 10, align: 'center', color: C.dim });
        if (s.drag) panel(ctx, s.dx, s.dy, 0.9, false, true); else panel(ctx, 343, 204, 0.42, false, true);
      }
      const hint = ['4 klipsi aç', 'Kırık panele dokunup sök', '', 'Yeni paneli çerçeveye sürükle', ''][s.phase];
      G.text(ctx, hint, 62, 216, { size: 13, color: C.amber });
    },
    status(wb, s) { return s.phase === 0 ? 'Klips: ' + s.clips.filter(c => c.on).length : ''; }
  };

  /* ============================================================ VİRÜS TARA == */
  T.scan = {
    macro: true,
    enter(wb, s) { s.bugs = []; s.killed = 0; s.need = 8; s.spawn = 0.3; wb.tool = 'el'; },
    down(wb, s, x, y) {
      for (const b of s.bugs) if (!b.dead && G.dist(x, y, b.x, b.y) < 15) {
        b.dead = true; b.age = 0; s.killed++; G.audio.sfx.pop(); wb.pop(b.x, b.y, '#a4d65e', 8, 40);
        if (s.killed >= s.need) { wb.say('Sistem temiz!', C.green); G.audio.sfx.success(); wb.complete(); }
        return;
      }
      if (wb.inArea(x, y)) G.audio.sfx.tick();
    },
    update(wb, s, dt) {
      s.spawn -= dt;
      const alive = s.bugs.filter(b => !b.dead).length;
      if (s.spawn <= 0 && s.killed + alive < s.need) {
        s.spawn = G.rand(0.5, 1.1);
        const a = G.rand(0, 6.28), v = G.rand(34, 64);
        s.bugs.push({ x: G.rand(90, 350), y: G.rand(60, 190), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 4.2, dead: false, age: 0 });
      }
      for (const b of s.bugs) {
        if (b.dead) { b.age += dt; continue; }
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.x < 76 || b.x > 368) b.vx *= -1;
        if (b.y < 52 || b.y > 214) b.vy *= -1;
        if (b.life <= 0) { b.dead = true; b.age = 9; wb.mistake('Bir virüs saklandı! Tekrar geliyor.'); }
      }
      s.bugs = s.bugs.filter(b => !(b.dead && b.age > 0.4));
    },
    draw(wb, s, ctx) {
      const a = wb.L.area;
      R(ctx, '#0a1020', a.x, a.y, a.w, a.h);
      ctx.fillStyle = 'rgba(92,200,193,.07)'; for (let y = a.y; y < a.y + a.h; y += 4) ctx.fillRect(a.x, y, a.w, 1);
      G.text(ctx, 'ANTİVİRÜS TARAMASI', a.x + 10, a.y + 6, { size: 12, color: C.teal });
      for (const b of s.bugs) {
        ctx.globalAlpha = b.dead ? Math.max(0, 1 - b.age / 0.4) : 1;
        const col = b.dead ? '#a4d65e' : '#ef6f6c', wob = Math.floor(wb.time * 10) % 2;
        for (let i = 0; i < 6; i++) { const an = i * 1.05 + wob * 0.3; R(ctx, col, b.x + Math.cos(an) * 8, b.y + Math.sin(an) * 8, 2, 2); }
        G.disc(ctx, b.x, b.y, 6, '#5a1a24'); G.disc(ctx, b.x, b.y, 5, col);
        R(ctx, '#fff', b.x - 3, b.y - 2, 2, 2); R(ctx, '#fff', b.x + 1, b.y - 2, 2, 2);
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#15121e'; ctx.fillRect(a.x + 10, a.y + a.h - 18, 180, 8);
      ctx.fillStyle = C.green; ctx.fillRect(a.x + 11, a.y + a.h - 17, Math.round(178 * s.killed / s.need), 6);
      G.text(ctx, 'Virüslere dokun!', a.x + 200, a.y + a.h - 21, { size: 13, color: C.amber });
    },
    status(wb, s) { return 'Temizlenen ' + s.killed + '/' + s.need; }
  };

  /* ============================================================ MANUEL MOD == */
  const HB = { x: 400, y: 241, w: 74, h: 26 };
  const w0 = wb.start, d0 = wb.draw, k0 = wb.key, dn0 = wb.down;

  wb.start = function (cfg) {
    if (G.manual) cfg.pay = Math.round(cfg.pay * 1.2);
    w0.call(wb, cfg);
    wb.manual = !!G.manual; wb.hints = 0;
    if (wb.manual) wb.say('MANUEL MOD: talimat yok · İPUCU: H · ücret x1.2', C.amber, 3.5);
  };

  function hint() {
    if (!wb.step || wb.step.done) return;
    wb.hints++; wb.mistakes += 0.5; G.audio.sfx.click();
    wb.say(wb.step.cfg.txt || 'Cihaza bak...', C.teal, 3.2);
  }
  wb.key = function (k) {
    if (wb.manual && wb.active && wb.mode === 'work' && !wb.confirm && String(k).toLowerCase() === 'h') { hint(); return; }
    k0.call(wb, k);
  };
  wb.down = function (x, y) {
    if (wb.manual && wb.mode === 'work' && !wb.confirm && G.inRect(x, y, HB)) { hint(); return; }
    dn0.call(wb, x, y);
  };
  wb.draw = function (ctx) {
    const s = wb.step, on = wb.manual && wb.mode === 'work' && s;
    let sv = null;
    if (on) {   // yönlendirmeleri geçici olarak gizle
      sv = { draw: s.def.draw, tool: s.cfg.tool, t: s.cfg.t };
      if (!s.def.macro) s.def.draw = null;
      s.cfg.tool = null; if (s.cfg.t === 'place') s.cfg.t = '_';
    }
    try { d0.call(wb, ctx); }
    finally { if (on) { s.def.draw = sv.draw; s.cfg.tool = sv.tool; s.cfg.t = sv.t; } }
    if (on && !wb.confirm) {
      const i = wb.L.info;
      R(ctx, C.paper, i.x, i.y, i.w, i.h); R(ctx, C.edge, i.x, i.y, i.w, 1);
      G.text(ctx, 'MANUEL MOD', 8, i.y + 3, { size: 14, color: C.amber });
      G.text(ctx, 'Talimat yok: sıradaki adımı sen çöz. Takılırsan İPUCU al (yarım hata).', 8, i.y + 17, { size: 12, color: C.dim });
      G.pbox(ctx, HB.x, HB.y, HB.w, HB.h, '#2f5a3a', C.green);
      G.text(ctx, 'İPUCU (H)', HB.x + HB.w / 2, HB.y + 5, { size: 13, align: 'center', color: C.cream });
    }
  };

  /* mod düğmeleri: başlık ekranı + duraklatma menüsü */
  const label = () => 'Mod: ' + (G.manual ? 'MANUEL (x1.2 ücret)' : 'Rehberli');
  function toggle(parent, before) {
    const b = document.createElement('button');
    b.className = 'btn modeBtn'; b.textContent = label();
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); G.audio.unlock();
      G.manual = !G.manual;
      try { localStorage.setItem(LS, G.manual ? '1' : '0'); } catch (x) { /* yoksay */ }
      G.audio.sfx.click(); refresh();
    });
    parent.insertBefore(b, before || null);
  }
  function refresh() {
    document.querySelectorAll('.modeBtn').forEach(n => { n.textContent = label(); n.classList.toggle('on', !!G.manual); });
  }
  toggle(document.querySelector('#title .btns'), document.getElementById('btnHow'));
  toggle(document.querySelector('#pause .col'), document.getElementById('pTitle'));
  refresh();

  /* ============================================================ GÖRSEL CİLA == */
  const fx = G.canvas(G.W, G.H), f = fx.x;
  const gr = f.createRadialGradient(240, 135, 80, 240, 135, 290);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(12,6,28,.5)');
  f.fillStyle = gr; f.fillRect(0, 0, G.W, G.H);
  f.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < G.H; y += 2) f.fillRect(0, y, G.W, 1);
  const motes = Array.from({ length: 22 }, (_, i) => ({ x: G.hash(i, 1) * G.W, y: G.hash(2, i) * G.H, s: 6 + G.hash(i, 3) * 10, p: G.hash(i, 4) * 6 }));

  const wd = G.world.draw;
  G.world.draw = function (ctx) {
    wd.call(G.world, ctx);
    const t = G.world.t;
    if (G.world.scene && G.world.scene.interior) {   // güneş ışığında uçuşan toz zerreleri
      ctx.fillStyle = '#ffeabe';
      for (const m of motes) {
        ctx.globalAlpha = 0.2 + 0.25 * Math.sin(t * 2 + m.p);
        ctx.fillRect(Math.round((m.x + t * m.s * 0.6) % G.W), Math.round(m.y + Math.sin(t * 0.7 + m.p) * 8), 1, 1);
      }
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(fx.c, 0, 0);
  };
})();
