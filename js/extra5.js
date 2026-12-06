/* extra5.js : v9 — Fırın ve Bakkal artık açık: yiyecek/içecek alıp bir sonraki işe etki eder.
   i18n.js'ten SONRA yüklenir (çevri sözlüğüne kendi metinlerini ekler). */
'use strict';
(function () {
  const U = G.ui, wb = G.wb, $ = id => document.getElementById(id);

  Object.assign(G.EN, {
    "Fırın'a gir": 'Enter the Bakery', "Bakkal'a gir": 'Enter the Grocery', 'FIRIN': 'BAKERY', 'BAKKAL': 'GROCERY',
    'FIRIN — Taze Ürünler': 'BAKERY — Fresh Goods', 'BAKKAL — Market': 'GROCERY — Market',
    'Simit': 'Simit (sesame bagel)', 'Tok Usta: sonraki işte ilk hata sayılmaz.': 'Full Master: the first mistake of your next job is ignored.',
    'Simit yedin: karnın tok, eller sağlam!': 'You ate a simit: full belly, steady hands!',
    'Peynirli Poğaça': 'Cheese Pogaca', 'Hızlı Eller: sonraki işte vidalar %40 hızlı.': 'Quick Hands: screws are 40% faster on your next job.',
    'Poğaça yedin: eller hızlandı!': 'You ate a pogaca: your hands got quicker!',
    'Maraş Dondurması': 'Maraş Ice Cream', 'Mahalleye ikram: itibar +3.': 'A treat for the neighborhood: reputation +3.',
    'Dondurma ısmarladın: itibar arttı!': 'You treated everyone to ice cream: reputation up!',
    'Çay Paketi': 'Tea Pack', 'Müşteriye ikram: sonraki işte ücret +%10, itibar +1.': 'Served to the customer: next job pay +10%, reputation +1.',
    'Çay demledin: ikram hazır!': 'You brewed tea: treat ready!', 'Enerji İçeceği': 'Energy Drink', '45 dakika kazandırır.': 'Gains you 45 minutes.',
    'Enerji içeceği: zaman kazandın!': 'Energy drink: you gained time!', 'Tamir Kitabı': 'Repair Manual', '+40 XP.': '+40 XP.',
    'Kitabı okudun: +40 XP': 'You read the manual: +40 XP', 'Bugün': 'Today', 'Al': 'Buy', 'Bugünlük bitti': 'Sold out for today',
    'Tok': 'Full', 'Hızlı': 'Quick', 'Çay': 'Tea'
  });

  const ITEMS = {
    firin: { title: 'FIRIN — Taze Ürünler', list: [
      { id: 'simit', name: 'Simit', desc: 'Tok Usta: sonraki işte ilk hata sayılmaz.', price: 20, max: 2, msg: 'Simit yedin: karnın tok, eller sağlam!', fx: s => { s.buff.tok = 1; } },
      { id: 'pogaca', name: 'Peynirli Poğaça', desc: 'Hızlı Eller: sonraki işte vidalar %40 hızlı.', price: 35, max: 2, msg: 'Poğaça yedin: eller hızlandı!', fx: s => { s.buff.hizli = 1; } },
      { id: 'dondurma', name: 'Maraş Dondurması', desc: 'Mahalleye ikram: itibar +3.', price: 55, max: 2, msg: 'Dondurma ısmarladın: itibar arttı!', fx: s => { s.rep = Math.min(100, (s.rep === undefined ? 50 : s.rep) + 3); } }
    ] },
    bakkal: { title: 'BAKKAL — Market', list: [
      { id: 'cay', name: 'Çay Paketi', desc: 'Müşteriye ikram: sonraki işte ücret +%10, itibar +1.', price: 15, max: 3, msg: 'Çay demledin: ikram hazır!', fx: s => { s.ikram = Math.min(5, (s.ikram || 0) + 1); } },
      { id: 'enerji', name: 'Enerji İçeceği', desc: '45 dakika kazandırır.', price: 40, max: 2, msg: 'Enerji içeceği: zaman kazandın!', fx: s => { s.time = Math.max(G.DAY_START, s.time - 45); } },
      { id: 'kitap', name: 'Tamir Kitabı', desc: '+40 XP.', price: 120, max: 1, msg: 'Kitabı okudun: +40 XP', fx: s => { s.xp = (s.xp || 0) + 40; } }
    ] }
  };

  const st = () => {
    const s = G.state;
    if (!s.buff) s.buff = {};
    if (!s.food || s.food.day !== s.day) s.food = { day: s.day, n: {} };
    if (s.ikram === undefined) s.ikram = 0;
    return s;
  };

  /* ---- açlık: gün içinde azalır, yemekle dolar, düşükse işler zorlaşır ---- */
  const FOOD = { simit: 25, pogaca: 35, dondurma: 15, cay: 5, enerji: 10, kitap: 0 };
  const hung = s => (s.hunger === undefined ? 100 : s.hunger);
  const hmul = () => { const h = G.state ? hung(G.state) : 100; return h < 10 ? 1.6 : h < 30 ? 1.3 : 1; };

  /* mağaza arayüzü (Toptancı panelini yeniden kullanır) */
  const rs = U.renderShop;
  U.renderShop = function (kind) {
    const shop = ITEMS[kind];
    if (!shop) { rs(kind); return; }
    const s = st(), list = $('shopList');
    list.innerHTML = '';
    $('shopTitle').textContent = shop.title; $('shopMoney').textContent = '◎' + s.money;
    shop.list.forEach(it => {
      const n = s.food.n[it.id] || 0, left = it.max - n;
      const row = document.createElement('div'); row.className = 'row';
      row.innerHTML = '<div class="nm"><b></b><span class="sub"></span></div><div class="pr"></div><div class="ac"></div>';
      row.querySelector('b').textContent = it.name;
      row.querySelector('.sub').textContent = it.desc;
      if (FOOD[it.id]) { const f = document.createElement('div'); f.className = 'sub'; f.textContent = 'Tokluk +' + FOOD[it.id]; row.querySelector('.nm').appendChild(f); }
      row.querySelector('.pr').textContent = '◎' + it.price;
      const b = document.createElement('button');
      b.className = 'btn buy' + (s.money < it.price || left <= 0 ? ' off' : '');
      b.textContent = left > 0 ? 'Al' : 'Bugünlük bitti';
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (left <= 0) { G.audio.sfx.deny(); return; }
        if (s.money < it.price) { G.audio.sfx.deny(); U.toast('Yeterli paran yok', 'bad'); return; }
        s.money -= it.price; s.food.n[it.id] = n + 1; it.fx(s); s.hunger = Math.min(100, hung(s) + (FOOD[it.id] || 0));
        G.audio.sfx.cash(); U.toast(it.msg, 'good'); U.updateHUD(); U.renderShop(kind);
      });
      row.querySelector('.ac').appendChild(b);
      list.appendChild(row);
    });
  };

  /* bir sonraki işe etkiler: işe başlarken tüketilir */
  G.perk = G.perk || { screw: 0.3 };
  let base = G.perk.screw;
  Object.defineProperty(G.perk, 'screw', {
    get: () => Math.max(0.08, base * (wb.buffs && wb.buffs.hizli ? 0.6 : 1) * hmul()), set: v => { base = v; }, configurable: true, enumerable: true
  });
  const ws = wb.start, wf = wb.finish;
  wb.start = function (cfg) {
    const s = st();
    wb.buffs = Object.assign({}, s.buff);
    if (s.ikram > 0) { s.ikram--; wb.buffs.ikram = 1; cfg.pay = Math.round(cfg.pay * 1.1); }
    s.buff = {};
    const h = hung(s);
    if (h < 10) U.toast('Çok açsın: eller titriyor, vidalar yavaş!', 'bad'); else if (h < 30) U.toast('Karnın aç: vidalar yavaş sökülüyor.', 'bad');
    ws.call(wb, cfg); U.updateHUD();
  };
  wb.finish = function () {
    if (hung(st()) < 10) wb.mistakes += 1;
    if (wb.buffs && wb.buffs.tok) wb.mistakes = Math.max(0, wb.mistakes - 1);
    wf.call(wb);
    if (wb.buffs && wb.buffs.ikram && wb.result && wb.result.stars > 0) { const s = st(); s.rep = Math.min(100, (s.rep === undefined ? 50 : s.rep) + 1); U.updateHUD(); }
  };

  /* HUD'da aktif etkiler */
  const chip = document.createElement('span');
  chip.className = 'chip'; $('hud').appendChild(chip);
  const hchip = document.createElement('span');
  hchip.className = 'chip'; $('hud').appendChild(hchip);
  const uh = U.updateHUD;
  U.updateHUD = function () {
    uh();
    const s = st(), t = [];
    if (s.buff.tok) t.push('Tok'); if (s.buff.hizli) t.push('Hızlı'); if (s.ikram) t.push('Çay x' + s.ikram);
    chip.textContent = t.join(' · '); chip.style.display = t.length ? '' : 'none';
    const h = Math.round(hung(s));
    hchip.textContent = 'Tokluk ' + h + '%' + (h < 30 ? ' ⚠' : ''); hchip.style.color = h < 30 ? '#ef6f6c' : '';
  };
  G.EN['Çay x1'] = 'Tea x1';
  Object.assign(G.EN, {
    'Tokluk +25': 'Fullness +25', 'Tokluk +35': 'Fullness +35', 'Tokluk +15': 'Fullness +15', 'Tokluk +5': 'Fullness +5', 'Tokluk +10': 'Fullness +10',
    'Çok açsın: eller titriyor, vidalar yavaş!': 'You are starving: hands shaking, screws are slow!',
    'Karnın aç: vidalar yavaş sökülüyor.': 'You are hungry: screws come out slowly.',
    'Karnın gurulduyor... Fırından ya da bakkaldan bir şey al.': 'Your stomach is rumbling... Get something from the bakery or grocery.',
    'Çok açsın! Eller titriyor.': 'You are starving! Your hands are shaking.'
  });

  /* açlık azalması: oyun saati ilerledikçe; yeni gün başında kahvaltı (+40) */
  let shown = -1;
  const wu = G.world.update;
  G.world.update = function (dt, free) {
    wu.call(G.world, dt, free);
    const s = G.state;
    if (!s || typeof s.time !== 'number') return;
    st();
    if (s.hLast === undefined) s.hLast = s.time;
    const d = s.time - s.hLast, before = hung(s);
    s.hLast = s.time;
    if (d < 0) s.hunger = Math.min(100, before + 40);
    else if (d > 0) {
      s.hunger = Math.max(0, before - d / 8);
      if (before >= 30 && s.hunger < 30) U.toast('Karnın gurulduyor... Fırından ya da bakkaldan bir şey al.', 'bad');
      if (before >= 10 && s.hunger < 10) U.toast('Çok açsın! Eller titriyor.', 'bad');
    }
    const r = Math.round(hung(s));
    if (r !== shown) { shown = r; U.updateHUD(); }
  };
})();
