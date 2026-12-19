# Ascra · Mobil web ve ürün demosu

Türkçe tanıtım sayfası `/tr`, mobil uygulama demosu `/tr/demo`, İngilizce sürüm `/` ve `/demo` adresindedir. Site statik HTML üretir. Etkileşimler tarayıcıda çalışır. Node.js sunucusu sayfaları güvenlik başlıklarıyla sunar ve isteğe bağlı destek iletimini yönetir.

## 1. Ürünü dene

1. Demoda **Plan → Düzenle** ile hedef, antrenman günü sayısı ve ekipman seç. Hedef seçimi örnek tekrar sayısını değiştirir. Ekipmanı değiştirmek örnek kayıtları sıfırlar.
2. **Bugün → Antrenmana başla** ile setin ağırlığını ve tekrarını düzenle. Onay işaretine dokununca set kaydolur ve 90 saniyelik sayaç başlar. Aynı işaretle geri alabilirsin. Seti kaydetmeden önce hareketi değiştirebilirsin.
3. Üç sette hedefe ulaşmayı dene. **Antrenmanı bitir → Haftalık öneriyi gör** adımlarından ilerle. Artı ve eksi ile hedefi düzenle. Onayladığın hedefi **Plan** sekmesinde görürsün.
4. **Gelişim** ekranında örnek grafiği ve yan yana veya kaydırarak fotoğraf karşılaştırmayı incele. **Profil** bölümünde temayı değiştirebilir ya da denemeyi sıfırlayabilirsin.

Demo yalnızca sayfa belleğinde çalışır. Yüklü sayfada bağlantı kesilirse set kaydına devam edilebilir. Yenileme, sayfadan ayrılma veya dil değiştirme değişiklikleri sıfırlar. Kalıcı çevrimdışı kayıt ve cihazlar arası eşitleme yoktur. Geçmiş grafik, fotoğraflar ve ağırlıklar örnektir. Fotoğraf karşılaştırması aynı üretilmiş görselin kadrajlarını kullanır. Öneri, ilk tam kaydı veya eldeki ilk kısmi hareketi temel alan basit bir örnek kuraldır. Kişisel antrenman tavsiyesi sunmaz.

## 2. Kapsam

- 17 Türkçe ve 16 İngilizce sayfa. KVKK taslağı Türkçeye özgü. Her dilde altı kategoride 24 aranabilir soru, plan karşılaştırması, hesap silme yardımı, indirme, ürün, destek, yasal metinler, hata ve bakım sayfaları.
- Ana görselde kaydırıldıkça antrenman kartı haftalık öneriye geçer. Desteklenmeyen tarayıcılarda düz görünüm korunur. Hareket azaltma tercihine uyulur.
- Mobil ve masaüstü düzenleri, ekran okuyucu etiketleri, klavyeyle erişilebilir denetimler ve iki demo teması. Projeye özel sporcu görselleri, çizim ve logo. İsim ve renk çalışması [MARKA.md](MARKA.md) içinde.
- Dil bağlantıları, sayfa açıklamaları, sosyal paylaşım görselleri, uygulama ve SSS yapılandırılmış verileri, site haritası ve robots.txt. Önizlemede dizinleme kapalı.
- iOS uygulamasına ait Apple ile giriş, Google, e-posta kodları, ücretli abonelik, Apple Health, bildirim, gerçek yapay zekâ analizi ve fotoğraf saklama bu web sürümünde bulunmaz. Web'de üyelik veya ödeme yoktur.

## 3. Çalıştırma

Node.js 22 veya üzeri gerekir. Geliştirme ve testlerde Node.js 24 kullanıldı.

```sh
npm ci
npm run build
npm start
```

Yerel adres `http://localhost:3000/tr`. Port `PORT` üzerinden ayarlanır. `npm run dev` önce derler, sonra önizlemeyi başlatır. İçeriği değiştirdiğinde tekrar derle. Yeni yol eklediğinde sunucuyu da yeniden başlat.

| Dosya | Amaç |
| --- | --- |
| `content/pages.mjs`, `content/faq.mjs` | Sayfa metinleri ve SSS |
| `src/site.mjs`, `src/graphics.mjs` | Sayfa şablonları, cihaz ekranı ve çizimler |
| `src/site.js`, `src/site.css` | Menü, dil seçimi, arama, destek ve stiller |
| `src/demo.*` | Örnek uygulama, hareketler ve durum yönetimi |
| `lib/config.mjs`, `lib/support.mjs` | Güvenlik başlıkları, yapılandırma ve destek doğrulaması |
| `server.mjs`, `build.mjs` | Sunucu ve statik çıktı üretimi |

## 4. Güvenlik ve gizlilik

- Sıkı içerik güvenlik politikası yalnızca aynı kaynaktan betik, stil, font, görsel ve bağlantı kabul eder. Gömülü çerçeveler, nesneler, harici form hedefleri, kamera, mikrofon, konum, ekran yakalama ve ödeme izinleri kısıtlı.
- Sunucu HSTS, nosniff, DENY, no-referrer ve aynı kaynak politikalarını iletir. HSTS tarayıcıda HTTPS üzerinden uygulanır. Üretimde TLS ve HTTPS yönlendirmesi barındırma katmanında sağlanmalı.
- Sunucu derlemede üretilen izinli rotaları kullanır. Uygulama kodu ziyaretçilerin isteklerini günlüğe yazmaz. Barındırma platformu kendi erişim kayıtlarını ve oturum çerezlerini yönetebilir.
- Site reklam, analiz aracı, izleyici çerez veya üçüncü taraf betiği yüklemez. Bu nedenle onay bannerı gösterilmez. Analiz eklenirse yükleme öncesi açık seçim, eşit görünürlükte reddetme ve geri çekme denetimleri eklenmeli.
- Destek taslağı varsayılan olarak yalnızca tarayıcıda hazırlanır. Kopyalama komutu içeriği cihaz panosuna taşır. Form, ziyaretçiden dosya almaz. Gerçek alıcı tanımlanmadıkça uç nokta mesaj göndermeyi reddeder.
- Etkinleştirilirse destek uç noktası aynı kaynaktan JSON POST ister. Sabit alıcı, konu listesi, e-posta denetimi, 10–1500 karakter sınırı, 8 KiB istek sınırı ve botlara karşı görünmez alan kullanır. 10 dakikada bağlantı adresi başına 5, süreç başına 50 deneme sınırı vardır. Yalnızca metin iletilir. SMTP şifreli bağlantı kullanır. Sunucu ek kopya tutmaz.
- Hız sınırı bellektedir. Sunucu yeniden başlatıldığında sıfırlanır. Ters vekil arkasında istemciler aynı bağlantı adresini paylaşabilir. Yayında güvenilir ağ geçidinde istemci bazlı sınır yapılandırılmalı. Birden çok sunucuda ortak sayaç gerekir.

## 5. Yapılandırma ve yayın sınırları

Varsayılan kurulumda satın alma, e-posta gönderimi ve harici model çağrısı yoktur. Ücret doğurabilecek hizmetler, alan adı ve geliştirici hesabı dahil olmak üzere kullanıcı onayı olmadan açılmamalıdır.

| Değişken | Kullanım |
| --- | --- |
| `SITE_ORIGIN` | Canlı alan adının son eğik çizgi içermeyen HTTPS kökü. Önizleme varlıkları gerçek dağıtıma taşınmadan yeniden derlenmeli. |
| `ALLOW_INDEX=1` | Yalnızca onaylı canlı HTTPS sitesini arama motorlarına açar. |
| `APPLE_ID` | Yayındaki uygulamanın sayısal kimliği. Ayarlanırsa App Store bağlantısı, iPhone yönlendirmesi, QR ve Smart App Banner üretilir. |
| `APP_IDENTIFIER` | Apple ekip kimliği ve bundle kimliği. İndirme yollarını apple-app-site-association belgesine ekler. iOS projesinde Associated Domains ayrıca ayarlanmalı. |
| `SUPPORT_ENABLED=1`, `SUPPORT_EMAIL` | HTTPS kökü ile birlikte derleme ve çalıştırmada kullanılmalı. Yalnızca doğrulanmış destek kutusuyla açılmalı. |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` | Yalnızca sunucuda, şifreli SMTP 465 için. Gizli değerler kaynak koduna veya statik çıktıya yazılmamalı. |

Node.js sunucusu yerine CDN kullanıldığında yalnızca temiz derleme çıktısı yayımlanmalı. URL'leri `dist/routes.json` eşlemesine göre düzenle ve `dist/_headers` içindeki başlıkları sağlayıcıya uygula. Destek API’si bir sunucu gerektirir. Üretime geçmeden fiyatları, abonelik koşullarını, veri sorumlusunu, saklama sürelerini, fotoğraf işleme ve izin akışını, KVKK metnini, isim ve marka uygunluğunu doğrula. Yasal içerik taslaktır.

## 6. Doğrulama

```sh
npm run check
WEBKIT=1 node tests/browser.mjs
```

Playwright için sistem Chromium’u veya Playwright Chromium ve ikinci komut için WebKit gerekir. `CHROMIUM_PATH` ve `WEBKIT_PATH` ile kurulmuş tarayıcı yolu seçilebilir.

Bu sürümde 5 otomatik birim ve bütünleşme testi geçti. Chromium ve WebKit üzerinde 33 sayfa, 320, 390, 768, 1024 ve 1440 piksel genişlikte kontrol edildi. Her iki dilde menü, SSS, destek taslağı, spor salonu ve ekipmansız antrenman, açık sayfada bağlantı kesintisi, öneri kabulü ve reddi, örnek fotoğraf karşılaştırması, tema ve sıfırlama akışları denendi. Seçili görünümlerde axe erişilebilirlik denetimi geçti.

Bunlar gerçek iPhone testi, WCAG sertifikası, bağımsız güvenlik denetimi veya üretim performans ölçümü değildir. Canlı SMTP teslimatı ve gerçek App Store yönlendirmesi henüz sınanmadı.
