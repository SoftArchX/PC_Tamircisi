/* extra4.js : v6 — müşteri şikayetleri, itibar, "ucuza yama" ve hatalı işi
   indirimli verme. extra3.js'ten sonra yüklenir. */
'use strict';
(function () {
  const J = G.jobs, U = G.ui, Gm = G.game, wb = G.wb, $ = id => document.getElementById(id);

  /* ---------------------------------------------------------------- durum --- */
  const st = () => {
    const s = G.state;
    if (s.rep === undefined) s.rep = 50;
    if (!s.complaints) s.complaints = [];
    if (s.deal === undefined) s.deal = null;
    return s;
  };
  const rep = d => { const s = st(); s.rep = Math.max(0, Math.min(100, s.rep + d)); U.updateHUD(); };
  const earn = n => { const s = st(); s.money += n; s.earnedToday += n; s.totalEarned += n; };
  const cash = (n, tag) => { G.audio.sfx.cash(); U.toast('+◎' + n + '  (' + tag + ')', 'good'); U.updateHUD(); };
  const addComplaint = (c, paid, p) => {
    if (Math.random() < p) st().complaints.push({ name: c.name, jobKey: c.jobKey, paid: Math.round(paid), due: st().day + 1 });
  };

  /* itibar göstergesi + itibarın ücrete etkisi */
  const chip = document.createElement('span');
  chip.className = 'chip'; $('hud').appendChild(chip);
  const uh = U.updateHUD;
  U.updateHUD = function () {
    uh(); const s = st();
    chip.textContent = 'İtibar ' + s.rep + (s.complaints.length ? ' · ⚠' + s.complaints.length : '');
  };
  const rp = J.rollPay;
  J.rollPay = c => Math.round(rp(c) * (0.9 + st().rep / 500));

  /* -------------------------------------------- ucuza yama (hata riskli) --- */
  function quickPatch(c) {
    const s = st(), pay = Math.round(J.rollPay(c) * 0.55);
    G.audio.sfx.snap();
    U.fade(() => {
      s.time += 60; earn(pay); s.jobsDone++; s.streak = 0;
      G.world.removeCustomer(c); G.world.spawnCd = G.rand(3, 6);
      addComplaint(c, pay, 0.55); U.updateHUD();
    }, () => {
      cash(pay, 'yama');
      U.say(c.name.toUpperCase(), ['Şimdilik idare eder... umarım dayanır.'], null);
    });
  }
  Gm.talkCustomer = function (c) {
    const d = J.defs[c.jobKey];
    if (!c.askText) c.askText = J.ask(c);
    U.say(c.name.toUpperCase(), [c.askText], () => {
      let need = 'Gerekli: ' + J.costText(c.jobKey);
      if (c.jobKey === 'pc_build') need += ' (' + c.profile.name + ')';
      const opts = [{ label: 'Kabul Et', cls: 'primary', run: () => Gm.acceptJob(c) }];
      if (c.jobKey !== 'pc_build') opts.push({ label: 'Ucuza Yama (%55, riskli)', run: () => quickPatch(c) });
      opts.push({ label: 'Şimdi Değil', run: G.noop });
      U.choice('SEN', d.label + ' kabul edilsin mi? ' + need, opts);
    });
  };

  /* ------------------------------------- arızalı iş: indirimli ver / gizle --- */
  function runDeal(d) {
    st().deal = null;
    U.say('USTA', [d.name + ' için yaptığın iş hâlâ arızalı. Müşteri teslimat bekliyor.'], () => U.choice('SEN', 'Ne yapacaksın?', [
      { label: 'Dürüst ol, ucuza ver (%35)', cls: 'primary', run: () => {
        const n = Math.round(d.base * 0.35); earn(n); rep(1); cash(n, 'indirimli');
        U.say(d.name.toUpperCase(), ['Arızayı açıkça söylediğin için sağ ol, bu fiyata olur.'], null);
      } },
      { label: 'Sessizce %75 ile ver (riskli)', run: () => {
        const n = Math.round(d.base * 0.75); earn(n); cash(n, 'gizli');
        addComplaint({ name: d.name, jobKey: d.jobKey }, n, 0.85);
        U.say(d.name.toUpperCase(), ['Tamam, teşekkürler... eve gidip bakarım.'], null);
      } },
      { label: 'Ücretsiz bırak', run: () => rep(-1) }
    ]));
  }

  /* ------------------------------------------------------------ şikayet --- */
  const WHY = ['Cihaz yine arıza veriyor!', 'Üç gün sonra tekrar bozuldu.', 'Fan yine ses çıkarıyor, düzgün yapmamışsın.', 'Bu hâliyle ödediğim paraya yazık oldu.'];
  function runComplaint(c) {
    const s = st(), lab = J.defs[c.jobKey] ? J.defs[c.jobKey].label : 'tamir';
    U.say(c.name.toUpperCase(), ['Usta, geçen gün yaptığın ' + lab + ' işi... ' + G.pick(WHY), 'Ödediğim ◎' + c.paid + ' boşa gitti!'], () => U.choice('SEN', 'Şikayeti nasıl çözelim?', [
      { label: 'İade Et (◎' + c.paid + ')', cls: 'primary', run: () => {
        s.money = Math.max(0, s.money - c.paid); rep(2); G.audio.sfx.deny(); U.toast('İade edildi  -◎' + c.paid, 'bad'); U.updateHUD();
      } },
      { label: 'Ücretsiz Tekrar Bak (1.5 saat)', run: () => {
        s.time += 90; rep(4); G.audio.sfx.success(); U.toast('Cihazı yeniden tamir ettin, müşteri memnun', 'good');
      } },
      { label: 'Haksızsın, Kov', run: () => { rep(-8); G.audio.sfx.buzz(); U.toast('Müşteri bağırarak çıktı: itibar düştü', 'bad'); } }
    ]));
  }

  /* ------------------------------------------------------ iş bitince etkiler --- */
  const fj = Gm.finishJob;
  Gm.finishJob = function (c, res) {
    const s = st(), failed = wb.hard && wb.faults && wb.faults.length > 0, base = wb.pay;
    fj.call(Gm, c, res);
    if (failed) s.deal = { name: c.name, jobKey: c.jobKey, base: base };
    else if (res.stars === 1) { addComplaint(c, res.total, 0.25); rep(-1); }
    else if (res.stars === 3) rep(1);
  };

  /* dükkânda sıradaki olayı tetikle (şikayet / arızalı teslim) */
  const wu = G.world.update;
  G.world.update = function (dt, free) {
    wu.call(G.world, dt, free);
    const sc = G.world.scene;
    if (Gm.mode !== 'world' || U.dialogOpen || U.fadeBusy || !sc || sc.id !== 'shop') return;
    const s = st();
    if (s.rep < 25 && G.world.spawnCd < 9) G.world.spawnCd = 9;   // kötü ün: müşteri azalır
    if (s.deal) { runDeal(s.deal); return; }
    const i = s.complaints.findIndex(c => s.day >= c.due);
    if (i >= 0) runComplaint(s.complaints.splice(i, 1)[0]);
  };

  const sd = U.showDayEnd;
  U.showDayEnd = function (info, cb) {
    sd(info, cb);
    const d = document.createElement('div'); d.className = 'r'; d.innerHTML = '<span></span><b></b>';
    d.firstChild.textContent = 'İtibar / bekleyen şikayet'; d.lastChild.textContent = st().rep + ' / ' + st().complaints.length;
    $('deBody').appendChild(d);
  };
})();
