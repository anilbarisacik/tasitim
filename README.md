# Taşıtım V25.0

Taşıtına dair her şey tek platformda. Kullanıcı aracını alır, satar, değerletir, kredisini hesaplar, sigortalar; ardından aracını garajına kaydedip muayeneden yakıt tüketimine kadar her şeyi takip eder.

## V26.4: sıfır araç fiyatları

- `sifir.html`: 28 markanın 197 modeli için Aralık 2026 tavsiye edilen anahtar teslim başlangıç fiyatları ve nakit kampanyalı fiyatlar. Arama, marka, kasa, yakıt, fiyat sınırı, sıralama (en büyük kampanya dahil), kredi hesabı ve her marka için kaynak bağlantısı.
- Veri `assets/js/newcars.js` içinde; her ay yeni listelerle güncellenmeli (`T.NEWCARS_AT`, `T.NEWCARS`, `T.NEWCARS_SRC`).
- İkinci el ilan sayfalarında, model eşleşirse "Bu modelin sıfırı ₺X’den başlıyor" bilgisi.

## V26.3: araç pasaportu, başlangıç rehberi, bildirimler

- `pasaport.html`: araç günlüğünden tek bağlantılık geçmiş. Veri bağlantının içinde sıkıştırılmış taşınır (sunucu gerekmez). Plaka ve tutarları gösterme seçimi sahibinde. Açan kişi giriş yapmadan görür; sayfada "kendi aracını ekle" çağrısı var. WhatsApp, paylaş, kopyala, PDF.
- Garajda "Garajını tamamla" rehberi: 6 adım, ilerleme çubuğu, gizlenebilir.
- Hatırlatmalar bildirim izni verilirse sistem bildirimi olarak da gösterilir (site açıldığında).
- Garaj düğmeleri sadeleşti; taşan düğmeler düzeltildi.

## V26.2: araç günlüğü

- Garajda tek kayıt sistemi: yakıt, servis ve bakım, lastik, yıkama, muayene, parça, sigorta, otopark ve otoyol, vergi ve ceza. Her kayıtta yer (istasyon, servis, lastikçi), işlem, km, tutar ve not tutulur.
- "Yakınımdakileri göster" ile konumdaki istasyon, servis, lastikçi ve yıkamacılar OpenStreetMap'ten seçilir; daha önce gidilen yerler hatırlanır.
- Taşıtım üzerinden alınan randevular günlüğe kendiliğinden düşer. Eski yakıt ve gider kayıtları da günlükte görünür.
- "Gittiğim yerler": en çok gidilen istasyon, son servis, lastiklerin durumu ve saklandığı yer, her yer için gidiş sayısı ve toplam harcama.
- Günlük CSV olarak indirilebilir.

## V26.1: banka teklifleri

- Finansman sayfasında 14 bankanın (kamu, özel, katılım) taşıt kredisi karşılaştırması: kullanıcının bankadan aldığı aylık oranla taksit, toplam ödeme ve en uygun teklif; oranlar cihazda saklanır. Bağlantılar bankaların resmî sitelerine gider.
- Kredi sayfasına kampanyalar bölümü (Taşıtım kuponları ve puanlar).
- Banka anlaşması için hazır giriş: `T.OFFERS_URL` bir sunucu adresine ayarlanınca bankaların oran ve kampanyaları otomatik dolar (biçim `pages-svc1.js` içinde).
- Düzeltme: TCMB EVDS taşıt kredisi serisi TP.KTF12 (konut) yerine TP.KTF11 (taşıt).

## V26: 1000 ilan

- Katalog 1000 ilana tamamlandı: 55 fotoğraflı modelden sabit tohumlu üretici ile yıl, km, fiyat, şehir (40 il), satıcı ve hasar bilgisi değişen ilanlar (`photos-v25.js` sonu). Üretilen ilanlar `arac.html?id=` ile açılır.
- Kart ve ilan sayfalarındaki "Türkiye çekimi", "Temsili fotoğraf", "Örnek ilan", "Gerçek çekim" etiketleri kaldırıldı. Altbilgideki açıklama, SSS yanıtı ve fotoğraf lisans bilgileri korunur.
- Kiralama, karşılaştırma seçicisi, öneriler, Select ve arama aynı modeli tekrarlamaz.

## V25.4: canlıda gerçek veriyle düzeltmeler

- Otopark: katlı otoparklar doğru etiketleniyor; az boş yer kalan otoparklarda "Az yer" etiketi; belediye verisindeki Türkçe karaktersiz adlar düzeltildi.
- Kiralama: özet paneli ekrana sığar; toplam ve "Rezervasyonu tamamla" düğmesi kaydırırken hep görünür, karşılaştırma çubuğuyla çakışmaz.

## V25.2: canlı otopark verisi

- Otopark sayfasında İzmir Büyükşehir Belediyesi açık verisinden (openapi.izmir.bel.tr, CC BY 4.0) sensörlü otoparkların anlık boş yer sayısı, çalışma saatleri ve yol tarifi. Yanıt 2 dakika önbellekte tutulur; servis yanıt vermezse açıklama ve yeniden dene düğmesi çıkar.
- İSPARK ve EPDK şarj servisleri denendi; tarayıcıdan erişilemediği için bağlanmadı.

## V25.1: kiralama

- Günlük kiralama: şehir, tarih ve saat seçimi; sınıf ve otomatik vites süzgeci; katalogdan 40 araç; seçilen araç için ek hizmetler, genç sürücü ve tek yön ücreti, depozito ve anlık toplam; rezervasyon sonrası teslim kontrol listesi.
- Aylık ve uzun dönem kiralama: araç, süre (12–48 ay) ve yıllık kilometreye göre tahmini aylık ücret, şirketler için KDV hariç tutar, teklif isteği.
- Aracını kirala: garajdaki araç için müsait günler, tahmini aylık kazanç ve uygunluk kontrolü; sigorta ortağıyla açılacak hizmet için ön başvuru.

## V25.0 — Türkiye çekimleri, hızlı keşif ve yerel görsel paketi

- Katalog 36 araçtan **55 örnek araca** genişletildi. Önceki araç sayfaları korunmuştur.
- İstanbul'da çekilmiş, orijinal Türk plakaları fotoğraf üzerinde görünen **20** farklı araç görseli kullanıldı. Togg T10X için ayrıca Ankara çekimi kullanılmıştır; plaka türü doğrulanmadığından Türk plakalı filtreye dahil değildir.
- Örnek ilanlardaki yapay plaka bindirmeleri kaldırıldı. Kalan model fotoğrafları temsili fotoğraf olarak etiketlenmiştir.
- Tüm 55 araç görseli WebP biçiminde, kaynak sayfası, fotoğrafçı ve lisans bilgileriyle assets/img/cars/ ve assets/js/photos-v25.js içinde paketlenmiştir. Orijinal görüntü içeriği ve plakalar korunur; yalnızca yeniden boyutlandırma ve format dönüşümü yapılmıştır.
- Ana sayfada yeni Türk plakalı fotoğraf vitrini, marka/model ve şehir araması; ilanlarda “Türk plakalı fotoğraf” filtresi, aktif filtreyi tek tıkla kaldırma ve fotoğraftan detay sayfasına erişim.
- Araç detayında tam fotoğraf görüntüleyici, görünür kaynak atfı ve örnek ilan açıklaması.
- Yeni sürüm service worker paketi ve yerel fotoğraf önbelleği. Harici API'ler, döviz kurları ve haritalar için ağ erişimi gerekir.
- Katalog fiyatları, donanım ve kilometreler **örnek** verilerdir; fotoğraftaki gerçek araçlar için satış, hasar kaydı veya satıcı yetkisi doğrulanmış değildir. Gerçek satış ilanı için araç sahibinin kendi fotoğrafı ve bilgileri gerekir.

## V24.2: karşılaştırma

- Karşılaştırma sayfasından doğrudan araç seçilebilir, hazır karşılaştırmalar ve paylaşılabilir bağlantı (`?ids=`) eklendi.
- Tüm sayfalardaki düğmeler masaüstü ve telefonda tek tek tıklanarak test edildi.

## V24: daha kolay gezinme

- Ana sayfadaki ilan şeridinde hızlı süzgeçler: öne çıkanlar, SUV, elektrikli ve hibrit, 1,5 milyon ₺ altı, 2023 ve sonrası, Select.
- Markaya göre gezinme: 23 marka, ilan sayılarıyla.
- İlan listesi 12’şer ilan gösterir, “Daha fazla göster” ile devam eder.

## V23: 36 araç

- 27 yeni model eklendi (toplam 36): Megane, i20, C-HR, Duster, 2008, 3008, Corsa, Astra ST, Golf GTI, Polo GTI, T-Roc, Octavia Combi, Superb Combi, Civic, Tucson, Sportage, Qashqai, Focus ST, Kuga, C4, A3 Sedan, 320d, C 180, XC60, Tiggo 7 Pro Max, Seal U DM-i, Model 3.
- Her biri Wikimedia Commons’tan seçilmiş yüksek çözünürlüklü gerçek fotoğraf; 24’ünde plakanın köşeleri ölçülüp Türk plakası oturtuldu, siyah bayi plakalarında tutucu modu. Kuga, C4 ve XC60 fotoğraflarında ön plaka yok.
- Service worker: sayfalar artık önce ağdan geliyor, ziyaretçiler eski sürümü görmüyor.

## V22: iPhone 17 Pro Max, Türk plakaları, plaka alanı

- Telefon maketleri iPhone 17 Pro Max oranlarında (78,0 × 163,4 mm → 300 × 628 px): Deep Blue alüminyum çerçeve, Dynamic Island, yan tuşlar ve Camera Control, gerçek durum çubuğu simgeleri.
- 8 fotoğraftaki Alman/boş plakaların köşeleri ölçüldü; Türk plakası (TR mavi şerit) perspektif dönüşümüyle (matrix3d) birebir üstüne oturtuluyor. Plakalar ilanın şehrine göre: 06, 16, 35, 34, 07, 42. BMW fotoğrafında ön plaka yok.
- Plaka giriş alanı gerçek TR plakası görünümünde: yazarken otomatik boşluk, il kodundan il adı (81 il), geçerlilik onayı, hatalıda sarsılma.

## V21: gerçek fotoğraflarla canlı kontrol

- Site GitHub Pages’te yayında: https://anilbarisacik.github.io/tasitim/ (depo: anilbarisacik/tasitim, gh-pages dalı).
- Giriş fotoğrafının etiketi okunur beyaz karta taşındı; telefonda fotoğraf açıkta.
- Kayan telefon bölümünde telefon artık yerinde sabit kalıyor (V15’ten kalan bir kural bozmuştu).
- Yardım balonu oturum başına bir kez, 7 saniye görünür.
- Başlıklar dengeli bölünüyor.

## V20: hata ve erişilebilirlik taraması

- 44 sayfa × masaüstü/telefon × giriş yapılmış/yapılmamış: kırık bağlantı, konsol hatası, eksik etiket, taşma, "undefined/NaN" metni yok.
- axe-core (WCAG 2 A/AA) ile 44 sayfada ihlal kalmadı: düşük kontrastlı metinler koyulaştırıldı, form etiketleri otomatik bağlanıyor, harita işaretçilerine ad verildi.
- Hata: başlıktaki Bireysel/Kurumsal düğmesi `.seg` sınıfını paylaştığı için 6 sayfadaki seçim düğmeleri telefonda gizleniyordu; `.nseg` ile ayrıldı.

## V19: fotoğraf mozaiği

- Ana sayfada "Haftanın seçkileri": büyük Range Rover Sport vitrini (yazı solda, fotoğraf sağda, araç kesilmeden) ve altında üç ilan kartı.
- İlan kartlarında cam efektli rozetler, üzerine gelince yumuşak gölge ve fotoğraf yakınlaşması, daha belirgin fiyat.

## V18: boşluk düzeni

- Tüm sayfalarda tek boşluk ritmi; aynı zemindeki ardışık bölümlerde çift boşluk kaldırıldı.
- Kayan telefon bölümündeki 440 px’lik boşluklar giderildi; içerik ile alt bilgi arası kısaldı.
- Masaüstü, tablet ve telefonda 130/90 px’ten büyük boş alan kalmadığı otomatik ölçümle doğrulandı.

## V17: iç sayfalar

- İlan listesi: sade başlık, hızlı filtre etiketleri, yapışkan filtre sütunu, telefonda açılır filtre.
- İlan detayı: temel bilgi şeridi, iki sütunlu özellik listesi, toparlanmış işlem düğmeleri.
- Hizmet sayfalarının başlığı sadeleşti; köşe kırpması nedeniyle kesilen ilk harfler düzeltildi.
- Ana sayfada tek açılış hareketi (hareket azaltma tercihine uyar).

## V16: gerçek fotoğraflar

- Arka planı kesilmiş siluetler kaldırıldı; tüm araçlar Wikimedia Commons fotoğraflarıyla, kendi arka planlarıyla görünür (`T.useCutouts = false`).
- Her fotoğrafın kadrajı 16:10 ilan kartı, telefon ekranı ve tanıtım kartları için tek tek ayarlandı.
- Ana sayfada Togg T10X fotoğrafı ve üstüne binen uygulama ekranı.

## V15: renk katmanı

- Kahraman alanında renkli halka, mavi ana düğmeler, renkli telefon ekranları.
- Adım adım rengi değişen telefon arka planı, renkli hizmet kartları ve kaynak etiketleri.
- Lacivert-mor kurumsal bölüm, degrade kapanış kartı, renk tonlu ilan kartları.

## V14: sade, ürün odaklı tasarım

- Beyaz zemin, siyah düğmeler, Figtree yazı tipi; anahtar sözcüklerde pastel vurgu.
- İki katlı menü: Bireysel / Kurumsal seçimi ve açılır hizmet menüleri.
- Ana sayfa:
  - Telefon maketiyle uygulamanın gerçek ekranları (garaj, yakıt, servis, satış).
  - Kayarken ekranı değişen telefon bölümü.
  - Canlı kur şeridi ve pastel kupon kartları (gerçek kupon kodları).
  - Filo özeti, tek satırlık güven notu ve sade alt bilgi.
- Telefonda alt menü sadeleştirildi.

## V13: ferah pazar yeri tasarımı

- Beyaz, ferah bir düzen: Inter Tight yazı tipi, gölge yerine ince çizgiler.
- Ana sayfa yeniden kuruldu:
  - Üç sahneli vitrin: kaydırılabilir, oklu, kendi kendine ilerliyor, hareket azaltma tercihine uyuyor.
  - Vitrine binen arama paneli: Araç al, Araç sat, Değerleme ve Servis sekmeleri.
  - Sekmeli ilan şeridi, marka şeridi ve üç tanıtım kartı.
  - Canlı kredi hesaplayıcı (finansman sayfasına değerleri taşır).
  - Taşıtım Puan kampanya alanı ve hizmetler.
  - Kategorili sıkça sorulan sorular, rehberler ve bülten.
- Sitenin üst kısmı sadeleştirildi: düz menü, "Randevu sorgula", Giriş ve Kayıt ol.
- Sitenin alt kısmı açık renk oldu; uygulama yükleme düğmeleri ve sağ altta yardım düğmesi eklendi.
- İlan kartları: şehir etiketi, "marka + ince model" başlığı ve sade bilgi satırı.

## Çalıştırma

- **Hızlı:** `index.html` dosyasını tarayıcıda açın.
- **Önerilen:** Siteyi bir web sunucusundan açın. "Konumumu kullan", uygulama olarak yükleme (PWA) ve çevrimdışı çalışma yalnızca `https` ya da `localhost` üzerinde çalışır.
  ```bash
  cd tasitim
  python3 -m http.server 8080   # → http://localhost:8080
  ```
- **Yayın:** Klasörü olduğu gibi Netlify, Vercel, GitHub Pages, Cloudflare Pages veya herhangi bir statik sunucuya yükleyin. Derleme adımı yoktur.

## Bağlı açık API'ler (anahtarsız)

| Servis | Nerede |
|---|---|
| Wikimedia Commons | Katalogdaki 9 aracın fotoğrafları elle seçildi (Alexander Migl, Alexander-93, Vauxford, Tokumeigakarinoaoshima; CC BY-SA / CC0), her birine ayrı kırpma ve ortak renk ayarı uygulandı. Kullanıcı ilanlarında model fotoğrafı Wikipedia'dan bulunur. |
| OpenStreetMap Overpass | Şarj istasyonu, akaryakıt, servis, lastikçi, yedek parça, yıkama, otopark, kiralama ofisi ve TÜVTÜRK istasyonları |
| OSM harita karoları ve Leaflet | Tüm haritalar |
| Nominatim | Adres arama ve konumdan adres bulma |
| NHTSA vPIC | Şasi (VIN) çözümleme, marka ve model önerileri |
| NHTSA Recalls / Complaints / NCAP | Geri çağırma kayıtları, kronik arıza şikâyetleri, çarpışma testi yıldızları |
| EPA FuelEconomy.gov | Resmî tüketim, menzil ve CO₂ değerleri |
| Truncgil Finans → Frankfurter (ECB) | Canlı döviz ve gram altın (biri yanıt vermezse diğerine geçer) |
| TCMB EVDS *(isteğe bağlı)* | Taşıt kredisi faizi. Anahtar *Hesabım › Ayarlar* bölümünden girilir |
| TürkiyeAPI | 81 il, ilçeler ve koordinatlar |
| Nager.Date | Türkiye resmî tatilleri (bu günlerde randevu verilmez) |
| Open-Meteo | Hava durumu ve "yıkama için en uygun gün" önerisi |
| OSRM | Şehirler arası gerçek sürüş mesafesi ve süresi |

API yanıtları önbelleğe alınır. Bir servis yanıt vermezse sayfa çökmez; kullanıcıya açık bir mesaj gösterilir.

## Eski stüdyo görselleri (V25’te devre dışı)

Katalogdaki 9 aracın arka planı, seçilen Wikimedia Commons fotoğraflarından yapay zekâ ile temizlendi. Her aracın vektör silüeti `assets/js/cutouts.js` dosyasında saklanıyor. Site, fotoğrafı Commons'tan çekip bu silüete göre kesiyor ve aracı renkli bir stüdyo zemininde gölgesiyle gösteriyor. Fotoğrafçı ve lisans bilgisi korunuyor.

## Kendi sunucunuzu bağlama

Tüm kullanıcı verileri `assets/js/api.js` içindeki tek bir katmandan geçer. Bu veriler: hesap, ilan, randevu, garaj, yakıt günlüğü, gider, sipariş, teklif, mesaj, puan ve kupon kayıtlarıdır.

```js
T.API.config.baseUrl = 'https://api.sirketiniz.com';
T.API.config.token   = '<JWT>';
```

Bu ayar yapıldığında aynı çağrılar REST uç noktalarına gider:
- `GET /{koleksiyon}`
- `POST /{koleksiyon}`
- `PATCH /{koleksiyon}/{id}`
- `DELETE /{koleksiyon}/{id}`

Ayar yapılmazsa veriler kullanıcının tarayıcısında (`localStorage`) tutulur.

## Dosya yapısı

```
index.html, araclar.html, arac-*.html …   90 sayfa
assets/css/site.css                        tek tasarım sistemi (açık ve koyu tema)
assets/js/data.js                          hizmetler, katalog, rehberler, parçalar
assets/js/api.js                           veri katmanı + tüm harici API'ler
assets/js/core.js                          başlık, menü, arama (Ctrl K), bildirim, hesap, kupon/puan
assets/js/pages-*.js                       sayfa modülleri
manifest.webmanifest, sw.js                PWA ve çevrimdışı önbellek
```

## Bilinçli sınırlar

- **Katalog:** Katalogdaki 55 ilan örnektir; fotoğraflar gerçek satılık ilanlara ait değildir. Kullanıcının eklediği kayıtlar varsayılan olarak yalnızca kendi tarayıcısında saklanır.
- **Değerleme:** Model tabanlı bir tahmindir. Canlı ilan piyasası verisiyle beslenmez; Türkiye'de bunun için açık bir API yoktur.
- **Türkiye'ye özel kayıtlar:** TRAMER, e-Devlet ve TÜVTÜRK açık API sunmaz. İlgili sayfalarda resmî kanallara bağlantı verilir.
- **Yakıt fiyatları ve indirimleri:** Akaryakıt pompa fiyatları için açık bir API yoktur, kullanıcı fiyatı kendisi girer. Yakıt indirimleri bir akaryakıt markasıyla anlaşma gerektirir; kampanya altyapısı (`campaigns`) hazırdır.
- **Ödeme:** Hiçbir yerde kart bilgisi alınmaz.

## V26.5
- Ana sayfada "Kaldığın yerden devam et": son bakılan ilanlar, son aramalar ve 45 gün içindeki muayene/sigorta/kasko/bakım tarihleri.
- Arama paleti (/ veya Ctrl+K) boşken son aramalar, son bakılanlar ve hızlı işlemler.
- garaj.html?kayit=1 araç günlüğü formunu doğrudan açar.

## V26.6
- İlan kataloğu 10.253 ilana çıktı (sabit tohumlu üretim).
- Hasarlı araçlar: 943 ilan, 6 hasar türü (hasarlı, ağır hasar kayıtlı, dolu, motor/mekanik, sel, yanık), yürür durumu, hasar açıklaması, hasarsız benzerine göre fark.
- hasarli.html sayfası, ilan listesinde 'Hasar durumu' süzgeci, ilan detayında hasar kartı, ilan verirken hasar durumu.

## V26.7
- İlan sayfasında fiyat analizi: aynı model, ±1 yıl hasarsız ilanların ortancası, aralık çubuğu ve benzer ilan bağlantısı.
- Ortancanın %8+ altındaki ilanlara "İyi fiyat" etiketi.
- Önerilen sıralamada aynı fotoğraf 20 ilan içinde tekrar etmez.

## V26.7.1
- Fotoğrafların altındaki yazar/lisans satırı, fare üstü ipucu ve ana sayfadaki kaynak notu kaldırıldı; lisanslar Veri kaynakları sayfasında.
- Alt bilgi ve SSS: "Katalog ilanları tanıtım amaçlıdır."

## V26.8
- İlanlar Türkiye pazar payına göre dağıtıldı (Renault 1.139, Fiat 1.064 … Chevrolet 38).
- Sayısal ilan numarası (10 haneli).
- Kur servisi yanıt vermezse son bilinen kurlar, yoksa şerit gizlenir.
- Marka kutularında Mercedes kısaltması ve binlik ayraç.

## V26.8.1
- Kur servisleri yanıt vermezse son 7 gündeki kurlar gösterilir (tüm sayfalar).
- Telefonda banka listesi kompakt; oran kutusu "örn. 3,49".
- Hasarlı araçlarda varsayılan "Önerilen" sıralama: hasar türleri karışık.
