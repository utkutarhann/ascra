# Ascra · Mobil web, iPhone ve antrenman günlüğü

Türkçe ana sayfa `/tr`, kişisel günlük `/tr/journal`, ürün demosu `/tr/demo` adresindedir. İngilizce karşılıkları `/`, `/journal` ve `/demo` yollarında bulunur. Site statik HTML üretir. Etkileşimler tarayıcıda çalışır. Hesap ekranı `/tr/account` ve `/account` adreslerinde bulunur. Node.js sunucusu sayfaları güvenlik başlıklarıyla sunar, isteğe bağlı kimlik doğrulamayı ve destek iletimini yönetir.

## 1. Ürünü dene

### 0.5.0 ile gelenler

[Geliştirme takvimi ve rakip karşılaştırması](GELISTIRME-TAKVIMI.md) ürünün bugünkü kapsamını, açık işleri ve dağıtım koşullarını gösterir.

- **Kayıt ve kurulum** ekranına `/tr/account#register` ile gir. Türkçe ve İngilizce arayüz, elle veya otomatik geçiş yapan üç çizim ve hareket azaltma desteği var. Başarılı kayıt denemesi seni `/tr/journal#setup` yoluna getirir. Profili günlüğe kaydettiysen yeniden kurulum gerekmez. **Ayarlar → Profilim ve hedeflerim** tüm bilgileri yeniden açar. Kaydetmeden kapatırsan eski değerler korunur.
- **Profil** beş ekran içerir. Yaş, boy, kilo ve cinsiyet isteğe bağlıdır. Hedef, antrenman deneyimi, yer, günler ve süreye göre önerilen ilk hafta, uygulanmadan önce gösterilir. Süreler 3, 5 veya 6 hareket ile set ve dinlenme sayısına göre yaklaşık hesaplanır. Programı değiştirmek kayıtlı antrenmanları yeniden yazmaz.
- **Günlük kalori tahmini** için gerekli alanları doldur, toplam hareket düzeyini seç ve tahmini aç. Mifflin–St Jeor dinlenme enerjisi 1,4 / 1,6 / 1,8 katsayısıyla çarpılır. Katsayı antrenmanı içerir. Örnek aralıklar sağlıklı yaşam için koruma değerinin ±%3’ü, kas kazanımı için %5–10 üzeri ve kilo kaybı için %5–10 altıdır. Bu oranlar ürün varsayımlarıdır ve klinik öneri değildir. Formülün çalışma örneklemindeki 19–78 yaş aralığı dışında, veri yetersizse veya koruyucu sınırlar devreye girerse hedef gösterilmez. Gebelik, emzirme, yeme bozukluğu veya tıbbi beslenme ihtiyacında kullanılmamalıdır. Uzman doğrulaması bekleniyor.
- **Gelişim** içinde haftalık karşılaştırma ile kilo, bel, göğüs ve kalça ölçümü bulunur. Aynı güne kaydedilen değerler düzenlenebilir. **Ölçüm geçmişi** tek bir günü siler. Hesaplama son kilo kaydını kullanır. Kişisel rekorlar daha önce bitirilen antrenmanlarla karşılaştırılır. Sağlık verileri veya profil Supabase'e iletilmez.
- **Aletlerim** ile 122 hazır hareket dışındaki alet ve hareketleri ekle. Bir alet altında farklı hareketler tanımlanabilir. Koltuk ve makara ayarını not et. Ağırlık, tekrar veya süre/mesafe takibi seç. Antrenmana ekle, uygun harekete geç veya arşivle. Günlük en fazla 2.000 kişisel tanım ve antrenman başına 30 hareket destekler. Hazır 24 harekette iki poz, 98 ek harekette ekipman çizimi bulunur. Rehberdeki dil denetimi yalnızca hazır adları, sağ üstteki **TR / ENG** tüm arayüzü değiştirir. Özel adlar aynen kalır.
- **Hafif hafta** ve kas dağılımı için Gelişim’i aç. Kayıtlı setler ana kas grubuna yalnızca bir defa eklenir. Kardiyo süresi ayrı tutulur. Son iki benzer çalışmada bir hareketin tüm setleri hedef altında kaldıysa veya tam bir haftada gün hedefin karşılanmadıysa açıklamayı incele. Hafif haftayı seçmek yedi gün boyunca yeni hareketlerden bir set düşürür ve yük artışını durdurur. Var olan oturumlar korunur. Gelişim’den kararını geri alabilirsin.
- **Veri uyumluluğu** korunur. Eski günlükler açılabilir. Alet eklemek günlük biçimini 3’e, profil veya ölçüm kaydetmek 4’e yükseltir. Eski uygulama sürümleri yeni biçimleri açamaz. Önce şifreli yedek al. Sadece parola seçilen günlük kalıcıdır. Sunucu hesabı, yerel parolayı veya kişisel kayıtları geri getiremez.

### iPhone deneme sürümü

`npm run build:ios` web varlıklarını izinli listeden toplar ve Capacitor ile iOS projesine kopyalar. Xcode ve uygun simülatör kurulu bir Mac’te `bash mobile/check-ios.sh` derlemeleri ve simülatör testini çalıştırır. [GitHub Actions](https://github.com/utkutarhann/ascra/actions/workflows/iphone.yml) imzasız simülatör ve cihaz derlemesi yapar. Mağazaya veya TestFlight’a gönderim yapmaz.

iPhone paketi varsayılan olarak çevrimdışı açılır. Yapılandırılmadığında hesap bölümü kapalıdır. Yalnızca yetkili test projesiyle `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` ve onaylanan kanal için `AUTH_EMAIL_ENABLED=1` veya `AUTH_SMS_ENABLED=1` kullanılır. Paket içindeki istemci ayarları herkese açık sayılır. Yönetici anahtarları, SMTP ve imza bilgileri pakete konmaz. Oturum cihazdaki Anahtar Zinciri’nde tutulur. Bu kodun gerçek sağlayıcı ve fiziksel cihaz testleri tamamlanmadı.


### 0.4.0 ile gelenler

- **Giriş yap → Kayıt ol** yolunu izle. SMS veya e-posta ile devam et, yaşını onayla ve kodu doğrula. Hesabın varsa doğrudan **Giriş yap** ile devam edebilirsin. Bu yöntem tek kullanımlık kodla parolasız giriş sağlar. Telefon ve e-posta otomatik olarak aynı hesaba bağlanmaz. Kayıt ekranında zaten kayıtlı bir iletişim bilgisini doğrularsan o hesaba giriş yapabilirsin.
- **Deneme modu** için `npm ci`, `npm run build` ve `npm run preview:auth` çalıştır. `http://localhost:3000/tr/account#register` sayfasında **Test kodu al → Kodu kullan → Doğrula** sırasını izle. Sunucu yalnızca örnek numarayı ve `demo@example.test` adresini kabul eder. Kod yalnızca bu modda ekranda görünür. Gerçek hesap açılmaz ve mesaj gönderilmez. Üretim ortamında deneme modu açılamaz.
- **Hesapsız devam et** günlüğü açar. Hesap ve antrenman günlüğü birbirinden bağımsızdır. Giriş kodu yerel parolanı kurtarmaz. Hiçbir antrenman başka cihaza aktarılmaz. **Çıkış yap** açık oturumu sonlandırır. Aynı kaynaktaki sekmeler arasında BroadcastChannel desteği varsa açık şifreli günlük de kilitlenir. Ortak cihazlarda geçici kayıtların bulunduğu sekmeleri ayrıca kapat.

### 0.3.0 ile gelenler

- **Günlüğüm → Planımı oluştur** üç adımda haftalık bir program hazırlar. Hedef, deneyim, ekipman, günler ve dinlenme süresi değiştirilebilir. Son ekranda antrenman günlerine dokunarak hareketleri, ekipmanı ve yaklaşık süreleri gör. 18 yaş ve üzeri olduğunu onayladıktan sonra **Planı uygula** düğmesini kullan. Önizlemeyi kapatırsan mevcut düzenin korunur.
- **Haftalık programım** önümüzdeki yedi günü gösterir. Seçilen 3–6 gün her hafta tekrarlanır. Yeni başlayanlara iki, deneyimli kişilere üç set başlangıç değeri verilir. Dinlenme gününde isteğe bağlı ek antrenman girebilirsin. Sabit bir antrenman düzenine dönmek için **Ayarlar → Antrenman planı → Sabit plana geç** yolunu kullan. Programı yeniden oluşturmak daha önceki setleri korur ve bekleyen hedefleri sıfırlar.
- **Ayarlar → Hareket rehberi** içinde 24 hareketin iki ayrı pozisyon çizimi, çalıştırdığı kaslar, ekipman ve uygulama adımları bulunur. Hareket, ekipman veya kas adıyla ara. Antrenmanda **Teknik** düğmesi ilgili rehberi açar. Çizimler projeye özgü SVG kodundan oluşturulur ve seçilen dilin çevrimdışı arayüzüne dahildir.
- **Antrenman özeti → Sonraki antrenman** bölümünde bir harekete dokunarak öneri gerekçesini gör, değeri düşür, onayla ya da atla. Yeni kiloyu veya tekrar sayısını yalnızca onay verirsen aynı hareketin yeni setlerine taşır. Bu seçim, kaynak antrenmandan itibaren 21 gün boyunca ilk uygun yeni kayıt için geçerlidir. Kaynak antrenmanı yeniden açmak veya silmek bu seçimi kaldırır.
- **Sürüm geçişi** sırasında 0.2.0 yedekleri açılabilir. Haftalık programa geçmek veya öneri kararı vermek, günlük içeriğini ikinci veri biçimine yükseltir. Bu biçim 0.2.0 ile açılamaz. Geri dönme ihtiyacı varsa eski yedeği ayrı tut. Çevrimdışı modda eski ekranları görüyorsan önce şifreli yedek al, çevrimiçi durumdayken günlüğün tüm sekmelerini kapatıp yeniden aç.

### Öneri sınırları

Hesaplama tamamen cihazda ve sabit kurallarla yapılır. En az iki set içeren hareketlerde bütün setler işaretlenmiş ve yük aynı olmalıdır. Karşılaştırmak için aynı hareket, hedef, set sayısı ve yükle en fazla 21 gün arayla yapılmış iki tamamlanmış kayıt gerekir. Geçmiş yetersizse yük artırılmaz. Her sette hedefe iki kez ulaşıldığında artış %2,5 ve 2,5 kg sınırlarından küçük olanını geçmez. 0,25 kg adımlar kullanılır. Ekipmansız hareketlerde 15 tekrar sınırına kadar bir tekrar eklenebilir. İki kez tüm setlerde hedefin altında kalındığında daha düşük bir hedef sunulabilir.

Süreler, antrenman şablonları ve hareket hedefleri tahminidir. Sistem hareket formunu, yorgunluğu, sakatlıkları veya sağlık durumunu değerlendirmez. Öneriler ve çizimler uzman antrenör tarafından henüz doğrulanmadı. Zorlanıyorsan artırma, ağrı hissedersen dur.

### Kendi antrenmanların

1. **Günlüğüm** boş açılır. Geçici modda kayıtlar bellekte kalır ve yenilemede silinir. Verilerini saklamak için **Cihaza kaydet** ile en az 12 karakterli, benzersiz bir parola oluştur. Parola kurtarma ve sunucuya eşitleme yoktur.
2. **Ayarlar → Antrenman planı** üzerinden ekipmanı, bölgeyi, tekrar hedefini, haftalık gün sayısını ve dinlenme süresini seç. Plan değişiklikleri mevcut antrenmanların hareketlerini değiştirmez. Hareketler ve tekrarlar örnektir.
3. **Bugün → Antrenmana başla** ile set başına kg ve tekrar gir. Ondalık ağırlıklarda virgül veya nokta kullanabilirsin. Onay işareti seti kaydeder. Tekrar dokunursan seti düzenleyebilirsin. Dinlenme süresine 15 saniye ekleyebilir veya dinlenmeyi atlayabilirsin.
4. **Antrenmanı bitir** ile özetini gör. Bir güne tek antrenman eklenebilir. Takvimden geçmiş bir günü açabilir, **Geçmiş** bölümünden yarım kalan çalışmaları sürdürebilir ve tamamlananları yeniden düzenleyebilirsin. Yeni bir hedefi onaylamadıysan son tamamlanan aynı hareketin ağırlığı başlangıç değeri olur.
5. **Gelişim** son altı haftanın kayıtlarını gösterir. Haftalar pazartesi başlar. İşaretli setler ve tekrarlar devam eden antrenmanlarda da sayılır. Haftalık gün hedefi yalnızca bitirilenlerle artar. Hacim, ek ağırlık ile tekrar sayısının çarpımlarının toplamıdır. Ekipmansız hareketler hacme eklenmez.
6. **Ayarlar → Şifreli yedek indir** ile bir `.ascra` dosyası al. Boş bir günlükte **Ayarlar → Yedekten yükle** ile dosyayı ve o günlüğün parolasını gir. Site verilerini temizlemek, farklı bir adrese geçmek, tarayıcıyı değiştirmek veya depolama alanının tarayıcı tarafından boşaltılması erişim kaybına yol açabilir. Önizleme adresi değişmeden önce yedek al. CSV dışa aktarımı şifresizdir ve yedek olarak içe aktarılamaz.
7. **Ayarlar → Çevrimdışı kullanım** seçeneğini internet varken aç. Etkin duruma geldiğinde aynı dilin günlük adresini çevrimdışı açabilirsin. İlk kurulum her dil ve tarayıcı için ayrıdır. Tarayıcı ve önizleme platformunun Service Worker izni gerekir. Tercih kapatıldığında ilgili arayüz önbelleği temizlenir. Kayıtları kaldırmak için ayrıca **Günlüğü sil** adımını kullan. İndirilen dosyalar ayrı kalır.

### Örnek verilerle demo

1. Demoda **Plan → Düzenle** ile hedef, antrenman günü sayısı ve ekipman seç. Hedef seçimi örnek tekrar sayısını değiştirir. Ekipmanı değiştirmek örnek kayıtları sıfırlar.
2. **Bugün → Antrenmana başla** ile setin ağırlığını ve tekrarını düzenle. Onay işaretine dokununca set kaydolur ve 90 saniyelik sayaç başlar. Aynı işaretle geri alabilirsin. Seti kaydetmeden önce hareketi değiştirebilirsin.
3. Üç sette hedefe ulaşmayı dene. **Antrenmanı bitir → Haftalık öneriyi gör** adımlarından ilerle. Artı ve eksi ile hedefi düzenle. Onayladığın hedefi **Plan** sekmesinde görürsün.
4. **Gelişim** ekranında örnek grafiği ve yan yana veya kaydırarak fotoğraf karşılaştırmayı incele. **Profil** bölümünde temayı değiştirebilir ya da denemeyi sıfırlayabilirsin.

Demo yalnızca sayfa belleğinde çalışır. Yüklü sayfada bağlantı kesilirse set kaydına devam edilebilir. Yenileme, sayfadan ayrılma veya dil değiştirme değişiklikleri sıfırlar. Kalıcı çevrimdışı kayıt ve cihazlar arası eşitleme yoktur. Geçmiş grafik, fotoğraflar ve ağırlıklar örnektir. Fotoğraf karşılaştırması aynı üretilmiş görselin kadrajlarını kullanır. Öneri, ilk tam kaydı veya eldeki ilk kısmi hareketi temel alan basit bir örnek kuraldır. Kişisel antrenman tavsiyesi sunmaz.

## 2. Kapsam

- 19 Türkçe ve 18 İngilizce sayfa. KVKK taslağı Türkçeye özgü. Her dilde altı kategoride 24 aranabilir soru, plan karşılaştırması, hesap silme yardımı, indirme, ürün, destek, yasal metinler, hata ve bakım sayfaları.
- Ana görselde kaydırıldıkça antrenman kartı haftalık öneriye geçer. Desteklenmeyen tarayıcılarda düz görünüm korunur. Hareket azaltma tercihine uyulur.
- Mobil ve masaüstü düzenleri, ekran okuyucu etiketleri, klavyeyle erişilebilir denetimler ve iki demo teması. Projeye özel sporcu görselleri, çizim ve logo. İsim ve renk çalışması [MARKA.md](MARKA.md) içinde.
- Dil bağlantıları, sayfa açıklamaları, sosyal paylaşım görselleri, uygulama ve SSS yapılandırılmış verileri, site haritası ve robots.txt. Önizlemede dizinleme kapalı.
- Apple ile giriş, ücretli abonelik, Apple Health, bildirim, gerçek yapay zekâ analizi ve fotoğraf saklama bu web sürümünde bulunmaz. Web hesabı için Supabase bağlantısı isteğe bağlıdır. Ödeme alınmaz.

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
| `src/journal.*`, `src/journal-model.js` | Günlük ekranları, takvim, egzersizler ve istatistikler |
| `src/wellness.js` | Profil, kalori, haftalık karşılaştırma, rekorlar ve vücut ölçümleri |
| `src/gym.js`, `src/gym-art.js` | Ek hareketler, aletler ve çizimler |
| `mobile/`, `ios/` | Yerel paket, Keychain, hatırlatıcılar, dosya aktarımı ve simülatör kontrolü |
| `src/training.js` | Haftalık program, hareket önerileri ve karar kuralları |
| `src/coach.js`, `src/coach.css`, `src/exercises.js` | İlk kullanım, program önizlemesi, hareket rehberi ve çizimler |
| `src/vault.js`, `src/offline.js` | Şifreli yerel kayıt ve isteğe bağlı çevrimdışı arayüz |
| `src/demo.*` | Örnek uygulama, hareketler ve durum yönetimi |
| `src/account.*`, `lib/auth.mjs` | Giriş, kayıt, doğrulama, oturum, deneme ve Supabase Auth bağlantısı |
| `lib/config.mjs`, `lib/support.mjs` | Güvenlik başlıkları, yapılandırma ve destek doğrulaması |
| `server.mjs`, `build.mjs` | Sunucu ve statik çıktı üretimi |

## 4. Güvenlik ve gizlilik

- Kod, tarayıcıdaki doğrulama çerezine bağlıdır. Doğrulama isteği yalnızca altı haneli kodu kabul eder. Başarılı doğrulama, yeni istek, beş başarısız deneme veya beş dakika sonunda önceki doğrulama geçersizleşir. Aynı hedef için en az 60 saniye beklenir. Gerçek gönderim isteği hedef başına saatte 5, bağlantı adresi başına 10 dakikada 12, süreç başına saatte 50 ile sınırlıdır. Bu sayaçlar ücret üst sınırı sağlamaz.
- Tarayıcıya oturum için rastgele bir tanımlayıcı verilir. Çerezler HttpOnly, SameSite=Strict ve HTTPS üzerinde Secure ile __Host- önekini kullanır. API yanıtları önbelleğe alınmaz. Yazma istekleri aynı kaynaktan, en çok 1 KiB JSON olmalıdır. Hesap sayfası ve API uç noktaları çevrimdışı günlüğe dahil edilmez.
- Oturumlar tek Node sürecinde tutulur. Yeniden başlatma oturumu kapatır. Deneme 15 dakika sürer. Canlı oturum sağlayıcının geçerlilik süresini veya bir saati aşmaz. Yenileme belirteci saklanmaz. Çıkışta yerel oturum önce kaldırılır, ardından Supabase çıkışı istenir. Supabase tarafında daha önce üretilen erişim belirteçleri kendi süresi dolana kadar geçerli kalabilir. Sunucu bu belirteçleri tarayıcıya iletmez. Çoklu sunucu için ortak oturum ve sayaç deposu gerekir.

- Günlük için HTTPS veya localhost gerekir. Şifreli kayıt Web Crypto ile yapılır. Her günlük için rastgele 16 bayt tuz, PBKDF2-SHA-256 ile 600.000 yineleme ve dışarı aktarılamayan AES-256-GCM anahtarı kullanılır. Her yazımda yeni 12 bayt IV üretilir. IndexedDB kaydı ve yedek yalnızca sürüm, tuz, IV ve şifreli veri içerir. İçeri aktarılan kayıtlar boyut ve veri şeması açısından doğrulanır.
- Kalıcı günlük yenilemede, 10 dakika hareketsizlikte veya en az 1 dakika arka planda kaldığında kilitlenir. Tarayıcı arka plan zamanlayıcılarını durdurursa kilit, sayfaya dönüşte kontrol edilir. Başka bir sekmedeki kaydın üzerine yazılmasını önlemek için kayıt sürümü IndexedDB işlemi içinde karşılaştırılır.
- Şifreleme, kilitlenmiş günlüğün saklanan kopyasını korur. Açık sekmenin içeriğini cihaz erişimi olan kişiler görebilir. Ortak cihazlarda ayrılmadan önce **Kilitle** düğmesini kullan. Tarayıcı izin vermiyorsa geçici mod kullanılabilir. Çevrimdışı önbellek dil bazlı izin listesiyle sınırlıdır. Antrenman, parola, yedek veya API yanıtlarını içermez.

- Sıkı içerik güvenlik politikası yalnızca aynı kaynaktan betik, stil, font, görsel ve bağlantı kabul eder. Gömülü çerçeveler, nesneler, harici form hedefleri, kamera, mikrofon, konum, ekran yakalama ve ödeme izinleri kısıtlı.
- Sunucu HSTS, nosniff, DENY, no-referrer ve aynı kaynak politikalarını iletir. HSTS tarayıcıda HTTPS üzerinden uygulanır. Üretimde TLS ve HTTPS yönlendirmesi barındırma katmanında sağlanmalı.
- Sunucu derlemede üretilen izinli rotaları kullanır. Uygulama kodu ziyaretçilerin isteklerini günlüğe yazmaz. Barındırma platformu kendi erişim kayıtlarını ve oturum çerezlerini yönetebilir.
- Site reklam, analiz aracı, izleyici çerez veya üçüncü taraf betiği yüklemez. Bu nedenle onay bannerı gösterilmez. Analiz eklenirse yükleme öncesi açık seçim, eşit görünürlükte reddetme ve geri çekme denetimleri eklenmeli.
- Destek taslağı varsayılan olarak yalnızca tarayıcıda hazırlanır. Kopyalama komutu içeriği cihaz panosuna taşır. Form, ziyaretçiden dosya almaz. Gerçek alıcı tanımlanmadıkça uç nokta mesaj göndermeyi reddeder.
- Etkinleştirilirse destek uç noktası aynı kaynaktan JSON POST ister. Sabit alıcı, konu listesi, e-posta denetimi, 10–1500 karakter sınırı, 8 KiB istek sınırı ve botlara karşı görünmez alan kullanır. 10 dakikada bağlantı adresi başına 5, süreç başına 50 deneme sınırı vardır. Yalnızca metin iletilir. SMTP şifreli bağlantı kullanır. Sunucu ek kopya tutmaz.
- Hız sınırı bellektedir. Sunucu yeniden başlatıldığında sıfırlanır. Ters vekil arkasında istemciler aynı bağlantı adresini paylaşabilir. Yayında güvenilir ağ geçidinde istemci bazlı sınır yapılandırılmalı. Birden çok sunucuda ortak sayaç gerekir.

## 5. Yapılandırma ve yayın sınırları

### Supabase Auth

Normal başlangıçta `AUTH_MODE=off` geçerlidir. `.env.example` değişken adlarını gösterir. Ortam değerlerini sunucuda ayarla. Node bu dosyayı kendiliğinden yüklemez. Önizleme, test ve gerçek kullanıcılar için ayrı ortamlar kullan.

1. Onaylı Supabase projesinin **Connect** bölümünden `SUPABASE_URL` ve `SUPABASE_PUBLISHABLE_KEY` değerlerini al. Yalnızca `https://<proje>.supabase.co` biçimiyle `sb_publishable_` önekli anahtar kabul edilir. Yönetici anahtarını kullanma. HTTPS kökünü `SITE_ORIGIN` olarak hem derlemede hem başlangıçta ayarla. Hesap ekranı ve API aynı kökte çalışmalı.
2. Supabase Auth içinde kayıt ve seçilen doğrulama yöntemlerini etkinleştir. Kod uzunluğunu 6 hane, süreyi en fazla 300 saniye ve tekrar gönderme aralığını en az 60 saniye ayarla. Kullanıcıların giriş kanalını değiştirmek ikinci bir hesap açabilir. Yaş beyanı bu web formunda kontrol edilir. Supabase API erişimini ayrıca sınırla.
3. **E-posta** için e-posta doğrulamasını aç. Magic Link ve Confirm signup şablonlarına altı haneli kod için `{{ .Token }}` ekle. `AUTH_EMAIL_ENABLED=1` değerini ayarla. [Varsayılan Supabase posta sunucusu](https://supabase.com/docs/guides/auth/auth-smtp) yalnızca proje ekibine düşük kotalı gönderim sağlar. Diğer alıcılar için Supabase tarafında özel SMTP gerekir. Uygulamanın destek SMTP ayarları ayrıdır.
4. **SMS** için [telefonla giriş](https://supabase.com/docs/guides/auth/phone-login) ayarlarında desteklenen bir sağlayıcı gerekir. Ayrı bir test projesinde sabit test numaraları ve gerçek gönderime izin vermeyen sağlayıcı ayarları kullan. Canlıya geçmeden test numaralarını kaldır. Gerçek SMS için önce ücret onayı al. Türkiye dışındaki hedefleri sağlayıcı tarafında da kapat, harcama ve hız sınırlarını belirle ve izleme kur. Sadece onaylı ortamda `AUTH_SMS_ENABLED=1` ayarla. Canlı web formu Türkiye cep numaralarını +90 biçimine dönüştürür.
5. `AUTH_MODE=supabase` ile en az bir giriş yöntemi açık olmalı. `npm run build` ve `npm start` sonrası durum `/api/auth/status` üzerinden kontrol edilebilir. Deneme moduna otomatik geçiş yapılmaz. Kayıt ve giriş `/auth/v1/otp` çağrısında `create_user` ile ayrılır. Giriş eksik hesap oluşturmaz. Doğrulama, Supabase tarafından doğrulanan iletişim bilgisini denetler.
6. Canlıya geçmeden önce proje düzeyinde kötüye kullanım korumasını tamamla. Bu sürüm CAPTCHA yanıtı iletmez. Supabase CAPTCHA açılacaksa önce formu ve sunucuyu sağlayıcının doğrulama sürecine bağla. Web formundaki sınırlar doğrudan sağlayıcıya yapılan istekleri kapsamaz. Gerçek gönderim, hesap silme destek kanalı ve veri aktarımı koşullarını doğrula. Hesap silme henüz otomatik değildir.

[Supabase Free](https://supabase.com/pricing) planındaki aylık aktif kullanıcı hakkı SMS gönderimi sağlamaz. Bu sürüm için canlı Supabase projesi veya mesaj sağlayıcısı ayarlanmadı.

### Google OAuth ve Resend

Google ile web girişi için [Supabase kılavuzunu](https://supabase.com/docs/guides/auth/social-login/auth-google) izle. Web uygulaması istemcisinin yetkili yönlendirme URI’si Supabase’deki Google sağlayıcı ekranında verilen `https://<proje>.supabase.co/auth/v1/callback` adresidir. Kimlik ve istemci sırrı yalnızca ilgili sağlayıcı ayarına girilir. Supabase Redirect URLs alanına tam olarak `<SITE_ORIGIN>/api/auth/callback` ekle. Önizleme adresini canlı ortamdan çıkar. Sunucuda `AUTH_MODE=supabase` ve `AUTH_GOOGLE_ENABLED=1` seç. Google tek başına çalışabilir. Canlı SMS ve e-posta ayrı ayrı açılır. Google için iOS istemcisi henüz yoktur.

Web sunucusu Google girişini aynı kaynaktan POST ile başlatır. Beş dakikalık tek kullanımlık bir HttpOnly ve SameSite=Lax çerezi tarayıcıyı sunucudaki PKCE akışıyla eşleştirir. Sağlayıcıdan dönen kod sunucuda doğrulanır. Giriş oturumu SameSite=Strict kullanır. OAuth sağlayıcısı ilk girişte yeni bir hesap oluşturabilir. Google istemci sırrını, erişim belirteçlerini ve doğrulama kodlarını uygulama paketlerine, kaynak dosyalarına veya günlüklere ekleme. Ağ geçidi günlüklerinde callback sorgu parametrelerini maskele.

[Resend SMTP](https://resend.com/docs/send-with-supabase-smtp) e-posta teslimatı içindir. Supabase’in özel SMTP ayarında doğrulanmış bir gönderen adresi, `smtp.resend.com`, port 465 ve kullanıcı adı `resend` kullan. Parola olarak yalnızca gönderim yetkili bir anahtarı Supabase paneline gir. Uygulamaya Resend anahtarı ekleme. OTP e-posta şablonları ve kod süresi ayrıca yapılandırılır. Türkiye SMS teslimatı için telefon sağlayıcısı gerekir.

### Diğer ayarlar

Varsayılan kurulumda satın alma, e-posta gönderimi ve harici model çağrısı yoktur. Ücret doğurabilecek hizmetler, alan adı ve geliştirici hesabı dahil olmak üzere kullanıcı onayı olmadan açılmamalıdır.

| Değişken | Kullanım |
| --- | --- |
| `SITE_ORIGIN` | Canlı alan adının son eğik çizgi içermeyen HTTPS kökü. Önizleme varlıkları gerçek dağıtıma taşınmadan yeniden derlenmeli. |
| `ALLOW_INDEX=1` | Yalnızca onaylı canlı HTTPS sitesini arama motorlarına açar. |
| `APPLE_ID` | Yayındaki uygulamanın sayısal kimliği. Ayarlanırsa App Store bağlantısı, iPhone yönlendirmesi, QR ve Smart App Banner üretilir. |
| `APP_IDENTIFIER` | Apple ekip kimliği ve bundle kimliği. İndirme yollarını apple-app-site-association belgesine ekler. iOS projesinde Associated Domains ayrıca ayarlanmalı. |
| `SUPPORT_ENABLED=1`, `SUPPORT_EMAIL` | HTTPS kökü ile birlikte derleme ve çalıştırmada kullanılmalı. Yalnızca doğrulanmış destek kutusuyla açılmalı. |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` | Yalnızca sunucuda, şifreli SMTP 465 için. Gizli değerler kaynak koduna veya statik çıktıya yazılmamalı. |

Node.js sunucusu yerine CDN kullanıldığında yalnızca temiz derleme çıktısı yayımlanmalı. URL'leri `dist/routes.json` eşlemesine göre düzenle ve `dist/_headers` içindeki başlıkları sağlayıcıya uygula. Destek ve hesap API’leri Node.js sunucusunu gerektirir. Üretime geçmeden fiyatları, abonelik koşullarını, veri sorumlusunu, saklama sürelerini, fotoğraf işleme ve izin akışını, KVKK metnini, isim ve marka uygunluğunu doğrula. Yasal içerik taslaktır.

## 6. Doğrulama

```sh
npm run check
WEBKIT=1 node tests/browser.mjs
WEBKIT=1 node tests/journal-browser.mjs
WEBKIT=1 node tests/coach-browser.mjs
WEBKIT=1 node tests/account-browser.mjs
WEBKIT=1 node tests/gym-browser.mjs
WEBKIT=1 node tests/profile-browser.mjs
```

Playwright için sistem Chromium’u veya Playwright Chromium ve son altı komut için WebKit gerekir. `CHROMIUM_PATH` ve `WEBKIT_PATH` ile kurulmuş tarayıcı yolu seçilebilir.

Sunucu ve birim testleri, OTP güvenlik kontrollerini ve taklit edilmiş Supabase HTTP yanıtlarını kapsar. Chromium ve WebKit üzerinde 37 sayfa, 320, 390, 768, 1024 ve 1440 piksel genişlikte kontrol edildi. Her iki dilde menü, SSS, destek taslağı, spor salonu ve ekipmansız antrenman, açık sayfada bağlantı kesintisi, öneri kabulü ve reddi, örnek fotoğraf karşılaştırması, tema ve sıfırlama akışları denendi. Günlükte parola, kilit, yedekten geri yükleme, CSV, cihazdan silme, iki sekme arasında değişiklik, ekipmansız kayıt ve çevrimdışı yeniden açma senaryoları da test edildi. Program hazırlama, arama, iki dilli hareket rehberi, hedef düzenleme ve onaylama, eski yedekten geçiş ve yeni hedeflerin aktarımı da denetlendi. Seçili görünümlerde axe erişilebilirlik denetimi çalıştırıldı.

Bunlar gerçek iPhone testi, WCAG sertifikası, bağımsız güvenlik denetimi veya üretim performans ölçümü değildir. Supabase üzerinde gerçek hesap açma, canlı SMS veya e-posta teslimatı ve gerçek App Store yönlendirmesi henüz sınanmadı.
