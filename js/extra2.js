/* extra2.js : v4 — Usta seviyesi, günlük hedef, seri (kombo), VIP müşteri,
   dükkân yükseltmeleri ve başarımlar. main.js'ten SONRA yüklenir. */
'use strict';
(function () {
  const J = G.jobs, U = G.ui, Gm = G.game, $ = id => document.getElementById(id);
  G.perk = { screw: 0.3 };

  /* ----------------------------------------------------------- durum --- */
  const DEF = () => ({ xp: 0, upg: {}, ach: {}, streak: 0, kinds: {}, manualJobs: 0, vipDone: 0, goalDay: 0 });
  const fs = G.freshState;
  G.freshState = () => Object.assign(fs(), DEF());
  const ens = () => { const s = G.state, d = DEF(); for (const k in d) if (s[k] === undefined) s[k] = d[k]; return s; };
  const actv = () => { const s = ens(), o = {}; for (const k in s.upg) if (s.upg[k] && !(s.off && s.off[k])) o[k] = 1; return o; };
  const lvlOf = xp => Math.floor(Math.sqrt(xp / 40)) + 1;
  const TITLES = [[12, 'Efsane Usta'], [8, 'Başusta'], [5, 'Usta'], [3, 'Kalfa'], [1, 'Çırak']];
  const titleOf = l => TITLES.find(t => l >= t[0])[1];
  const goalOf = day => 350 + day * 80;

  /* ----------------------------------------------------- yükseltmeler --- */
  const UPG = [
    { id: 'tornavida', name: 'Hızlı Tornavida Seti', desc: 'Vidalar çok daha hızlı sökülür/takılır.', price: 300 },
    { id: 'mat', name: 'Antistatik Mat', desc: 'Her işte bir hata sayılmaz.', price: 400 },
    { id: 'lehim', name: 'Lehim İstasyonu', desc: 'Tüm işlerde +%15 ücret.', price: 500 },
    { id: 'tabela', name: 'Neon Tabela', desc: 'Müşteriler daha sık gelir.', price: 350 },
    { id: 'kart', name: 'Toptancı Kartı', desc: 'Malzemeler %20 ucuz.', price: 450 }
  ];
  const BASE = {};
  for (const k in G.MATS) BASE[k] = G.MATS[k].price;
  function perks() {
    const u = actv();
    G.perk.screw = u.tornavida ? 0.17 : 0.3;
    for (const k in BASE) G.MATS[k].price = Math.round(BASE[k] * (u.kart ? 0.8 : 1));
  }
  const wb = G.wb, ws = wb.start, wf = wb.finish;
  wb.start = function (cfg) { if (actv().lehim) cfg.pay = Math.round(cfg.pay * 1.15); ws.call(wb, cfg); };
  wb.finish = function () { if (actv().mat) wb.mistakes = Math.max(0, wb.mistakes - 1); wf.call(wb); };
  const wu = G.world.update;
  G.world.update = function (dt, free) {
    wu.call(G.world, dt, free);
    if (G.state.upg && actv().tabela && G.world.spawnCd > 4) G.world.spawnCd = 4;
  };

  /* ------------------------------------------------- VIP ve itibar ücreti --- */
  const mc = J.makeCustomer, ask = J.ask, rp = J.rollPay;
  J.makeCustomer = function () { const c = mc(); if (Math.random() < 0.12) { c.vip = true; c.name += ' (VIP)'; } return c; };
  J.ask = c => (c.vip ? 'Acelem var, iyi öderim! ' : '') + ask(c);
  J.rollPay = c => Math.round(rp(c) * (1 + 0.04 * (lvlOf(ens().xp) - 1)) * (c.vip ? 1.8 : 1));

  /* --------------------------------------------------------------- HUD --- */
  const chip = document.createElement('span');
  chip.className = 'chip lvl'; $('hud').appendChild(chip);
  const uh = U.updateHUD;
  U.updateHUD = function () {
    uh(); perks();
    const s = ens(), l = lvlOf(s.xp), g = goalOf(s.day);
    chip.textContent = 'Sv' + l + ' ' + titleOf(l) + ' · Hedef ' + Math.min(s.earnedToday, g) + '/' + g;
  };

  /* --------------------------------------------------------- başarımlar --- */
  const nKinds = () => J.keys.length;
  const ACH = [
    ['ilk', 'İlk İş', 'İlk işini tamamla', s => s.jobsDone >= 1, 50],
    ['on', 'Çalışkan', '10 iş tamamla', s => s.jobsDone >= 10, 150],
    ['otuz', 'Dükkan Dolu', '30 iş tamamla', s => s.jobsDone >= 30, 400],
    ['seri', 'Mükemmeliyetçi', 'Üst üste 3 işte 3 yıldız al', s => s.streak >= 3, 200],
    ['zengin', 'Kumbara', 'Toplam ◎5000 kazan', s => s.totalEarned >= 5000, 300],
    ['manuel', 'Gerçek Usta', 'Manuel modda 3 iş bitir', s => s.manualJobs >= 3, 300],
    ['cesit', 'Her İşten Anlar', 'Tüm iş türlerini en az bir kez yap', s => Object.keys(s.kinds).length >= nKinds(), 500],
    ['sv5', 'Usta', '5. seviyeye ulaş', s => lvlOf(s.xp) >= 5, 250],
    ['vip', 'VIP Hizmet', 'Bir VIP müşterinin işini yap', s => s.vipDone >= 1, 150]
  ];
  function checkAch(s) {
    ACH.forEach(a => {
      if (s.ach[a[0]] || !a[3](s)) return;
      s.ach[a[0]] = 1; s.money += a[4];
      U.toast('Başarım: ' + a[1] + '  +◎' + a[4], 'good'); G.audio.sfx.success();
    });
  }

  /* ----------------------------------------------------- iş bitince ödüller --- */
  const fj = Gm.finishJob;
  Gm.finishJob = function (c, res) {
    const s = ens();
    s.streak = res.stars === 3 ? s.streak + 1 : 0;
    const sb = s.streak >= 2 ? Math.round(res.total * Math.min(0.5, (s.streak - 1) * 0.1)) : 0;
    if (sb) { res.total += sb; U.toast('Seri x' + s.streak + '  +◎' + sb, 'good'); }
    s.kinds[c.jobKey] = (s.kinds[c.jobKey] || 0) + 1;
    if (wb.manual) s.manualJobs++;
    if (c.vip) s.vipDone++;
    const l0 = lvlOf(s.xp);
    s.xp += res.stars * 12 + Math.round(res.base / 25) + (wb.manual ? 15 : 0) + (c.vip ? 20 : 0);
    const l1 = lvlOf(s.xp);
    if (l1 > l0) {
      const r = 100 * l1; s.money += r;
      setTimeout(() => { U.toast('SEVİYE ' + l1 + ': ' + titleOf(l1) + '  +◎' + r, 'good'); G.audio.sfx.success(); }, 900);
    }
    if (s.goalDay !== s.day && s.earnedToday + res.total >= goalOf(s.day)) {
      s.goalDay = s.day; s.money += 150;
      setTimeout(() => U.toast('Günlük hedef tamam!  +◎150', 'good'), 1500);
    }
    fj.call(Gm, c, res);
    setTimeout(() => { checkAch(s); U.updateHUD(); }, 700);
  };

  /* ------------------------------------------------ Toptancı'da yükseltmeler --- */
  const rs = U.renderShop;
  U.renderShop = function (kind) {
    rs(kind);
    if (kind !== 'toptanci') return;
    const s = ens(), list = $('shopList');
    const h = document.createElement('div'); h.className = 'sub'; h.textContent = 'DÜKKAN YÜKSELTMELERİ'; list.appendChild(h);
    UPG.forEach(u => {
      const row = document.createElement('div'); row.className = 'row';
      row.innerHTML = '<div class="nm"><b></b><span class="sub"></span></div><div class="pr"></div><div class="ac"></div>';
      row.querySelector('b').textContent = u.name;
      row.querySelector('.sub').textContent = u.desc;
      row.querySelector('.pr').textContent = s.upg[u.id] ? 'Alındı ✔' : '◎' + u.price;
      if (!s.upg[u.id]) {
        const b = document.createElement('button');
        b.className = 'btn buy' + (s.money < u.price ? ' off' : ''); b.textContent = 'Satın Al';
        b.addEventListener('pointerdown', e => {
          e.preventDefault();
          if (s.money < u.price) { G.audio.sfx.deny(); U.toast('Yeterli paran yok', 'bad'); return; }
          s.money -= u.price; s.upg[u.id] = 1; G.audio.sfx.cash();
          U.updateHUD(); U.renderShop('toptanci'); U.toast(u.name + ' alındı', 'good');
        });
        row.querySelector('.ac').appendChild(b);
      }
      list.appendChild(row);
    });
  };

  /* --------------------------------------------------------- gün sonu satırları --- */
  const sd = U.showDayEnd;
  U.showDayEnd = function (info, cb) {
    sd(info, cb);
    const s = ens(), l = lvlOf(s.xp);
    [['Günlük hedef', (s.goalDay === s.day ? '✔ ' : '✘ ') + '◎' + goalOf(s.day)], ['Usta seviyesi', 'Sv' + l + ' ' + titleOf(l)]].forEach(r => {
      const d = document.createElement('div'); d.className = 'r'; d.innerHTML = '<span></span><b></b>';
      d.firstChild.textContent = r[0]; d.lastChild.textContent = r[1]; $('deBody').appendChild(d);
    });
  };

  /* ------------------------------------------------------ başarım paneli --- */
  const panel = document.createElement('div');
  panel.id = 'ach'; panel.className = 'panel hidden'; panel.style.zIndex = 9;
  panel.innerHTML = '<h2>BAŞARIMLAR</h2><div class="card"><div id="achList" class="col" style="max-height:62%;overflow-y:auto"></div><button id="achClose" class="btn primary">Tamam</button></div>';
  $('ui').appendChild(panel);
  const press = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); G.audio.unlock(); G.audio.sfx.click(); fn(); });
  press($('achClose'), () => panel.classList.add('hidden'));
  const ab = document.createElement('button'); ab.className = 'btn'; ab.textContent = 'Başarımlar';
  $('pause').querySelector('.col').insertBefore(ab, $('pTitle'));
  press(ab, () => {
    const s = ens(), box = $('achList'), l = lvlOf(s.xp); box.innerHTML = '';
    const add = (t, dim) => { const d = document.createElement('div'); d.className = 'r'; d.textContent = t; if (dim) d.style.opacity = 0.55; box.appendChild(d); };
    add('Sv' + l + ' ' + titleOf(l) + ' · XP ' + s.xp + '/' + (40 * l * l) + ' · Seri ' + s.streak);
    ACH.forEach(a => add((s.ach[a[0]] ? '✔ ' : '🔒 ') + a[1] + ' — ' + a[2] + ' (◎' + a[4] + ')', !s.ach[a[0]]));
    panel.classList.remove('hidden');
  });
  const sp = U.showPause;
  U.showPause = function (on) { sp(on); if (!on) panel.classList.add('hidden'); };
})();
