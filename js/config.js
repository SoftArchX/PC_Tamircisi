/* =====================================================================
   PC TAMİRCİSİ — SoftArchX
   config.js : sabitler, renk paleti, oyun verisi (malzeme, mobilya)
   ===================================================================== */
'use strict';
window.G = window.G || {};

Object.assign(G, {
  W: 480, H: 270, T: 16,                 // dahili çözünürlük (16:9) ve karo boyutu
  SAVE_KEY: 'pcTamircisi404.v2',
  FONT: '"TL", "VT323", "Courier New", monospace',
  HEAD: '"Press Start 2P", "Courier New", monospace',
  DAY_START: 9 * 60,                     // 09:00
  DAY_END: 21 * 60,                      // 21:00
  OPEN_END: 19 * 60 + 30,                // 19:30'dan sonra müşteri gelmez
  TIME_SCALE: 1.0,                       // 1 gerçek saniye = 1 oyun dakikası
  debug: false
});

/* ------------------------------- renk paleti (sıcak Anadolu akşamı) --- */
G.C = {
  ink: '#171325', night: '#1f1a36', paper: '#2b2540', paper2: '#3b3358', edge: '#6a5c94',
  amber: '#ffc857', teal: '#5cc8c1', green: '#a4d65e', red: '#ef6f6c', blue: '#6aa9e0',
  cream: '#f3e7c8', dim: '#a49cc0', white: '#ffffff', black: '#000000',
  wood1: '#8a5a34', wood2: '#754a2a', wood3: '#a06b3f', woodD: '#5a3820',
  metal1: '#c9ccd6', metal2: '#9096a6', metal3: '#5d6273', copper1: '#d98a4e', copper2: '#b3672f',
  pcb1: '#1f7a4c', pcb2: '#175e3a', pcb3: '#2a9a62', gold: '#e8c35a'
};

/* ------------------------------------------------ malzemeler / mobilya -- */
G.MATS = {
  termal:    { name: 'Termal Macun', icon: 'macun',  price: 50 },
  sivimetal: { name: 'Sıvı Metal',   icon: 'sivi',   price: 80 },
  yedek:     { name: 'Yedek Parça',  icon: 'parca',  price: 120 }
};

G.FURN = [
  { id: 0, name: 'Kanepe',             price: 180, desc: 'Bekleyen müşteriler için.' },
  { id: 1, name: 'Aydınlatma Lambası', price: 140, desc: 'Dükkan daha sıcak görünür.' },
  { id: 2, name: 'Malzeme Rafı',       price: 160, desc: 'Düzenli bir dükkan.' },
  { id: 3, name: 'Karşılama Halısı',   price: 120, desc: 'Kapıda güzel bir karşılama.' },
  { id: 4, name: 'Saksı Bitkisi',      price: 90,  desc: 'Bir parça yeşillik.' },
  { id: 5, name: 'Çay Makinesi',       price: 200, desc: 'Müşteriler bayılıyor.' },
  /* lüks mobilyalar: pahalı; ücret bonusu (bonus), günlük itibar (rep) ve günlük ek kira (rent) */
  { id: 6,  name: 'Akvaryum',          price: 2500,  desc: 'Müşteriler sakinleşir. +%1 ücret, günlük +1 itibar.',  bonus: 0.01,  rep: 1, rent: 8 },
  { id: 7,  name: 'Vitrin Dolabı',     price: 3800,  desc: 'Şık bir vitrin. +%1.5 ücret.',                         bonus: 0.015, rep: 0, rent: 8 },
  { id: 8,  name: 'Büyük Ekran TV',    price: 5500,  desc: 'Bekleme keyifli geçer. +%2 ücret, günlük +1 itibar.',  bonus: 0.02,  rep: 1, rent: 10 },
  { id: 9,  name: 'Klima',             price: 7500,  desc: 'Dükkan serin kalır. +%2 ücret.',                       bonus: 0.02,  rep: 0, rent: 12 },
  { id: 10, name: 'Deri Koltuk',       price: 10000, desc: 'Lüks bir koltuk. +%2.5 ücret, günlük +1 itibar.',      bonus: 0.025, rep: 1, rent: 12 },
  { id: 11, name: 'Kristal Avize',     price: 15000, desc: 'Dükkanın yıldızı. +%3 ücret, günlük +2 itibar.',       bonus: 0.03,  rep: 2, rent: 15 }
];

/* etiketler için kısa para yazımı: 1600 -> ◎1.6K */
G.moneyShort = n => '◎' + (n >= 1000 ? (Math.round(n / 100) / 10) + 'K' : n);

G.freshState = function () {
  return {
    v: 2, day: 1, time: G.DAY_START, money: 250,
    mats: { termal: 2, sivimetal: 2, yedek: 1 },
    furn: G.FURN.map(() => false),
    jobsDone: 0, earnedToday: 0, totalEarned: 0, stars: 0,
    scene: 'shop', px: 14 * 16, py: 9 * 16, met: {}
  };
};
G.state = G.freshState();
