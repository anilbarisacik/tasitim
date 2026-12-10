/* Taşıtım — statik içerik ve katalog verileri */
'use strict';
window.T = window.T || {};

T.ICONS = {
  car:'<path d="M5 17h14M5 17a2 2 0 1 1-4 0v-5l2.5-6h17L23 12v5a2 2 0 1 1-4 0"/><path d="M3 12h18M7 14.5h2M15 14.5h2"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 10-12h-7z"/>',
  shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  umbrella:'<path d="M22 12a10 10 0 0 0-20 0z"/><path d="M12 12v7a2 2 0 0 0 4 0M12 2v1"/>',
  coins:'<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7M3 12v5c0 1.7 2.7 3 6 3 1.2 0 2.3-.2 3.2-.5"/><circle cx="17.5" cy="16.5" r="4.5"/>',
  wrench:'<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 6.3-6.3a4 4 0 0 1-5-5L13 5l-2-2-1 1 2 2z" transform="scale(.95) translate(.6 .4)"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  truck:'<path d="M1 4h14v12H1zM15 8h4l3 4v4h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  gavel:'<path d="m14 13-7.5 7.5a2.1 2.1 0 0 1-3-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>',
  doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8M8 9h2"/>',
  garage:'<path d="M3 21V8l9-5 9 5v13"/><path d="M7 21v-9h10v9M7 15h10M7 18h10"/>',
  spark:'<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 3v4M17 5h4"/>',
  tag:'<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>',
  chart:'<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  checkc:'<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  right:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  left:'<path d="M19 12H5M11 18l-6-6 6-6"/>',
  info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  pin:'<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  locate:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>',
  clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  trash:'<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  edit:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  cloud:'<path d="M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
  rain:'<path d="M16 13V21M8 13v8M12 15v8"/><path d="M20 16.6A5 5 0 0 0 18 7h-1.3A8 8 0 1 0 4 15.3"/>',
  drop:'<path d="M12 2.7s-7 7.3-7 12.3a7 7 0 0 0 14 0c0-5-7-12.3-7-12.3z"/>',
  fuel:'<path d="M3 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M2 22h14M15 10h2a2 2 0 0 1 2 2v4a2 2 0 0 0 4 0V8l-3-3M6 7h6"/>',
  park:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  wash:'<path d="M7 16.3c2.2 0 4-1.8 4-4 0-1.3-.6-2.4-1.9-3.4S7 6.3 7 5.1c-.3 1.4-1.1 2.8-2.2 3.7S3 11 3 12.3c0 2.2 1.8 4 4 4zM12.6 6.4A9.5 9.5 0 0 0 14 2a12 12 0 0 1 4.6 7.7 6 6 0 1 1-10.3 5.9"/>',
  users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  news:'<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
  key:'<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  repeat:'<path d="m17 1 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  wallet:'<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
  store:'<path d="M3 9 4.5 3h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  cart:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  route:'<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/>',
  ig:'<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  yt:'<path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.8 4 12 4 12 4s-6.8 0-8.5.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 5.6 2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.5a2.8 2.8 0 0 0 2-2 29 29 0 0 0 .5-5.5 29 29 0 0 0-.5-5.6z"/><path d="m10 15 5-3-5-3z"/>',
  li:'<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
  xsocial:'<path d="M4 4l16 16M20 4 4 20"/>',
  star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  speed:'<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
  copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
  filter:'<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
  apple:'<path fill="currentColor" stroke="none" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9s-2-.9-3.4-.9c-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.3 3-2.5.9-1.4 1.3-2.8 1.4-2.8-.1-.1-2.4-1-2.4-4.2zM13.9 4.9c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"/>',
  play:'<path fill="currentColor" stroke="none" d="M4 2.5v19c0 .8.9 1.3 1.6.9l16-9.5c.7-.4.7-1.4 0-1.8L5.6 1.6C4.9 1.2 4 1.7 4 2.5z"/>'
};

T.GROUP_TINT = {'al-sat':'var(--brand-soft)',finans:'var(--mint-soft)',bakim:'var(--coral-soft)',mobilite:'var(--sky-soft)',kurumsal:'var(--violet-soft)'};
T.GROUPS = [
  ['al-sat','Al & Sat'],['finans','Finans & Güvence'],['bakim','Bakım & Yol'],['mobilite','Mobilite'],['kurumsal','Kurumsal & Topluluk']
];

/* slug, ad, kısa açıklama, ikon, renk, grup, uzun açıklama */
T.SERVICES = [
  ['araclar','İkinci El Araçlar','Doğrulanmış ilan havuzu','car','#2B3CFF','al-sat','Filtrele, karşılaştır, favorile ve ilan sahibine tek tıkla ulaş.'],
  ['arac-sat','Hızlı Satış','Aracını dakikalar içinde ilana çıkar','tag','#2B3CFF','al-sat','4 adımda ilanını oluştur; değerleme motoru sana fiyat aralığı önersin.'],
  ['degerleme','Araç Değerleme','Aracının piyasa değerini öğren','chart','#2B3CFF','al-sat','Model yılı, kilometre, hasar ve donanıma göre tahmini değer aralığı.'],
  ['acik-artirma','Açık Artırma','Özel araçlara teklif ver','gavel','#2B3CFF','al-sat','Canlı sayaçlı lotlar, teklif geçmişi ve otomatik artış adımları.'],
  ['select','Taşıtım Select','150 nokta kontrollü araçlar','shield','#2B3CFF','al-sat','Ekspertizden geçmiş, garantili ve iade hakkı tanınan seçkin araçlar.'],
  ['akilli-oneriler','Akıllı Öneriler','Sana en uygun aracı bulalım','spark','#2B3CFF','al-sat','Kullanım alışkanlıklarına göre puanlanan kişisel araç önerileri.'],
  ['arac-gecmisi','Araç Geçmişi','Şasi numarasıyla sorgula','doc','#2B3CFF','al-sat','VIN çözümleme ile üretici, model, motor ve üretim bilgileri.'],
  ['finansman','Finansman','Taşıt kredisini hesapla','coins','#10B981','finans','KKDF/BSMV dahil taksit, ödeme planı ve döviz kuru dönüşümü.'],
  ['sigorta','Sigorta','Trafik ve kasko teklifi al','umbrella','#10B981','finans','Aracına ve profiline göre karşılaştırmalı teklif hesaplama.'],
  ['ekspertiz','Ekspertiz','Detaylı araç kontrolü','shield','#10B981','finans','Paket seç, şube ve saat belirle; randevun hesabına düşsün.'],
  ['cuzdan','Cüzdan','Araç harcamalarını yönet','wallet','#10B981','finans','Yakıt, bakım, vergi ve sigorta giderlerini kategorilere göre izle.'],
  ['servis','Servis Randevusu','Bakım ve onarım randevusu','wrench','#FF5A4E','bakim','Yakındaki servisleri haritada gör, işlem ve saat seçerek randevu al.'],
  ['yedek-parca','Yedek Parça','Orijinal ve muadil parçalar','gear','#FF5A4E','bakim','Aracına uyumlu parçaları bul, sepete ekle, siparişini takip et.'],
  ['yol-yardim','Yol Yardım','7/24 çekici ve yol desteği','truck','#FF5A4E','bakim','Konumunu paylaş, ihtiyacını seç; talebinin durumunu canlı izle.'],
  ['yikama','Araç Yıkama','Yıkama ve detaylı temizlik','wash','#FF5A4E','bakim','Hava tahminine göre en uygun günü seç, paketini rezerve et.'],
  ['garaj','Dijital Garaj','Tüm araçların tek yerde','garage','#FF5A4E','bakim','Muayene, sigorta ve bakım tarihlerini takip et; hatırlatma al.'],
  ['kiralama','Araç Kiralama','Günlük ve haftalık kiralama','key','#0EA5E9','mobilite','Sınıf, tarih ve ek hizmet seç; toplam ücreti anında gör.'],
  ['abonelik','Araç Aboneliği','Esnek aylık kullanım','repeat','#0EA5E9','mobilite','Sigorta, bakım ve vergi dahil tek aylık ödeme ile araç kullan.'],
  ['sarj','Şarj İstasyonları','Yakındaki şarj noktaları','bolt','#0EA5E9','mobilite','OpenStreetMap verisiyle gerçek şarj istasyonları ve şarj maliyeti.'],
  ['otopark','Otopark','Park yeri bul','park','#0EA5E9','mobilite','Haritadaki gerçek otoparklar ve süreye göre ücret hesaplama.'],
  ['yakit','Yakıt','Yolculuk maliyetini hesapla','fuel','#0EA5E9','mobilite','Şehirler arası gerçek mesafe, yakıt gideri ve tüketim günlüğü.'],
  ['pro','Taşıtım Pro','Galeri stok yönetimi','store','#7C4DFF','kurumsal','Galeriler için stok, fiyat, durum ve performans paneli.'],
  ['filo','Filo Yönetimi','Şirket araçlarını yönet','layers','#7C4DFF','kurumsal','Sürücü, kilometre, bakım ve maliyet takibi tek ekranda.'],
  ['topluluk','Topluluk','Sor, paylaş, tartış','users','#7C4DFF','kurumsal','Sürücülerin deneyim paylaştığı soru-cevap ve tartışma alanı.'],
  ['haberler','Rehber & Haberler','Otomotiv rehberleri','news','#7C4DFF','kurumsal','Alım-satım, bakım ve elektrikli araç rehberleri; okuma listen.']
];
T.svc = slug => { const s = T.SERVICES.find(x => x[0] === slug); return s && { slug:s[0], name:s[1], short:s[2], icon:s[3], color:s[4], group:s[5], long:s[6] }; };

T.CITIES = {
  'İstanbul':[41.0082,28.9784],'Ankara':[39.9334,32.8597],'İzmir':[38.4237,27.1428],'Bursa':[40.1885,29.061],'Antalya':[36.8969,30.7133],
  'Adana':[37.0,35.3213],'Konya':[37.8746,32.4932],'Gaziantep':[37.0662,37.3833],'Kocaeli':[40.7654,29.9408],'Mersin':[36.8121,34.6415],
  'Kayseri':[38.7312,35.4787],'Eskişehir':[39.7767,30.5206],'Samsun':[41.2867,36.33],'Trabzon':[41.0027,39.7168],'Diyarbakır':[37.9144,40.2306],
  'Denizli':[37.7765,29.0864],'Muğla':[37.2153,28.3636],'Tekirdağ':[40.978,27.511],'Sakarya':[40.7569,30.3783],'Erzurum':[39.9,41.27]
};

/* Örnek ilan kataloğu (fotoğraflar temsilidir) */
T.CARS = [
  {id:'bmw',tint:'#ECEEF6',file:'2020 BMW 530d M Sport facelift.jpg',crop:'15% 60%',zoom:1,brand:'BMW',model:'5 Serisi',trim:'530d M Sport',year:2021,km:38400,fuel:'Dizel',gear:'Otomatik',body:'Sedan',color:'Donington Gri',city:'İstanbul',price:3650000,hp:286,engine:'3.0 L',wiki:['BMW 5 Series (G30)'],q:'BMW G30 sedan',select:true,seller:'Galeri',sellerName:'Boğaziçi Premium Oto',tramer:0,changed:[],painted:[],features:['Adaptif LED far','Head-up ekran','Harman Kardon ses','Geri görüş kamerası','Elektrikli bagaj','Isıtmalı koltuk']},
  {id:'mercedes',plate:{no:'06 BYM 430',q:[[0.63281,0.73357],[0.80547,0.72183],[0.80547,0.80282],[0.63359,0.81455]],band:0.28},tint:'#EDF0F5',file:'Mercedes-AMG GLC 43 (X254) IMG 0275.jpg',crop:'50% 62%',zoom:1,brand:'Mercedes-Benz',model:'GLC',trim:'AMG 43 4MATIC',year:2023,km:28900,fuel:'Benzin',gear:'Otomatik',body:'SUV',color:'Ay Gümüşü',city:'Ankara',price:6890000,hp:421,engine:'2.0 L Mild Hibrit',wiki:['Mercedes-Benz GLC (X254)','Mercedes-Benz GLC'],q:'Mercedes-Benz GLC X254',select:true,seller:'Galeri',sellerName:'Çankaya Yıldız Motor',tramer:0,changed:[],painted:['Arka tampon'],features:['MBUX','Panoramik cam tavan','360° kamera','Burmester ses','Hava süspansiyon','Şerit takip']},
  {id:'togg',plate:{no:'16 TG 1923',q:[[0.79766,0.67135],[0.91172,0.6538],[0.91172,0.69825],[0.79844,0.71579]]},tint:'#E3E9FF',file:'Togg T10X IAA 2025 DSC 1648.jpg',crop:'45% 62%',zoom:1,brand:'Togg',model:'T10X',trim:'V2 RWD Uzun Menzil',year:2024,km:12600,fuel:'Elektrik',gear:'Otomatik',body:'SUV',color:'Pamukkale Lacivert',city:'Bursa',price:1895000,hp:218,engine:'88,5 kWh',wiki:['Togg T10X'],q:'Togg T10X',select:true,seller:'Galeri',sellerName:'Nilüfer Elektrikli Araçlar',tramer:0,changed:[],painted:[],features:['Panoramik ekran','Uzaktan güncelleme (OTA)','Adaptif hız sabitleyici','Şerit ortalama','Isı pompası','Elektrikli bagaj']},
  {id:'passat',plate:{no:'35 GTE 214',q:[[0.78438,0.70621],[0.90938,0.66667],[0.91016,0.73164],[0.78359,0.77684]]},tint:'#EBEEF4',file:'2020 Volkswagen Passat GTE facelift 1.4 Front.jpg',crop:'62% 65%',zoom:1,brand:'Volkswagen',model:'Passat',trim:'1.4 TSI GTE',year:2021,km:67200,fuel:'Hibrit',gear:'Otomatik',body:'Sedan',color:'Manganez Gri',city:'İzmir',price:1689000,hp:218,engine:'1.4 L PHEV',wiki:['Volkswagen Passat (B8)'],q:'Volkswagen Passat B8 sedan',select:false,seller:'Bireysel',sellerName:'Murat K.',tramer:18500,changed:[],painted:['Sol ön çamurluk','Ön tampon'],features:['App-Connect','Adaptif hız sabitleyici','Park sensörü','Dijital gösterge']},
  {id:'toyota',plate:{no:'16 AHB 82',q:[[0.75938,0.69054],[0.88906,0.64322],[0.89062,0.70077],[0.76172,0.75064]]},tint:'#F1F1F4',file:'Toyota Corolla Limousine Monrepos 2019 IMG 1908.jpg',crop:'55% 65%',zoom:1,brand:'Toyota',model:'Corolla',trim:'1.8 Hybrid Flame X-Pack',year:2023,km:19800,fuel:'Hibrit',gear:'Otomatik',body:'Sedan',color:'Gümüş',city:'Bursa',price:1429000,hp:140,engine:'1.8 L Hibrit',wiki:['Toyota Corolla (E210)'],q:'Toyota Corolla E210 sedan',select:true,seller:'Galeri',sellerName:'Nilüfer Oto Plaza',tramer:0,changed:[],painted:[],features:['Toyota Safety Sense','Kablosuz şarj','Geri görüş kamerası','Akıllı anahtar']},
  {id:'rr-sport',plate:{no:'34 RRS 300',q:[[0.12344,0.60833],[0.26797,0.60833],[0.26797,0.66979],[0.12344,0.66979]],frame:1},tint:'#E7EDEA',file:'Land Rover RANGE ROVER SPORT DYNAMIC HSE D300 (L461) front.jpg',crop:'62% 58%',zoom:1,brand:'Land Rover',model:'Range Rover Sport',trim:'D300 Dynamic HSE',year:2023,km:14500,fuel:'Dizel',gear:'Otomatik',body:'SUV',color:'Carpathian Gri',city:'İstanbul',price:10950000,hp:300,engine:'3.0 L Mild Hibrit',wiki:['Range Rover Sport (L461)','Range Rover Sport'],q:'Range Rover Sport L461',select:true,seller:'Galeri',sellerName:'Levent Exclusive Cars',tramer:0,changed:[],painted:[],features:['Meridian 3D ses','Aktif yol gürültüsü engelleme','Masaj koltuk','Terrain Response 2','Pixel LED far','Head-up ekran']},
  {id:'tesla',plate:{no:'07 TSL 450',q:[[0.80312,0.66474],[0.90781,0.6474],[0.90781,0.6922],[0.80391,0.7211]]},tint:'#E9EFFA',file:'Tesla Model Y 1X7A6211.jpg',crop:'45% 70%',zoom:1,brand:'Tesla',model:'Model Y',trim:'Long Range AWD',year:2023,km:33800,fuel:'Elektrik',gear:'Otomatik',body:'SUV',color:'Pearl White',city:'Antalya',price:2390000,hp:514,engine:'75 kWh',wiki:['Tesla Model Y'],q:'Tesla Model Y',select:false,seller:'Bireysel',sellerName:'Serkan A.',tramer:24000,changed:[],painted:['Sağ arka kapı'],features:['Autopilot','Cam tavan','Isıtmalı koltuklar','Supercharger uyumlu']},
  {id:'egea',plate:{no:'42 EG 1453',q:[[0.78906,0.7081],[0.91094,0.68575],[0.91094,0.74022],[0.79141,0.76816]]},tint:'#E7EEF6',file:'Fiat Tipo Sedan Facelift Leonberg 2022 1X7A0412.jpg',crop:'45% 70%',zoom:1,brand:'Fiat',model:'Egea',trim:'1.4 Fire Easy',year:2022,km:54300,fuel:'LPG & Benzin',gear:'Manuel',body:'Sedan',color:'Füme',city:'Konya',price:869000,hp:95,engine:'1.4 L',wiki:['Fiat Tipo (2015)'],q:'Fiat Tipo 2016 sedan',select:false,seller:'Bireysel',sellerName:'Ahmet Y.',tramer:9500,changed:[],painted:['Arka tampon'],features:['Uconnect','Bluetooth','Hız sabitleyici','Fabrika çıkışlı LPG']},
  {id:'clio',plate:{no:'35 CLO 105',q:[[0.09922,0.781],[0.23594,0.79156],[0.23672,0.87599],[0.09844,0.86016]],band:0.22},tint:'#FFE7DA',file:'Renault Clio V 1X7A0393.jpg',crop:'38% 70%',zoom:1,brand:'Renault',model:'Clio',trim:'1.0 TCe Touch',year:2023,km:21400,fuel:'Benzin',gear:'Otomatik',body:'Hatchback',color:'Turuncu',city:'İzmir',price:1049000,hp:90,engine:'1.0 L',wiki:['Renault Clio V','Renault Clio'],q:'Renault Clio V',select:true,seller:'Galeri',sellerName:'Karşıyaka Oto Galeri',tramer:0,changed:[],painted:[],features:['EASY LINK 9,3"','Geri görüş kamerası','Şerit takip','Otomatik klima']},
  {id:'megane',plate:{no:'41 MGN 220',q:[[0.775,0.75],[0.90391,0.74851],[0.90312,0.83929],[0.775,0.84077]],frame:1},file:"Renault Megane IV Sedan 1X7A5849.jpg",crop:'59% 62%',zoom:1,brand:'Renault',model:'Megane Sedan',trim:'1.3 TCe Touch',year:2022,km:48500,fuel:'Benzin',gear:'Otomatik',body:'Sedan',color:'Glacier Beyaz',city:'Kocaeli',price:1239000,hp:140,engine:'1.3 L',wiki:[],q:'Renault Megane Sedan',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['Easy Link 9,3\' ekran', 'Geri görüş kamerası', 'LED farlar', 'Şerit takip']},
  {id:'i20',plate:{no:'26 HY 2021',q:[[0.16875,0.59075],[0.23984,0.59538],[0.23871,0.63728],[0.16762,0.63266]],band:0.31},file:"Hyundai i20 1.0 T-GDI (2021) (53463743972).jpg",crop:'50% 62%',zoom:1,brand:'Hyundai',model:'i20',trim:'1.0 T-GDI Elite',year:2021,km:52000,fuel:'Benzin',gear:'Otomatik',body:'Hatchback',color:'Dragon Red',city:'Eskişehir',price:1029000,hp:100,engine:'1.0 L',wiki:[],q:'Hyundai i20',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['Dijital gösterge', 'Kablosuz şarj', 'Şerit takip', 'Geri görüş kamerası']},
  {id:'chr',plate:{no:'54 CHR 18',q:[[0.8,0.65643],[0.91406,0.63743],[0.91484,0.69737],[0.79766,0.72076]]},file:"2020 Toyota C-HR Design HEV CVT 2.0 Front.jpg",crop:'62% 62%',zoom:1,brand:'Toyota',model:'C-HR',trim:'1.8 Hybrid Passion X-Pack',year:2021,km:61000,fuel:'Hibrit',gear:'Otomatik',body:'SUV',color:'Metalik Gri',city:'Sakarya',price:1489000,hp:122,engine:'1.8 L Hibrit',wiki:[],q:'Toyota C-HR',select:true,seller:'Galeri',sellerName:'Adapazarı Oto Center',tramer:0,changed:[],painted:[],features:['Toyota Safety Sense', 'Adaptif hız sabitleyici', 'Akıllı anahtar', 'Çift bölgeli klima']},
  {id:'duster',plate:{no:'06 DST 415',q:[[0.76406,0.63023],[0.89687,0.60459],[0.89531,0.66262],[0.76172,0.69231]]},file:"2017 Dacia Duster Ambiance DCi 4X2 1.5 Front.jpg",crop:'50% 62%',zoom:1,brand:'Dacia',model:'Duster',trim:'1.5 Blue dCi Prestige',year:2019,km:88000,fuel:'Dizel',gear:'Manuel',body:'SUV',color:'Comet Gri',city:'Ankara',price:949000,hp:115,engine:'1.5 L',wiki:[],q:'Dacia Duster',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:6400,changed:[],painted:['Ön tampon'],features:['Multiview kamera', 'Navigasyon', 'Kör nokta uyarısı', 'Yokuş kalkış desteği']},
  {id:'p2008',plate:{no:'34 PGT 208',q:[[0.77734,0.67599],[0.90156,0.62005],[0.90391,0.67949],[0.77656,0.73893]]},file:"2019 Peugeot 2008 Front.jpg",crop:'50% 62%',zoom:1,brand:'Peugeot',model:'2008',trim:'1.2 PureTech GT',year:2022,km:39000,fuel:'Benzin',gear:'Otomatik',body:'SUV',color:'Elixir Kırmızı',city:'İstanbul',price:1449000,hp:130,engine:'1.2 L',wiki:[],q:'Peugeot 2008',select:true,seller:'Galeri',sellerName:'Maslak Oto Plaza',tramer:0,changed:[],painted:[],features:['3D i-Cockpit', 'Panoramik cam tavan', 'Kablosuz şarj', 'Adaptif hız sabitleyici']},
  {id:'p3008',plate:{no:'16 PJ 3008',q:[[0.15547,0.53458],[0.36016,0.54865],[0.36016,0.63857],[0.15446,0.62146]],band:0.231},file:"Peugeot 3008 B HYBrid4 (Front).jpg",crop:'50% 62%',zoom:1,brand:'Peugeot',model:'3008',trim:'1.5 BlueHDi GT Line',year:2021,km:74000,fuel:'Dizel',gear:'Otomatik',body:'SUV',color:'Pearl Beyaz',city:'Bursa',price:1689000,hp:130,engine:'1.5 L',wiki:[],q:'Peugeot 3008',select:false,seller:'Galeri',sellerName:'Nilüfer Oto Galeri',tramer:0,changed:[],painted:[],features:['i-Cockpit', 'Elektrikli bagaj', 'Kör nokta uyarısı', 'Night Vision']},
  {id:'corsa',plate:{no:'07 OPL 712',q:[[0.12656,0.62857],[0.26172,0.65442],[0.2625,0.71293],[0.12734,0.68435]]},file:"Opel Corsa F.jpg",crop:'50% 62%',zoom:1,brand:'Opel',model:'Corsa',trim:'1.2 Elegance',year:2021,km:45000,fuel:'Benzin',gear:'Otomatik',body:'Hatchback',color:'Hot Orange',city:'Antalya',price:929000,hp:100,engine:'1.2 L',wiki:[],q:'Opel Corsa',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['Matrix LED far', 'Isıtmalı direksiyon', 'Apple CarPlay', 'Park sensörleri']},
  {id:'astra',plate:{no:'38 AST 223',q:[[0.11563,0.68895],[0.27031,0.71594],[0.27249,0.80592],[0.12437,0.78792]],band:0.286},file:"Opel Astra L Sports Tourer Leonberg 2022 1X7A0421.jpg",crop:'50% 62%',zoom:1,brand:'Opel',model:'Astra Sports Tourer',trim:'1.2 Turbo GS',year:2023,km:21000,fuel:'Benzin',gear:'Otomatik',body:'Station Wagon',color:'Cobalt Mavi',city:'Kayseri',price:1659000,hp:130,engine:'1.2 L',wiki:[],q:'Opel Astra Sports Tourer',select:true,seller:'Galeri',sellerName:'Talas Motors',tramer:0,changed:[],painted:[],features:['Pure Panel ekran', 'Intelli-Lux LED', '360° kamera', 'Elektrikli bagaj']},
  {id:'golf',plate:{no:'34 GTI 45',q:[[0.77812,0.67068],[0.89922,0.6406],[0.89844,0.69624],[0.77969,0.73083]]},file:"Volkswagen Golf VIII GTI Clubsport 45 IMG 4884.jpg",crop:'58% 62%',zoom:1,brand:'Volkswagen',model:'Golf',trim:'2.0 TSI GTI Clubsport',year:2021,km:34000,fuel:'Benzin',gear:'Otomatik',body:'Hatchback',color:'Moonstone Gri',city:'İstanbul',price:2895000,hp:300,engine:'2.0 L',wiki:[],q:'Volkswagen Golf',select:true,seller:'Galeri',sellerName:'Maslak Oto Plaza',tramer:0,changed:[],painted:[],features:['DCC adaptif süspansiyon', 'Harman Kardon ses', 'Head-up ekran', 'IQ.Light LED']},
  {id:'polo',plate:{no:'06 GTI 207',q:[[0.13984,0.64169],[0.34375,0.68735],[0.33594,0.76932],[0.13984,0.77635]]},file:"Volkswagen Polo VI GTI (2021) 1X7A0344.jpg",crop:'50% 62%',zoom:1,brand:'Volkswagen',model:'Polo',trim:'2.0 TSI GTI',year:2022,km:27000,fuel:'Benzin',gear:'Otomatik',body:'Hatchback',color:'Deep Black',city:'Ankara',price:1899000,hp:207,engine:'2.0 L',wiki:[],q:'Volkswagen Polo',select:false,seller:'Galeri',sellerName:'Çankaya Premium Oto',tramer:0,changed:[],painted:[],features:['Digital Cockpit Pro', 'IQ.Light LED', 'Beats ses sistemi', 'Travel Assist']},
  {id:'troc',plate:{no:'35 TRC 150',q:[[0.08438,0.60876],[0.18906,0.6292],[0.18828,0.69197],[0.08438,0.67007]]},file:"Volkswagen T-Roc (2021) 1X7A0330.jpg",crop:'38% 62%',zoom:1,brand:'Volkswagen',model:'T-Roc',trim:'1.5 TSI Life',year:2022,km:36000,fuel:'Benzin',gear:'Otomatik',body:'SUV',color:'Pure White',city:'İzmir',price:1699000,hp:150,engine:'1.5 L',wiki:[],q:'Volkswagen T-Roc',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['Digital Cockpit', 'Adaptif hız sabitleyici', 'Kablosuz App-Connect', 'Park asistanı']},
  {id:'octavia',plate:{no:'26 SK 1500',q:[[0.06328,0.68082],[0.17031,0.72182],[0.17031,0.7877],[0.06328,0.74378]]},file:"2020 Skoda Octavia SE L First Edition TDi Estate 2.0 Front.jpg",crop:'23% 62%',zoom:1,brand:'Skoda',model:'Octavia Combi',trim:'1.5 TSI e-TEC Premium',year:2021,km:58000,fuel:'Hibrit',gear:'Otomatik',body:'Station Wagon',color:'Race Mavi',city:'Eskişehir',price:1549000,hp:150,engine:'1.5 L Mild Hibrit',wiki:[],q:'Skoda Octavia Combi',select:false,seller:'Galeri',sellerName:'Odunpazarı Oto',tramer:0,changed:[],painted:[],features:['Virtual Cockpit', 'Elektrikli bagaj', 'Matrix LED far', 'Şerit takip']},
  {id:'superb',plate:{no:'06 LK 190',q:[[0.76016,0.76295],[0.92578,0.70541],[0.92578,0.75259],[0.76016,0.81013]],frame:1},file:"2019 Skoda Superb Laurin & Klement Estate facelift 2.0 Front.jpg",crop:'50% 62%',zoom:1,brand:'Skoda',model:'Superb Combi',trim:'2.0 TDI L&K',year:2020,km:96000,fuel:'Dizel',gear:'Otomatik',body:'Station Wagon',color:'Kuartz Gri',city:'Ankara',price:1989000,hp:190,engine:'2.0 L',wiki:[],q:'Skoda Superb Combi',select:true,seller:'Galeri',sellerName:'Çankaya Premium Oto',tramer:0,changed:[],painted:[],features:['Canton ses sistemi', 'Isıtmalı/havalandırmalı koltuk', 'Panoramik tavan', 'DCC süspansiyon']},
  {id:'civic',plate:{no:'34 HND 184',q:[[0.04063,0.66389],[0.15,0.70278],[0.15,0.79167],[0.04063,0.75278]],frame:1},file:"Honda Civic e-HEV '22 (1).jpg",crop:'11% 62%',zoom:1,brand:'Honda',model:'Civic',trim:'2.0 e:HEV Advance',year:2023,km:19000,fuel:'Hibrit',gear:'Otomatik',body:'Hatchback',color:'Platinum Beyaz',city:'İstanbul',price:2149000,hp:184,engine:'2.0 L Hibrit',wiki:[],q:'Honda Civic',select:true,seller:'Galeri',sellerName:'Maslak Oto Plaza',tramer:0,changed:[],painted:[],features:['Honda Sensing', 'Bose ses sistemi', 'Kablosuz CarPlay', 'Head-up ekran']},
  {id:'tucson',plate:{no:'27 TCS 160',q:[[0.76973,0.59957],[0.85504,0.5867],[0.85605,0.66897],[0.77074,0.67927]],frame:1},file:"2022 Hyundai Tucson SEL, front 5.2.22.jpg",crop:'50% 62%',zoom:1,brand:'Hyundai',model:'Tucson',trim:'1.6 T-GDI Elite Plus',year:2022,km:41000,fuel:'Benzin',gear:'Otomatik',body:'SUV',color:'Shimmering Gümüş',city:'Gaziantep',price:2249000,hp:180,engine:'1.6 L',wiki:[],q:'Hyundai Tucson',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['Parametrik LED far', 'Kör nokta görüntüleme', 'Krell ses', 'Elektrikli bagaj']},
  {id:'sportage',plate:{no:'33 KIA 323',q:[[0.0375,0.61401],[0.13281,0.64608],[0.13594,0.7019],[0.04063,0.66627]]},file:"2023 Kia Sportage (NQ5) in White, front left.jpg",crop:'50% 62%',zoom:1,brand:'Kia',model:'Sportage',trim:'1.6 T-GDI Prestige',year:2023,km:22000,fuel:'Benzin',gear:'Otomatik',body:'SUV',color:'Snow White Pearl',city:'Mersin',price:2389000,hp:180,engine:'1.6 L',wiki:[],q:'Kia Sportage',select:true,seller:'Galeri',sellerName:'Mezitli Oto',tramer:0,changed:[],painted:[],features:['Kavisli çift ekran', 'Harman Kardon', '360° kamera', 'Uzaktan park asistanı']},
  {id:'qashqai',plate:{no:'55 NQ 130',q:[[0.09297,0.65493],[0.21719,0.66197],[0.21641,0.72676],[0.09297,0.71831]],frame:1},file:"2021 Nissan Qashqai Premiere Edition DIG-T - 1332cc 1.3 (140PS) Petrol - Arctic White - 04-2024, Front.jpg",crop:'50% 62%',zoom:1,brand:'Nissan',model:'Qashqai',trim:'1.3 DIG-T Mild Hybrid Platinum',year:2022,km:33000,fuel:'Hibrit',gear:'Otomatik',body:'SUV',color:'Arctic Beyaz',city:'Samsun',price:1859000,hp:158,engine:'1.3 L Mild Hibrit',wiki:[],q:'Nissan Qashqai',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['ProPILOT', 'Matrix LED far', 'Head-up ekran', 'Bose ses sistemi']},
  {id:'focus',plate:{no:'34 FST 280',q:[[0.7,0.71053],[0.86875,0.69925],[0.86657,0.7782],[0.69563,0.79298]],band:0.286},file:"2022 Ford Focus ST Mk IV IMG 7736.jpg",crop:'50% 62%',zoom:1,brand:'Ford',model:'Focus',trim:'2.3 EcoBoost ST',year:2022,km:24000,fuel:'Benzin',gear:'Manuel',body:'Hatchback',color:'Mean Green',city:'İstanbul',price:2199000,hp:280,engine:'2.3 L',wiki:[],q:'Ford Focus',select:false,seller:'Galeri',sellerName:'Maslak Oto Plaza',tramer:0,changed:[],painted:[],features:['Recaro koltuklar', 'B&O ses sistemi', 'Elektronik LSD', 'Adaptif süspansiyon']},
  {id:'kuga',file:"2020 Ford Kuga ST-Line Plug-In Hybrid Front.jpg",crop:'50% 62%',zoom:1,brand:'Ford',model:'Kuga',trim:'2.5 PHEV ST-Line X',year:2021,km:66000,fuel:'Hibrit',gear:'Otomatik',body:'SUV',color:'Lucid Kırmızı',city:'Adana',price:2099000,hp:225,engine:'2.5 L Plug-in Hibrit',wiki:[],q:'Ford Kuga',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['56 km elektrikli menzil', 'B&O ses sistemi', 'Head-up ekran', 'Elektrikli bagaj']},
  {id:'c4',file:"2021 Citroen C4 Shine Front.jpg",crop:'50% 62%',zoom:1,brand:'Citroën',model:'C4',trim:'1.2 PureTech Shine',year:2021,km:51000,fuel:'Benzin',gear:'Otomatik',body:'Hatchback',color:'Platinum Gri',city:'Denizli',price:1129000,hp:130,engine:'1.2 L',wiki:[],q:'Citroën C4',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:3200,changed:[],painted:['Ön tampon'],features:['Advanced Comfort koltuk', 'Head-up ekran', 'Kablosuz şarj', 'Adaptif hız sabitleyici']},
  {id:'a3',plate:{no:'34 AU 3535',q:[[0.81094,0.68668],[0.91641,0.66764],[0.91719,0.72035],[0.80937,0.73646]]},file:"2024 Audi A3 8Y Sedan IMG 1019.jpg",crop:'64% 62%',zoom:1,brand:'Audi',model:'A3 Sedan',trim:'35 TFSI S line',year:2024,km:9800,fuel:'Benzin',gear:'Otomatik',body:'Sedan',color:'Glacier Beyaz',city:'İstanbul',price:2749000,hp:150,engine:'1.5 L',wiki:[],q:'Audi A3 Sedan',select:true,seller:'Galeri',sellerName:'Maslak Oto Plaza',tramer:0,changed:[],painted:[],features:['Virtual Cockpit Plus', 'Matrix LED far', 'B&O 3D ses', 'Adaptif hız asistanı']},
  {id:'bmw3',plate:{no:'35 BM 320',q:[[0.12031,0.63626],[0.26328,0.68655],[0.26406,0.74737],[0.12266,0.69357]]},file:"2019 BMW 320d xDrive M Sport 2.0 Front.jpg",crop:'50% 62%',zoom:1,brand:'BMW',model:'3 Serisi',trim:'320d xDrive M Sport',year:2020,km:71000,fuel:'Dizel',gear:'Otomatik',body:'Sedan',color:'Mineral Gri',city:'İzmir',price:2950000,hp:190,engine:'2.0 L',wiki:[],q:'BMW 3 Serisi',select:true,seller:'Galeri',sellerName:'Karşıyaka Otomotiv',tramer:0,changed:[],painted:[],features:['Live Cockpit Professional', 'Laser ışık', 'Harman Kardon', 'Sürüş asistanı Pro']},
  {id:'cclass',plate:{no:'34 MBC 180',q:[[0.76719,0.69],[0.89687,0.61875],[0.89687,0.69],[0.76719,0.75375]],frame:1},file:"2024 Mercedes-Benz W206 C180 Avantgarde in Mojave Silver, front right, 07-10-2024.jpg",crop:'50% 62%',zoom:1,brand:'Mercedes-Benz',model:'C-Serisi',trim:'C 180 Avantgarde',year:2024,km:14000,fuel:'Benzin',gear:'Otomatik',body:'Sedan',color:'Mojave Gümüş',city:'İstanbul',price:3750000,hp:170,engine:'1.5 L Mild Hibrit',wiki:[],q:'Mercedes-Benz C-Serisi',select:true,seller:'Galeri',sellerName:'Maslak Oto Plaza',tramer:0,changed:[],painted:[],features:['MBUX 11,9\' ekran', 'Ambiyans aydınlatma', 'Dijital LED far', 'Kablosuz şarj']},
  {id:'xc60',file:"2022.5 Volvo XC60 Recharge Extended Range Inscription Expression.png",crop:'50% 62%',zoom:1,brand:'Volvo',model:'XC60',trim:'T8 Recharge Inscription',year:2022,km:38000,fuel:'Hibrit',gear:'Otomatik',body:'SUV',color:'Crystal Beyaz',city:'Ankara',price:4290000,hp:455,engine:'2.0 L Plug-in Hibrit',wiki:[],q:'Volvo XC60',select:true,seller:'Galeri',sellerName:'Çankaya Premium Oto',tramer:0,changed:[],painted:[],features:['Bowers & Wilkins ses', 'Pilot Assist', 'Hava süspansiyon', 'Google yerleşik']},
  {id:'tiggo',plate:{no:'42 CHR 716',q:[[0.05312,0.63554],[0.14844,0.67445],[0.14922,0.72633],[0.05859,0.68612]]},file:"2023 Chery Tiggo7 Pro Max grey front.jpg",crop:'50% 62%',zoom:1,brand:'Chery',model:'Tiggo 7 Pro Max',trim:'1.6 TGDI Luxury',year:2024,km:18000,fuel:'Benzin',gear:'Otomatik',body:'SUV',color:'Titanyum Gri',city:'Konya',price:1549000,hp:183,engine:'1.6 L',wiki:[],q:'Chery Tiggo 7 Pro Max',select:false,seller:'Galeri',sellerName:'Selçuklu Otomotiv',tramer:0,changed:[],painted:[],features:['Çift 12,3\' ekran', '540° kamera', 'Sony ses sistemi', 'Havalandırmalı koltuk']},
  {id:'byd',plate:{no:'34 BYD 218',q:[[0.76875,0.61944],[0.89453,0.60539],[0.89531,0.67213],[0.76875,0.6897]],frame:1},file:"BYD Seal U DM-i GIMS 2024 1X7A2192.jpg",crop:'50% 62%',zoom:1,brand:'BYD',model:'Seal U DM-i',trim:'Design',year:2025,km:8000,fuel:'Hibrit',gear:'Otomatik',body:'SUV',color:'Cosmos Gri',city:'İstanbul',price:2199000,hp:218,engine:'1.5 L Plug-in Hibrit',wiki:[],q:'BYD Seal U DM-i',select:true,seller:'Galeri',sellerName:'Maslak Oto Plaza',tramer:0,changed:[],painted:[],features:['15,6\' dönen ekran', 'Infinity ses sistemi', 'V2L enerji aktarımı', 'Panoramik tavan']},
  {id:'model3',plate:{no:'35 TSL 3',q:[[0.14922,0.7071],[0.31562,0.71871],[0.31641,0.77548],[0.15156,0.76387]]},file:"Tesla Model 3 (2023) IMG 9488 (cropped).jpg",crop:'50% 62%',zoom:1,brand:'Tesla',model:'Model 3',trim:'Long Range AWD',year:2024,km:16000,fuel:'Elektrik',gear:'Otomatik',body:'Sedan',color:'Pearl Beyaz',city:'İzmir',price:2449000,hp:394,engine:'Çift motor',wiki:[],q:'Tesla Model 3',select:false,seller:'Bireysel',sellerName:'Bireysel satıcı',tramer:0,changed:[],painted:[],features:['Autopilot', 'Arka eğlence ekranı', 'Havalandırmalı koltuk', '629 km WLTP menzil']},
];

T.ARTICLES = [
  {id:'ikinci-el-kontrol',cat:'Alım rehberi',title:'İkinci el araç alırken yapılacak 10 kontrol',min:6,car:'passat',summary:'Ekspertizden noter satışına kadar dolandırıcılığa ve gizli hasara karşı adım adım kontrol listesi.',body:[
    ['p','İkinci el araç almak heyecan verici ama acele edilmemesi gereken bir süreç. Aşağıdaki kontroller hem bütçeni hem güvenliğini korur.'],
    ['h','1. Ruhsat ve şasi eşleşmesi'],['p','Ruhsattaki şasi numarasını aracın üzerindeki numarayla karşılaştır. Taşıtım Araç Geçmişi sayfasında şasi numarasını çözümleyerek üretici kayıtlarını görebilirsin.'],
    ['h','2. Bağımsız ekspertiz'],['p','Satıcının getirdiği raporla yetinme. Boya, değişen, şasi ve motor kontrolünü kendi seçtiğin bir ekspertizde yaptır.'],
    ['h','3. Hasar kaydı ve kilometre'],['p','Hasar kaydı sorgusu ile servis kayıtlarındaki kilometreyi karşılaştır. Tutarsız kilometre en sık karşılaşılan sorundur.'],
    ['h','4. Ödemeyi güvenceye al'],['p','Kapora göndermeden önce aracı ve satıcıyı mutlaka gör. Ödemeyi noter satışında, güvenli ödeme yöntemleriyle yap.'],
    ['ul',['Test sürüşünde soğuk çalıştırma yap','Lastik üretim tarihlerine bak','Yedek anahtar ve servis kitapçığını iste','Muayene geçerlilik tarihini kontrol et','Rehin ve haciz durumunu sorgulat','Fiyatı Taşıtım Değerleme ile karşılaştır']]
  ]},
  {id:'elektrikli-sarj',cat:'Elektrikli araç',title:'AC mi DC mi? Elektrikli araç şarjına giriş',min:5,car:'tesla',summary:'Şarj tipleri, soket standartları ve şarj maliyetini doğru hesaplamanın yolları.',body:[
    ['p','Elektrikli ve şarj edilebilir hibrit araçlarda şarj deneyimi, kullanılan istasyon tipine göre büyük farklılık gösterir.'],
    ['h','AC şarj'],['p','Evde, iş yerinde ve AVM otoparklarında yaygındır. Güç genellikle 7–22 kW arasındadır; aracın dahili şarj cihazı belirleyicidir.'],
    ['h','DC hızlı şarj'],['p','Otoyol üzerindeki istasyonlarda bulunur. 50 kW ile 350 kW arası güç sunar, batarya yüzde 80’e kadar hızla dolar.'],
    ['h','Soketler'],['ul',['Type 2: Avrupa’da AC için standart','CCS2: Avrupa’da DC hızlı şarj standardı','CHAdeMO: Bazı Japon modellerinde DC']],
    ['p','Taşıtım Şarj sayfasında OpenStreetMap verisiyle yakınındaki istasyonları görebilir, kWh fiyatına göre şarj maliyetini hesaplayabilirsin.']
  ]},
  {id:'kredi-hesap',cat:'Finans',title:'Taşıt kredisinde toplam maliyeti doğru okumak',min:4,car:'bmw',summary:'Aylık faiz, KKDF ve BSMV kalemleri taksiti nasıl etkiler? Örnek hesapla anlatıyoruz.',body:[
    ['p','Kredi tekliflerini karşılaştırırken yalnızca aylık faiz oranına bakmak yanıltıcı olabilir.'],
    ['h','Vergiler'],['p','Bireysel kredilerde faiz tutarı üzerinden KKDF ve BSMV hesaplanır. Bu nedenle efektif maliyet, ilan edilen orandan yüksektir.'],
    ['h','Vade etkisi'],['p','Vade uzadıkça aylık taksit düşer, ancak toplam geri ödeme artar. Finansman sayfasındaki ödeme planı tablosu bu farkı ay ay gösterir.'],
    ['h','Yasal limitler'],['p','Taşıt kredilerinde kredi tutarı ve vade, araç fiyatına göre düzenleyici kurallarla sınırlandırılabilir. Güncel limitleri bankanla teyit et.']
  ]},
  {id:'kis-bakimi',cat:'Bakım',title:'Kış öncesi araç bakım kontrol listesi',min:4,car:'toyota',summary:'Antifriz, akü, lastik ve silecekler: soğuk havaya hazırlık için temel kontroller.',body:[
    ['p','Soğuk hava aracın birçok sistemini zorlar. Küçük kontroller yol kenarında kalma riskini ciddi ölçüde azaltır.'],
    ['ul',['Antifriz oranını ölçtür','Akü sağlığını test ettir','Kış lastiği diş derinliğini kontrol et','Silecek lastiklerini yenile','Far ayarlarını kontrol ettir','Bagajda battaniye, çekme halatı ve el feneri bulundur']],
    ['p','Dijital Garaj sayfasında bakım tarihlerini kaydedersen yaklaşan işlemler için bildirim alırsın.']
  ]},
  {id:'deger-kaybi',cat:'Satış rehberi',title:'Aracının değer kaybını yavaşlatmanın 7 yolu',min:5,car:'clio',summary:'Satış zamanı geldiğinde fark yaratan alışkanlıklar ve belgeler.',body:[
    ['p','Aynı model ve yıldaki iki araç arasında ciddi fiyat farkı olabilir. Farkı yaratan çoğu zaman bakım geçmişi ve kondisyondur.'],
    ['ul',['Periyodik bakımları yetkili veya kayıtlı serviste yaptır','Faturaları sakla','Küçük göçükleri boyasız onarımla gider','İç mekânı düzenli temizlet','Orijinal parçaları sakla','Kilometreyi makul tut','Satıştan önce detaylı temizlik yaptır']],
    ['p','Satmaya karar verdiğinde Hızlı Satış sihirbazı, değerleme motoruyla fiyat aralığını otomatik önerir.']
  ]},
  {id:'kiralama-ipuclari',cat:'Mobilite',title:'Araç kiralarken dikkat edilmesi gereken sözleşme maddeleri',min:3,car:'egea',summary:'Kilometre sınırı, muafiyet tutarı ve teslim koşulları.',body:[
    ['p','Kiralama sözleşmeleri firmadan firmaya değişir. İmza öncesi şu maddeleri mutlaka oku.'],
    ['ul',['Günlük kilometre sınırı ve aşım ücreti','Kasko muafiyet tutarı','Yakıt politikası (dolu al-dolu ver)','Ek sürücü ücreti','Teslimde hasar tespit tutanağı']]
  ]}
];

T.PARTS = [
  {id:'p1',name:'Fren balatası (ön)',brand:'Bosch',cat:'Fren',price:1850,fits:['BMW','Volkswagen','Toyota','Mercedes-Benz','Fiat','Renault'],oem:false},
  {id:'p2',name:'Fren diski (ön, çift)',brand:'Brembo',cat:'Fren',price:4650,fits:['BMW','Mercedes-Benz','Land Rover','Fiat','Renault','Togg','Tesla'],oem:false},
  {id:'p3',name:'Motor yağı 5W-30 (5 L)',brand:'Castrol',cat:'Bakım',price:2100,fits:['BMW','Volkswagen','Toyota','Mercedes-Benz','Land Rover','Fiat','Renault','Togg','Tesla'],oem:false},
  {id:'p4',name:'Yağ filtresi',brand:'Mann-Filter',cat:'Filtre',price:420,fits:['BMW','Volkswagen','Mercedes-Benz'],oem:false},
  {id:'p5',name:'Hava filtresi',brand:'Mahle',cat:'Filtre',price:690,fits:['Volkswagen','Toyota','BMW'],oem:false},
  {id:'p6',name:'Polen filtresi (aktif karbon)',brand:'Bosch',cat:'Filtre',price:540,fits:['BMW','Volkswagen','Toyota','Mercedes-Benz','Land Rover','Fiat','Renault','Togg','Tesla'],oem:false},
  {id:'p7',name:'Silecek seti',brand:'Valeo',cat:'Aksesuar',price:780,fits:['BMW','Volkswagen','Toyota','Mercedes-Benz','Land Rover','Fiat','Renault','Togg','Tesla'],oem:false},
  {id:'p8',name:'Akü 70 Ah',brand:'Varta',cat:'Elektrik',price:4200,fits:['Volkswagen','Toyota','BMW'],oem:false},
  {id:'p9',name:'Ateşleme bujisi (4’lü)',brand:'NGK',cat:'Motor',price:1320,fits:['Volkswagen','Toyota','BMW'],oem:false},
  {id:'p10',name:'Orijinal yağ filtresi',brand:'Toyota OEM',cat:'Filtre',price:610,fits:['Toyota'],oem:true},
  {id:'p11',name:'Orijinal fren balatası (arka)',brand:'BMW OEM',cat:'Fren',price:3950,fits:['BMW'],oem:true},
  {id:'p12',name:'Kış lastiği 225/45 R18',brand:'Michelin',cat:'Lastik',price:6900,fits:['BMW','Mercedes-Benz','Volkswagen'],oem:false},
  {id:'p13',name:'Paspas seti (havuzlu)',brand:'Taşıtım Select',cat:'Aksesuar',price:1150,fits:['BMW','Volkswagen','Toyota','Mercedes-Benz','Land Rover','Fiat','Renault','Togg','Tesla'],oem:false},
  {id:'p14',name:'Antifriz (-40°C, 3 L)',brand:'Petrol Ofisi',cat:'Bakım',price:480,fits:['BMW','Volkswagen','Toyota','Mercedes-Benz','Land Rover','Fiat','Renault','Togg','Tesla'],oem:false}
];

T.FAQ = [
  ['Taşıtım’daki ilanlar gerçek mi?','Bu sürümdeki katalog ilanları örnektir ve fotoğraflar modeli temsil eder. Hızlı Satış sihirbazıyla oluşturduğun ilanlar ise katalogda anında yayınlanır ve bu tarayıcıda saklanır.'],
  ['Harita ve istasyon verileri nereden geliyor?','Haritalar OpenStreetMap ile çizilir. Şarj istasyonu, otopark, servis, yıkama ve akaryakıt noktaları Overpass API üzerinden canlı olarak OpenStreetMap veritabanından çekilir.'],
  ['Şasi sorgusu nasıl çalışıyor?','17 haneli şasi numarası (VIN) önce yerel olarak doğrulanır, ardından ABD Ulusal Karayolu Trafik Güvenliği İdaresi’nin (NHTSA) açık vPIC servisiyle çözümlenir. Hasar ve kilometre kayıtları bu servise dahil değildir.'],
  ['Döviz kurları güncel mi?','Finansman sayfasındaki kurlar Avrupa Merkez Bankası referans kurlarını yayınlayan Frankfurter API’den çekilir ve iş günlerinde güncellenir.'],
  ['Verilerim nerede saklanıyor?','Hesabın, ilanların, randevuların ve garajın bu cihazdaki tarayıcı depolamasında tutulur. Hesabım › Ayarlar bölümünden tüm verilerini JSON olarak indirebilir veya silebilirsin.'],
  ['Ödeme alıyor musunuz?','Hayır. Bu sürüm ödeme almaz; sipariş, kiralama ve abonelik adımları ödeme bilgisi istemeden tamamlanır.'],
  ['Kendi sunucumu nasıl bağlarım?','Tüm veri işlemleri assets/js/api.js içindeki tek bir katmandan geçer. T.API.config.baseUrl değerini kendi REST adresinle doldurduğunda istekler sunucuna yönlenir.']
];
