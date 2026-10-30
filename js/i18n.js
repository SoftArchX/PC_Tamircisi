/* i18n.js : Türkçe / İngilizce dil desteği. En son yüklenir.
   Çeviri sözlüğü lang_en.js'te. Canvas yazıları G.text/G.wrap üzerinden, DOM yazıları
   MutationObserver ile, diyaloglar G.ui.say/choice ile çevrilir. Çevirisi olmayan metin Türkçe kalır. */
'use strict';
(function () {
  const LS = 'pcTamircisi404.lang', $ = id => document.getElementById(id), EN = G.EN;
  G.lang = 'tr';
  try { if (localStorage.getItem(LS) === 'en') G.lang = 'en'; } catch (e) { /* yoksay */ }

  /* sayı/kalıp içeren dinamik metinler */
  const RX = [
    [/^Gün (\d+)$/, m => 'Day ' + m[1]],
    [/^(\d+)x (.+)$/, (m, t) => m[1] + 'x ' + t(m[2])],
    [/^Gerekli: (.+)$/, (m, t) => 'Needs: ' + t(m[1])],
    [/^(.+?) kabul edilsin mi\? ?(.*)$/, (m, t) => t(m[1]) + ' — accept this job? ' + t(m[2])],
    [/^Önce "(.+)" seç$/, (m, t) => 'Select "' + t(m[1]) + '" first'],
    [/^Şimdi sırası: (.+)$/, (m, t) => 'Next: ' + t(m[1])],
    [/^Bunun için (.+) gerekiyor ama elimizde yeterli yok!$/, (m, t) => 'This needs ' + t(m[1]) + ' but we do not have enough!'],
    [/^(\d+(?:\.\d)?) hata$/, m => m[1] + ' mistakes'],
    [/^YAKIN ÇEKİM\s+·\s+(.+)$/, (m, t) => 'CLOSE-UP  ·  ' + t(m[1])],
    [/^Sv(\d+) (.+?) · Hedef (.+)$/, (m, t) => 'Lv' + m[1] + ' ' + t(m[2]) + ' · Goal ' + m[3]],
    [/^Sv(\d+) (.+?) · XP (.+?) · Seri (\d+)$/, (m, t) => 'Lv' + m[1] + ' ' + t(m[2]) + ' · XP ' + m[3] + ' · Streak ' + m[4]],
    [/^Sv(\d+) (.+)$/, (m, t) => 'Lv' + m[1] + ' ' + t(m[2])],
    [/^İtibar (\d+)(.*)$/, m => 'Reputation ' + m[1] + m[2]],
    [/^(✔|🔒) (.+?) — (.+?) \(◎(\d+)\)$/, (m, t) => m[1] + ' ' + t(m[2]) + ' — ' + t(m[3]) + ' (◎' + m[4] + ')'],
    [/^(\+◎\d+)\s+\((.+)\)$/, (m, t) => m[1] + '  (' + t(m[2]) + ')'],
    [/^Seri x(\d+)\s+(\+◎\d+)$/, m => 'Streak x' + m[1] + '  ' + m[2]],
    [/^SEVİYE (\d+): (.+?)\s+(\+◎\d+)$/, (m, t) => 'LEVEL ' + m[1] + ': ' + t(m[2]) + '  ' + m[3]],
    [/^Başarım: (.+?)\s+(\+◎\d+)$/, (m, t) => 'Achievement: ' + t(m[1]) + '  ' + m[2]],
    [/^Günlük hedef tamam!\s+(.+)$/, m => 'Daily goal reached!  ' + m[1]],
    [/^Temizlenen (.+)$/, m => 'Cleaned ' + m[1]], [/^Klips: (\d+)$/, m => 'Clips: ' + m[1]],
    [/^İade Et \(◎(\d+)\)$/, m => 'Refund (◎' + m[1] + ')'], [/^İade edildi\s+(-◎\d+)$/, m => 'Refunded  ' + m[1]],
    [/^Ödediğim ◎(\d+) boşa gitti!$/, m => 'I paid ◎' + m[1] + ' for nothing!'],
    [/^Usta, geçen gün yaptığın (.+) işi\.\.\. (.+)$/, (m, t) => 'Boss, the ' + t(m[1]) + ' job you did the other day... ' + t(m[2])],
    [/^(.+) için yaptığın iş hâlâ arızalı\. Müşteri teslimat bekliyor\.$/, m => 'The job you did for ' + m[1] + ' is still faulty. The customer is waiting for delivery.'],
    [/^Tokluk (\d+)%(.*)$/, m => 'Fullness ' + m[1] + '%' + m[2]],
    [/^Kir: %(\d+)$/, m => 'Dirt: ' + m[1] + '%'],
    [/^(.+) temizlendi \((\d+) dk\)$/, (m, t) => t(m[1]) + ' cleaned (' + m[2] + ' min)'],
    [/^Günlük gider: ◎(\d+)$/, m => 'Running cost: ◎' + m[1] + '/day'],
    [/^Günlük gider \(elektrik\/bakım\): (-◎\d+)$/, m => 'Daily running cost (power/maintenance): ' + m[1]],
    [/^Hata: (.+)$/, (m, t) => 'Fault: ' + t(m[1])],
    [/^(.+) yerinde değil$/, (m, t) => t(m[1]) + ' is not in place'],
    [/^(.+) bağlantısı hatalı$/, (m, t) => t(m[1]) + ' connection is wrong'],
    [/^(.+): (\d+) vida hatalı$/, (m, t) => t(m[1]) + ': ' + m[2] + ' screw(s) wrong'],
    [/^(.+) değiştirilmedi$/, (m, t) => t(m[1]) + ' was not replaced'],
    [/^(.+) vidaları sökülmeden zorla çıkarıldı$/, (m, t) => t(m[1]) + ' was forced out without unscrewing'],
    [/^Çıt! (.+) zarar gördü\.$/, (m, t) => 'Crack! ' + t(m[1]) + ' got damaged.'],
    [/^(.+) alındı$/, (m, t) => t(m[1]) + ' purchased'],
    /* müşteri istekleri: VIP öneki ve format eki, iç içe çevrilir */
    [/^Acelem var, iyi öderim! (.+)$/, (m, t) => "I'm in a hurry, I'll pay well! " + t(m[1])],
    [/^(.+?) Bir de format atarsan çok iyi olur\.$/, (m, t) => t(m[1]) + ' And it would be great if you reinstalled the OS too.'],
    /* tezgah / mağaza / gün sonu */
    [/^Önce (.+) takılmalı\.$/, (m, t) => 'Install the ' + t(m[1]) + ' first.'],
    [/^Gün (\d+) bitti$/, m => 'Day ' + m[1] + ' over'],
    [/^Çay x(\d+)$/, m => 'Tea x' + m[1]],
    [/^Kalan vida: (\d+)$/, m => 'Screws left: ' + m[1]],
    [/^Takılacak vida: (\d+)$/, m => 'Screws to fit: ' + m[1]],
    [/^Elinde: (\d+)$/, m => 'In stock: ' + m[1]],
    [/^(\d+) Al$/, m => 'Buy ' + m[1]]
  ];

  function tx(s) {
    if (G.lang !== 'en' || typeof s !== 'string') return s;
    const k = s.trim();
    if (!k) return s;
    let o = EN[k];
    if (o === undefined) for (const r of RX) { const m = k.match(r[0]); if (m) { o = r[1](m, tx); break; } }
    return o === undefined ? s : s.replace(k, () => o);
  }
  G.t = tx;

  /* canvas yazıları */
  const gt = G.text, gw = G.wrap;
  G.text = (ctx, s, ...a) => gt(ctx, tx(s), ...a);
  G.wrap = (ctx, s, w) => gw(ctx, tx(s), w);

  /* yazı makinesi diyaloglar */
  const U = G.ui, say = U.say, choice = U.choice;
  U.say = (who, lines, cb) => say.call(U, tx(who), lines.map(tx), cb);
  U.choice = (who, text, opts) => choice.call(U, tx(who), tx(text), opts.map(o => Object.assign({}, o, { label: tx(o.label) })));

  /* DOM: her metin düğümünü çevir, kaynağını sakla (geri dönmek için) */
  const orig = new WeakMap();
  const visit = n => {
    const v = n.nodeValue, o = orig.get(n);
    if (o && o.out === v) return;
    const out = tx(v); orig.set(n, { src: v, out }); if (out !== v) n.nodeValue = out;
  };
  const walk = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentNode; if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') continue; visit(n); }
  };
  const all = () => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      const o = orig.get(n), p = n.parentNode;
      if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') continue;
      if (o) { o.out = tx(o.src); if (n.nodeValue !== o.out) n.nodeValue = o.out; } else visit(n);
    }
  };
  new MutationObserver(ms => ms.forEach(m => {
    if (m.type === 'characterData') visit(m.target);
    else m.addedNodes.forEach(a => { if (a.nodeType === 3) visit(a); else if (a.nodeType === 1) walk(a); });
  })).observe(document.body, { subtree: true, childList: true, characterData: true });

  /* "Nasıl Oynanır" paragrafları (biçimli, tam İngilizce) */
  const HOW_EN = [
    '<b>Walk:</b> on-screen joystick or arrow keys / WASD.',
    '<b>Talk / take:</b> A button or E · <b>Back:</b> B or Esc.',
    'Talk to the customer and accept the job. The device comes to your <b>workbench</b>: unscrew with the screwdriver (press and hold, slide), drag parts to the tray on the right, apply paste and liquid metal, brush, solder, then run the test.',
    'Buy supplies at the <b>Wholesaler</b> and furniture at <b>IKEA</b>. Few mistakes = 3 stars = tip.',
    '<b>New jobs:</b> battery replacement, RAM/SSD upgrade, screen replacement and virus cleanup.',
    '<b>Manual mode:</b> switch it on from the title or pause menu. Instructions and highlights are hidden and pay is x1.5. If stuck, press H / the HINT button (half a mistake).',
    '<b>Mastery:</b> every job gives XP; levelling up gives rewards and higher pay. Reach the daily goal, chain 3-star jobs for a streak and watch out for VIP customers. Buy shop upgrades at the Wholesaler and check achievements in the pause menu.',
    '<b>Hard mode:</b> switch it on from the title or pause menu. Unscrew, remove, connect, screw: you choose the order, no hints, pay x2.4. Mistakes are not blocked and cannot be undone: a missing screw, part or connector breaks the device in the final test, the job fails and you get no pay.',
    '<b>Customer complaints:</b> badly done jobs can come back the next day: refund, re-check for free, or throw the customer out. In a quote you can pick "Cheap Patch" to finish for 55% pay, but complaints are likely. In hard mode you can hand over a still-broken job at a discount (honest) or hide the fault (risky). Reputation affects pay and how often customers come.',
    '<b>Bakery and Grocery:</b> both shops on the street are now open. Simit and pogaca power up your next job (first mistake ignored / faster screws), tea treats raise pay and reputation, the energy drink gains time and the repair manual gives XP. Each item can be bought 1-3 times a day. Hunger: fullness drops through the day; below 30% screws slow down, below 10% your hands shake (extra mistake). Eat to refill.',
    '<b>Tool Bag</b> (pause menu): switch your upgrades on or off (the neon sign and soldering station add a daily power/maintenance cost). Tools get dirty with use: above 70% the screwdriver slows down, above 80% a dirty tool counts as an extra mistake. Buy <b>Cleaning Spray</b> (10 min) or <b>Microfiber Cloth</b> (5 min, faster) at the Wholesaler; they are used up when you clean tools at the shop <b>Workbench</b> (press E next to it) or here.',
    '<b>Leaving it unfinished:</b> you can end cleaning steps such as brushing fans, wiping old paste and the virus scan early with the "LEAVE IT" button (press twice). The more dirt or viruses are left, the more mistakes count and the more pay is deducted. In hard mode a device left too dirty will not work.'
  ];
  const ps = Array.from(document.querySelectorAll('#how .card p')), HOW_TR = ps.map(p => p.innerHTML);

  /* dil düğmesi (başlık + duraklatma) ve uygulama */
  const label = () => G.lang === 'en' ? 'Language: English' : 'Dil: Türkçe';
  function apply() {
    document.documentElement.lang = G.lang;
    document.title = tx('PC Tamircisi — SoftArchX');
    ps.forEach((p, i) => { p.innerHTML = G.lang === 'en' && HOW_EN[i] ? HOW_EN[i] : HOW_TR[i]; });
    all();
    document.querySelectorAll('.langBtn').forEach(b => { b.textContent = label(); });
  }
  function toggle(parent, before) {
    const b = document.createElement('button');
    b.className = 'btn langBtn'; b.textContent = label();
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); G.audio.unlock();
      G.lang = G.lang === 'en' ? 'tr' : 'en';
      try { localStorage.setItem(LS, G.lang); } catch (x) { /* yoksay */ }
      G.audio.sfx.click(); apply();
    });
    parent.insertBefore(b, before || null);
  }
  toggle(document.querySelector('#title .btns'), $('btnHow'));
  toggle(document.querySelector('#pause .col'), $('pTitle'));
  apply();
})();
