/* main.js : oyun denetleyicisi — modlar, ana döngü, etkileşimler, iş akışı,
   kayıt/yükleme ve gün döngüsü */
'use strict';

G.game = (function () {
  const Gm = { mode: 'title', last: 0, clockAcc: 0, saveAcc: 0 };
  const $ = id => document.getElementById(id);
  const U = () => G.ui;
  let canvas = null, ctx = null;

  /* --------------------------------------------------------- kayıt/yükleme --- */
  Gm.hasSave = function () {
    try { return !!localStorage.getItem(G.SAVE_KEY); } catch (e) { return false; }
  };
  Gm.save = function () {
    try {
      const p = G.world.player;
      if (p) { G.state.px = Math.round(p.x); G.state.py = Math.round(p.y); }
      localStorage.setItem(G.SAVE_KEY, JSON.stringify(G.state));
    } catch (e) { /* özel sekme vb. — sessizce geç */ }
  };
  Gm.load = function () {
    try {
      const raw = localStorage.getItem(G.SAVE_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw), base = G.freshState();
      if (s.scene === 'ikea') s.scene = 'mobilyaci';        // eski kayıtlar (v11 ve öncesi)
      G.state = Object.assign(base, s);
      G.state.mats = Object.assign(base.mats, s.mats || {});
      G.state.furn = G.FURN.map((f, i) => !!(s.furn && s.furn[i]));
      return true;
    } catch (e) { return false; }
  };

  /* ------------------------------------------------------------- başlat --- */
  Gm.init = function () {
    canvas = $('game'); ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    G.buildScenes();
    G.input.init();
    G.ui.init();
    wireInput();
    wireButtons();
    // başlık arka planı: sokak
    G.world.enter('street', 27 * G.T, 12 * G.T, 'down');
    G.world.player.x = -100; G.world.player.y = -100;   // başlıkta oyuncu görünmesin
    G.ui.showHUD(false);
    G.ui.showTitle(Gm.hasSave(), Gm.startGame);
    requestAnimationFrame(t => { Gm.last = t; requestAnimationFrame(frame); });
  };

  Gm.startGame = function (how) {
    G.audio.unlock(); G.audio.startMusic();
    G.input.enterFullscreen();
    if (how === 'new' || !Gm.load()) G.state = G.freshState();
    G.world.customers = [];
    const s = G.state;
    G.world.enter(s.scene, s.px, s.py, 'down');
    G.ui.hideTitle(); G.ui.showHUD(true); G.ui.updateHUD();
    Gm.mode = 'world';
    G.ui.banner(G.scenes[s.scene].name, 'Gün ' + s.day);
    if (how === 'new') {
      setTimeout(() => G.ui.say('İPUCU', ['SoftArchX tamir dükkanına hoş geldin! Müşteriyle konuş (E / A), işi kabul et ve tezgahta cihazı sök, temizle, tamir et.', 'Malzeme bitince sokaktan Toptancı\'ya, kazandığın parayla Mobilya Dünyası\'na uğra.'], null), 900);
    }
  };

  Gm.toTitle = function () {
    Gm.save();
    Gm.mode = 'title';
    G.ui.showPause(false); G.ui.showHUD(false);
    G.world.enter('street', 27 * G.T, 12 * G.T, 'down');
    G.world.player.x = -100; G.world.player.y = -100;
    G.ui.showTitle(Gm.hasSave(), Gm.startGame);
  };

  /* -------------------------------------------------------------- girişler --- */
  function wireInput() {
    const I = G.input;
    I.onAction = function () {
      G.audio.unlock();
      if (Gm.mode === 'world') {
        if (G.ui.dialogOpen) G.ui.advance();
        else if (!G.ui.fadeBusy) G.world.interact();
      }
    };
    I.onCancel = function () {
      if (Gm.mode === 'world') {
        if (G.ui.choiceOpen) { const n = G.ui._opts.length; G.ui.pickChoice(n - 1); }
        else if (G.ui.dialogOpen) G.ui.advance();
        else if (!G.ui.fadeBusy) Gm.pause(true);
      } else if (Gm.mode === 'shop') G.ui.closeShop();
      else if (Gm.mode === 'pause') Gm.pause(false);
      else if (Gm.mode === 'bench') { if (G.wb.mode === 'work') G.wb.confirm = !G.wb.confirm; }
    };
    I.onKey = function (k) {
      if (Gm.mode === 'bench') G.wb.key(k);
      else if (Gm.mode === 'world' && G.ui.choiceOpen && '123'.indexOf(k) >= 0) G.ui.pickChoice(parseInt(k, 10) - 1);
    };
    I.onDown = (x, y) => { G.audio.unlock(); if (Gm.mode === 'bench') G.wb.down(x, y); };
    I.onMove = (x, y) => { if (Gm.mode === 'bench') G.wb.move(x, y); };
    I.onUp = (x, y) => { if (Gm.mode === 'bench') G.wb.up(x, y); };
  }

  function wireButtons() {
    const on = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); G.audio.unlock(); fn(); });
    on('btnMute', () => { G.audio.toggleMute(); G.ui.setMuteLabel(); });
    on('btnFull', () => G.input.toggleFullscreen());
    on('btnMenu', () => { if (Gm.mode === 'world' && !G.ui.dialogOpen) Gm.pause(true); });
    on('pResume', () => Gm.pause(false));
    on('pSave', () => { Gm.save(); G.ui.toast('Oyun kaydedildi', 'good'); G.audio.sfx.click(); });
    on('pSound', () => { G.audio.toggleMute(); G.ui.setMuteLabel(); $('pSound').textContent = G.audio.muted ? 'Sesi Aç' : 'Sesi Kapat'; });
    on('pFull', () => G.input.toggleFullscreen());
    on('pTitle', () => Gm.toTitle());
  }

  Gm.pause = function (on) {
    if (on) { Gm.mode = 'pause'; G.ui.showPause(true); $('pSound').textContent = G.audio.muted ? 'Sesi Aç' : 'Sesi Kapat'; }
    else { Gm.mode = 'world'; G.ui.showPause(false); }
  };

  /* ---------------------------------------------------------- etkileşimler --- */
  Gm.runInteract = function (it) {
    const U = G.ui;
    if (it.customer) { Gm.talkCustomer(it.customer); return; }
    if (it.npc) {
      const n = it.npc; n.li = n.li || 0;
      U.say(n.name, n.lines[n.li % n.lines.length], null);
      n.li++;
      return;
    }
    if (it.cat) { G.audio.sfx.beep(1000); U.toast('Kedi mırıldıyor...', 'good'); return; }
    if (it.shop) { G.audio.sfx.click(); U.openShop(it.shop); return; }
    if (it.text) { U.say(it.who || '', it.text, null); }
  };

  Gm.talkCustomer = function (c) {
    const J = G.jobs, d = J.defs[c.jobKey], U = G.ui;
    if (!c.askText) c.askText = J.ask(c);
    U.say(c.name.toUpperCase(), [c.askText], () => {
      let need = 'Gerekli: ' + J.costText(c.jobKey);
      if (c.jobKey === 'pc_build') need += ' (' + c.profile.name + ')';
      U.choice('SEN', d.label + ' kabul edilsin mi? ' + need, [
        { label: 'Kabul Et', cls: 'primary', run: () => Gm.acceptJob(c) },
        { label: 'Şimdi Değil', cls: '', run: G.noop }
      ]);
    });
  };

  Gm.acceptJob = function (c) {
    const d = G.jobs.defs[c.jobKey], U = G.ui, s = G.state;
    for (const k in d.cost) {
      if ((s.mats[k] || 0) < d.cost[k]) {
        G.audio.sfx.deny();
        U.say('SEN', ['Bunun için ' + G.MATS[k].name + ' gerekiyor ama elimizde yeterli yok!', 'Toptancıya gidip malzeme almalıyız.'], null);
        return;
      }
    }
    for (const k in d.cost) s.mats[k] -= d.cost[k];
    U.updateHUD();
    const pay = G.jobs.rollPay(c);
    G.audio.sfx.snap();
    U.fade(() => {
      Gm.mode = 'bench';
      U.setBench(true); U.showHUD(false);
      G.wb.start({
        jobKey: c.jobKey, customer: c, pay: pay,
        onFinish: res => Gm.finishJob(c, res),
        onCancel: () => Gm.cancelJob(c)
      });
    });
  };

  Gm.cancelJob = function (c) {
    const d = G.jobs.defs[c.jobKey], s = G.state;
    for (const k in d.cost) s.mats[k] += d.cost[k];
    G.ui.fade(() => { Gm.backToWorld(); G.ui.toast('İş bırakıldı, malzemeler iade edildi', 'bad'); });
  };

  Gm.finishJob = function (c, res) {
    const s = G.state;
    G.ui.fade(() => {
      Gm.backToWorld();
      s.money += res.total; s.earnedToday += res.total; s.totalEarned += res.total; s.jobsDone++; s.stars += res.stars;
      G.world.removeCustomer(c);
      G.world.spawnCd = G.rand(3, 6);
      G.ui.updateHUD();
      G.audio.sfx.cash();
      G.ui.toast('+◎' + res.total + '  (' + '★'.repeat(res.stars) + ')', 'good');
      Gm.save();
    }, () => {
      G.ui.say(c.name.toUpperCase(), [res.stars === 3 ? 'Harika iş çıkardın! Çok teşekkürler.' : (res.stars === 2 ? 'Güzel olmuş, sağ ol usta.' : (res.stars === 0 ? 'Bu hâlâ bozuk! Paramı vermem.' : 'Olsun, çalışıyor. Teşekkürler.'))], null);
    });
  };

  Gm.backToWorld = function () {
    Gm.mode = 'world';
    G.ui.setBench(false); G.ui.showHUD(true); G.ui.updateHUD();
  };

  Gm.useDoor = function (d) {
    if (G.ui.fadeBusy || G.ui.dialogOpen) return;
    let to = d.to, x = d.tx, y = d.ty, dir = d.dir;
    if (d.exit) { const ex = G.scenes.street.exits[d.exit]; x = ex[0]; y = ex[1]; to = 'street'; dir = 'down'; }
    G.audio.sfx.door();
    G.ui.fade(() => {
      G.world.enter(to, x, y, dir);
      G.ui.banner(G.scenes[to].name, '');
      Gm.save();
    });
  };

  /* -------------------------------------------------------------- gün sonu --- */
  Gm.endDay = function () {
    Gm.mode = 'dayend';
    G.audio.sfx.success();
    const s = G.state;
    G.ui.showDayEnd({ day: s.day, earned: s.earnedToday, jobs: s.jobsDone, money: s.money }, () => {
      s.day++; s.time = G.DAY_START; s.earnedToday = 0;
      G.world.customers = [];
      G.ui.fade(() => {
        G.world.enter('shop', 14 * G.T + 8, 13 * G.T, 'up');
        G.ui.updateHUD();
        Gm.mode = 'world';
        G.ui.banner('Gün ' + s.day, 'Dükkan açıldı');
        Gm.save();
      });
    });
  };

  /* -------------------------------------------------------------- döngü --- */
  function update(dt) {
    G.ui.update(dt);
    const U = G.ui;
    if (Gm.mode === 'world') {
      const free = !U.dialogOpen && !U.fadeBusy;
      G.world.update(dt, free);
      if (free || U.dialogOpen) {
        if (!U.dialogOpen) {
          G.state.time += dt * G.TIME_SCALE;
          Gm.clockAcc += dt; if (Gm.clockAcc > 1) { Gm.clockAcc = 0; U.updateClock(); }
          if (G.state.time >= G.DAY_END) Gm.endDay();
        }
      }
      Gm.saveAcc += dt; if (Gm.saveAcc > 20) { Gm.saveAcc = 0; Gm.save(); }
    } else if (Gm.mode === 'title') {
      G.world.update(dt, false);
    } else if (Gm.mode === 'shop' || Gm.mode === 'pause' || Gm.mode === 'dayend') {
      G.world.update(dt, false);
    } else if (Gm.mode === 'bench') {
      G.wb.update(dt);
    }
  }

  function render() {
    if (Gm.mode === 'bench') { G.wb.draw(ctx); return; }
    G.world.draw(ctx);
  }

  Gm.step = function (dt) { update(dt); render(); };   // test / debug için

  function frame(t) {
    const dt = Math.min(0.05, (t - Gm.last) / 1000);
    Gm.last = t;
    try { update(dt); render(); }
    catch (e) { if (G.debug) throw e; console.error(e); }
    requestAnimationFrame(frame);
  }

  return Gm;
})();

window.addEventListener('DOMContentLoaded', () => G.game.init());
