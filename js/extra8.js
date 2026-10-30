/* extra8.js : v13 — İŞLEVSEL TEZGAH. Dükkandaki tezgahın yanında E / A tuşuna basınca panel açılır:
     1) ÖZELLİKLER ............ usta seviyesi, itibar, tokluk, vida hızı, ücret çarpanı, günlük gider,
                                sonraki işe etkiler ve yükseltmeleri aç/kapat.
     2) BAKIM VE TEMİZLİK ..... malzeme stoğu, alet kirliliği, tek tek ya da hepsini temizleme.
   Alet kiri (s.dirt) ve pasif yükseltmeler (s.off) extra6.js ile aynı durumu paylaşır.
   extra7.js'ten sonra yüklenir. */
'use strict';
(function () {
  const U = G.ui, Gm = G.game, $ = id => document.getElementById(id);
  const t = s => (G.t ? G.t(s) : s);

  /* ------------------------------------------------------------ çeviriler --- */
  const addEN = o => { for (const k in o) if (G.EN[k] === undefined) G.EN[k] = o[k]; };
  addEN({
    'TEZGAH': 'WORKBENCH', 'Özellikler': 'Features', 'Bakım ve Temizlik': 'Care & Cleaning',
    'TEZGAH DURUMU': 'WORKBENCH STATUS', 'YÜKSELTMELER': 'UPGRADES', 'MALZEME STOĞU': 'MATERIAL STOCK', 'ALETLER': 'TOOLS',
    'Usta Seviyesi': 'Mastery Level', 'İtibar': 'Reputation', 'Tokluk': 'Fullness', 'Vida hızı': 'Screw speed',
    'Ücret çarpanı': 'Pay multiplier', 'Günlük gider': 'Running cost', 'Bugünkü kazanç': "Today's earnings",
    'Sonraki işe etkiler': 'Effects on next job', 'Kirli alet': 'Dirty tools', 'Yok': 'None',
    'Seviye, itibar ve lehim istasyonu dahil.': 'Includes level, reputation and soldering station.',
    'Aktif yükseltmelerin elektrik/bakım payı.': 'Power/maintenance share of active upgrades.',
    'Yemek ve çay etkileri işe başlarken harcanır.': 'Food and tea effects are used up when a job starts.',
    'Alet kiri, açlık ve yükseltmelere bağlı.': 'Depends on tool dirt, hunger and upgrades.',
    '%80 üstü kirli alet işte ek hata sayılır.': 'A tool above 80% dirt counts as an extra mistake.',
    'Alınmadı': 'Not owned', "Toptancı'dan alınır.": 'Bought at the Wholesaler.',
    'Elinde': 'In stock', "Biterse Toptancı'dan al.": 'Buy more at the Wholesaler when it runs out.',
    'Hepsini Temizle': 'Clean All', 'Kirli aletleri tek seferde temizle.': 'Clean every dirty tool in one go.',
    'Temizle': 'Clean', 'Süre': 'Time', 'dk': 'min',
    'Tüm aletler zaten temiz.': 'All tools are already clean.',
    'Temizlenecek bir şey yok': 'Nothing to clean',
    'Aletler temizlendi': 'Tools cleaned',
    'Temizlik Spreyi': 'Cleaning Spray', 'Mikrofiber Bez': 'Microfiber Cloth', 'Sprey': 'Spray', 'Bez': 'Cloth',
    'Temizlik Malzemeleri': 'Cleaning Supplies',
    'Aleti temizler: 1 alet = 1 sprey, 10 dk.': 'Cleans a tool: 1 tool = 1 spray, 10 min.',
    'Hızlı temizler: 1 alet = 1 bez, 5 dk.': 'Cleans fast: 1 tool = 1 cloth, 5 min.',
    'Yeterli temizlik malzemesi yok: Toptancı\'dan al.': 'Not enough cleaning supplies: buy them at the Wholesaler.'
  });

  /* --------------------------------------------------------------- veri --- */
  const UP = [   /* id, ad, açıklama, günlük gider */
    ['tornavida', 'Hızlı Tornavida Seti', 'Vidalar çok daha hızlı sökülür/takılır.', 0],
    ['mat', 'Antistatik Mat', 'Her işte bir hata sayılmaz.', 0],
    ['lehim', 'Lehim İstasyonu', 'Tüm işlerde +%15 ücret.', 10],
    ['tabela', 'Neon Tabela', 'Müşteriler daha sık gelir.', 12],
    ['kart', 'Toptancı Kartı', 'Malzemeler %20 ucuz.', 0]
  ];
  const TITLES = [[12, 'Efsane Usta'], [8, 'Başusta'], [5, 'Usta'], [3, 'Kalfa'], [1, 'Çırak']];
  
  const st = () => {
    const s = G.state;
    if (!s.off) s.off = {};
    if (!s.dirt) s.dirt = {};
    if (!s.upg) s.upg = {};
    return s;
  };
  const tools = () => G.tools.list.filter(x => x.id !== 'el');
  const dirtOf = id => Math.min(100, Math.round(st().dirt[id] || 0));
  const isOn = id => !!(st().upg[id] && !st().off[id]);
  const lvlOf = xp => Math.floor(Math.sqrt((xp || 0) / 40)) + 1;
  const titleOf = l => TITLES.find(x => l >= x[0])[1];
  const hungerOf = s => (s.hunger === undefined ? 100 : s.hunger);

  /* ------------------------------------------------------- hesaplamalar --- */
  function screwSpeed() {                       // %100 = normal hız
    const s = st();
    let sec = isOn('tornavida') ? 0.17 : 0.3;
    const k = s.dirt.tornavida || 0, h = hungerOf(s);
    sec *= k >= 90 ? 1.5 : k >= 70 ? 1.25 : 1;
    sec *= h < 10 ? 1.6 : h < 30 ? 1.3 : 1;
    if (s.buff && s.buff.hizli) sec *= 0.6;
    sec = Math.max(0.08, sec);
    return Math.round(0.3 / sec * 100);
  }
  function payMult() {
    const s = st(), l = lvlOf(s.xp), rep = s.rep === undefined ? 50 : s.rep;
    return (1 + 0.04 * (l - 1)) * (0.9 + rep / 500) * (isOn('lehim') ? 1.15 : 1) * (s.ikram > 0 ? 1.1 : 1);
  }
  function upkeep() { let c = 0; UP.forEach(u => { if (isOn(u[0])) c += u[3]; }); return c; }

  /* --------------------------------------------------------------- panel --- */
  const panel = document.createElement('div');
  panel.id = 'benchPanel'; panel.className = 'panel hidden'; panel.style.zIndex = 8;
  panel.innerHTML =
    '<h2>TEZGAH</h2>' +
    '<div class="card">' +
    '<div id="bpTabs" style="display:flex;gap:calc(var(--u)*4)"></div>' +
    '<div id="bpList" class="col" style="overflow-y:auto;touch-action:pan-y;padding-right:calc(var(--u)*2)"></div>' +
    '<div class="r"><span>◎</span><b id="bpMoney"></b></div>' +
    '<button id="bpClose" class="btn primary">Kapat</button>' +
    '</div>';
  $('ui').appendChild(panel);

  /* kompakt yerleşim: liste ekranın büyük kısmını kullanır */
  const css = document.createElement('style');
  css.textContent =
    '#benchPanel{gap:calc(var(--u)*3);padding-top:calc(var(--u)*10)}' +
    '#benchPanel .card{max-height:calc(var(--u)*228);width:min(calc(var(--u)*350),100%);padding:calc(var(--u)*6) calc(var(--u)*8);gap:calc(var(--u)*4)}' +
    '#benchPanel #bpTabs .btn{flex:1;white-space:nowrap;font-size:calc(var(--u)*11);padding:calc(var(--u)*3) calc(var(--u)*2)}' +
    '#benchPanel #bpList{max-height:none;flex:1 1 auto;min-height:0;gap:calc(var(--u)*3)}' +
    '#benchPanel .row{padding:calc(var(--u)*2) calc(var(--u)*6);gap:calc(var(--u)*5)}' +
    '#benchPanel .row .nm{font-size:calc(var(--u)*12)}' +
    '#benchPanel .row .sub{font-size:calc(var(--u)*9)}' +
    '#benchPanel .row .pr{font-size:calc(var(--u)*11);min-width:0}' +
    '#benchPanel .row .btn{font-size:calc(var(--u)*10);padding:calc(var(--u)*2) calc(var(--u)*4)}' +
    '#benchPanel .card .r{font-size:calc(var(--u)*12)}' +
    '#benchPanel .card>.btn{font-size:calc(var(--u)*12);padding:calc(var(--u)*3)}';
  document.head.appendChild(css);

  let isOpen = false, tab = 0;

  const mkBtn = (label, off, fn, cls) => {
    const b = document.createElement('button');
    b.className = 'btn ' + (cls || 'buy') + (off ? ' off' : ''); b.textContent = label;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
    return b;
  };
  const mkRow = (name, sub, right, btn) => {
    const r = document.createElement('div'); r.className = 'row';
    r.innerHTML = '<div class="nm"><b></b><span class="sub"></span></div><div class="pr"></div><div class="ac"></div>';
    r.querySelector('b').textContent = name;
    r.querySelector('.sub').textContent = sub || '';
    if (!sub) r.querySelector('.sub').style.display = 'none';
    r.querySelector('.pr').textContent = right || '';
    r.querySelector('.pr').style.whiteSpace = 'normal';
    if (btn) r.querySelector('.ac').appendChild(btn);
    return r;
  };
  const bar = (row, d) => {
    const b = document.createElement('div');
    b.style.cssText = 'height:4px;margin-top:3px;background:#2a2640';
    b.innerHTML = '<div style="height:100%;width:' + d + '%;background:' + (d >= 80 ? '#ef6f6c' : d >= 40 ? '#ffc857' : '#8ac926') + '"></div>';
    row.querySelector('.nm').appendChild(b);
  };

  function renderTabs() {
    const box = $('bpTabs'); box.innerHTML = '';
    ['Özellikler', 'Bakım ve Temizlik'].forEach((name, i) => {
      const b = mkBtn(name, false, () => { tab = i; G.audio.sfx.click(); render(); }, i === tab ? 'primary' : '');
      b.style.flex = '1';
      box.appendChild(b);
    });
  }

  /* ------------------------------------------------------ sekme 1: özellikler --- */
  function renderFeatures(box, head) {
    const s = st(), l = lvlOf(s.xp), rep = s.rep === undefined ? 50 : s.rep, h = Math.round(hungerOf(s));
    const goal = 350 + s.day * 80;

    head('TEZGAH DURUMU');
    box.appendChild(mkRow('Usta Seviyesi', 'XP ' + (s.xp || 0) + '/' + (40 * l * l), 'Sv' + l + ' ' + titleOf(l)));
    box.appendChild(mkRow('İtibar', '', String(rep)));
    box.appendChild(mkRow('Tokluk', '', '%' + h));
    box.appendChild(mkRow('Vida hızı', 'Alet kiri, açlık ve yükseltmelere bağlı.', '%' + screwSpeed()));
    box.appendChild(mkRow('Ücret çarpanı', 'Seviye, itibar ve lehim istasyonu dahil.', '×' + payMult().toFixed(2)));
    box.appendChild(mkRow('Günlük gider', 'Aktif yükseltmelerin elektrik/bakım payı.', '◎' + upkeep()));
    box.appendChild(mkRow('Bugünkü kazanç', '', '◎' + Math.min(s.earnedToday || 0, goal) + '/' + goal));

    const fx = [];
    if (s.buff && s.buff.tok) fx.push(t('Tok'));
    if (s.buff && s.buff.hizli) fx.push(t('Hızlı'));
    if (s.ikram) fx.push(t('Çay') + ' x' + s.ikram);
    box.appendChild(mkRow('Sonraki işe etkiler', 'Yemek ve çay etkileri işe başlarken harcanır.', fx.length ? fx.join(' · ') : t('Yok')));

    const nDirty = tools().filter(x => dirtOf(x.id) >= 80).length;
    box.appendChild(mkRow('Kirli alet', '%80 üstü kirli alet işte ek hata sayılır.', nDirty + '/' + tools().length));

    head('YÜKSELTMELER');
    UP.forEach(u => {
      const owned = !!s.upg[u[0]], on = owned && !s.off[u[0]];
      const cost = u[3] ? t('Günlük gider') + ': ◎' + u[3] : t('Gider yok');
      if (!owned) {
        box.appendChild(mkRow(u[1], t(u[2]) + ' ' + t("Toptancı'dan alınır."), t('Alınmadı')));
        return;
      }
      box.appendChild(mkRow(u[1], t(u[2]) + ' · ' + cost, on ? 'AKTİF' : 'PASİF',
        mkBtn(on ? 'Pasifleştir' : 'Aktifleştir', on, () => {
          if (on) s.off[u[0]] = 1; else delete s.off[u[0]];
          G.audio.sfx.click(); U.updateHUD(); render();
        })));
    });
  }

  /* ---------------------------------------------- sekme 2: bakım ve temizlik --- */
  const CLEAN_KIND = { sprey: { min: 10 }, mikrofiber: { min: 5 } };
  /* seçili aletleri temizler: alet başına 1 temizlik malzemesi harcar. Başarılıysa true döner. */
  function doClean(ids, kind) {
    const s = st(), K = CLEAN_KIND[kind] || CLEAN_KIND.sprey;
    kind = CLEAN_KIND[kind] ? kind : 'sprey';
    ids = ids.filter(id => dirtOf(id) > 0);
    const n = ids.length;
    if (!n) { U.toast(t('Temizlenecek bir şey yok'), 'bad'); return false; }
    if ((s.mats[kind] || 0) < n) { G.audio.sfx.deny(); U.toast("Yeterli temizlik malzemesi yok: Toptancı'dan al.", 'bad'); return false; }
    s.mats[kind] -= n; s.time += n * K.min;
    ids.forEach(id => { s.dirt[id] = 0; });
    G.audio.sfx.success();
    if (n === 1) U.toast(G.tools.byId[ids[0]].name + ' temizlendi (' + K.min + ' dk)', 'good');
    else U.toast(t('Aletler temizlendi') + ' (' + (n * K.min) + ' ' + t('dk') + ')', 'good');
    U.updateHUD();
    return true;
  }
  G.cleanTools = doClean;     // extra6.js (Alet Çantası) de aynı işlevi kullanır
  const cleanTools = (ids, kind) => { if (doClean(ids, kind)) render(); };

  const MAT_DESC = {
    sprey: 'Aleti temizler: 1 alet = 1 sprey, 10 dk.',
    mikrofiber: 'Hızlı temizler: 1 alet = 1 bez, 5 dk.'
  };
  function renderCare(box, head) {
    const s = st(), nSp = s.mats.sprey || 0, nAl = s.mats.mikrofiber || 0;

    head('MALZEME STOĞU');
    Object.keys(G.MATS).forEach(k => {
      const m = G.MATS[k], n = s.mats[k] || 0;
      box.appendChild(mkRow(m.name, MAT_DESC[k] || (n <= 0 ? "Biterse Toptancı'dan al." : ''), t('Elinde') + ': ' + n));
    });

    head('ALETLER');
    const dirty = tools().filter(x => dirtOf(x.id) > 0).map(x => x.id), n = dirty.length;
    const all = mkRow('Hepsini Temizle',
      n ? t('Süre') + ': ' + (n * 5) + '–' + (n * 10) + ' ' + t('dk') + ' · ' + n + ' ' + t('Sprey') + ' / ' + t('Bez') : t('Tüm aletler zaten temiz.'),
      '');
    const ac = all.querySelector('.ac');
    ac.appendChild(mkBtn(t('Sprey'), !n || nSp < n, () => cleanTools(dirty, 'sprey')));
    ac.appendChild(mkBtn(t('Bez'), !n || nAl < n, () => cleanTools(dirty, 'mikrofiber')));
    box.appendChild(all);

    tools().forEach(x => {
      const d = dirtOf(x.id);
      const row = mkRow(x.name, 'Kir: %' + d, d >= 80 ? 'KİRLİ' : d >= 40 ? 'Kullanılmış' : 'Temiz');
      const ac = row.querySelector('.ac');
      ac.appendChild(mkBtn(t('Sprey') + ' ×' + nSp, d <= 0 || nSp < 1, () => cleanTools([x.id], 'sprey')));
      ac.appendChild(mkBtn(t('Bez') + ' ×' + nAl, d <= 0 || nAl < 1, () => cleanTools([x.id], 'mikrofiber')));
      bar(row, d);
      box.appendChild(row);
    });
  }

  function render() {
    const s = st(), box = $('bpList'); box.innerHTML = '';
    const head = txt => { const d = document.createElement('div'); d.className = 'sub'; d.style.cssText = 'text-align:left;color:var(--dim)'; d.textContent = txt; box.appendChild(d); };
    renderTabs();
    if (tab === 0) renderFeatures(box, head); else renderCare(box, head);
    $('bpMoney').textContent = s.money;
  }

  /* -------------------------------------------------------- aç / kapat --- */
  function openBench() {
    G.audio.sfx.click();
    tab = 0;
    isOpen = true;
    U.shopOpen = true;           // Esc / GERİ tuşları closeShop() üzerinden kapatır
    Gm.mode = 'shop';
    render();
    panel.classList.remove('hidden');
  }
  function closeBench() { isOpen = false; panel.classList.add('hidden'); }

  const cs = U.closeShop;
  U.closeShop = function () { if (isOpen) closeBench(); cs.call(U); };
  $('bpClose').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); G.audio.unlock(); G.audio.sfx.click(); U.closeShop(); });

  /* klavye: 1 / 2 ya da ← / → ile sekme değiştir */
  window.addEventListener('keydown', e => {
    if (!isOpen) return;
    const k = (e.key || '').toLowerCase();
    let n = tab;
    if (k === '1') n = 0; else if (k === '2') n = 1;
    else if (k === 'arrowleft') n = 0; else if (k === 'arrowright') n = 1;
    if (n !== tab) { tab = n; G.audio.sfx.click(); render(); }
  });

  /* tezgahla etkileşim */
  const ri = Gm.runInteract;
  Gm.runInteract = function (it) {
    if (it && it.bench) { openBench(); return; }
    ri.call(Gm, it);
  };

  /* gün sonu / ana menü gibi durumlarda açık kalmasın */
  const sp = U.showPause;
  U.showPause = function (on) { sp.call(U, on); if (on && isOpen) closeBench(); };
})();
