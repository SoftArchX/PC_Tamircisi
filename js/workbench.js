/* workbench.js : "gerçek masa" ekranı — araç çubuğu, vida kabı, parça tepsisi,
   adım yürütücü, parçacıklar ve sonuç ekranı. Adımların kendisi steps.js'te. */
'use strict';

G.wb = (function () {
  const W = { active: false, time: 0, mode: 'idle', dev: null, devs: {} };
  const C = G.C, D = G.devices;

  /* düzen (dahili 480x270 koordinatlar) */
  const L = {
    area: { x: 52, y: 26, w: 340, h: 210 },
    toolbar: { x: 4, y: 26, w: 44, h: 210 },
    dish: { x: 398, y: 26, w: 78, h: 58 },
    tray: { x: 398, y: 90, w: 78, h: 148 },
    quit: { x: 448, y: 3, w: 28, h: 16 },
    info: { x: 0, y: 238, w: 480, h: 32 }
  };
  W.L = L;

  let bg = null, stamp = 0;

  /* ------------------------------------------------------------ arka plan --- */
  function makeBg() {
    const cv = G.canvas(G.W, G.H), x = cv.x;
    // ahşap masa
    for (let y = 0; y < G.H; y += 22) {
      const c = (y / 22) % 2 ? '#7a4f2e' : '#835533';
      x.fillStyle = c; x.fillRect(0, y, G.W, 22);
      x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, y + 21, G.W, 1);
      for (let i = 0; i < 26; i++) {
        const gx = Math.floor(G.hash(i, y) * G.W), gw = 20 + Math.floor(G.hash(y, i) * 60);
        x.fillStyle = 'rgba(0,0,0,.09)'; x.fillRect(gx, y + 3 + (i % 5) * 3, gw, 1);
      }
      const kx = Math.floor(G.hash(y, 9) * 440) + 10;
      x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(kx, y + 8, 6, 4); x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(kx + 1, y + 9, 4, 2);
    }
    // kesme matı
    const a = L.area;
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(a.x + 3, a.y + 4, a.w, a.h);
    x.fillStyle = '#1f5a3e'; x.fillRect(a.x - 2, a.y - 2, a.w + 4, a.h + 4);
    x.fillStyle = '#2b7a55'; x.fillRect(a.x, a.y, a.w, a.h);
    x.fillStyle = 'rgba(255,255,255,.08)';
    for (let gx = a.x + 8; gx < a.x + a.w; gx += 16) x.fillRect(gx, a.y, 1, a.h);
    for (let gy = a.y + 8; gy < a.y + a.h; gy += 16) x.fillRect(a.x, gy, a.w, 1);
    x.fillStyle = 'rgba(255,255,255,.22)';
    for (let gx = a.x; gx < a.x + a.w; gx += 20) x.fillRect(gx, a.y, 1, gx % 40 === a.x % 40 ? 5 : 3);
    for (let gy = a.y; gy < a.y + a.h; gy += 20) x.fillRect(a.x, gy, gy % 40 === a.y % 40 ? 5 : 3, 1);
    // sağ panel zeminleri
    x.fillStyle = '#15121e'; x.fillRect(L.dish.x - 2, L.dish.y - 2, L.dish.w + 4, L.dish.h + 4);
    x.fillStyle = '#20243a'; x.fillRect(L.dish.x, L.dish.y, L.dish.w, L.dish.h);
    x.fillStyle = '#15121e'; x.fillRect(L.tray.x - 2, L.tray.y - 2, L.tray.w + 4, L.tray.h + 4);
    x.fillStyle = '#1c1a2a'; x.fillRect(L.tray.x, L.tray.y, L.tray.w, L.tray.h);
    x.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 1; i < 2; i++) x.fillRect(L.tray.x + i * 39, L.tray.y, 1, L.tray.h);
    for (let j = 1; j < 4; j++) x.fillRect(L.tray.x, L.tray.y + 2 + j * 36, L.tray.w, 1);
    // araç çubuğu zemini
    x.fillStyle = '#15121e'; x.fillRect(L.toolbar.x - 2, L.toolbar.y - 2, L.toolbar.w + 4, L.toolbar.h + 4);
    x.fillStyle = '#2b2540'; x.fillRect(L.toolbar.x, L.toolbar.y, L.toolbar.w, L.toolbar.h);
    bg = cv.c;
  }

  /* ---------------------------------------------------------------- başlat --- */
  W.start = function (cfg) {
    if (!bg) makeBg();
    W.jobKey = cfg.jobKey; W.job = G.jobs.defs[cfg.jobKey];
    W.customer = cfg.customer; W.pay = cfg.pay;
    W.onFinish = cfg.onFinish || G.noop; W.onCancel = cfg.onCancel || G.noop;
    W.devs = G.jobs.makeDevices(cfg.jobKey, cfg.customer);
    W.dev = W.devs[W.job.device] || null;
    W.tool = 'el'; W.dish = W.job.dish || 0; W.time = 0; W.drag = null; W.mistakes = 0; W.log = [];
    W.particles = []; W.msg = null; W.shake = {}; W.ptr = { x: 240, y: 135, down: false };
    W.result = null; W.confirm = false; W.rgb = false; W.hits = {};
    Object.keys(W.devs).forEach(k => W.devs[k].parts.forEach(p => { if (p.state === 'tray') p.tstamp = ++stamp; }));
    W.steps = G.jobs.buildSteps(cfg.jobKey, cfg.customer, W);
    W.si = -1; W.step = null; W.mode = 'work'; W.active = true;
    W.next();
  };

  W.next = function () {
    W.si++;
    if (W.si >= W.steps.length) { W.finish(); return; }
    const cfg = W.steps[W.si], def = G.steps.types[cfg.t];
    if (!def) throw new Error('bilinmeyen adım tipi: ' + cfg.t);
    W.step = { cfg: cfg, def: def, done: false, doneT: 0 };
    W.drag = null;
    if (cfg.tool) W.tool = cfg.tool;
    if (def.enter) def.enter(W, W.step);
  };

  W.complete = function () {
    if (W.step && !W.step.done) { W.step.done = true; W.step.doneT = 0; }
  };

  W.cancel = function () {
    W.active = false; W.mode = 'idle';
    W.onCancel();
  };

  /* ------------------------------------------------------------ yardımcılar --- */
  W.say = function (text, col, dur) { W.msg = { text: text, col: col || C.cream, t: dur || 1.7 }; };
  W.mistake = function (text) {
    W.mistakes++; G.audio.sfx.deny();
    W.say(text || 'Dikkat!', C.red, 2);
  };
  W.needTool = function (id) {
    const t = G.tools.byId[id];
    W.shake[id] = 0.5; G.audio.sfx.deny();
    W.say('Önce "' + (t ? t.name : id) + '" seç', C.amber);
  };
  W.selectTool = function (id) {
    W.tool = id; G.audio.sfx.click();
    W.say(G.tools.byId[id].name, C.teal, 0.9);
  };
  W.setDev = function (id) { W.dev = W.devs[id]; };

  W.pop = function (x, y, color, n, spd) {
    for (let i = 0; i < (n || 8); i++) {
      const a = Math.random() * Math.PI * 2, v = (spd || 40) * (0.4 + Math.random() * 0.8);
      W.particles.push({ t: 'dot', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 14, life: 0.5 + Math.random() * 0.3, max: 0.8, c: color || '#fff' });
    }
  };
  /* vida uçuşu: kaba doğru (out=true) ya da kaptan deliğe (out=false) */
  W.flyScrew = function (x, y, out) {
    const dx = L.dish.x + 39, dy = L.dish.y + 34;
    W.particles.push({ t: 'screw', x0: out ? x : dx, y0: out ? y : dy, x1: out ? dx : x, y1: out ? dy : y, life: 0, max: 0.42 });
  };
  W.spark = function (x, y) {
    for (let i = 0; i < 6; i++) W.particles.push({ t: 'dot', x: x, y: y, vx: G.rand(-30, 30), vy: G.rand(-50, -10), life: 0.4, max: 0.4, c: i % 2 ? '#ffd166' : '#ff7a3a' });
  };

  /* parça tepsisi ------------------------------------------------------- */
  W.allParts = function () {
    const out = [];
    Object.keys(W.devs).forEach(k => W.devs[k].parts.forEach(p => out.push(p)));
    return out;
  };
  W.findPart = id => W.allParts().find(p => p.id === id) || null;
  W.devOf = p => W.devs[p.dev];
  W.trayParts = function () {
    return W.allParts().filter(p => p.state === 'tray').sort((a, b) => a.tstamp - b.tstamp).slice(0, 8);
  };
  W.trayCell = function (i) { return { x: L.tray.x + (i % 2) * 39, y: L.tray.y + 2 + Math.floor(i / 2) * 36, w: 39, h: 36 }; };
  W.trayHit = function (x, y) {
    const list = W.trayParts();
    for (let i = 0; i < list.length; i++) if (G.inRect(x, y, W.trayCell(i))) return list[i];
    return null;
  };
  W.sendToTray = function (p) {
    p.state = 'tray'; p.tstamp = ++stamp;
    D.carry(W.devOf(p), p);        // üstündeki parçalar onunla gider
    G.audio.sfx.snap();
    const c = W.trayCell(Math.min(7, W.trayParts().indexOf(p)));
    W.pop(c.x + 19, c.y + 18, '#ffd166', 6, 30);
  };
  W.inTray = (x, y) => G.inRect(x, y, L.tray);
  W.inArea = (x, y) => G.inRect(x, y, L.area);

  /* ------------------------------------------------------------------ bitiş --- */
  W.finish = function () {
    const st = W.mistakes <= 1 ? 3 : (W.mistakes <= 3 ? 2 : 1);
    const base = W.pay, tip = Math.round(base * [0, 0, 0.1, 0.2][st]);
    const fb = G.econ ? G.econ.furnBonus() : G.state.furn.filter(Boolean).length * 0.03;
    const bonus = Math.round((base + tip) * fb);
    W.log.push(G.jobs.defs[W.jobKey].deliver);
    W.result = { stars: st, base: base, tip: tip, bonus: bonus, total: base + tip + bonus, t: 0, shown: 0, mistakes: W.mistakes };
    W.mode = 'result';
    W.step = null;
    G.audio.sfx.success();
  };

  /* ------------------------------------------------------------------ güncelle --- */
  W.update = function (dt) {
    if (!W.active) return;
    W.time += dt;
    if (W.mode === 'work' && W.step && !W.confirm) {
      const s = W.step;
      if (!s.done) { if (s.def.update) s.def.update(W, s, dt); }
      else {
        s.doneT += dt;
        if (s.doneT >= (s.cfg.delay != null ? s.cfg.delay : 0.35)) {
          if (s.cfg.log) [].concat(s.cfg.log).forEach(t => W.log.push(t));
          if (s.def.leave) s.def.leave(W, s);
          W.next();
        }
      }
    }
    if (W.mode === 'result' && W.result) {
      const R = W.result, before = R.shown;
      R.t += dt;
      R.shown = R.t > 0.5 ? Math.min(R.stars, 1 + Math.floor((R.t - 0.5) / 0.55)) : 0;
      if (R.shown > before) G.audio.sfx.star(R.shown);
    }
    if (W.msg) { W.msg.t -= dt; if (W.msg.t <= 0) W.msg = null; }
    for (const k in W.shake) { W.shake[k] -= dt; if (W.shake[k] <= 0) delete W.shake[k]; }
    for (let i = W.particles.length - 1; i >= 0; i--) {
      const p = W.particles[i];
      if (p.t === 'dot') {
        p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt;
        if (p.life <= 0) W.particles.splice(i, 1);
      } else if (p.t === 'screw') {
        p.life += dt;
        if (p.life >= p.max) { G.audio.sfx.pop(); W.particles.splice(i, 1); }
      }
    }
  };

  /* ------------------------------------------------------------------ giriş --- */
  function toolRect(i) { return { x: L.toolbar.x + 2, y: L.toolbar.y + 2 + i * 26, w: L.toolbar.w - 4, h: 25 }; }

  W.down = function (x, y) {
    W.ptr = { x: x, y: y, down: true };
    if (W.mode === 'result') {
      const R = W.result;
      if (R && R.t > 2.4 && G.inRect(x, y, { x: 300, y: 218, w: 140, h: 26 })) {
        W.active = false; W.mode = 'idle'; G.audio.sfx.click();
        W.onFinish(R);
      }
      return;
    }
    if (W.confirm) {
      if (G.inRect(x, y, { x: 130, y: 150, w: 100, h: 24 })) { W.confirm = false; G.audio.sfx.click(); }
      else if (G.inRect(x, y, { x: 250, y: 150, w: 100, h: 24 })) { W.confirm = false; W.cancel(); }
      return;
    }
    if (G.inRect(x, y, L.quit)) { W.confirm = true; G.audio.sfx.click(); return; }
    for (let i = 0; i < G.tools.list.length; i++) {
      if (G.inRect(x, y, toolRect(i))) { W.selectTool(G.tools.list[i].id); return; }
    }
    if (W.step && !W.step.done && W.step.def.down) W.step.def.down(W, W.step, x, y);
  };

  W.move = function (x, y) {
    W.ptr.x = x; W.ptr.y = y;
    if (W.mode !== 'work' || W.confirm) return;
    if (W.step && !W.step.done && W.step.def.move) W.step.def.move(W, W.step, x, y);
  };

  W.up = function (x, y) {
    W.ptr.x = x; W.ptr.y = y; W.ptr.down = false;
    if (W.mode === 'work' && !W.confirm && W.step && !W.step.done && W.step.def.up) W.step.def.up(W, W.step, x, y);
    W.drag = null;
  };

  W.key = function (k) {
    if (!W.active || W.mode !== 'work' || W.confirm) return;
    const t = G.tools.list.find(t => t.key === k);
    if (t) W.selectTool(t.id);
  };

  /* -------------------------------------------------------------------- çizim --- */
  function drawToolbar(ctx) {
    const cur = W.step && W.step.cfg ? W.step.cfg.tool : null;
    G.tools.list.forEach((t, i) => {
      const rc = toolRect(i), sel = W.tool === t.id;
      const sk = W.shake[t.id] ? Math.round(Math.sin(W.time * 60) * 2) : 0;
      G.pbox(ctx, rc.x + sk, rc.y, rc.w, rc.h, sel ? '#4a3f6e' : '#2f2848', sel ? C.amber : '#4a4068');
      G.tools.draw(ctx, t.id, rc.x + 10 + sk, rc.y + 2, 0.9, { t: W.time });
      G.text(ctx, t.key, rc.x + 3 + sk, rc.y + 1, { size: 9, color: sel ? C.amber : C.dim });
      if (cur === t.id && !sel && Math.floor(W.time * 4) % 2) { ctx.strokeStyle = C.amber; ctx.lineWidth = 1; ctx.strokeRect(rc.x + sk + 0.5, rc.y + 0.5, rc.w - 1, rc.h - 1); }
    });
  }

  function drawDish(ctx) {
    const d = L.dish;
    G.text(ctx, 'VİDA KABI', d.x + d.w / 2, d.y + 2, { size: 10, align: 'center', color: C.dim });
    const bx = d.x + 39, by = d.y + 33;
    ctx.fillStyle = '#5d6273'; ctx.beginPath(); ctx.ellipse(bx, by, 32, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9096a6'; ctx.beginPath(); ctx.ellipse(bx, by - 1, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a2d3a'; ctx.beginPath(); ctx.ellipse(bx, by + 1, 25, 11, 0, 0, Math.PI * 2); ctx.fill();
    const n = Math.min(W.dish, 24);
    for (let i = 0; i < n; i++) {
      const a = G.hash(i, 3) * Math.PI * 2, rr = Math.sqrt(G.hash(3, i)) * 20;
      const sx = bx + Math.cos(a) * rr, sy = by + Math.sin(a) * rr * 0.5;
      ctx.fillStyle = '#c9ccd6'; ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
      ctx.fillStyle = '#5d6273'; ctx.fillRect(Math.round(sx) + 1, Math.round(sy) + 1, 1, 1);
    }
    G.text(ctx, 'x' + W.dish, d.x + d.w - 3, d.y + d.h - 12, { size: 12, align: 'right', color: C.amber });
  }

  function drawTray(ctx) {
    const t = L.tray;
    G.text(ctx, 'PARÇA TEPSİSİ', t.x + t.w / 2, t.y - 12, { size: 10, align: 'center', color: C.dim });
    const list = W.trayParts();
    const want = W.step && W.step.cfg && (W.step.cfg.t === 'place') ? W.step.cfg.part : null;
    list.forEach((p, i) => {
      const c = W.trayCell(i);
      if (W.drag && W.drag.from === 'tray' && W.drag.part === p) { ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(c.x + 2, c.y + 2, c.w - 4, c.h - 4); return; }
      if (p.id === want && Math.floor(W.time * 3) % 2) { ctx.strokeStyle = C.amber; ctx.lineWidth = 1; ctx.strokeRect(c.x + 1.5, c.y + 1.5, c.w - 3, c.h - 3); }
      D.drawIcon(ctx, p, W, W.devOf(p), c.x + 3, c.y + 3, c.w - 6, c.h - 6);
    });
  }

  function drawTop(ctx) {
    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, G.W, 22);
    ctx.fillStyle = C.edge; ctx.fillRect(0, 21, G.W, 1);
    G.text(ctx, 'TEZGAH', 8, 3, { size: 14, font: G.FONT, color: C.amber });
    G.text(ctx, W.job ? W.job.label : '', 58, 3, { size: 14, color: C.cream });
    const n = W.steps ? W.steps.length : 1;
    const pr = Math.min(1, (W.si + (W.step && W.step.done ? 1 : 0)) / n);
    ctx.fillStyle = '#15121e'; ctx.fillRect(250, 7, 150, 8);
    ctx.fillStyle = C.green; ctx.fillRect(251, 8, Math.round(148 * pr), 6);
    G.text(ctx, Math.min(W.si + 1, n) + '/' + n, 406, 3, { size: 14, color: C.dim });
    const q = L.quit;
    G.pbox(ctx, q.x, q.y, q.w, q.h, '#5a2a3a', C.red);
    G.text(ctx, 'ÇIK', q.x + q.w / 2, q.y + 1, { size: 13, align: 'center', color: C.cream });
  }

  function drawInfo(ctx) {
    const i = L.info;
    ctx.fillStyle = C.paper; ctx.fillRect(i.x, i.y, i.w, i.h);
    ctx.fillStyle = C.edge; ctx.fillRect(i.x, i.y, i.w, 1);
    if (!W.step) return;
    const cfg = W.step.cfg;
    ctx.font = '14px ' + G.FONT;
    const lines = G.wrap(ctx, cfg.txt || '', 372);
    lines.slice(0, 2).forEach((ln, k) => G.text(ctx, ln, 8, i.y + 3 + k * 13, { size: 14, color: C.cream }));
    if (cfg.hint && lines.length < 2) G.text(ctx, cfg.hint, 8, i.y + 18, { size: 12, color: C.dim });
    const st = W.step.def.status ? W.step.def.status(W, W.step) : '';
    if (st) G.text(ctx, st, 474, i.y + 3, { size: 15, align: 'right', color: C.amber });
    if (W.step.done) G.text(ctx, 'Tamam!', 474, i.y + 17, { size: 14, align: 'right', color: C.green });
  }

  function drawDragged(ctx) {
    const d = W.drag;
    if (!d || !d.part) return;
    const p = d.part, dev = W.devOf(p);
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    if (d.from === 'dev') {
      ctx.fillRect(Math.round(W.ptr.x - d.dx + 4), Math.round(W.ptr.y - d.dy + 5), p.w, p.h);
      D.drawPart(ctx, p, W, dev, W.ptr.x - d.dx, W.ptr.y - d.dy);
    } else {
      const k = Math.min(1, 96 / Math.max(p.w, p.h));
      ctx.save(); ctx.translate(Math.round(W.ptr.x), Math.round(W.ptr.y)); ctx.scale(k, k);
      ctx.fillRect(-p.w / 2 + 4, -p.h / 2 + 5, p.w, p.h);
      D.drawPart(ctx, p, W, dev, -p.w / 2, -p.h / 2);
      ctx.restore();
    }
  }

  function drawParticles(ctx) {
    for (const p of W.particles) {
      if (p.t === 'dot') {
        ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); ctx.globalAlpha = 1;
      } else {
        const k = G.ease(Math.min(1, p.life / p.max));
        const x = G.lerp(p.x0, p.x1, k), y = G.lerp(p.y0, p.y1, k) - Math.sin(k * Math.PI) * 26;
        D.drawScrew(ctx, null, x, y, 'phil', 'in', W.time * 20);
      }
    }
  }

  function drawMsg(ctx) {
    if (!W.msg) return;
    ctx.font = '14px ' + G.FONT;
    const w = Math.ceil(ctx.measureText(W.msg.text).width) + 16, x = Math.round(L.area.x + L.area.w / 2 - w / 2), y = L.area.y + 6;
    ctx.globalAlpha = Math.min(1, W.msg.t * 3);
    G.pbox(ctx, x, y, w, 18, 'rgba(15,12,24,.92)', W.msg.col);
    G.text(ctx, W.msg.text, x + w / 2, y + 2, { size: 14, align: 'center', color: W.msg.col });
    ctx.globalAlpha = 1;
  }

  function drawConfirm(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, G.W, G.H);
    G.pbox(ctx, 100, 78, 280, 110, C.paper, C.amber);
    G.text(ctx, 'İşi bırakmak istiyor musun?', 240, 90, { size: 16, align: 'center', color: C.cream });
    G.text(ctx, 'Kullanılan malzemeler iade edilir.', 240, 110, { size: 13, align: 'center', color: C.dim });
    G.pbox(ctx, 130, 150, 100, 24, '#2f5a3a', C.green); G.text(ctx, 'Devam Et', 180, 153, { size: 14, align: 'center', color: C.cream });
    G.pbox(ctx, 250, 150, 100, 24, '#5a2a3a', C.red); G.text(ctx, 'Bırak', 300, 153, { size: 14, align: 'center', color: C.cream });
  }

  function drawResult(ctx) {
    const R = W.result;
    ctx.fillStyle = 'rgba(8,6,16,.86)'; ctx.fillRect(0, 0, G.W, G.H);
    G.pbox(ctx, 16, 10, 448, 250, C.paper, C.amber);
    G.text(ctx, 'İŞ TAMAM!', 240, 16, { size: 20, align: 'center', color: C.amber, font: G.FONT });
    G.text(ctx, 'Yapılanlar', 30, 40, { size: 14, color: C.teal });
    // kayıt listesi
    ctx.font = '12px ' + G.FONT;
    let rows = [];
    W.log.forEach(t => { G.wrap(ctx, t, 236).forEach((ln, i) => rows.push((i === 0 ? '• ' : '  ') + ln)); });
    const lh = rows.length > 17 ? 10 : 12;
    rows.slice(0, 19).forEach((ln, i) => G.text(ctx, ln, 30, 56 + i * lh, { size: 12, color: C.cream }));
    // sağ sütun
    G.text(ctx, W.job.label, 372, 40, { size: 14, align: 'center', color: C.teal });
    for (let i = 0; i < 3; i++) {
      const cxs = 322 + i * 50, on = i < R.shown;
      G.disc(ctx, cxs, 82, 17, on ? '#7a5a10' : '#1a1628'); G.disc(ctx, cxs, 82, 15, on ? C.amber : '#2b2540');
      if (on) { G.text(ctx, '★', cxs, 71, { size: 24, align: 'center', color: '#fff3b0', shadow: false }); }
    }
    if (R.t > 2.0) {
      const rows2 = [['Temel ücret', '◎' + R.base], ['Bahşiş', '◎' + R.tip], ['Dükkan bonusu', '◎' + R.bonus]];
      rows2.forEach((rw, i) => { G.text(ctx, rw[0], 300, 116 + i * 18, { size: 15, color: C.dim }); G.text(ctx, rw[1], 448, 116 + i * 18, { size: 15, align: 'right', color: C.cream }); });
      ctx.fillStyle = C.edge; ctx.fillRect(300, 170, 148, 1);
      G.text(ctx, 'TOPLAM', 300, 176, { size: 17, color: C.green }); G.text(ctx, '◎' + R.total, 448, 176, { size: 17, align: 'right', color: C.green });
      G.text(ctx, R.mistakes + ' hata', 300, 198, { size: 12, color: C.dim });
    }
    if (R.t > 2.4) {
      const pulse = Math.floor(W.time * 3) % 2;
      G.pbox(ctx, 300, 218, 140, 26, pulse ? '#3a7a4a' : '#2f5a3a', C.green);
      G.text(ctx, 'Teslim Et', 370, 221, { size: 16, align: 'center', color: C.cream });
    }
  }

  W.draw = function (ctx) {
    if (!bg) makeBg();
    ctx.drawImage(bg, 0, 0);
    // alan (klipli)
    ctx.save();
    ctx.beginPath(); ctx.rect(L.area.x, L.area.y, L.area.w, L.area.h); ctx.clip();
    const s = W.step;
    if (W.mode === 'work' && s && s.def.macro) {
      s.def.draw(W, s, ctx);
    } else {
      if (W.dev) { D.drawFrame(ctx, W.dev); D.draw(ctx, W.dev, W, W.drag && W.drag.from === 'dev' ? W.drag.part.id : null); }
      if (W.mode === 'work' && s && s.def.draw) s.def.draw(W, s, ctx);
      if (W.mode === 'result' && W.dev) { /* arka planda cihaz görünür */ }
    }
    ctx.restore();
    drawParticles(ctx);
    drawToolbar(ctx); drawDish(ctx); drawTray(ctx); drawTop(ctx); drawInfo(ctx);
    drawDragged(ctx);
    drawMsg(ctx);
    if (W.mode === 'work' && (W.ptr.down || !G.input.touch) && !W.confirm) {
      const act = W.ptr.down;
      G.tools.drawCursor(ctx, W.tool, W.ptr.x, W.ptr.y, { t: W.time, act: act, heat: W.heat || 0 });
    }
    if (W.confirm) drawConfirm(ctx);
    if (W.mode === 'result') drawResult(ctx);
  };

  return W;
})();
