/* extra6.js : v11 — ALET ÇANTASI. Yükseltmeleri aktif/pasif yapma, günlük gider (elektrik/bakım),
   aletlerin kirlenmesi ve temizliği. extra5.js'ten sonra yüklenir. */
'use strict';
(function () {
  const U = G.ui, wb = G.wb, $ = id => document.getElementById(id);

  Object.assign(G.EN, {
    'ALET ÇANTASI': 'TOOL BAG', 'YÜKSELTMELER': 'UPGRADES', 'ALETLER': 'TOOLS', 'AKTİF': 'ACTIVE', 'PASİF': 'INACTIVE',
    'Pasifleştir': 'Deactivate', 'Aktifleştir': 'Activate', 'KİRLİ': 'DIRTY', 'Kullanılmış': 'Used', 'Temiz': 'Clean',
    'Temizle ◎5': 'Clean ◎5', 'Gider yok': 'No running cost', 'Alet Çantası': 'Tool Bag',
    "Henüz yükseltme yok: Toptancı'dan al.": 'No upgrades yet: buy them at the Wholesaler.',
    "Aletlerin kirli! Alet Çantası'ndan temizle.": 'Your tools are dirty! Clean them in the Tool Bag.',
    'Her alet temizse yapılacak bir şey yok.': 'Nothing to clean: every tool is spotless.'
  });

  /* durum: s.off = pasif yükseltmeler, s.dirt = alet kiri (0-100), s.upkDay = giderin son ödendiği gün */
  const st = () => {
    const s = G.state;
    if (!s.off) s.off = {};
    if (!s.dirt) s.dirt = {};
    if (s.upkDay === undefined) s.upkDay = s.day;
    return s;
  };
  const UP = [   /* id, ad, açıklama, günlük gider */
    ['tornavida', 'Hızlı Tornavida Seti', 'Vidalar çok daha hızlı sökülür/takılır.', 0],
    ['mat', 'Antistatik Mat', 'Her işte bir hata sayılmaz.', 0],
    ['lehim', 'Lehim İstasyonu', 'Tüm işlerde +%15 ücret.', 10],
    ['tabela', 'Neon Tabela', 'Müşteriler daha sık gelir.', 12],
    ['kart', 'Toptancı Kartı', 'Malzemeler %20 ucuz.', 0]
  ];
  const tools = () => G.tools.list.filter(t => t.id !== 'el');
  const dirtOf = id => Math.min(100, Math.round(st().dirt[id] || 0));

  /* ---------------------------------------------- kirlenme ve etkileri --- */
  let used = {};
  const wu = wb.update, ws = wb.start, wf = wb.finish;
  wb.update = function (dt) {
    wu.call(wb, dt);
    if (wb.active && wb.mode === 'work' && wb.ptr && wb.ptr.down && wb.tool && wb.tool !== 'el') used[wb.tool] = 1;
  };
  wb.start = function (cfg) {
    used = {};
    if (tools().some(t => dirtOf(t.id) >= 80)) U.toast("Aletlerin kirli! Alet Çantası'ndan temizle.", 'bad');
    ws.call(wb, cfg);
  };
  wb.finish = function () {
    const d = st().dirt;
    const pen = Math.min(1.5, Object.keys(used).filter(id => dirtOf(id) >= 80).length * 0.5);   // kirli alet = ek hata
    wb.mistakes += pen;
    wf.call(wb);
    Object.keys(used).forEach(id => { d[id] = Math.min(100, (d[id] || 0) + G.rand(8, 16)); });
  };
  const pd = Object.getOwnPropertyDescriptor(G.perk, 'screw');   // kirli tornavida daha yavaş
  if (pd && pd.get) Object.defineProperty(G.perk, 'screw', {
    get: () => { const k = G.state && G.state.dirt ? (G.state.dirt.tornavida || 0) : 0; return Math.max(0.08, pd.get() * (k >= 90 ? 1.5 : k >= 70 ? 1.25 : 1)); },
    set: pd.set, configurable: true, enumerable: true
  });

  /* günlük gider: yeni gün başında aktif yükseltmelerin elektrik/bakım payı */
  const wuw = G.world.update;
  G.world.update = function (dt, free) {
    wuw.call(G.world, dt, free);
    const s = G.state;
    if (!s || typeof s.day !== 'number') return;
    st();
    if (s.upkDay === s.day) return;
    s.upkDay = s.day;
    let c = 0;
    UP.forEach(u => { if (s.upg && s.upg[u[0]] && !s.off[u[0]]) c += u[3]; });
    if (c > 0) { s.money = Math.max(0, s.money - c); U.toast('Günlük gider (elektrik/bakım): -◎' + c, 'bad'); U.updateHUD(); }
  };

  /* ---------------------------------------------------------- panel --- */
  const panel = document.createElement('div');
  panel.id = 'bag'; panel.className = 'panel hidden'; panel.style.zIndex = 9;
  panel.innerHTML = '<h2>ALET ÇANTASI</h2><div class="card"><div id="bagList" class="col" style="max-height:60%;overflow-y:auto"></div><div class="r"><span>◎</span><b id="bagMoney"></b></div><button id="bagClose" class="btn primary">Tamam</button></div>';
  $('ui').appendChild(panel);

  const mkBtn = (label, off, fn) => {
    const b = document.createElement('button');
    b.className = 'btn buy' + (off ? ' off' : ''); b.textContent = label;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
    return b;
  };
  const mkRow = (name, sub, right, btn) => {
    const r = document.createElement('div'); r.className = 'row';
    r.innerHTML = '<div class="nm"><b></b><span class="sub"></span></div><div class="pr"></div><div class="ac"></div>';
    r.querySelector('b').textContent = name; r.querySelector('.sub').textContent = sub; r.querySelector('.pr').textContent = right;
    if (btn) r.querySelector('.ac').appendChild(btn);
    return r;
  };
  function render() {
    const s = st(), box = $('bagList'); box.innerHTML = '';
    const head = t => { const d = document.createElement('div'); d.className = 'sub'; d.textContent = t; box.appendChild(d); };
    head('YÜKSELTMELER');
    const own = UP.filter(u => s.upg && s.upg[u[0]]);
    if (!own.length) head("Henüz yükseltme yok: Toptancı'dan al.");
    own.forEach(u => {
      const on = !s.off[u[0]];
      box.appendChild(mkRow(u[1], u[3] ? 'Günlük gider: ◎' + u[3] : 'Gider yok', on ? 'AKTİF' : 'PASİF',
        mkBtn(on ? 'Pasifleştir' : 'Aktifleştir', on, () => {
          if (on) s.off[u[0]] = 1; else delete s.off[u[0]];
          G.audio.sfx.click(); U.updateHUD(); render();
        })));
    });
    head('ALETLER');
    tools().forEach(t => {
      const d = dirtOf(t.id);
      const r = mkRow(t.name, 'Kir: %' + d, d >= 80 ? 'KİRLİ' : d >= 40 ? 'Kullanılmış' : 'Temiz',
        mkBtn('Temizle ◎5', d <= 0 || s.money < 5, () => {
          if (d <= 0) return;
          if (s.money < 5) { G.audio.sfx.deny(); U.toast('Yeterli paran yok', 'bad'); return; }
          s.money -= 5; s.time += 10; s.dirt[t.id] = 0;
          G.audio.sfx.success(); U.toast(t.name + ' temizlendi (10 dk)', 'good'); U.updateHUD(); render();
        }));
      const bar = document.createElement('div');
      bar.style.cssText = 'height:4px;margin-top:3px;background:#2a2640';
      bar.innerHTML = '<div style="height:100%;width:' + d + '%;background:' + (d >= 80 ? '#ef6f6c' : d >= 40 ? '#ffc857' : '#8ac926') + '"></div>';
      r.querySelector('.nm').appendChild(bar);
      box.appendChild(r);
    });
    $('bagMoney').textContent = s.money;
  }

  const press = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); G.audio.unlock(); G.audio.sfx.click(); fn(); });
  press($('bagClose'), () => panel.classList.add('hidden'));
  const open = document.createElement('button');
  open.className = 'btn'; open.textContent = 'Alet Çantası';
  $('pause').querySelector('.col').insertBefore(open, $('pTitle'));
  press(open, () => { render(); panel.classList.remove('hidden'); });
  const sp = U.showPause;
  U.showPause = function (on) { sp(on); if (!on) panel.classList.add('hidden'); };
})();
