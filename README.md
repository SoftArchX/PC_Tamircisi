# PC Tamircisi — SoftArchX

**Dil / Language:** [Türkçe](#türkçe) · [English](#english)

---

## Türkçe

> Küçük bir tamir dükkanının sahibi sensin. Müşteriyi dinle, cihazı tezgaha al, vidaları sök, macunu sür, lehimle, test et. Az hata = 3 yıldız = bahşiş.

### ⚠️ Beta Sürümü

**PC Tamircisi şu anda beta aşamasındadır ve henüz kararlı bir sürüm değildir.**
Oynarken hatalarla, eksik içerikle veya dengesiz ücret/zorluk değerleriyle karşılaşabilirsin. Oyun sürekli geliştirildiği için **güncellemeler sık gelir** ve kayıtların sürümler arasında bozulma ihtimali vardır. Bir sorun bulursan veya öneri varsa haber vermen çok yardımcı olur.

### 🎮 Oyun Hakkında

16:9 piksel sanat görünümlü, dükkan yönetimi ve el becerisi karışımı bir simülasyon. Gün 09:00'da başlar, 21:00'de biter; bu sürede gelen müşterilerin cihazlarını tamir eder, kazandığın parayla dükkanını büyütürsün.

#### Neler yapabilirsin?

| | |
|---|---|
| 🔧 **Tezgah** | Tornavidayla vidaları sök (bas, tut, kaydır), parçaları tepsiye sürükle, termal macun ve sıvı metal sık, fırçala, lehimle, testi yap. |
| 💼 **İşler** | Batarya değişimi, RAM/SSD yükseltme, ekran değişimi, virüs temizliği ve PC kurulumu. |
| 🛒 **Alışveriş** | Malzeme için **Toptancı**, mobilya için **Mobilya Dünyası**, yemek için **Fırın** ve **Bakkal**. |
| 📈 **Ustalık** | Her iş XP verir; seviye atlayınca ödül ve daha yüksek ücret gelir. Günlük hedef, 3 yıldız serisi, VIP müşteriler. |
| 🏪 **Dükkan** | Mobilya ve yükseltmeler (neon tabela, lehim istasyonu vb.). Bazılarının günlük elektrik/bakım gideri vardır. |
| 🎒 **Alet Çantası** | Yükseltmeleri aç/kapat. Aletler kullandıkça kirlenir: %70'ten sonra yavaşlar, %80'den sonra ek hata sayılır. |
| 🍞 **Açlık** | Tokluk gün içinde azalır; %30 altında vidalar yavaşlar, %10 altında eller titrer. Simit, poğaça, çay ve enerji içeceği yardımcı olur. |
| 😠 **Şikayetler** | Kötü işler ertesi gün geri gelebilir. İade et, ücretsiz tekrar bak ya da müşteriyi kov. İtibarın ücretleri etkiler. |
| 🏆 **Başarımlar** | Duraklatma menüsünden takip et. |

#### Oyun Modları

- **Normal:** Talimatlar ve vurgular açıktır.
- **Manuel mod:** Talimat ve vurgular gizlenir, ücret **x1.2**. Takılırsan `H` tuşu / İPUCU düğmesi (yarım hata).
- **Zor mod:** Sök, tak, konnektör, vida sırasını sen belirlersin. İpucu yok, ücret **x1.6**. Eksik kalan vida/parça/konnektör cihazı bozar ve iş başarısız olur.

### 🕹️ Kontroller

| Eylem | Klavye | Dokunmatik |
|---|---|---|
| Yürü | `W A S D` / Ok tuşları | Ekran joystick'i |
| Konuş / Al / Onayla | `E`, `Enter`, `Boşluk` | **E** düğmesi |
| Geri / Menü | `Esc`, `Q`, `Backspace` | **GERİ** düğmesi |
| Seçenek seç | `1` `2` `3` | Dokun |
| İpucu (Manuel mod) | `H` | İPUCU düğmesi |
| Tezgahta işlem | Fare ile bas, tut, sürükle | Parmakla bas, tut, sürükle |

> 📱 Telefonda **yatay** ve **tam ekran** oynanır.

### 🚀 Çalıştırma

Derleme veya kurulum gerekmez, oyun saf HTML + JavaScript'tir.

**Çevrimiçi (GitHub Pages):** indirmeden doğrudan tarayıcıda oyna:

https://softarchx.github.io/PC_Tamircisi/

**Yerelde:** oyunu bilgisayarına indirip çalıştırmak için **tüm dosyalar** gerekir ve klasör yapısı aynen korunmalıdır: `index.html`, `css/` klasörü ve `js/` klasöründeki bütün `.js` dosyaları. Tek başına `index.html` yeterli değildir; `js/` ya da `css/` eksik olursa oyun açılmaz veya bozuk çalışır. Hepsi aynı yerdeyken `index.html` dosyasını tarayıcıda aç.


> Pixel fontlar (`Press Start 2P`, `VT323`) Google Fonts üzerinden yüklenir. İnternet yoksa oyun yedek fontla çalışır ama görünüm değişir.

#### Kayıt

İlerleme tarayıcının `localStorage` alanında tutulur. Tarayıcı verilerini silersen kaydın da silinir. Duraklatma menüsündeki **Kaydet** düğmesiyle elle de kaydedebilirsin. Oyun ayrıca belirli aralıklarla ve kapı geçişlerinde otomatik kaydeder.

### 🌍 Oyun İçi Dil

Başlık veya duraklatma menüsündeki **Dil** düğmesiyle **Türkçe** ve **English** arasında geçiş yapabilirsin.

### 🗂️ Proje Yapısı

```
index.html          Giriş sayfası ve arayüz iskeleti
css/
  style.css         Arayüz stilleri (tümü --u ölçeğiyle ekrana oranlanır)
js/
  config.js         Sabitler, renk paleti, malzeme ve mobilya verisi
  utils.js          Yardımcı fonksiyonlar
  audio.js          Ses ve müzik
  input.js          Klavye, joystick, işaretçi, ekrana sığdırma, tam ekran
  sprites.js        Piksel sprite'lar
  props.js          Dükkan ve sokak nesneleri
  tools.js          Tamir aletleri
  devices.js        Tamir edilen cihazlar
  workbench.js      Tezgah mekaniği
  steps.js          Tamir adımları
  macro.js          Tezgah makro işlemleri
  jobs.js           İş tanımları, ücret ve müşteri üretimi
  maps.js           Haritalar (dükkan, sokak, mağazalar)
  world.js          Dünya, oyuncu, müşteriler, etkileşim
  ui.js             HUD, diyalog, mağaza, menüler
  main.js           Ana döngü, kayıt/yükleme, gün döngüsü
  extra.js … extra6.js   Sonradan eklenen sistemler (modlar, XP, başarımlar,
                         Fırın/Bakkal, Alet Çantası, şikayetler vb.)
  i18n.js, lang_en.js, lang_en2.js   Dil desteği (Türkçe / English)
```

Betik yükleme sırası `index.html` içinde önemlidir; `extra*.js` dosyaları mevcut fonksiyonları genişletir.

### 🐞 Hata Bildirimi

Beta sürümde olduğumuz için hatalar normaldir. Bildirirken şunları yazarsan çok yardımcı olur:

1. Ne yapıyordun? (hangi iş, hangi mod)
2. Ne olmasını bekliyordun, ne oldu?
3. Cihaz ve tarayıcı (örn. Android / Chrome, ekran çözünürlüğü)
4. Varsa ekran görüntüsü

### 🗺️ Yol Haritası

- [ ] Hata düzeltmeleri ve denge ayarları
- [ ] Yeni cihaz ve iş türleri
- [ ] Daha fazla mobilya ve dükkan yükseltmesi
- [ ] Ek diller
- [ ] Kararlı (1.0) sürüm

[English](#english)

---

## English

> You run a small repair shop. Talk to the customer, bring the device to the workbench, unscrew the screws, apply thermal paste, solder and test. Fewer mistakes = 3 stars = tips.

### ⚠️ Beta Version

**PC Tamircisi is currently in beta and is not a stable release yet.**
You may run into bugs, missing content, or unbalanced pay/difficulty values. Because the game is under constant development, **updates come often**, and saves may break between versions. If you find a problem or have a suggestion, please let us know.

### 🎮 About the Game

A 16:9 pixel-art blend of shop management and hands-on skill. Each day runs from 09:00 to 21:00. Repair the devices of the customers who walk in, then use your earnings to grow your shop.

#### What can you do?

| | |
|---|---|
| 🔧 **Workbench** | Unscrew screws with the screwdriver (press, hold, drag), drag parts to the tray, apply thermal paste and liquid metal, brush, solder, run the test. |
| 💼 **Jobs** | Battery replacement, RAM/SSD upgrades, screen replacement, virus removal and PC builds. |
| 🛒 **Shopping** | **Wholesaler** for supplies, **Mobilya Dünyası** for furniture, **Bakery** and **Grocery** for food. |
| 📈 **Mastery** | Every job gives XP; leveling up brings rewards and higher pay. Daily goals, 3-star streaks, VIP customers. |
| 🏪 **Shop** | Furniture and upgrades (neon sign, soldering station, etc.). Some have daily electricity/maintenance costs. |
| 🎒 **Tool Bag** | Toggle upgrades on or off. Tools get dirty with use: they slow down after 70% and count as an extra mistake after 80%. |
| 🍞 **Hunger** | Fullness drops during the day; below 30% screws turn slower, below 10% your hands shake. Simit, pogaca, tea and energy drinks help. |
| 😠 **Complaints** | Bad work can come back the next day. Refund, redo for free, or throw the customer out. Your reputation affects pay. |
| 🏆 **Achievements** | Track them from the pause menu. |

#### Game Modes

- **Normal:** Instructions and highlights are shown.
- **Manual mode:** Instructions and highlights are hidden, pay is **x1.2**. If you get stuck, press `H` or the HINT button (counts as half a mistake).
- **Hard mode:** You decide the order of removing, installing, connectors and screws. No hints, pay is **x1.6**. Missing screws, parts or connectors break the device and fail the job.

### 🕹️ Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | `W A S D` / Arrow keys | On-screen joystick |
| Talk / Pick up / Confirm | `E`, `Enter`, `Space` | **E** button |
| Back / Menu | `Esc`, `Q`, `Backspace` | **GERİ** (Back) button |
| Choose option | `1` `2` `3` | Tap |
| Hint (Manual mode) | `H` | HINT button |
| Workbench actions | Mouse: press, hold, drag | Finger: press, hold, drag |

> 📱 On phones, play in **landscape** and **fullscreen**.

### 🚀 Running the Game

No build or install needed, the game is plain HTML + JavaScript.

**Online (GitHub Pages):** play directly in your browser, no download needed:

https://softarchx.github.io/PC_Tamircisi/

**Locally:** to run it on your computer you need **all the files**, with the folder structure kept exactly: `index.html`, the `css/` folder and every `.js` file in the `js/` folder. `index.html` alone is not enough; if `js/` or `css/` is missing the game will not start or will run broken. With everything in place, open `index.html` in your browser.


> The pixel fonts (`Press Start 2P`, `VT323`) load from Google Fonts. Without internet the game falls back to a default font and looks different.

#### Saves

Progress is stored in the browser's `localStorage`. Clearing browser data also clears your save. You can save manually with the **Save** button in the pause menu. The game also autosaves periodically and when you go through doors.

### 🌍 In-Game Language

Use the **Language** button on the title screen or in the pause menu to switch between **Türkçe** and **English**.

### 🗂️ Project Structure

```
index.html          Entry page and UI skeleton
css/
  style.css         UI styles (everything scales with the --u unit)
js/
  config.js         Constants, color palette, material and furniture data
  utils.js          Helper functions
  audio.js          Sound and music
  input.js          Keyboard, joystick, pointer, screen fitting, fullscreen
  sprites.js        Pixel sprites
  props.js          Shop and street objects
  tools.js          Repair tools
  devices.js        Devices to repair
  workbench.js      Workbench mechanics
  steps.js          Repair steps
  macro.js          Workbench macro actions
  jobs.js           Job definitions, pay and customer generation
  maps.js           Maps (shop, street, stores)
  world.js          World, player, customers, interaction
  ui.js             HUD, dialogue, shop, menus
  main.js           Main loop, save/load, day cycle
  extra.js … extra6.js   Systems added later (modes, XP, achievements,
                         Bakery/Grocery, Tool Bag, complaints, etc.)
  i18n.js, lang_en.js, lang_en2.js   Language support (Turkish / English)
```

Script load order in `index.html` matters; the `extra*.js` files extend existing functions.

### 🐞 Reporting Bugs

Bugs are expected in a beta. When reporting, please include:

1. What were you doing? (which job, which mode)
2. What did you expect, and what happened?
3. Device and browser (e.g. Android / Chrome, screen resolution)
4. A screenshot, if possible

### 🗺️ Roadmap

- [ ] Bug fixes and balancing
- [ ] New devices and job types
- [ ] More furniture and shop upgrades
- [ ] More languages
- [ ] Stable (1.0) release

[Türkçe](#türkçe)
