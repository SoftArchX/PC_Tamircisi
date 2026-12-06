/* extra9.js : v14 — EKONOMİ DENGESİ. Günlük stok, depo sınırı, fiyat enflasyonu, zor modda pahalı
   malzeme, günlük kira, haftalık kademeli vergi, alet aşınması/bakımı, depo genişletme, reklam ve
   lüks mobilyaların bonus/itibar/kira etkileri. Ayarlanabilir sabitler aşağıdaki CFG içindedir.
   extra8.js'ten sonra yüklenir. */
'use strict';
(function () {
  const U = G.ui, wb = G.wb;
  const CFG = {
    stock: { termal: 6, sivimetal: 4, yedek: 3 },      // günlük temel stok
    cap: { termal: 8, sivimetal: 6, yedek: 4 },        // elde taşınabilir en çok adet
    tierStock: 0.5, tierCap: 0.5,                      // her depo seviyesinde artış oranı
    tiers: [1500, 4000, 9000],                         // depo genişletme fiyatları
    inflPerDay: 0.02, inflMax: 0.6,                    // günlük fiyat artışı ve tavanı
    hardMat: 1.5,                                      // zor modda malzeme fiyat çarpanı
    demand: 0.10,                                      // günün stoku bitince fiyat artışı (kademeli)
    rent: 30, rentPerDay: 2, rentMax: 120,             // günlük kira: sabit + gün başına artış
    taxEvery: 7, taxLow: 0.08, taxLimit: 1500, taxHigh: 0.20,   // haftalık vergi
    wearPerJob: 5, wearSlow: 60, wearBad: 85, wearCut: 0.15,    // alet aşınması
    repair: 250, ad: 700, adRep: 5, furnCap: 0.30
  };
  G.CFG_ECON = CFG;

  const reg = (tr, en) => { G.EN[tr] = en; return tr; };
  const add = (k, v) => { if (G.EN[k] === undefined) G.EN[k] = v; };
  [
    ['Bugünlük stok bitti', 'Out of stock for today'], ['Stok yetmiyor', 'Not enough stock'],
    ['Depo dolu', 'Storage is full'], ['Depo Genişletme', 'Storage Expansion'], ['Alet Bakımı', 'Tool Service'],
    ['Reklam Ver', 'Advertise'], ['Genişlet', 'Expand'], ['Bakım Yap', 'Service'], ['Yayınla', 'Run ad'],
    ['Alındı ✔', 'Bought ✔'], ['Tam seviye', 'Max level'], ['Yeterli paran yok', 'Not enough money'],
    ['Aletler iyi durumda.', 'Tools are in good shape.'], ['Aletler bakıma alındı', 'Tools serviced'],
    ['Reklam yayınlandı: itibar arttı', 'Ad is out: reputation up'], ['Bugün zaten reklam verdin', 'You already advertised today'],
    ['Depo genişletildi', 'Storage expanded'], ['Aletler aşınmış: ücret düştü!', 'Worn tools: pay reduced!'],
    ['Aletler aşınıyor: bakım zamanı yaklaşıyor.', 'Tools are wearing out: service soon.'],
    ['Aşınmış aletler yüzünden kesinti', 'Worn tool deduction'],
    ['Yeni mobilyalar: stok ve fiyatlar günlük değişir', 'Stock and prices change daily'],
    ['Akvaryum', 'Aquarium'], ['Vitrin Dolabı', 'Display Cabinet'], ['Büyük Ekran TV', 'Big Screen TV'], ['Klima', 'Air Conditioner'],
    ['Deri Koltuk', 'Leather Armchair'], ['Kristal Avize', 'Crystal Chandelier'],
    ['Müşteriler sakinleşir. +%1 ücret, günlük +1 itibar.', 'Customers calm down. +1% pay, +1 reputation per day.'],
    ['Şık bir vitrin. +%1.5 ücret.', 'A stylish display. +1.5% pay.'],
    ['Bekleme keyifli geçer. +%2 ücret, günlük +1 itibar.', 'Waiting is more fun. +2% pay, +1 reputation per day.'],
    ['Dükkan serin kalır. +%2 ücret.', 'The shop stays cool. +2% pay.'],
    ['Lüks bir koltuk. +%2.5 ücret, günlük +1 itibar.', 'A luxury armchair. +2.5% pay, +1 reputation per day.'],
    ['Dükkanın yıldızı. +%3 ücret, günlük +2 itibar.', 'The star of the shop. +3% pay, +2 reputation per day.'],
    ['ÇARŞI', 'MARKET'], ['HOŞGELDİN', 'WELCOME'], ['AÇIK', 'OPEN'], ['Kapalı', 'Off'], ['Fırın', 'Bakery'], ['Bekir Usta', 'Master Bekir'], ['Ayşe', 'Ayşe'],
    ['BIOS pilini test ettik.', 'We tested the BIOS battery.'], ['Son test', 'Final test'], ['TEST ET', 'TEST'], ['yakın çekim', 'close-up'],
    ['Bir noktaya dokun', 'Tap a spot'], ['Tezgah', 'Workbench'], ['TOPTANCI', 'WHOLESALER'], ['FIRIN', 'BAKERY'], ['BAKKAL', 'GROCERY'], ['MOBİLYA', 'FURNITURE'], ['Toptancı', 'Wholesaler'], ['Bakkal', 'Grocery'], ['Sev', 'Pet'], ['Virüs taraması', 'Virus scan']
  ].forEach(a => add(a[0], a[1]));

  const ens = () => {
    const s = G.state;
    if (!s.econ) s.econ = { day: s.day, bought: {}, tier: 0, wear: 0, weekStart: s.totalEarned || 0, weekDay: s.day, adDay: 0 };
    return s.econ;
  };
  const infl = () => 1 + Math.min(CFG.inflMax, CFG.inflPerDay * (G.state.day - 1));
  const base = k => Math.round(CFG.stock[k] * (1 + CFG.tierStock * ens().tier));
  const capOf = k => Math.round(CFG.cap[k] * (1 + CFG.tierCap * ens().tier));

  const econ = G.econ = {
    price(k) {
      const e = ens(), b = e.bought[k] || 0, over = Math.max(0, b - base(k) * 0.5);
      return Math.max(1, Math.round(G.MATS[k].price * infl() * (G.hard ? CFG.hardMat : 1) * (1 + CFG.demand * over)));
    },
    left(k) {
      const e = ens();
      return Math.max(0, Math.min(base(k) - (e.bought[k] || 0), capOf(k) - (G.state.mats[k] || 0)));
    },
    take(k, n) { const e = ens(); e.bought[k] = (e.bought[k] || 0) + n; },
    line(k) {
      const e = ens(), n = G.state.mats[k] || 0, left = Math.max(0, base(k) - (e.bought[k] || 0));
      return G.lang === 'en' ? 'In stock: ' + n + ' · Stock: ' + left + ' · Limit: ' + capOf(k) : 'Elinde: ' + n + ' · Stok: ' + left + ' · Sınır: ' + capOf(k);
    },
    furnBonus() {
      let b = 0; const f = G.state.furn;
      G.FURN.forEach(m => { if (f[m.id]) b += (m.bonus !== undefined ? m.bonus : 0.03); });
      return Math.min(CFG.furnCap, b);
    },
    rentToday() {
      let r = Math.min(CFG.rentMax, CFG.rent + CFG.rentPerDay * (G.state.day - 1));
      G.FURN.forEach(m => { if (G.state.furn[m.id] && m.rent) r += m.rent; });
      return r;
    }
  };
  /* ----------------------------------------------------- toptancı panelinin altına satırlar --- */
  const rs = U.renderShop;
  U.renderShop = function (kind) {
    rs.call(U, kind);
    if (kind !== 'toptanci') return;
    const s = G.state, e = ens(), list = document.getElementById('shopList');
    if (!list) return;
    const row = (nm, sub, pr, btnText, on, off) => {
      const r = document.createElement('div'); r.className = 'row';
      r.innerHTML = '<div class="nm"><b></b><span class="sub"></span></div><div class="pr"></div><div class="ac"></div>';
      r.querySelector('b').textContent = G.t(nm); r.querySelector('.sub').textContent = G.t(sub); r.querySelector('.pr').textContent = pr;
      if (btnText) {
        const b = document.createElement('button'); b.className = 'btn buy' + (off ? ' off' : ''); b.textContent = G.t(btnText);
        b.addEventListener('pointerdown', ev => { ev.preventDefault(); on(); });
        r.querySelector('.ac').appendChild(b);
      }
      list.appendChild(r);
    };
    const pay = (c, ok) => {
      if (s.money < c) { G.audio.sfx.deny(); U.toast('Yeterli paran yok', 'bad'); return; }
      s.money -= c; G.audio.sfx.cash(); ok(); U.updateHUD(); U.renderShop(kind);
    };
    const tc = CFG.tiers[e.tier];
    row('Depo Genişletme', reg('Seviye ' + e.tier + '/' + CFG.tiers.length + ' · stok ve depo sınırı +%50', 'Level ' + e.tier + '/' + CFG.tiers.length + ' · stock and storage limit +50%'),
      tc ? '₺' + tc : 'Tam seviye', tc ? 'Genişlet' : null, () => pay(tc, () => { e.tier++; U.toast('Depo genişletildi', 'good'); }), s.money < tc);
    row('Alet Bakımı', reg('Aşınma %' + Math.round(e.wear) + ' · %' + CFG.wearSlow + ' üstü yavaşlar, %' + CFG.wearBad + ' üstü ücret düşer',
      'Wear ' + Math.round(e.wear) + '% · slower above ' + CFG.wearSlow + '%, pay drops above ' + CFG.wearBad + '%'),
      '₺' + CFG.repair, 'Bakım Yap', () => { if (e.wear < 5) { U.toast('Aletler iyi durumda.', 'good'); return; } pay(CFG.repair, () => { e.wear = 0; U.toast('Aletler bakıma alındı', 'good'); }); }, s.money < CFG.repair);
    row('Reklam Ver', reg('İtibar +' + CFG.adRep + ' (günde bir kez)', 'Reputation +' + CFG.adRep + ' (once a day)'),
      '₺' + CFG.ad, 'Yayınla', () => {
        if (e.adDay === s.day) { U.toast('Bugün zaten reklam verdin', 'bad'); return; }
        pay(CFG.ad, () => { e.adDay = s.day; s.rep = Math.min(100, (s.rep === undefined ? 50 : s.rep) + CFG.adRep); U.toast('Reklam yayınlandı: itibar arttı', 'good'); });
      }, s.money < CFG.ad);
  };

  /* ------------------------------------------------- yeni gün: stok yenilenir, kira, vergi --- */
  const wuw = G.world.update;
  G.world.update = function (dt, free) {
    wuw.call(G.world, dt, free);
    const s = G.state;
    if (!s || typeof s.day !== 'number') return;
    const e = ens();
    if (e.day === s.day) return;
    e.day = s.day; e.bought = {};
    let rep = 0; G.FURN.forEach(m => { if (s.furn[m.id] && m.rep) rep += m.rep; });
    if (rep) s.rep = Math.min(100, (s.rep === undefined ? 50 : s.rep) + rep);
    const rent = econ.rentToday();
    let tax = 0;
    if (s.day - e.weekDay >= CFG.taxEvery) {
      const w = Math.max(0, (s.totalEarned || 0) - e.weekStart);
      tax = Math.round(CFG.taxLow * Math.min(w, CFG.taxLimit) + CFG.taxHigh * Math.max(0, w - CFG.taxLimit));
      e.weekStart = s.totalEarned || 0; e.weekDay = s.day;
    }
    s.money = Math.max(0, s.money - rent - tax);
    U.toast(reg('Günlük kira: -₺' + rent, 'Daily rent: -$' + rent).replace('$', '₺'), 'bad');
    if (tax) U.toast(reg('Haftalık vergi: -₺' + tax, 'Weekly tax: -₺' + tax), 'bad');
    U.updateHUD();
  };
  reg('Günlük kira: -₺', 'Daily rent: -₺');

  /* ------------------------------------------------------------- alet aşınması --- */
  const wf = wb.finish;
  wb.finish = function () {
    const e = ens();
    wf.call(wb);
    const r = wb.result;
    if (r && r.total > 0 && e.wear >= CFG.wearBad) {
      const cut = Math.round(r.total * CFG.wearCut);
      r.base = Math.max(0, r.base - cut); r.total -= cut; r.cut = (r.cut || 0) + cut;
      wb.log.splice(wb.log.length - 1, 0, 'Aşınmış aletler yüzünden kesinti');
    }
    const before = e.wear;
    e.wear = Math.min(100, e.wear + CFG.wearPerJob);
    if (before < CFG.wearSlow && e.wear >= CFG.wearSlow) U.toast('Aletler aşınıyor: bakım zamanı yaklaşıyor.', 'bad');
    else if (before < CFG.wearBad && e.wear >= CFG.wearBad) U.toast('Aletler aşınmış: ücret düştü!', 'bad');
  };
})();
