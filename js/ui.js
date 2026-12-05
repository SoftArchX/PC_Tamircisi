/* ui.js : DOM arayüzü — HUD, diyalog (daktilo efekti), seçenekler, mağaza paneli,
   bildirimler, geçiş efekti, başlık ekranı, duraklatma ve gün sonu paneli */
'use strict';

G.ui = (function () {
  const U = { dialogOpen: false, shopOpen: false, choiceOpen: false, fadeBusy: false };
  const $ = id => document.getElementById(id);
  const show = (el, on) => el.classList.toggle('hidden', !on);

  /* ------------------------------------------------------------------ HUD --- */
  U.updateHUD = function () {
    const s = G.state;
    $('moneyVal').textContent = s.money;
    $('termalVal').textContent = s.mats.termal;
    $('sivimetalVal').textContent = s.mats.sivimetal;
    $('yedekVal').textContent = s.mats.yedek;
    $('lvlVal').textContent = s.furn.filter(Boolean).length;
    $('dayVal').textContent = 'Gün ' + s.day;
    $('timeVal').textContent = G.fmtTime(s.time);
  };
  U.updateClock = function () { $('timeVal').textContent = G.fmtTime(G.state.time); };

  U.showHUD = function (on) { show($('hud'), on); show($('topRight'), on); };

  U.toast = function (text, cls) {
    const el = document.createElement('div');
    el.className = 'toast ' + (cls || '');
    el.textContent = text;
    $('toasts').appendChild(el);
    setTimeout(() => el.remove(), 2600);
  };

  U.banner = function (text, sub) {
    const b = $('banner');
    b.innerHTML = '<div class="bt"></div><div class="bs"></div>';
    b.firstChild.textContent = text; b.lastChild.textContent = sub || '';
    b.classList.remove('run'); void b.offsetWidth; b.classList.add('run');
  };

  /* ------------------------------------------------------------- geçiş --- */
  U.fade = function (mid, done) {
    if (U.fadeBusy) { if (mid) mid(); if (done) done(); return; }
    U.fadeBusy = true;
    const f = $('fade');
    f.classList.add('on');
    setTimeout(() => {
      if (mid) mid();
      setTimeout(() => { f.classList.remove('on'); setTimeout(() => { U.fadeBusy = false; if (done) done(); }, 220); }, 90);
    }, 240);
  };

  /* ---------------------------------------------------------------- diyalog --- */
  let queue = [], who = '', full = '', idx = 0, typing = false, doneCb = null, tAcc = 0;

  function showLine() {
    full = queue.shift() || '';
    idx = 0; typing = true; tAcc = 0;
    $('dlgTxt').textContent = '';
    show($('dlgHint'), false);
  }
  function finishTyping() { idx = full.length; $('dlgTxt').textContent = full; typing = false; show($('dlgHint'), true); }

  U.say = function (whoName, lines, done) {
    who = whoName; queue = Array.isArray(lines) ? lines.slice() : [lines]; doneCb = done || null;
    $('dlgWho').textContent = who;
    $('dlgChoices').innerHTML = '';
    U.dialogOpen = true; U.choiceOpen = false;
    show($('dialog'), true);
    showLine();
  };

  U.choice = function (whoName, text, options) {
    who = whoName; queue = []; doneCb = null;
    $('dlgWho').textContent = who;
    U.dialogOpen = true; U.choiceOpen = true;
    show($('dialog'), true);
    full = text; idx = 0; typing = true; tAcc = 0; $('dlgTxt').textContent = ''; show($('dlgHint'), false);
    const box = $('dlgChoices'); box.innerHTML = '';
    options.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'btn ' + (o.cls || '');
      b.textContent = (i + 1) + '. ' + o.label;
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); U.pickChoice(i); });
      box.appendChild(b);
    });
    U._opts = options;
  };

  U.pickChoice = function (i) {
    if (!U.choiceOpen || !U._opts || !U._opts[i]) return;
    const o = U._opts[i];
    U.closeDialog();
    G.audio.sfx.click();
    if (o.run) o.run();
  };

  U.closeDialog = function () {
    U.dialogOpen = false; U.choiceOpen = false; typing = false;
    show($('dialog'), false); $('dlgChoices').innerHTML = '';
  };

  /* E / A tuşu */
  U.advance = function () {
    if (!U.dialogOpen) return;
    if (typing) { finishTyping(); return; }
    if (U.choiceOpen) return;
    if (queue.length) { showLine(); return; }
    const cb = doneCb; U.closeDialog();
    if (cb) cb();
  };

  U.update = function (dt) {
    if (U.dialogOpen && typing) {
      tAcc += dt * 58;
      const n = Math.floor(tAcc);
      if (n > idx) {
        const prev = idx; idx = Math.min(full.length, n);
        $('dlgTxt').textContent = full.slice(0, idx);
        if (Math.floor(prev / 3) !== Math.floor(idx / 3)) G.audio.sfx.talk();
        if (idx >= full.length) { typing = false; show($('dlgHint'), true); }
      }
    }
  };

  /* -------------------------------------------------------- mağaza paneli --- */
  U.openShop = function (kind) {
    U.shopOpen = true;
    G.game.mode = 'shop';
    show($('shop'), true);
    U.renderShop(kind);
  };

  U.closeShop = function () {
    if (!U.shopOpen) return;
    U.shopOpen = false; show($('shop'), false);
    G.game.mode = 'world';
  };

  U.renderShop = function (kind) {
    const s = G.state, list = $('shopList');
    list.innerHTML = '';
    $('shopTitle').textContent = kind === 'mobilyaci' ? 'MOBİLYA DÜNYASI — Mobilya' : 'TOPTANCI — Malzeme';
    $('shopMoney').textContent = '₺' + s.money;

    if (kind === 'toptanci') {
      const E = G.econ || { price: k => G.MATS[k].price, left: () => 99, take: () => { }, note: () => '' };
      Object.keys(G.MATS).forEach(k => {
        const m = G.MATS[k], price = E.price(k);
        const row = document.createElement('div'); row.className = 'row';
        row.innerHTML = '<div class="nm"><b></b><span class="sub"></span></div><div class="pr"></div><div class="ac"></div>';
        row.querySelector('b').textContent = m.name;
        row.querySelector('.sub').textContent = 'Elinde: ' + s.mats[k] + E.note(k);
        row.querySelector('.pr').textContent = '₺' + price;
        [1, 5].forEach(n => {
          const b = document.createElement('button');
          b.className = 'btn buy' + (s.money < n * price || E.left(k) < n ? ' off' : '');
          b.textContent = n + ' Al';
          b.addEventListener('pointerdown', e => {
            e.preventDefault();
            const cost = n * price;
            if (E.left(k) < n) { G.audio.sfx.deny(); U.toast(E.left(k) <= 0 ? 'Bugünlük stok bitti' : 'Stok yetmiyor', 'bad'); return; }
            if (s.money < cost) { G.audio.sfx.deny(); U.toast('Yeterli paran yok', 'bad'); return; }
            s.money -= cost; s.mats[k] += n; E.take(k, n); G.audio.sfx.cash(); U.updateHUD(); U.renderShop(kind);
          });
          row.querySelector('.ac').appendChild(b);
        });
        list.appendChild(row);
      });
    } else {
      G.FURN.forEach(f => {
        const owned = s.furn[f.id];
        const row = document.createElement('div'); row.className = 'row';
        row.innerHTML = '<div class="nm"><b></b><span class="sub"></span></div><div class="pr"></div><div class="ac"></div>';
        row.querySelector('b').textContent = f.name;
        row.querySelector('.sub').textContent = f.desc;
        row.querySelector('.pr').textContent = owned ? 'Alındı ✔' : '₺' + f.price;
        if (!owned) {
          const b = document.createElement('button');
          b.className = 'btn buy' + (s.money < f.price ? ' off' : '');
          b.textContent = 'Satın Al';
          b.addEventListener('pointerdown', e => {
            e.preventDefault();
            if (s.money < f.price) { G.audio.sfx.deny(); U.toast('Yeterli paran yok', 'bad'); return; }
            s.money -= f.price; s.furn[f.id] = true; G.audio.sfx.cash();
            G.world.refresh(); U.updateHUD(); U.renderShop(kind);
            U.toast(f.name + ' dükkana yerleşti', 'good');
          });
          row.querySelector('.ac').appendChild(b);
        }
        list.appendChild(row);
      });
    }
  };

  /* ------------------------------------------------------------ menüler --- */
  U.showTitle = function (hasSave, cb) {
    show($('title'), true);
    show($('btnContinue'), hasSave);
    $('btnContinue').onclick = () => { cb('continue'); };
    $('btnNew').onclick = () => { cb('new'); };
    $('btnHow').onclick = () => { show($('how'), true); };
    $('howClose').onclick = () => { show($('how'), false); };
  };
  U.hideTitle = function () { show($('title'), false); };

  U.showPause = function (on) { show($('pause'), on); };

  U.showDayEnd = function (info, cb) {
    $('deTitle').textContent = 'Gün ' + info.day + ' bitti';
    $('deBody').innerHTML = '';
    [['Bugünkü kazanç', '₺' + info.earned], ['Tamamlanan iş', String(info.jobs)], ['Kasadaki para', '₺' + info.money]].forEach(r => {
      const d = document.createElement('div'); d.className = 'r'; d.innerHTML = '<span></span><b></b>';
      d.firstChild.textContent = r[0]; d.lastChild.textContent = r[1]; $('deBody').appendChild(d);
    });
    show($('dayend'), true);
    $('deBtn').onclick = () => { show($('dayend'), false); G.audio.sfx.click(); cb(); };
  };

  U.setMuteLabel = function () { $('btnMute').textContent = G.audio.muted ? '🔇' : '🔊'; };

  U.setBench = function (on) { document.body.classList.toggle('bench', !!on); };

  U.init = function () {
    $('shopClose').addEventListener('pointerdown', e => { e.preventDefault(); G.audio.sfx.click(); U.closeShop(); });
    $('dialog').addEventListener('pointerdown', e => { e.preventDefault(); U.advance(); });
    U.updateHUD(); U.setMuteLabel();
  };

  return U;
})();
