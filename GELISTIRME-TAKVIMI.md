# Ascra geliştirme takvimi

**Sürüm 0.5 · Web önizlemesi ve iPhone deneme sürümü**

Kayıt denemesi, ilk hafta planı, antrenman günlüğü ve günlük kalori tahmini iPhone tarayıcısında denemeye açık. Profil ve ölçümler cihazda kalır. Üç günlük hedef ürün onayı. TestFlight için Apple üyeliği ve imzalı derleme gerekiyor.

## Önce bunları dene

1. **Kayıt ol** ekranında yaş onayını ver. **Google ile devam et** seçeneğini kullanıp izin verilen test hesabını seç. İlk onay Supabase’de hesap oluşturabilir. Kodla giriş ayrı demo modunda örnek numarayla denenebilir. Gerçek SMS gönderilmez.
2. **Profilim** bölümünde örnek yaş, boy, kilo ve cinsiyet bilgisi gir veya alanları boş geç. Kalori tahmini için bir hedef ve günlük hareket düzeyi seçip tahmini aç.
3. **Planı uygula** adımından önce ev veya salon, deneyim, haftalık günler ve seans süresini değiştir. Takvimde antrenman gününe dokunup hareketleri incele.
4. **Planını bu cihazda sakla** ile parola seç. Günlüğü yeniden açtığında kurulum tekrarlanmaz. Şifreli yedek al. Kalıcı kayıt seçmezsen sayfayı yenilemek geçici verileri siler.
5. **Ayarlar → Profilim ve hedeflerim** ile hedefini değiştir. **Gelişim → Ölçüm** ile yeni bir kayıt ekle. Son geçerli kiloya göre kalori aralığını kontrol et.
6. **Ayarlar → Aletlerim** ile salondaki farklı bir aleti ve ayar notunu ekle. Rehberde yalnızca hareket adlarını veya sağ üstten tüm arayüzü ENG yap. Set kaydının korunduğunu kontrol et.

## 72 saatlik çalışma planı

Süreler bu sürümden sonraki tahmini çalışma aralıklarıdır. Aşamalar, karşılarındaki kontrol tamamlandığında kapanır. Beklenen dış onay süreleri bu aralıklara dahil değildir.

| Zaman | Sorumlu | Yapılacak iş | Kabul koşulu |
| --- | --- | --- | --- |
| İlk gün · 0–24 saat | Ürün, tasarım ve web | Kayıt, ilk kurulum, kalori açıklaması ve plan akışında kullanıcı geri bildirimini uygula. Küçük ekran ve büyük yazı kontrolü yap. | İlk kullanıcı yardım almadan planı görebiliyor. Geri gittiğinde değerler ve dil değişiminde kayıtlı setler korunuyor. |
| İkinci gün · 24–48 saat | iOS, sunucu ve güvenlik | Çevrimdışı günlük, yeniden açma, yedek ve iOS bildirimlerini sınamayı genişlet. Supabase test kanalı varsa geçersiz, süresi dolan ve tekrar kullanılan kodu test et. | Veri kaybı yok. Kayıt silme ve yedekten dönme başarılı. Gerçek sağlayıcıyla denenemeyen kanallar kapalı kalıyor. |
| Üçüncü gün · 48–72 saat | Test ve sürüm sorumlusu | Kritik hataları gider, Türkçe ve İngilizce akışları yeniden çalıştır. Web adresi, görseller, kaynak ve Xcode test sonucunu birlikte değerlendir. | Kayıt denemesi → şifreli kayıt → antrenman → gelişim çalışıyor. Kritik hata varsa dağıtım erteleniyor. |
| Ürün onayından sonra | Hesap sahibi ve iOS | Ürün onayıyla Apple üyeliği, App Store Connect uygulama kaydı, imzalama ve gerçek cihaz testi. Sonra iç TestFlight grubu. | İmzalı sürüm kurulup gerçek iPhone’da giriş, kilit, veri saklama ve bildirim testi geçiyor. Dış beta gerekiyorsa Apple incelemesi tamamlanıyor. |

## PRD kapsamı

Durumlar her satırdaki uçtan uca kabul koşuluna göre verilmiştir. Örneğin çalışan bir takvim, tüm haftalık koçluk özelliğinin tamamlandığı anlamına gelmez.

| İş | Durum | Bugün çalışan | Kalan ve doğrulama |
| --- | --- | --- | --- |
| F1 · İlk kurulum | Kısmi | Kayıt sonrası beş adım, isteğe bağlı profil, amaç, deneyim, süre, gün ve yer seçimi. İlk haftayı onaylama ve Ayarlar’dan güncelleme. | Ölçü birimi seçimi ve farklı cihazda hesapla geri getirme. Profil sorularını gerçek kullanıcılarla sadeleştirme. |
| F2 · Haftalık plan | Kısmi | 3–6 gün, 3/5/6 hareket, başlangıçta 2 veya deneyimli kullanıcıya 3 set, ev ve salon şablonları. 122 hazır hareket, özel alet ekleme ve düzenleme. | Özel alet envanterine göre otomatik alternatif üretme. İlk 24 harekette iki poz, diğerlerinde ekipman çizimi var. Teknik içerik uzman kontrolü bekliyor. |
| F3 · Antrenman kaydı | Kısmi | Ağırlık, tekrar, süre, mesafe, önceki setler, sayaç, çevrimdışı günlük, şifreli yedek ve CSV. | Cihazlar arası eşitleme, çakışma çözümü ve ortak bir setin en fazla üç dokunuşla kaydedildiğini fiziksel cihazda ölçme. |
| F4 · İlerleme | Kısmi | Geçmiş setlerden sınırlı, açıklamalı öneri. Onaylama, düşürme veya atlama. Kişisel rekorlar ve onaylı hafif hafta. | Zorlanma puanı, hareket bazlı daha geniş öneri kapsamı ve uzman değerlendirmesi. Canlı yapay zekâ kullanılmıyor. |
| F5 · Fotoğraf takibi | Demo | Örnek görselde yan yana ve kaydırmalı karşılaştırma. | Kamera izni, poz ve ışık rehberi, isteğe bağlı şifreli saklama, tek dokunuşla silme ve 14 günlük hatırlatma. |
| F6 · Haftalık değerlendirme | Kısmi | Altı haftalık grafik, kas grubu başına setler ve geçen haftayla karşılaştırma. Daha hafif yedi gün için kabul, reddetme ve geri alma. | Otomatik pazar özeti ve daha kapsamlı program güncelleme. Fotoğraf değişimleri yalnızca izin varsa. |
| F7 · Vücut bilgileri | Kısmi | Kilo, bel, göğüs, kalça ölçümleri, tarihçe, düzeltme, silme ve ilk ölçüme göre fark. | HealthKit okuma/yazma izinleri, mükerrer ölçüm engeli ve gerçek cihazda izin iptali. |
| F8 · Hatırlatıcılar | Kısmi | iOS’ta günlük yerel antrenman bildirimi kurma ve kapatma kodu. | Gerçek cihazda izin, sessiz saatler, seçilen günler, saat dilimi ve ölçüm bildirimleri. |
| F9 · Hesap ve güvenlik | Kısmi | Web’de Google test modunda etkin. Supabase’den Google’a yönlendirme doğrulandı. +90 SMS ve e-posta kodu demo modunda. iOS’ta isteğe bağlı Supabase istemcisi ve Keychain kodu. Yerel profil, TR/ENG, şifreli kayıt ve günlük silme. | Test hesabıyla Google onayı ve uygulamaya dönüş, canlı kod teslimatı, iOS Google ve Apple girişi, hesap birleştirme, kötüye kullanım önlemleri, uygulamadan sunucu hesabını silme. |
| F10 · Abonelik | Bekliyor | Web’de plan karşılaştırması. Ödeme yapılmıyor. | Ürün ve ücret onayı sonrası StoreKit 2, satın almayı geri yükleme, deneme süresi ve iptal testi. |
| F11 · Yardım | Kısmi | Dil başına 24 soru, destek taslağı, uygulama içi yardım. | Destek kutusu, teslimat kontrolü, gizlilik metinleri, KVKK incelemesi ve canlı bağlantılar. |
| Ek · Kalori tahmini | Önizlemede | İsteğe bağlı koruma ve hedef aralığı, formül açıklaması ve yeni kilo ile güncelleme. | Diyetisyen incelemesi ve farklı kullanıcı profilleriyle doğrulama. Öğün kaydı, barkod ve besin veritabanı kapsam dışı kalan ayrı işler. |

## Rakiplerden çıkan ürün kararları

Karşılaştırma herkese açık ürün sayfaları, yardım belgeleri ve mağaza açıklamalarına dayanır. Ücretli hesapla uygulama içi kullanım testi yapılmadı. Form AI ve Physiq AI için PRD’deki ABD mağaza bağlantıları sonuç vermedi. Bu iki ürünün özellikleri doğrulanmış kabul edilmedi.

| Kaynak | Gözlenen özellik | Ascra’da karşılığı ve sıradaki iş |
| --- | --- | --- |
| [Fitbod ilk kurulum](https://help.fitbod.me/hc/en-us/articles/30721771750039-Getting-Started-with-Fitbod-A-New-User-s-Guide) ve [seans süresi](https://help.fitbod.me/hc/en-us/articles/43488199311767-How-long-are-Fitbod-workouts-and-can-I-make-them-shorter) | Hedef, deneyim, ekipman ve süreye göre plan | Seçilen süre hareket sayısını değiştiriyor. Sırada farklı salon profilleri ve hazır alternatifler var. |
| [Hevy](https://www.hevyapp.com/features/) | Ölçümler, rekor bildirimi, notlar ve kas bazlı grafikler | Ölçüm geçmişi, alet notu ve antrenman sonunda rekorlar var. Kas grubu başına haftalık setler ve hareket dökümü eklendi. |
| [JEFIT](https://www.jefit.com/) | Tamamlanan setlere göre haftalık yük ve program değişikliği | Haftalık karşılaştırma ve onaylı hareket hedefleri var. Hafif hafta uygulanabiliyor. Kaçırılan günü taşıma bekliyor. |
| [Strong](https://www.strong.app/) | Özel hareket, dinlenme sayacı, CSV, süperset ve zorlanma puanı | İlk üçü çalışıyor. Süperset eşleme ve algılanan zorluk kaydı planlanıyor. |
| [HyperBody](https://play.google.com/store/apps/details?id=com.hyperbody.app) | Gün ve süre seçimi, ilerleme blokları, fotoğraf karşılaştırma | Gün ve seanslar kişiselleşiyor. İzinli fotoğraf akışı ve antrenman geçmişini içe aktarma bekliyor. |
| [Forma](https://apps.apple.com/us/app/forma-body-analysis/id6744433944) ve [Sculptd AI](https://apps.apple.com/us/app/sculptd-ai/id6744310272) | Görsel analiz ve kişisel program | Plan fotoğrafsız oluşturulabiliyor. İleride vücut puanı vermeden, kullanıcının seçtiği fotoğraflarla değişim gösterilecek. |

## Beta sonrası geliştirme sırası

İki geliştirici ve düzenli tasarım, test ve uzman desteği varsayımıyla kalan üretim işleri için yaklaşık **8–12 haftalık** bir ilk tahmin veriyorum. Mevcut ekip kapasitesi, dış erişimler ve saha testleri doğrulanınca yeniden tahmin edilmeli. Apple’ın bekleme süresi ve kapsamlı bir görsel yapay zekâ modelinin eğitimi bu tahmine dahil değil.

| Dönem | İş | Kabul koşulu |
| --- | --- | --- |
| 1–2. hafta | Hesap yaşam döngüsü, silme, giriş sağlayıcıları, güvenli eşitleme | İki kullanıcı birbirinin kayıtlarına erişemiyor. Çevrimdışı değişiklikler kayıpsız geri geliyor. Silme doğrulanıyor. |
| 3–4. hafta | Plan uyarlama, egzersiz alternatifleri, hafif hafta uzman doğrulaması, ölçü birimleri, süperset ve zorlanma puanı | Değişiklik gerekçesi anlaşılır. Kullanıcı reddedebiliyor ve eski setler değişmiyor. |
| 5–6. hafta | İzinli fotoğraf karşılaştırma, HealthKit ve bildirimler | İzin vermeyen kullanıcı günlük ve planı kullanabiliyor. Fotoğraf silinebiliyor. Sağlık kayıtları çift yazılmıyor. |
| 7–8. hafta | StoreKit, destek, içerik, uzman incelemesi, güvenlik ve erişilebilirlik | Satın alma geri yüklenebiliyor. İptal, veri silme ve tedbirler test edilmiş. Gerçek cihaz test raporu var. |
| 9–12. hafta | Gerekirse pilot düzeltmeleri ve mağaza hazırlığı | Beta verisiyle sürüm kararı. PRD’nin önerdiği 50–100 test kullanıcısı, en az %99,5 çökmeyen oturum ve %70 ilk kurulum tamamlama hedefi ölçülmüş olmalı. Bunlar henüz gerçekleşmiş sonuçlar değil. |

## Ücret, dağıtım ve güvenlik

**Doğrulama** · 32 birim ve sunucu testi geçti. Chromium ve WebKit’te 37 sayfa 320, 390, 768, 1024 ve 1440 piksel genişliklerinde kontrol edildi. Kayıt, profil, kalori, ölçüm silme, özel alet, şifreli yedek ve çevrimdışı açılış senaryoları geçti. Üretim bağımlılıkları için npm audit bilinen güvenlik açığı bildirmedi. Bu kontroller gerçek iPhone testi ve bağımsız güvenlik incelemesi yerine geçmez.


- Apple Developer Program üyeliği ürün onayından sonra değerlendirilecek. [Apple kayıt bilgisi](https://developer.apple.com/programs/enroll/) yıllık 99 ABD doları veya mevcutsa yerel fiyatı belirtir. Üyelik alınmadı, imzalama ya da TestFlight yüklemesi yapılmadı.
- Supabase’in [telefonla giriş](https://supabase.com/docs/guides/auth/phone-login) hizmeti için ayrıca SMS sağlayıcısı gerekir. SMS birim bedeli, SMTP, barındırma, depolama veya yapay zekâ maliyeti doğacaksa önce fiyat ve harcama sınırı onaylanmalı.
- Hedef kalori aralığı bir başlangıç tahminidir. Uygulama [Mifflin–St Jeor denklemini](https://pubmed.ncbi.nlm.nih.gov/2305711/) ve seçilen toplam aktivite düzeyini kullanır. [NIDDK](https://www.niddk.nih.gov/bwp) hareket düzeyini ve kullanım sınırlarını açıklar. Hedef yüzdeleri Ascra’nın önizleme varsayımlarıdır.
- Yerel günlük şifrelenebilir. Sunucudaki hesabın silinmesi, cihazdaki günlüğün silinmesi ve indirilen yedeklerin silinmesi farklı işlemlerdir. Uygulamanın güvenlik denetimi ve hukuki onayı tamamlanmadı.
- [Kaynak kodu](https://github.com/utkutarhann/ascra) ve [iPhone derleme geçmişi](https://github.com/utkutarhann/ascra/actions/workflows/iphone.yml) üzerinden teknik durumu kontrol edebilirsin.
