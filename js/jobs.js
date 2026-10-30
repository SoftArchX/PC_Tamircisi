/* jobs.js : iş türleri, adım listeleri, müşteri üretimi ve ücret hesabı */
'use strict';

G.jobs = (function () {
  const J = {};

  J.defs = {
    laptop_clean: {
      label: 'Laptop Temizliği', icon: 'laptop', cost: { termal: 1 }, pay: [150, 250], device: 'laptop',
      deliver: 'Laptobu müşteriye teslim ettik.',
      asks: ['Laptopum çok ısınıyor, fanlar uçak gibi ses çıkarıyor. Temizler misin?', 'Laptopun içi toz olmuş galiba, bir temizlik yapabilir misin?']
    },
    pc_clean: {
      label: 'PC Temizliği', icon: 'pc', cost: { sivimetal: 1 }, pay: [200, 350], device: 'pc',
      deliver: "PC'yi müşteriye teslim ettik.",
      asks: ['Kasanın içi toz yuvası olmuş, bir temizlik lazım.', 'Oyunlarda çok ısınıyor, PC temizliği yaptırmak istiyorum.']
    },
    laptop_repair: {
      label: 'Laptop Tamiri', icon: 'laptop', cost: { yedek: 1 }, pay: [300, 500], device: 'laptop',
      deliver: 'Laptobu müşteriye teslim ettik.',
      asks: ['Laptopum hiç açılmıyor. Bir bakar mısın?', 'Şarj takıyorum ama tepki yok. Tamir edebilir misin?']
    },
    pc_repair: {
      label: 'PC Tamiri', icon: 'pc', cost: { yedek: 1 }, pay: [350, 600], device: null,
      deliver: "PC'yi müşteriye teslim ettik.",
      asks: ['Bilgisayarım açılıp kapanıyor, arızayı bulabilir misin?', 'PC ekran vermiyor. Parçaları tek tek test eder misin?']
    },
    pc_build: {
      label: 'Sıfırdan PC Toplama', icon: 'pc', cost: { yedek: 3 }, pay: [800, 1300], device: 'pc', dish: 10,
      deliver: 'Yeni PC\'yi müşteriye teslim ettik.',
      asks: ['Sıfırdan bir bilgisayar topladırmak istiyorum.', 'Yeni bir PC lazım, parçaları seçip toplar mısın?']
    }
  };
  J.keys = Object.keys(J.defs);

  J.profiles = [
    { name: 'Oyun bilgisayarı', want: [1, 2, 1], text: 'Oyun oynayacak: ekran kartı güçlü, işlemci orta olsun.' },
    { name: 'Ofis bilgisayarı', want: [0, 0, 0], text: 'Sadece ofis işleri. Ucuz ve sessiz olsun.' },
    { name: 'Video kurgu', want: [2, 1, 2], text: 'Video kurgu yapacak: güçlü işlemci ve bol RAM.' }
  ];

  const NAMES = ['Ahmet', 'Ayşe', 'Mehmet', 'Fatma', 'Hasan', 'Zeynep', 'Mustafa', 'Elif', 'Kemal', 'Selin', 'Yusuf', 'Emine'];

  J.makeCustomer = function () {
    const jobKey = G.pick(J.keys);
    return {
      id: Math.random().toString(36).slice(2), name: G.pick(NAMES), jobKey: jobKey,
      pal: G.pick(G.PALS), wantsFormat: jobKey === 'pc_clean' && Math.random() < 0.35,
      profile: jobKey === 'pc_build' ? G.pick(J.profiles) : null
    };
  };

  J.ask = function (c) {
    const d = J.defs[c.jobKey];
    let t = G.pick(d.asks);
    if (c.wantsFormat) t += ' Bir de format atarsan çok iyi olur.';
    return t;
  };

  J.rollPay = function (c) {
    const d = J.defs[c.jobKey];
    let p = Math.round(d.pay[0] + Math.random() * (d.pay[1] - d.pay[0]));
    if (c.wantsFormat) p += 90;
    return p;
  };

  J.costText = function (key) {
    const d = J.defs[key];
    return Object.keys(d.cost).map(k => d.cost[k] + 'x ' + G.MATS[k].name).join(', ');
  };

  /* --------------------------------------------------------- cihazlar --- */
  J.makeDevices = function (key) {
    const D = G.devices;
    if (key === 'laptop_clean' || key === 'laptop_repair') return { laptop: D.laptop() };
    if (key === 'pc_clean') return { pc: D.pc('clean'), gpu: D.gpu() };
    if (key === 'pc_build') return { pc: D.pc('build') };
    return {};
  };

  /* ------------------------------------------------------------ adımlar --- */
  const un = (g, txt, log) => ({ t: 'unscrew', g: g, tool: 'tornavida', txt: txt, log: log });
  const sc = (g, txt, log) => ({ t: 'screw', g: g, tool: 'tornavida', txt: txt, log: log });
  const rm = (part, txt, log) => ({ t: 'remove', part: part, tool: 'el', txt: txt, log: log });
  const pl = (part, txt, log) => ({ t: 'place', part: part, tool: 'el', txt: txt, log: log });
  const tap = (ids, value, txt, log) => ({ t: 'tap', ids: ids, value: value, tool: 'el', txt: txt, log: log });

  J.buildSteps = function (key, c) {
    const S = [];
    const push = (...a) => a.forEach(x => S.push(x));

    if (key === 'laptop_clean') {
      push(
        un('cover_s', 'Arka kapağın 8 vidasını sök. Tornavidayla vidaya bas ve basılı tutarak diğer vidalara kaydır.', 'Laptobun vidalarını söktük.'),
        rm('cover', 'Arka kapağı tutup sağdaki parça tepsisine sürükle.'),
        tap(['battc'], false, 'Bataryanın konnektörüne dokunup bağlantıyı kes.', 'Bataryanın bağlantısını kestik.'),
        un('fan_s', 'Fanın 3 vidasını sök.'),
        rm('fan', 'Fanı tepsiye taşı.', 'Fanları söktük.'),
        un('block_s', 'Bakır soğutma bloğunun 4 vidasını sök.'),
        rm('block', 'Bakır bloğu tepsiye taşı.', 'Bakır soğutma bloğunu söktük.'),
        { t: 'wipe', part: 'cpu', tool: 'bez', txt: 'Eski termal macunu bezle sil.', log: 'Eski termal macunu temizledik.' },
        { t: 'paste', part: 'cpu', tool: 'macun', ideal: 24, txt: 'Çekirdeğe bezelye tanesi kadar yeni termal macun sür.', log: 'Yeni termal macun sürdük.' },
        { t: 'brush', target: 'lap_fan', tool: 'firca', txt: 'Fanın tozunu fırçayla temizle.', log: 'Fanları temizledik.' },
        pl('block', 'Bakır bloğu tepsiden alıp yerine koy.'),
        sc('block_s', 'Bloğun 4 vidasını geri tak.', 'Bakır bloğu yerine taktık.'),
        pl('fan', 'Fanı yerine koy.'),
        sc('fan_s', 'Fanın 3 vidasını tak.'),
        tap(['battc'], true, 'Batarya konnektörünü tekrar tak.'),
        pl('cover', 'Arka kapağı yerine koy.'),
        sc('cover_s', 'Kapağın 8 vidasını geri tak.', 'Vidaları geri taktık.'),
        { t: 'power', kind: 'laptop', txt: 'Laptobu çalıştırıp test et.', log: 'Test ettik... çalışıyor!' }
      );
    } else if (key === 'pc_clean') {
      push(
        un('glass_s', 'Temperli camın 4 vidasını sök.'),
        rm('glass', 'Camı tepsiye taşı.', 'Temperli camı söktük.'),
        un('cooler_s', 'İşlemci soğutucusunun 4 vidasını sök.'),
        rm('cooler', 'Soğutucuyu tepsiye taşı.', 'İşlemci soğutucusunu söktük.'),
        un('gpu_s', 'Ekran kartının 2 vidasını sök.'),
        rm('gpu', 'Ekran kartını tepsiye taşı.', 'Ekran kartını söktük.'),
        { t: 'view', to: 'gpu', delay: 0.7, txt: 'Ekran kartı masaya alınıyor…' },
        un('shroud_s', 'Kart kapağının 6 vidasını sök.', 'Ekran kartının vidalarını söküp içini açtık.'),
        rm('gpu_shroud', 'Kart kapağını tepsiye taşı.'),
        { t: 'wipe', part: 'gpu_pcb', gpu: true, tool: 'bez', txt: 'Çekirdekteki eski sıvı metali bezle temizle.' },
        { t: 'paste', part: 'gpu_pcb', gpu: true, liquid: true, tool: 'sivi', ideal: 14, txt: 'Çekirdeğe küçük bir damla yeni sıvı metal sür.', log: 'Sıvı metalini yeniledik.' },
        { t: 'brush', target: 'gpu_fans', tool: 'firca', txt: 'Ekran kartı fanlarını fırçala.', log: 'Ekran kartı fanlarını temizledik.' },
        pl('gpu_shroud', 'Kart kapağını yerine koy.'),
        sc('shroud_s', 'Kapağın 6 vidasını geri tak.'),
        { t: 'view', to: 'pc', delay: 0.7, txt: 'Ekran kartı tepsiye kondu…' },
        { t: 'brush', target: 'pc_cooler', tool: 'firca', txt: 'CPU soğutucusunun tozunu temizle.', log: 'CPU soğutucusunu temizledik.' },
        { t: 'brush', target: 'case_fans', tool: 'firca', txt: 'Kasa fanlarını fırçala.', log: 'Kasa fanlarını temizledik.' },
        pl('gpu', 'Ekran kartını yerine tak.'),
        sc('gpu_s', 'Ekran kartının 2 vidasını tak.'),
        pl('cooler', 'Soğutucuyu yerine koy.'),
        sc('cooler_s', 'Soğutucunun 4 vidasını tak.'),
        pl('glass', 'Camı yerine koy.'),
        sc('glass_s', 'Camın 4 vidasını tak.', 'Her şeyi yerine taktık.')
      );
      if (c && c.wantsFormat) push({ t: 'format', txt: 'Müşteri format istedi: USB ile sistemi kur.', log: 'Müşteri istediği için format attık ve sistemi kurduk.' });
      push({ t: 'power', kind: 'pc', txt: 'PC\'yi çalıştırıp test et.', log: 'Test ettik... çalışıyor!' });
    } else if (key === 'laptop_repair') {
      push(
        un('cover_s', 'Arka kapağın 8 vidasını sök.'),
        rm('cover', 'Arka kapağı tepsiye taşı.'),
        tap(['battc'], false, 'Önce bataryanın konnektörünü çıkar.'),
        {
          t: 'multi', tool: 'multi', txt: 'Multimetreyle noktalara bas ve tut. Kısa devre veren parçayı bul.',
          log: ['Anakartta kısa devre ve bakır tel kontrolü yaptık.', 'Açma butonu ve ekranı kontrol ettik.', 'Arızayı bulduk.']
        },
        { t: 'solder', mode: 'replace', tool: 'lehim', txt: 'Arızalı parçayı havyayla sök, yenisini yerine koyup lehimle.', log: 'Parçayı tamir edip yerine taktık.' },
        tap(['battc'], true, 'Batarya konnektörünü tekrar tak.'),
        pl('cover', 'Arka kapağı yerine koy.'),
        sc('cover_s', 'Kapağın 8 vidasını geri tak.'),
        { t: 'power', kind: 'laptop', txt: 'Laptobu çalıştırıp test et.', log: 'Test ettik... çalışıyor!' }
      );
    } else if (key === 'pc_repair') {
      push(
        {
          t: 'diag', tool: 'el', txt: 'Parçaları test tezgahında tek tek dene. Arızalı olanı bul.',
          log: ["CPU'yu başka bir bilgisayarda tek tek test ettik.", 'Ekran kartını test ettik.', "RAM'i test ettik.", 'BIOS pilini test ettik.', 'Arızalı parçayı bulduk.']
        },
        { t: 'fix', tool: 'lehim', txt: 'Arızayı gider.', log: 'Tamir edilebiliyorsa anakarta lehim yaptık, edilemiyorsa yeni parça taktık.' },
        { t: 'power', kind: 'pc', txt: 'PC\'yi çalıştırıp test et.' }
      );
    } else if (key === 'pc_build') {
      push(
        { t: 'pick', tool: 'el', txt: 'Müşterinin isteğine göre işlemci, ekran kartı ve RAM seç.', log: 'Müşterinin istediği parçaları belirledik.' },
        un('glass_s', 'Yeni kasanın cam vidalarını sök.'),
        rm('glass', 'Camı tepsiye taşı.', 'Kasayı hazırladık.'),
        pl('mobo', 'Anakartı kasaya yerleştir.'),
        sc('mobo_s', 'Anakartın 4 vidasını tak.'),
        pl('cpu', 'İşlemciyi soketine yerleştir.'),
        pl('cooler', 'CPU soğutucusunu işlemcinin üstüne koy.'),
        sc('cooler_s', 'Soğutucunun 4 vidasını tak.'),
        pl('ram1', '1. RAM\'i yuvasına tak.'),
        pl('ram2', '2. RAM\'i yuvasına tak.', 'Anakart, işlemci ve RAM\'i taktık.'),
        pl('gpu', 'Ekran kartını PCIe yuvasına tak.'),
        sc('gpu_s', 'Ekran kartının 2 vidasını tak.'),
        pl('ssd', 'SSD\'yi yerine tak.', 'Ekran kartı ve depolama birimini taktık.'),
        tap(['cab24', 'cabcpu', 'cabgpu'], true, 'Güç kablolarını konnektörlere tak.', 'Kabloları düzenleyip fanları taktık.'),
        pl('glass', 'Camı yerine koy.'),
        sc('glass_s', 'Camın 4 vidasını tak.'),
        { t: 'power', kind: 'pc', txt: 'Yeni PC\'yi çalıştırıp test et.', log: 'Test ettik... çalışıyor!' }
      );
    }
    return S;
  };

  return J;
})();
