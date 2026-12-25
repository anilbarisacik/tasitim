/* Taşıtım — ana sayfa, araçlar, araç detayı, karşılaştırma, hesap ve kurumsal sayfalar */
'use strict';
T.pages = T.pages || {};
(() => {
const { $, $$, esc, ic, tl, num, fdate, ago, qs, debounce, todayISO, formData } = T;

/* ===================== ANA SAYFA ===================== */
/* Telefon maketi: uygulamanın gerçek ekranlarını HTML ile çizer */
/* iPhone 17 Pro Max oranları: 78,0 × 163,4 mm gövde, 6,9" ekran, Dynamic Island, alüminyum çerçeve */
T.phone = (screen, extra = '') => `<div class="phone14 ip17 ${extra}" aria-hidden="true"><i class="ipb act"></i><i class="ipb vu"></i><i class="ipb vd"></i><i class="ipb side"></i><i class="ipb cam"></i><div class="ph-scr" data-screen="${screen}"><div class="ph-island"></div>${T.phoneScreens()}<i class="ph-home"></i></div></div>`;
T.phoneScreens = () => {
  const car = T.car('egea'), rows = (l) => l.map(([i, a, b, c]) => `<div class="ps-row"><span class="ps-ic" style="--c:${c}">${ic(i)}</span><span><b>${a}</b><small>${b}</small></span>${ic('right')}</div>`).join('');
  const bar = `<div class="ps-tab">${['car', 'search', 'garage', 'wallet', 'user'].map((i, n) => `<span class="${n === 2 ? 'on' : ''}">${ic(i)}</span>`).join('')}</div>`;
  const sb = `<span class="ps-sys"><svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 2.2c2.4 0 4.6.9 6.2 2.5l1.3-1.4A10.6 10.6 0 0 0 8 .3 10.6 10.6 0 0 0 .5 3.3l1.3 1.4A8.7 8.7 0 0 1 8 2.2Zm0 3.8c1.4 0 2.7.5 3.6 1.4l1.3-1.4A7 7 0 0 0 8 4a7 7 0 0 0-4.9 2l1.3 1.4C5.3 6.5 6.6 6 8 6Zm0 3.7c-.7 0-1.3.3-1.8.7L8 12l1.8-1.6c-.5-.4-1.1-.7-1.8-.7Z"/></svg><span class="ps-bat"><i></i></span></span>`;
  const top = t => `<div class="ps-status"><b>9:41</b>${sb}</div><div class="ps-head"><b>${t}</b><span class="ps-av">AY</span></div>`;
  return `
  <section class="ps" data-s="garaj">${top('Garajım')}
    <div class="ps-plate"><span class="tr">TR</span>${esc(car.plate?.no || "34 TSM 2026")}</div>
    <div class="ps-car">${T.img(car, 640)}</div>
    <div class="ps-val"><span><small>Tahmini değer</small><b>₺1.245.000</b></span><em>▲ %2,1</em></div>
    <div class="ps-acts">${[['fuel', 'Yakıt'], ['wrench', 'Servis'], ['wallet', 'Masraf'], ['doc', 'Belge']].map(([i, t]) => `<span>${ic(i)}<small>${t}</small></span>`).join('')}</div>
    <div class="ps-list">${rows([['calendar', 'Muayene', '12 gün kaldı', '#E5484D'], ['shield', 'Kasko', '38 gün kaldı', '#2B3CFF'], ['coins', 'MTV 1. taksit', '31 Ocak', '#0F9D58']])}</div>${bar}</section>
  <section class="ps" data-s="yakit">${top('Yakıt')}
    <div class="ps-big"><small>Son 30 gün ortalaması</small><b>6,3 <i>L/100 km</i></b></div>
    <div class="ps-chart">${[52, 64, 48, 70, 58, 44, 61, 55].map(h => `<i style="height:${h}%"></i>`).join('')}</div>
    <div class="ps-list">${rows([['fuel', '42,1 L · ₺1.893', 'Opet, Kadıköy · dün', '#0EA5E9'], ['fuel', '38,6 L · ₺1.737', 'Shell, Ataşehir · 9 gün önce', '#0EA5E9'], ['route', 'Ankara rotası', '453 km · ₺1.290 yakıt', '#7C4DFF']])}</div>${bar}</section>
  <section class="ps" data-s="servis">${top('Servis randevusu')}
    <div class="ps-sub">Periyodik bakım · Ataşehir</div>
    <div class="ps-days">${['Pzt 14', 'Sal 15', 'Çar 16', 'Per 17'].map((d, n) => `<span class="${n === 1 ? 'on' : ''}">${d.replace(' ', '<b>')}</b></span>`).join('')}</div>
    <div class="ps-slots">${['09:00', '10:30', '11:00', '13:30', '15:00', '16:30'].map((t, n) => `<span class="${n === 2 ? 'on' : n === 4 ? 'off' : ''}">${t}</span>`).join('')}</div>
    <div class="ps-sum"><span>İşçilik</span><b>₺2.400</b></div><div class="ps-sum"><span>SERVIS20 kuponu</span><b class="g">−₺480</b></div>
    <div class="ps-btn">Randevuyu onayla</div>${bar}</section>
  <section class="ps" data-s="sat">${top('Aracını sat')}
    <div class="ps-big"><small>Corolla 1.5 · 2021 · 58.000 km</small><b>₺1,18 – 1,31 mn</b></div>
    <div class="ps-range"><i></i><span style="left:58%"></span></div>
    <div class="ps-list">${rows([['eye', '1.284 görüntülenme', 'Son 7 gün', '#2B3CFF'], ['msg', '6 yeni mesaj', '2 teklif bekliyor', '#E5484D'], ['calendar', 'Test sürüşü', 'Cumartesi 11:00', '#0F9D58']])}</div>
    <div class="ps-btn">Teklifleri gör</div>${bar}</section>`;
};

T.pages.index = () => {
  const cars = T.allCars();
  const heroCar = T.car('q2');
  const pastel = ['#FFD5DE', '#D3DAFF', '#C6F0DA', '#FFE7A0', '#E2D4FF'], icons = { HOSGELDIN: 'star', YIKAMA150: 'drop', EKSPERTIZ10: 'shield', PARCA250: 'gear', SERVIS20: 'wrench' };
  const where = { HOSGELDIN: 'Tüm hizmetler', YIKAMA150: 'Yıkama', EKSPERTIZ10: 'Ekspertiz', PARCA250: 'Yedek parça', SERVIS20: 'Servis' };
  const link = { HOSGELDIN: 'cuzdan.html', YIKAMA150: 'yikama.html', EKSPERTIZ10: 'ekspertiz.html', PARCA250: 'yedek-parca.html', SERVIS20: 'servis.html' };
  const story = [
    ['garaj', 'Plakanı ekle, gerisini <mark class="hl b">Taşıtım</mark> hatırlasın.', 'Muayene, kasko, MTV ve lastik dönemi yaklaşınca bildirim gelir. Aracının tahmini değeri her ay güncellenir.', 'garaj.html', 'Garajımı aç'],
    ['yakit', 'Her depoda ne harcadığını <mark class="hl y">gör</mark>.', 'Yakıt alımlarını kaydet, 100 km’de kaç litre yaktığını takip et. Rota planla, yolculuğun yakıt maliyetini önceden bil.', 'yakit.html', 'Yakıt hesabı'],
    ['servis', 'Servis randevusu <mark class="hl g">iki dokunuşla</mark>.', 'Şehrini ve işlemi seç, boş saatleri gör, kuponunu uygula. Randevun takvimine eklenir, bir gün önce hatırlatılır.', 'servis.html', 'Randevu al'],
    ['sat', 'Aracını sat, teklifleri <mark class="hl r">tek ekranda</mark> topla.', 'Fiyat aralığını öğren, dört adımda ilana çık. Mesajlar, teklifler ve test sürüşü talepleri aynı yerde.', 'arac-sat.html', 'İlan ver']
  ];
  const fcol = ['#2B3CFF', '#10B981', '#F59E0B', '#7C4DFF', '#0EA5E9', '#22C55E', '#FF5A4E', '#E5408A'];
  const feats = [['search', 'Araç bul', 'Filtrele, karşılaştır, kaydettiğin aramalara haber al.', 'araclar.html'], ['chart', 'Değerini öğren', 'Model, yıl ve kilometreyle fiyat aralığı.', 'degerleme.html'], ['coins', 'Kredi hesapla', 'Taksiti vergileriyle, toplam maliyetiyle gör.', 'finansman.html'], ['umbrella', 'Kasko karşılaştır', 'Üç teminat seviyesinde teklif al.', 'sigorta.html'], ['shield', 'Ekspertiz', 'Paketini ve saatini seç, raporunu hesabında sakla.', 'ekspertiz.html'], ['bolt', 'Şarj noktaları', 'Yakındaki istasyonlar canlı haritada.', 'sarj.html'], ['truck', 'Yol yardım', 'Konumunu paylaş, çekiciyi çağır.', 'yol-yardim.html'], ['key', 'Kirala', 'Günlük, haftalık ya da aylık abonelik.', 'kiralama.html']];

  $('#app').innerHTML = `
  <section class="h14"><div class="wrap h14-grid">
    <div class="h14-txt">
      <h1>Taşıtına dair her şey, <span class="hero-accent">tek yerde.</span></h1>
      <p class="h14-lead">Aracını <mark class="hl r">al, sat, değerle</mark>; kredisini ve kaskosunu karşılaştır. Garajına eklediğin aracın <mark class="hl y">muayenesini, masrafını, yakıtını</mark> tek yerden takip et, her işlemde <mark class="hl g">Taşıtım Puan</mark> kazan.</p>
      <form class="plate14" id="plate-form" novalidate>
        <label for="plate-in">Plakanı yaz, aracını garajına ekle</label>
        <div class="pl-row">
          <div class="pl-plate"><span class="pl-tr" aria-hidden="true"><b>TR</b></span><input id="plate-in" name="plate" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="11" inputmode="text" placeholder="34 ABC 123" aria-describedby="plate-msg"><span class="pl-ok" aria-hidden="true">${ic('check')}</span></div>
          <button class="btn btn-accent btn-lg" type="submit">Garajıma ekle</button>
        </div>
        <p class="plate-msg" id="plate-msg" aria-live="polite"><span class="pl-city"></span><span class="pl-hint">Ücretsiz. Plakan yalnızca senin hesabında görünür.</span></p>
      </form>
      <div class="hero-quick"><a class="hero-link" href="araclar.html">${ic('search')} Araçları keşfet ${ic('right')}</a><a class="hero-link" href="arac-sat.html">${ic('plus')} İlan ver</a></div>
    </div>
    <div class="h14-art">
      <figure class="h14-photo">${T.img(heroCar, 1600, 'fetchpriority="high"')}<figcaption><span class="fc-t"><b>${esc(T.carName(heroCar))}</b><span>${heroCar.year} · ${num(heroCar.km)} km · ${tl(heroCar.price)}</span></span><a href="${T.carHref(heroCar)}">İncele</a></figcaption></figure>
      <div class="plate-card" aria-hidden="true"><span class="tr">TR</span><b>34 TSM 2026</b></div>
      ${T.phone('garaj', 'hero-phone')}
      <div class="h14-note" aria-hidden="true"><span class="ps-ic" style="--c:#E5484D">${ic('calendar')}</span><span><b>Muayene yaklaşıyor</b><small>12 gün kaldı · randevu al</small></span></div>
    </div>
  </div>
  <div class="wrap h14-strip"><div class="tick" id="ticker" aria-label="Güncel kurlar"><div class="tick-in"></div></div>
    <div class="h14-apps"><button class="appb" data-install>${ic('download')}<span><small>Ücretsiz</small><b>Telefonuna yükle</b></span></button><a class="appb" href="hakkimizda.html#mobil">${ic('apple')}<span><small>App Store · Google Play</small><b>Yakında</b></span></a></div></div>
  </section>

  <section class="v25-search"><div class="wrap"><form class="market-search" action="araclar.html" method="get">
    <div class="market-label"><b>Aradığın aracı bul</b><small>${num(cars.length)} ilan</small></div>
    <label><span>Marka veya model</span><input name="q" type="search" placeholder="Örn. Fiat Egea, BMW, SUV"></label>
    <label><span>Şehir</span><select name="city"><option value="">Tüm şehirler</option>${[...new Set(cars.map(c=>c.city))].sort((a,b)=>a.localeCompare(b,'tr')).map(city=>`<option>${esc(city)}</option>`).join('')}</select></label>
    <button class="btn btn-accent btn-lg" type="submit">${ic('search')} Araç ara</button>
  </form></div></section>
  <section class="s14 mosaic14"><div class="wrap">
    <div class="head14"><div><h2>Haftanın öne çıkanları</h2><p class="lead14">Bu hafta en çok incelenen ilanlardan bir seçki.</p></div><a class="btn btn-outline" href="araclar.html">Tümünü keşfet ${ic('right')}</a></div>
    <div class="mosaic v25-mosaic">${['egea','kodiaq','jaecoo','ranger'].map((id,i)=>{const c=T.car(id);return `<a class="m-tile ${i?'':'big'}" href="${T.carHref(c)}"><span class="m-ph">${T.img(c,i?960:1600,'loading="lazy" style="object-position:50% 50%"')}</span><span class="m-cap"><span class="m-tags"><i>${esc(c.city)}</i></span><b>${esc(c.brand)} ${esc(c.model)}</b><small>${c.year} · ${num(c.km)} km</small><strong>${tl(c.price)}</strong>${i?'':'<em class="m-go">Aracı incele</em>'}</span></a>`;}).join('')}</div>
  </div></section>

  <section class="s14 buy14"><div class="wrap two14">
    <div><h2>Alırken de, satarken de aynı hesap.</h2>
      <p class="lead14">İlanları karşılaştır, şasi numarasını sorgula, <mark class="hl b">ekspertiz randevunu</mark> buradan al. Satarken fiyat aralığını gör, ilanını dakikalar içinde yayınla. <mark class="hl r">İlan vermek ücretsiz.</mark></p>
      <div class="trio">${[['Al', 'Gerçek fotoğraflı ilanlar, güvenlik puanı ve geri çağırma kontrolü.', 'araclar.html'], ['Değerle', 'Model, yıl ve kilometreye göre bugünkü fiyat aralığı.', 'degerleme.html'], ['Sat', 'Dört adımda ilan, teklifler ve mesajlar tek ekranda.', 'arac-sat.html']].map(([t, d, h]) => `<a href="${h}"><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>
      <a class="btn btn-accent btn-lg mt-lg" href="araclar.html">İlanlara göz at</a></div>
    <div class="fan" aria-hidden="true">${['q2', 'kodiaq', 'egeahb'].map((id, i) => { const c = T.car(id); return `<div class="fan-card f${i}"><div class="fan-ph" style="--tint:${T.tintOf(c)}">${T.img(c, 640, 'loading="lazy"')}</div><b>${esc(c.brand)} <span>${esc(c.model)}</span></b><small>${c.year} · ${num(c.km)} km</small><strong>${tl(c.price)}</strong></div>`; }).join('')}</div>
  </div></section>

  <section class="s14 tint14"><div class="wrap">
    <div class="head14"><div><h2>Kampanyalar</h2><p class="lead14">Kupon kodunu ödeme adımında yaz, indirim anında düşsün. <mark class="hl y">Puanların</mark> her işlemde birikir.</p></div>
      <div class="arrows"><button data-cp="-1" aria-label="Önceki kampanyalar">${ic('left')}</button><button data-cp="1" aria-label="Sonraki kampanyalar">${ic('right')}</button></div></div>
    <div class="cps" id="cps">${T.COUPONS.map((c, i) => `<a class="cp" href="${link[c.code]}" style="--p:${pastel[i % pastel.length]}">
      <div class="cp-art"><span class="cp-ic">${ic(icons[c.code] || 'tag')}</span><span class="cp-amt">${c.pct ? '%' + c.pct : '₺' + c.amt}</span></div>
      <div class="cp-body"><small class="cp-cat">${ic('tag')}${where[c.code]}</small><b>${esc(c.title)}</b><p>${esc(c.desc)}${c.min && !c.desc.includes('₺') ? `. En az ${tl(c.min)}` : ''}.</p><code>${c.code}</code></div></a>`).join('')}
      <a class="cp" href="cuzdan.html" style="--p:#CDEBFF"><div class="cp-art"><span class="cp-ic">${ic('wallet')}</span><span class="cp-amt">250</span></div><div class="cp-body"><small class="cp-cat">${ic('tag')}Taşıtım Puan</small><b>Hoş geldin puanı</b><p>Hesap açınca 250 puan, garajına araç ekleyince 100 puan daha.</p><code>Otomatik</code></div></a>
    </div>
    <p class="fine14">${ic('info')} Kuponlar hesap başına bir kez kullanılır. Akaryakıt indirim ortaklıkları henüz yayında değil; başladığında Cüzdan’da duyurulur.</p>
  </div></section>

  <section class="s14"><div class="wrap">
    <div class="head14"><div><h2>Satılık araçlar</h2><p class="lead14">${num(cars.length)} ilan, ${new Set(cars.map(c => c.brand)).size} marka, ${new Set(cars.map(c => c.city)).size} şehir.</p></div><a class="btn btn-outline" href="araclar.html">Tüm ilanlar</a></div>
    <div class="lst-chips home-chips" role="group" aria-label="İlanları süz">${[['all', 'Öne çıkanlar'], ['suv', 'SUV'], ['green', 'Elektrikli ve hibrit'], ['cheap', '1,5 milyon ₺ altı'], ['new', '2023 ve sonrası'], ['select', 'Taşıtım Select']].map(([k, t], i) => `<button type="button" data-hc="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
    <div class="rail" id="home-rail"></div>
    <div class="brandgrid">${Object.entries(cars.reduce((m, c) => (m[c.brand] = (m[c.brand] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr')).map(([b, n]) => `<a href="araclar.html?brand=${encodeURIComponent(b)}"><b>${esc(b === "Mercedes-Benz" ? "Mercedes" : b)}</b><small>${num(n)} ilan</small></a>`).join('')}</div>
  </div></section>

  <section class="s14 story"><div class="wrap story-grid">
    <div class="story-phone" data-k="garaj">${T.phone('garaj')}</div>
    <div class="story-steps">${story.map(([k, h, p, href, cta], n) => `<div class="step14 ${n ? '' : 'on'}" data-k="${k}"><h2>${h}</h2><p class="lead14">${p}</p><a class="btn btn-accent" href="${href}">${cta}</a><div class="step-ph" data-k="${k}">${T.phone(k)}</div></div>`).join('')}</div>
  </div></section>

  <section class="s14 trust"><div class="wrap">
    <h2>Bilgin senin elinde.</h2>
    <p class="lead14">Garaj kayıtların, ilanların ve randevuların bu sürümde yalnızca senin cihazında saklanır; istediğin an dışa aktarır ya da silersin. Teknik bilgiler resmî açık kaynaklardan gelir: harita OpenStreetMap’ten, şasi ve geri çağırma kayıtları NHTSA’dan, kurlar Truncgil Finans’tan.</p>
    <div class="srcs">${[['OpenStreetMap', '#22C55E'], ['NHTSA', '#2B3CFF'], ['EPA', '#0EA5E9'], ['Truncgil Finans', '#F59E0B'], ['Open-Meteo', '#7C4DFF']].map(([n, c]) => `<span style="--c:${c}"><i></i>${n}</span>`).join('')}</div>
    <a class="link" href="photo-credits.html">Tüm veri kaynakları ve lisanslar</a>
  </div></section>

  <section class="s14"><div class="wrap">
    <div class="head14 center"><div><h2>Tek uygulamada her şey</h2><p class="lead14">Aracına dair 25 hizmetten en çok kullanılanlar.</p></div></div>
    <div class="feats">${feats.map(([i, t, d, h], n) => `<a href="${h}" style="--c:${fcol[n]}"><span class="f-ic">${ic(i)}</span><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>
    <div class="center mt-lg"><button class="btn btn-outline btn-lg" data-drawer>25 hizmetin hepsi</button></div>
  </div></section>

  <section class="s14 corp14"><div class="wrap two14">
    <div><h2>Şirket araçların için Taşıtım Kurumsal.</h2>
      <p class="lead14">Filonun muayene, sigorta ve bakım tarihlerini tek tabloda izle. Galeriler için <mark class="hl b">Taşıtım Pro</mark> ile ilanlarını toplu yönet, teklifleri ekibinle paylaş.</p>
      <div class="row mt-lg" style="gap:12px;flex-wrap:wrap"><a class="btn btn-accent btn-lg" href="filo.html">Filo yönetimi</a><a class="btn btn-outline btn-lg" href="pro.html">Galeriler için Pro</a></div></div>
    <div class="fleet" aria-hidden="true"><div class="fleet-h"><b>Filo · 24 araç</b><small>Bu ay</small></div>
      ${[['34 FLT 104', 'Muayene', '6 gün', 'r'], ['06 FLT 221', 'Kasko yenileme', '14 gün', 'y'], ['35 FLT 087', 'Periyodik bakım', '21 gün', 'b'], ['34 FLT 330', 'Lastik değişimi', 'Kasım', 'g']].map(([pl, t, d, c]) => `<div class="fleet-r"><span class="fl-pl">${pl}</span><span>${t}</span><mark class="hl ${c}">${d}</mark></div>`).join('')}
      <div class="fleet-f"><span><small>Aylık yakıt</small><b>₺184.320</b></span><span><small>Ortalama</small><b>7,1 L</b></span><span><small>Açık iş</small><b>5</b></span></div></div>
  </div></section>

  <section class="s14 final14"><div class="wrap"><div class="final-card"><h2>Hesabını saniyeler içinde aç.</h2><p class="lead14">Ücretsiz hesap aç, 250 puanla başla.</p><button class="btn btn-light btn-lg" data-register>Hesap aç</button></div></div></section>`;

  /* ilan şeridi: hızlı süzme */
  const HF = { all: c => true, suv: c => c.body === 'SUV', green: c => /Elektrik|Hibrit/.test(c.fuel), cheap: c => c.price < 1500000, new: c => c.year >= 2023, select: c => c.select };
  const drawRail = k => { const seen = new Set(); const l = cars.filter(HF[k]).sort((a, b) => k === 'cheap' ? a.price - b.price : k === 'all' ? Number(!!b.select) - Number(!!a.select) || b.price - a.price : b.year - a.year || b.price - a.price).filter(c => { const key = c.base || c.id; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 8); $('#home-rail').innerHTML = l.map(T.carCard).join(''); $('#home-rail').scrollLeft = 0; $$('[data-hc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.hc === k)); };
  $('.home-chips').onclick = e => { const b = e.target.closest('[data-hc]'); if (b) drawRail(b.dataset.hc); };
  drawRail('all');

  /* plaka */
  const IL = 'Adana Adıyaman Afyonkarahisar Ağrı Amasya Ankara Antalya Artvin Aydın Balıkesir Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkâri Hatay Isparta Mersin İstanbul İzmir Kars Kastamonu Kayseri Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Kahramanmaraş Mardin Muğla Muş Nevşehir Niğde Ordu Rize Sakarya Samsun Siirt Sinop Sivas Tekirdağ Tokat Trabzon Tunceli Şanlıurfa Uşak Van Yozgat Zonguldak Aksaray Bayburt Karaman Kırıkkale Batman Şırnak Bartın Ardahan Iğdır Yalova Karabük Kilis Osmaniye Düzce'.split(' ');
  T.IL = IL;
  const pf = $('#plate-form'), pin = $('#plate-in'), msg = $('#plate-msg'), city = $('.pl-city', msg), hint = $('.pl-hint', msg);
  const RX = /^(0[1-9]|[1-7][0-9]|8[01])([A-PR-VYZ]{1,3})(\d{2,4})$/;
  const fmt = v => { const r = v.toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[^0-9A-PR-VYZ]/g, ''); const m = r.match(/^(\d{0,2})([A-Z]{0,3})(\d{0,4})/); return !m ? '' : !m[2] ? m[1] : [m[1], m[2], m[3]].filter(Boolean).join(' '); };
  const sync = () => {
    const raw = pin.value.replace(/\s/g, ''), m = raw.match(RX), code = +raw.slice(0, 2);
    pf.classList.toggle('valid', !!m); msg.classList.remove('err');
    city.innerHTML = raw.length >= 2 && code >= 1 && code <= 81 ? `${ic('pin')}${IL[code - 1]}` : '';
    hint.textContent = m ? 'Geçerli plaka. Ekle’ye bas, aracın garajında.' : raw.length ? 'İl kodu, 1–3 harf ve 2–4 rakam.' : 'Ücretsiz. Plakan yalnızca senin hesabında görünür.';
  };
  pin.addEventListener('input', () => { const end = pin.selectionStart === pin.value.length; pin.value = fmt(pin.value); if (end) pin.setSelectionRange(pin.value.length, pin.value.length); sync(); });
  pf.onsubmit = e => {
    e.preventDefault(); const m = pin.value.replace(/\s/g, '').match(RX);
    if (!m) { hint.textContent = 'Plakayı il kodu, harf ve rakamlarla yaz. Örnek: 34 ABC 123'; msg.classList.add('err'); pf.classList.add('shake'); setTimeout(() => pf.classList.remove('shake'), 400); pin.focus(); return; }
    location.href = 'garaj.html?ekle=1&plaka=' + encodeURIComponent(`${m[1]} ${m[2]} ${m[3]}`);
  };

  /* kurlar */
  T.ext.fx().then(r => {
    const it = [['Dolar', r.USD, r.change?.USD], ['Euro', r.EUR, r.change?.EUR], ['Sterlin', r.GBP, null]].filter(x => x[1] > 0).map(([n, v, c]) => `<span><b>${n}</b>${Number.isFinite(c) ? `<em class="${c < 0 ? 'dn' : 'up'}">${c < 0 ? '▼' : '▲'} ${Math.abs(c).toFixed(2).replace('.', ',')}</em>` : ''}<i>Satış</i>₺${v.toFixed(2).replace('.', ',')}</span>`);
    if (r.GOLD > 0) it.push(`<span><b>Gram altın</b><i>Satış</i>₺${num(Math.round(r.GOLD))}</span>`);
    if (!it.length) throw 0;
    $('#ticker .tick-in').innerHTML = it.join('') + it.join('');
    try { localStorage.setItem('tasitim.fxLast', JSON.stringify({ h: it.join(''), t: Date.now() })); } catch {}
  }).catch(() => { let l = null; try { l = JSON.parse(localStorage.getItem('tasitim.fxLast')); } catch {} if (l && l.h && Date.now() - l.t < 7 * 864e5) { $('#ticker .tick-in').innerHTML = l.h + l.h; return; } $('#ticker').style.visibility = 'hidden'; });

  /* kampanya kaydırma */
  $('.arrows').onclick = e => { const b = e.target.closest('[data-cp]'); if (!b) return; const el = $('#cps'); el.scrollBy({ left: +b.dataset.cp * (el.querySelector('.cp').offsetWidth + 20), behavior: 'smooth' }); };

  /* kayan telefon: görünen adıma göre ekran değişir */
  const scr = $('.story-phone .ph-scr');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { scr.dataset.screen = e.target.dataset.k; $('.story-phone').dataset.k = e.target.dataset.k; $$('.step14').forEach(s => s.classList.toggle('on', s === e.target)); } }), { rootMargin: '-45% 0px -45% 0px' });
  $$('.step14').forEach(s => io.observe(s));
  T.installPrompt();
};

/* PWA yükleme */
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; });
T.installPrompt = () => $$('[data-install]').forEach(b => b.onclick = async () => {
  if (deferredInstall) { deferredInstall.prompt(); const r = await deferredInstall.userChoice; T.toast(r.outcome === 'accepted' ? 'Taşıtım yüklendi' : 'Yükleme iptal edildi'); deferredInstall = null; return; }
  T.modal('Uygulamayı yükle', `<p>Tarayıcının menüsünden yükleyebilirsin:</p><ul class="muted"><li><b>Android / Chrome:</b> ⋮ menü › <i>Uygulamayı yükle</i> veya <i>Ana ekrana ekle</i></li><li><b>iPhone / Safari:</b> Paylaş ${ic('share', 'tiny')} › <i>Ana Ekrana Ekle</i></li><li><b>Bilgisayar / Chrome, Edge:</b> adres çubuğundaki yükle simgesi</li></ul>${location.protocol === 'file:' ? T.note('Yükleme için site bir web sunucusundan (https) açılmalıdır. Dosyadan açıldığında tarayıcılar kurulum sunmaz.', true) : ''}`);
});

/* ===================== ARAÇLAR ===================== */
T.pages.araclar = () => {
  const all = T.allCars();
  const brands = [...new Set(all.map(c => c.brand))].sort((a, b) => a.localeCompare(b, 'tr'));
  const cities = [...new Set(all.map(c => c.city))].sort((a, b) => a.localeCompare(b, 'tr'));
  const P = new URLSearchParams(location.search);
  document.title = 'Satılık araçlar | Taşıtım';
  const chips = [['', 'Tümü'], ['body=SUV', 'SUV'], ['body=Sedan', 'Sedan'], ['body=Hatchback', 'Hatchback'], ['fuel=Elektrik', 'Elektrikli'], ['fuel=Hibrit', 'Hibrit'], ['select=1', 'Taşıtım Select'], ['clean=1', 'Hasar kaydı yok']];
  $('#app').innerHTML = `
  <section class="lst-head"><div class="wrap">
    <nav class="crumbs" aria-label="Konum"><a href="index.html">Ana sayfa</a><span>/</span><span aria-current="page">Satılık araçlar</span></nav>
    <div class="lst-title"><h1>Satılık araçlar</h1><p id="count" class="muted" aria-live="polite"></p></div>
    <div class="lst-chips" role="group" aria-label="Hızlı filtreler">${chips.map(([q, t]) => `<button type="button" data-chip="${q}">${t}</button>`).join('')}</div>
  </div></section>
  <div class="wrap lst">
    <aside class="lst-side" aria-label="Filtreler">
      <div class="lst-side-h"><b>Filtreler</b><button type="button" class="link" id="reset">Temizle</button></div>
      <form id="flt" class="lst-form">
        <div class="field"><label for="q">Ara</label><input id="q" name="q" type="search" placeholder="Marka, model, donanım" value="${esc(P.get('q') || '')}"></div>
        ${T.field('brand', 'Marka', { opts: ['Tümü', ...brands], val: P.get('brand') || 'Tümü', req: false })}
        <div class="field"><label>Fiyat (₺)</label><div class="row" style="flex-wrap:nowrap;gap:8px"><input class="input" name="minP" type="number" min="0" placeholder="En az" aria-label="En az fiyat" value="${esc(P.get('minP') || '')}"><input class="input" name="maxP" type="number" min="0" placeholder="En çok" aria-label="En çok fiyat" value="${esc(P.get('maxP') || '')}"></div></div>
        ${T.field('minY', 'Model yılı', { opts: [['', 'Tümü'], ...Array.from({ length: 12 }, (_, i) => { const y = new Date().getFullYear() - i; return [y, y + ' ve sonrası']; })], val: P.get('minY') || '', req: false })}
        ${T.field('maxKm', 'Kilometre', { opts: [['', 'Tümü'], ['20000', '20.000 km’ye kadar'], ['50000', '50.000 km’ye kadar'], ['100000', '100.000 km’ye kadar'], ['150000', '150.000 km’ye kadar']], val: P.get('maxKm') || '', req: false })}
        ${T.field('fuel', 'Yakıt', { opts: ['Tümü', 'Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG & Benzin'], val: P.get('fuel') || 'Tümü', req: false })}
        ${T.field('gear', 'Vites', { opts: ['Tümü', 'Otomatik', 'Manuel'], val: P.get('gear') || 'Tümü', req: false })}
        ${T.field('body', 'Kasa', { opts: ['Tümü', 'Sedan', 'SUV', 'Hatchback', 'Station Wagon', 'Coupe','Pickup','MPV'], val: P.get('body') || 'Tümü', req: false })}
        ${T.field('city', 'Şehir', { opts: ['Tümü', ...cities], val: P.get('city') || 'Tümü', req: false })}
        ${T.field('dmg', 'Hasar durumu', { opts: [['Tümü', 'Tümü'], ['yok', 'Hasarsız'], ['var', 'Hasarlı (hepsi)'], ...Object.entries(T.DAMAGE_TYPES || {}).map(([k, n]) => [k, n])], val: P.get('dmg') || 'Tümü', req: false })}
        <label class="check"><input type="checkbox" name="select" value="1" ${P.get('select') ? 'checked' : ''}> Yalnız Taşıtım Select</label>
        <label class="check"><input type="checkbox" name="clean" value="1" ${P.get('clean') ? 'checked' : ''}> Hasar kaydı olmayanlar</label>
      </form>
      <button type="button" class="btn btn-outline btn-block" id="save-search">${ic('bell')} Bu aramayı kaydet</button>
    </aside>
    <div class="lst-main">
      <div class="lst-bar"><button type="button" class="btn btn-outline lst-open" aria-controls="flt">${ic('filter')} Filtreler</button><div class="lst-sort"><label for="sort">Sırala</label><select id="sort" name="sort" class="input">${[['', 'Önerilen'], ['pa', 'Fiyat: artan'], ['pd', 'Fiyat: azalan'], ['y', 'En yeni model'], ['k', 'En düşük km'], ['n', 'En yeni ilan']].map(([v, t]) => `<option value="${v}" ${P.get('sort') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <div class="active-filters" id="active-filters" aria-label="Aktif filtreler"></div><div class="cars lst-grid" id="list"></div>
    </div>
  </div>`;
  const chipSync = () => { const v = formData($('#flt')); $$('[data-chip]').forEach(b => { const q = b.dataset.chip; const on = !q ? !['body', 'fuel', 'select', 'clean', 'trphoto'].some(k => v[k] && v[k] !== 'Tümü') : q.split('=').reduce((k, x) => v[k] === x); b.setAttribute('aria-pressed', on); }); };
  $('.lst-chips').onclick = e => { const b = e.target.closest('[data-chip]'); if (!b) return; const fm = $('#flt'); ['body', 'fuel'].forEach(k => fm[k].value = 'Tümü'); fm.select.checked = false; fm.clean.checked = false; const q = b.dataset.chip; if (q) { const [k, x] = q.split('='); if (fm[k].type === 'checkbox') fm[k].checked = true; else fm[k].value = x; } fm.dispatchEvent(new Event('change')); };
  $('.lst-open').onclick = () => document.body.classList.toggle('lst-filters-open');
  const f = $('#flt');
  const norm = s => String(s).toLocaleLowerCase('tr');
  const run = () => {
    const v = formData(f); v.sort = $('[name=sort]').value;
    let list = T.allCars().filter(c => {
      const q = norm(v.q || '').trim();
      return (!q || q.split(/\s+/).every(w => norm(`${c.brand} ${c.model} ${c.trim} ${c.city} ${c.fuel} ${c.color} ${c.body}`).includes(w)))
        && (v.brand === 'Tümü' || c.brand === v.brand) && (v.city === 'Tümü' || c.city === v.city) && (v.fuel === 'Tümü' || c.fuel === v.fuel)
        && (v.gear === 'Tümü' || c.gear === v.gear) && (v.body === 'Tümü' || c.body === v.body)
        && (!v.minP || c.price >= +v.minP) && (!v.trphoto || c.localTR) && (!v.maxP || c.price <= +v.maxP) && (!v.minY || c.year >= +v.minY) && (!v.maxKm || c.km <= +v.maxKm)
        && (!v.select || c.select) && (!v.clean || (c.tramer === 0 && !c.damage)) && (!v.trphoto || c.localTR) && (!v.dmg || v.dmg === 'Tümü' || (v.dmg === 'yok' ? !c.damage : v.dmg === 'var' ? !!c.damage : c.damage?.type === v.dmg));
    });
    const s = { pa: (a, b) => a.price - b.price, pd: (a, b) => b.price - a.price, y: (a, b) => b.year - a.year, k: (a, b) => a.km - b.km, n: (a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')) }[v.sort];
    if (s) list = list.sort(s); else { list.sort((a,b)=>Number(!!b.user)-Number(!!a.user)||(b.listedAt||0)-(a.listedAt||0)); if (T.diversify) list = T.diversify(list); }
    $('#count').textContent = `${num(list.length)} ilan`; chipSync();
    const active = Object.entries(v).filter(([k,x])=>k!=='sort' && x && x!=='Tümü');
    $('.lst-open').innerHTML = `${ic('filter')} Filtreler${active.length?' ('+active.length+')':''}`;
    $('#active-filters').innerHTML = active.map(([k,x])=>`<button type="button" data-clear-filter="${esc(k)}">${esc(({trphoto:'Türk plakalı fotoğraf',select:'Select',clean:'Hasar kaydı yok',dmg:({yok:'Hasarsız',var:'Hasarlı'})[x]||(T.DAMAGE_TYPES||{})[x]||x,minP:'Min. '+tl(x),maxP:'Maks. '+tl(x),minY:x+' ve sonrası',maxKm:'≤ '+num(x)+' km'})[k]||x)} ${ic('x')}</button>`).join('');
    T._lst = list; T._lstN = 12;
    $('#list').innerHTML = list.length ? list.slice(0, T._lstN).map(T.carCard).join('') : T.empty('search', 'Bu kriterlere uygun ilan yok', 'Filtreleri gevşetmeyi veya aramayı kaydedip yeni ilanlardan haberdar olmayı dene.');
    T.lstMore();
    const p = new URLSearchParams(Object.entries(v).filter(([, x]) => x && x !== 'Tümü')); history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
    return v;
  };
  $('#active-filters').onclick = e => { const b=e.target.closest('[data-clear-filter]'); if(!b)return; const field=f.elements.namedItem(b.dataset.clearFilter); if (!field)return; if(field.type==='checkbox')field.checked=false;else if(field.tagName==='SELECT')field.selectedIndex=0;else field.value='';run(); };
  f.addEventListener('input', debounce(run, 200)); f.addEventListener('change', run); $('[name=sort]').onchange = run;
  f.onsubmit = e => { e.preventDefault(); run(); };
  $('#reset').onclick = () => { f.reset(); $$('select', f).forEach(s => s.selectedIndex = 0); $$('input', f).forEach(i => i.type === 'checkbox' ? i.checked = false : i.value = ''); run(); };
  $('#save-search').onclick = async () => {
    if (!await T.requireAuth('Kayıtlı aramalar hesabına bağlanır.')) return;
    const v = run(); const label = [v.q, v.brand, v.fuel, v.city, v.maxP && '≤' + tl(v.maxP)].filter(x => x && x !== 'Tümü').join(' · ') || 'Tüm ilanlar';
    await T.API.create('searches', { label, params: v }); T.toast('Arama kaydedildi. Uygun yeni ilan eklendiğinde bildirim alacaksın.', { href: 'hesap.html#aramalar', action: 'Aramalarım' });
  };
  run();
};

T.lstMore = () => {
  let m = $('#lst-more'); if (!m) { $('#list').insertAdjacentHTML('afterend', '<div class="lst-more" id="lst-more"><p class="muted" aria-live="polite"></p><button type="button" class="btn btn-outline btn-lg">Daha fazla göster</button></div>'); m = $('#lst-more'); m.querySelector('button').onclick = () => { const from = T._lstN; T._lstN += 12; $('#list').insertAdjacentHTML('beforeend', T._lst.slice(from, T._lstN).map(T.carCard).join('')); T.lstMore(); }; }
  const n = T._lst.length, shown = Math.min(T._lstN, n);
  m.hidden = !n; m.querySelector('p').textContent = `${num(n)} ilandan ${num(shown)} tanesi gösteriliyor`; m.querySelector('button').hidden = shown >= n;
};

/* Kayıtlı arama eşleşmesi */
T.matchSearch = (c, v) => (!v.brand || v.brand === 'Tümü' || c.brand === v.brand) && (!v.fuel || v.fuel === 'Tümü' || c.fuel === v.fuel) && (!v.city || v.city === 'Tümü' || c.city === v.city) && (!v.trphoto || c.localTR) && (!v.maxP || c.price <= +v.maxP) && (!v.minY || c.year >= +v.minY) && (!v.q || `${c.brand} ${c.model} ${c.trim}`.toLocaleLowerCase('tr').includes(String(v.q).toLocaleLowerCase('tr')));

/* ===================== ARAÇ DETAY ===================== */
T.pages.arac = () => {
  const id = document.body.dataset.id || qs('id'); const c = T.car(id);
  if (!c) { $('#app').innerHTML = `<div class="wrap page">${T.empty('car', 'İlan bulunamadı', 'İlan kaldırılmış ya da bağlantı hatalı olabilir.', '<a class="btn btn-primary" href="araclar.html">Tüm ilanlar</a>')}</div>`; return; }
  document.title = `${T.carName(c)} ${c.trim || ''} | Taşıtım`;
  const u = T.Auth.user(); const mine = c.user && u && c.owner === u.email;
  const similar = T.uniqueModels(T.allCars().filter(x => x.id !== c.id && (x.base || x.id) !== (c.base || c.id) && (x.body === c.body || Math.abs(x.price - c.price) < c.price * .35))).slice(0, 3);
  const monthly = (() => { const P = c.price * .6, r = .0349, n = 24; return P * r / (1 - (1 + r) ** -n); })();
  $('#app').innerHTML = `<div class="wrap page">
    <nav class="crumbs" style="color:var(--muted);margin-bottom:18px"><a href="index.html">Ana sayfa</a><span>/</span><a href="araclar.html">Araçlar</a><span>/</span><a href="araclar.html?brand=${encodeURIComponent(c.brand)}">${esc(c.brand)}</a><span>/</span><span>${esc(c.model)}</span></nav>
    <div class="detail">
      <div class="stack">
        <div class="gallery v25-gallery">${T.img(c, 1920, 'id="main-img"')}<button type="button" id="photo-zoom" class="photo-zoom" aria-label="Fotoğrafı büyüt">${ic('eye')} Fotoğrafı büyüt</button></div>
        <div class="v25-credit" id="credit" hidden></div>
        <div class="v25-mobile-summary"><div><small>${esc(c.city)}</small><b>${esc(T.carName(c))}</b><strong>${tl(c.price)}</strong></div><a class="btn btn-outline btn-sm" href="#listing-actions">İlan bilgileri ${ic('right')}</a></div>
        <div class="thumbs" id="thumbs"></div>
        <div class="keyfacts">${[['calendar', 'Model yılı', c.year], ['route', 'Kilometre', num(c.km) + ' km'], ['fuel', 'Yakıt', c.fuel], ['gear', 'Vites', c.gear], ['bolt', 'Güç', c.hp ? c.hp + ' hp' : '—']].map(([i, k, v]) => `<div>${ic(i)}<span><small>${k}</small><b>${esc(v)}</b></span></div>`).join('')}</div>
        <div class="card"><div class="card-head"><h3>Özellikler</h3><span class="tiny">İlan no: ${T.listingNo(c)}</span></div>
          <div class="specs">${[['Marka', c.brand], ['Model', c.model], ['Donanım', c.trim || '—'], ['Model yılı', c.year], ['Kilometre', num(c.km) + ' km'], ['Yakıt', c.fuel], ['Vites', c.gear], ['Kasa', c.body || '—'], ['Renk', c.color || '—'], ['Motor', c.engine || '—'], ['Güç', c.hp ? c.hp + ' hp' : '—'], ['Şehir', c.city]].map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div></div>
        ${c.features?.length ? `<div class="card"><h3>Donanım</h3><div class="features mt">${c.features.map(x => `<span class="badge">${ic('check')} ${esc(x)}</span>`).join('')}</div></div>` : ''}
        <div class="card"><div class="card-head"><h3>Boya, değişen ve hasar</h3><span class="badge ${c.tramer ? 'amber' : 'green'}">${c.tramer == null ? 'Bilgi yok' : c.tramer ? 'Hasar kaydı: ' + tl(c.tramer) : 'Hasar kaydı yok'}</span></div>
          <div class="bodymap">${['Kaput', 'Tavan', 'Bagaj', 'Ön tampon', 'Arka tampon', 'Sol ön çamurluk', 'Sağ ön çamurluk', 'Sol ön kapı', 'Sağ ön kapı', 'Sol arka kapı', 'Sağ arka kapı', 'Sol arka çamurluk'].map(p => { const ch = (c.changed || []).includes(p), pa = (c.painted || []).includes(p); return `<div style="${ch ? 'background:#ffeceb;color:#c22d32' : pa ? 'background:#fff6e0;color:#a16207' : ''}"><span>${p}</span><b>${c.tramer==null ? 'Bilinmiyor' : ch ? 'Değişen' : pa ? 'Boyalı' : 'Orijinal'}</b></div>`; }).join('')}</div>
          <p class="tiny mt">Beyan satıcıya aittir. Satın almadan önce bağımsız ekspertiz yaptırmanı öneririz.</p></div>
        ${c.desc ? `<div class="card"><h3>Açıklama</h3><p class="mt" style="white-space:pre-line">${esc(c.desc)}</p></div>` : ''}
        <div class="card" id="safety"><div class="card-head"><h3>Güvenlik ve geri çağırma</h3><span class="tiny">Kaynak: NHTSA</span></div><p class="small muted">Yükleniyor…</p></div>
      </div>
      <aside class="sticky stack" id="listing-actions">
        <div class="card pad-lg">
          <p class="small">${esc(c.city)} · ${esc(c.seller || "Bireysel")}${c.listedAt ? ' · ' + ago(new Date(c.listedAt).toISOString()) : ''} ${c.user ? '· ' + ago(c.createdAt) : ''}</p>
          <h1 style="font-size:30px;margin:8px 0 4px">${esc(T.carName(c))}</h1><p>${esc(c.trim || '')}</p>
          <div class="price" style="font-size:36px;margin:16px 0 2px">${tl(c.price)}</div>
          <p class="small" id="fxline">&nbsp;</p>${(() => { const n = T.newPriceFor && T.newPriceFor(c.brand, c.model); return n ? `<p class="small nc-ref">${ic('tag')} <span>Bu modelin sıfırı <b>${tl(n.price)}</b>’den başlıyor${n.camp ? ' (kampanyalı)' : ''}. <a class="link" href="sifir.html?brand=${encodeURIComponent(Object.keys(T.NEWCARS_SRC).find(k => k === c.brand || k.includes(c.brand)) || '')}&q=${encodeURIComponent(n.model)}">Sıfır fiyatları</a></span></p>` : ''; })()}
          <div class="note mt">${ic('coins')}<span>%40 peşinat, 24 ay vade ile aylık yaklaşık <b>${tl(Math.round(monthly))}</b> · <a class="link" href="finansman.html?price=${c.price}&down=${Math.round(c.price * .4)}&term=24">Kredini hesapla</a></span></div>
          <div class="stack mt">
            ${mine ? `<a class="btn btn-primary btn-lg btn-block" href="hesap.html#ilanlar">${ic('edit')} İlanımı yönet</a>` : `<button class="btn btn-accent btn-lg btn-block" data-act="msg">${ic('msg')} Satıcıya mesaj gönder</button>
            <div class="duo"><button class="btn btn-outline" data-act="offer">${ic('tag')} Teklif ver</button><button class="btn btn-outline" data-act="test">${ic('calendar')} Test sürüşü</button></div>`}
            <div class="more-acts"><a href="ekspertiz.html?arac=${encodeURIComponent(c.id)}">${ic('shield')}<span><b>Ekspertiz randevusu</b><small>EKSPERTIZ10 ile %10 indirim</small></span>${ic('right')}</a><a href="sigorta.html?arac=${encodeURIComponent(c.id)}">${ic('umbrella')}<span><b>Kasko teklifi al</b><small>Üç teminat seviyesi</small></span>${ic('right')}</a><a href="arac-gecmisi.html">${ic('doc')}<span><b>Araç geçmişini sorgula</b><small>Şasi numarasıyla</small></span>${ic('right')}</a></div>
          </div>
          <div class="row mt" style="justify-content:space-between"><button class="btn btn-ghost btn-sm" data-fav="${esc(c.id)}" aria-pressed="${T.favs().includes(c.id)}">${ic('heart')} Favori</button><label class="btn btn-ghost btn-sm"><input type="checkbox" data-cmp="${esc(c.id)}" ${T.cmp().includes(c.id) ? 'checked' : ''}> Karşılaştır</label><button class="btn btn-ghost btn-sm" data-act="share">${ic('share')} Paylaş</button></div>
        </div>
        <div class="card"><div class="row"><span class="avatar" style="width:44px;height:44px">${esc((c.sellerName || 'S')[0])}</span><div><b>${esc(c.sellerName || 'Satıcı')}</b><p class="small">${c.seller === 'Galeri' ? 'Kurumsal galeri' : 'Bireysel satıcı'}</p></div></div>
          ${T.note('Kapora göndermeden önce aracı mutlaka gör ve noter satışını bekle. Taşıtım ödeme aracılığı yapmaz.', true)}</div>
      </aside>
    </div>
    ${similar.length ? `<section class="section tight" style="padding-bottom:0"><h2 class="mb">Benzer araçlar</h2><div class="cars">${similar.map(T.carCard).join('')}</div></section>` : ''}
  </div>`;
  // galeri: Wikipedia görseli + Commons araması
  const main = $('#main-img');
  const setCredit = p => { return; const cr = $('#credit'); cr.innerHTML = `<span>Fotoğraf: <a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.author)}</a> · <a href="${esc(p.licenseUrl||p.page)}" target="_blank" rel="noopener">${esc(p.license)}</a></span><a href="photo-credits.html">Kaynaklar</a>`; cr.hidden=false; };
  setCredit(c.imageCredit);
  $('#photo-zoom').onclick=()=>{const src=main.currentSrc||main.src;if(!src||src.startsWith('data:image/gif')){T.toast('Fotoğraf henüz yüklenemedi.',{err:true});return;} T.modal(esc(T.carName(c)),`<img class="full-car-photo" src="${esc(src)}" alt="${esc(T.carName(c))} tam fotoğraf">${c.imageCredit?`<p class="tiny mt">Fotoğraf: <a class="link" href="${esc(c.imageCredit.page)}" target="_blank" rel="noopener">${esc(c.imageCredit.author)}</a> · ${esc(c.imageCredit.license)}</p>`:''}`,{wide:true,cls:'photo-dialog'});};
  main.addEventListener('photo', e => setCredit(e.detail));
  if (c.photos?.length > 1) {
    $('#thumbs').innerHTML = c.photos.map((p, i) => `<button aria-pressed="${i === 0}" data-i="${i}"><img src="${esc(p)}" alt=""></button>`).join('');
    $('#thumbs').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; main.src = c.photos[b.dataset.i]; $$('#thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
  }
  T.ext.fx().then(r => $('#fxline').textContent = `≈ ${num(Math.round(c.price / r.EUR))} € · ${num(Math.round(c.price / r.USD))} $ (${r.src})`).catch(() => {});
  // NHTSA güvenlik
  (async () => {
    const box = $('#safety'); const parts = [];
    const [s, r] = await Promise.all([T.ext.safety(c.brand, c.model, c.year).catch(() => null), T.ext.recalls(c.brand, c.model, c.year).catch(() => null)]);
    const stars = n => n && n !== 'Not Rated' ? '★'.repeat(+n) + '☆'.repeat(5 - +n) : 'Test edilmedi';
    if (s) parts.push(`<div class="specs" style="grid-template-columns:repeat(4,1fr)">${[['Genel', s.overall], ['Önden çarpma', s.front], ['Yandan çarpma', s.side], ['Devrilme', s.rollover]].map(([k, v]) => `<div><span>${k}</span><b style="color:var(--amber)">${stars(v)}</b></div>`).join('')}</div><p class="tiny mt">${esc(s.desc || '')} · ABD NCAP testi</p>`);
    if (r) parts.push(r.length ? `<div class="mt"><b>${r.length} geri çağırma kaydı</b> (${c.year} model)<div class="acc mt">${r.slice(0, 4).map(x => `<details><summary>${esc(x.component || 'Bileşen')} <span class="tiny">${esc(x.id || '')}</span></summary><div><p>${esc(x.summary || '')}</p>${x.remedy ? `<p class="mt"><b>Çözüm:</b> ${esc(x.remedy)}</p>` : ''}</div></details>`).join('')}</div></div>` : `<p class="mt">${ic('checkc', 'tiny')} ${c.year} ${esc(c.brand)} ${esc(c.model)} için NHTSA’da geri çağırma kaydı yok.</p>`);
    box.innerHTML = `<div class="card-head"><h3>Güvenlik ve geri çağırma</h3><span class="tiny">Kaynak: NHTSA (ABD)</span></div>` + (parts.join('') || `<p class="small muted">Bu model ABD pazarında satılmadığı için NHTSA güvenlik ve geri çağırma verisi bulunmuyor. Avrupa güvenlik testi sonuçları için <a class="link" href="https://www.euroncap.com/tr" target="_blank" rel="noopener">Euro NCAP</a> sayfasına bakabilirsin.</p>`) + `<p class="tiny mt">Türkiye’deki geri çağırma kampanyaları için yetkili servise şasi numarasıyla danışın.</p>`;
  })();
  // eylemler
  $('#app').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'share') { const url = location.href; try { if (navigator.share) await navigator.share({ title: T.carName(c), url }); else { await navigator.clipboard.writeText(url); T.toast('Bağlantı kopyalandı'); } } catch {} return; }
    if (!await T.requireAuth('Satıcıyla iletişim için giriş yapmalısın.')) return;
    if (a === 'msg' || a === 'offer') {
      const d = T.modal(a === 'msg' ? 'Satıcıya mesaj' : 'Fiyat teklifi', `<form class="stack">${a === 'offer' ? T.field('amount', 'Teklifin (₺)', { type: 'number', val: Math.round(c.price * .95 / 1000) * 1000, attrs: `min="${Math.round(c.price * .5)}" max="${c.price}" step="1000"`, hint: 'İlan fiyatı: ' + tl(c.price) }) : ''}${T.field('text', 'Mesajın', { type: 'textarea', val: a === 'msg' ? `Merhaba, ${T.carName(c)} ilanınızla ilgileniyorum. Araç hâlâ satışta mı?` : 'Merhaba, aracınız için teklifimi iletiyorum.', attrs: 'maxlength="800"' })}<button class="btn btn-primary btn-lg">Gönder</button></form>`);
      d.querySelector('form').onsubmit = async ev => { ev.preventDefault(); if (!T.validate(ev.target)) return; const v = formData(ev.target);
        await T.API.create('messages', { carId: c.id, car: T.carName(c), to: c.sellerName, text: v.text, amount: v.amount ? +v.amount : null, kind: a });
                T.notify(a === 'offer' ? 'Teklifin iletildi' : 'Mesajın iletildi', `${T.carName(c)} · ${c.sellerName}`, 'hesap.html#mesajlar'); d.close(); T.toast(a === 'offer' ? 'Teklifin satıcıya iletildi' : 'Mesajın gönderildi', { href: 'hesap.html#mesajlar', action: 'Mesajlar' }); };
    }
    if (a === 'test') {
      const d = T.modal('Test sürüşü randevusu', `<form class="stack">${T.field('date', 'Tarih', { type: 'date', val: todayISO(1), attrs: `min="${todayISO(1)}" max="${todayISO(30)}"` })}<div class="field"><span>Saat</span><div data-slots></div></div>${T.field('note', 'Not', { type: 'textarea', req: false, attrs: 'placeholder="Ehliyet sınıfı, ek talepler…"' })}<button class="btn btn-primary btn-lg">Randevuyu onayla</button></form>`);
      const f = d.querySelector('form'); const slots = () => f.querySelector('[data-slots]').innerHTML = T.slots('time', T.takenSlots('test', f.date.value));
      slots(); f.date.onchange = slots;
      f.onsubmit = async ev => { ev.preventDefault(); if (!T.validate(f)) return; const v = formData(f); await T.book('test', 'Test sürüşü', `${T.carName(c)} · ${c.city}`, { date: v.date, time: v.time, carId: c.id }); d.close(); T.toast('Test sürüşü randevun oluşturuldu', { href: 'hesap.html#islemler' }); };
    }
  });
};

/* ===================== KARŞILAŞTIR ===================== */
T.pages.karsilastir = () => {
  const qIds = (new URLSearchParams(location.search).get('ids') || '').split(',').map(x => x.trim()).filter(x => T.car(x)).slice(0, 3);
  if (qIds.length) T.Store.set('compare', qIds);
  const all = T.CARS.filter(c => !c.gen || T.cmp().includes(c.id)).sort((a, b) => T.carName(a).localeCompare(T.carName(b), 'tr'));
  const pairs = [['togg', 'tesla', 'Elektrikli SUV'], ['egea', 'clio', 'Şehir için ekonomik'], ['passat', 'superb', 'Geniş sedan'], ['tucson', 'sportage', 'Aile SUV’u']].filter(p => T.car(p[0]) && T.car(p[1]));
  const picker = cars => cars.length >= 3 ? '' : `<form class="cmp-pick" id="cmp-pick"><label class="sr-only" for="cmp-sel">Karşılaştırmaya araç ekle</label><select id="cmp-sel" required><option value="">Araç seç…</option>${all.filter(c => !cars.some(x => x.id === c.id)).map(c => `<option value="${esc(c.id)}">${esc(T.carName(c))} · ${c.year} · ${tl(c.price)}</option>`).join('')}</select><button class="btn btn-primary">Ekle</button></form>`;
  const draw = () => {
    const cars = T.cmp().map(T.car).filter(Boolean);
    if (cars.length >= 2) history.replaceState(null, '', 'karsilastir.html?ids=' + cars.map(c => c.id).join(','));
    else if (location.search) history.replaceState(null, '', 'karsilastir.html');
    const rows = [['Fiyat', c => tl(c.price), 'price', 'min'], ['Model yılı', c => c.year, 'year', 'max'], ['Kilometre', c => num(c.km) + ' km', 'km', 'min'], ['Yakıt', c => c.fuel], ['Vites', c => c.gear], ['Kasa', c => c.body], ['Motor', c => c.engine || '—'], ['Güç', c => c.hp ? c.hp + ' hp' : '—', 'hp', 'max'], ['Hasar kaydı', c => c.tramer ? tl(c.tramer) : 'Yok', 'tramer', 'min'], ['Şehir', c => c.city], ['Select', c => c.select ? '✓' : '—']];
    const best = (k, m) => { const v = cars.map(c => +c[k] || 0); return m === 'min' ? Math.min(...v) : Math.max(...v); };
    $('#app').innerHTML = `<section class="page-hero"><div class="wrap"><nav class="crumbs"><a href="index.html">Ana sayfa</a><span>/</span><span>Karşılaştır</span></nav><h1>Araç karşılaştırma</h1><p>En fazla 3 aracı yan yana incele. En iyi değerler vurgulanır.</p></div></section>
    <div class="wrap page">${cars.length < 2 ? `<div class="cmp-empty">${T.empty('layers', cars.length ? 'Bir araç daha seç' : 'Karşılaştırmak istediğin araçları seç', cars.length ? esc(T.carName(cars[0])) + ' listende. Yanına koymak istediğin aracı aşağıdan seç.' : 'Aşağıdan en fazla 3 araç seç ya da ilan kartlarındaki “Karşılaştır” kutusunu işaretle.', picker(cars))}${cars.length ? '' : `<div class="cmp-sugg"><h3>Hazır karşılaştırmalar</h3><div class="cmp-pairs">${pairs.map(([a, b, t]) => `<a class="cmp-pair" href="karsilastir.html?ids=${a},${b}"><span class="cmp-thumbs">${T.img(T.car(a), 320)}${T.img(T.car(b), 320)}</span><b>${esc(T.carName(T.car(a)))} ile ${esc(T.carName(T.car(b)))}</b><small class="muted">${t}</small></a>`).join('')}</div></div>`}</div>` : `
      <div class="table-wrap"><table><thead><tr><th style="width:180px"></th>${cars.map(c => `<th style="text-transform:none;letter-spacing:0;background:var(--bg)"><div class="car-media" style="border-radius:10px;width:260px;max-width:100%">${T.img(c, 640)}</div><a href="${T.carHref(c)}" style="display:block;margin-top:10px;font:800 16px var(--display);color:var(--ink)">${esc(T.carName(c))}</a><span class="small muted">${esc(c.trim || '')}</span><br><button class="link small" data-rm="${esc(c.id)}">Listeden çıkar</button></th>`).join('')}</tr></thead>
      <tbody>${rows.map(([n, f, k, m]) => `<tr><td><b>${n}</b></td>${cars.map(c => `<td style="${k && m && +c[k] === best(k, m) ? 'color:var(--green);font-weight:800' : ''}">${esc(f(c))}</td>`).join('')}</tr>`).join('')}
      <tr><td><b>Donanım</b></td>${cars.map(c => `<td style="white-space:normal;font-size:13px">${(c.features || []).map(esc).join(', ') || '—'}</td>`).join('')}</tr></tbody></table></div>
      <div class="row mt cmp-acts">${picker(cars)}<button class="btn btn-ghost" type="button" id="cmp-share">${ic('share')} Bağlantıyı kopyala</button><button class="btn btn-outline" type="button" id="clr">Listeyi temizle</button></div>`}</div>`;
    T.hydratePhotos?.($('#app'));
    $('#cmp-pick') && ($('#cmp-pick').onsubmit = e => { e.preventDefault(); const v = $('#cmp-sel').value; if (!v) return; if (T.toggleCmp(v) !== false) draw(); });
    $('#cmp-share') && ($('#cmp-share').onclick = async () => { try { await navigator.clipboard.writeText(location.href); T.toast('Karşılaştırma bağlantısı kopyalandı.'); } catch (e) { T.toast('Bağlantı: ' + location.href); } });
    $$('[data-rm]').forEach(b => b.onclick = () => { T.Store.set('compare', T.cmp().filter(x => x !== b.dataset.rm)); draw(); });
    $('#clr') && ($('#clr').onclick = () => { T.Store.set('compare', []); draw(); });
  };
  draw();
};

/* ===================== HESAP ===================== */
T.pages.hesap = () => {
  const u = T.Auth.user();
  if (!u) {
    $('#app').innerHTML = `<section class="page-hero"><div class="wrap"><h1>Hesabım</h1><p>İlanlarını, randevularını, favorilerini ve garajını tek yerden yönet.</p></div></section>
    <div class="wrap page" style="max-width:560px">${T.empty('user', 'Giriş yapmadın', 'Devam etmek için giriş yap veya ücretsiz hesap oluştur.', '<button class="btn btn-primary btn-lg" data-login>Giriş yap / Kayıt ol</button>')}</div>`;
    return;
  }
  const tabs = [['ozet', 'Özet'], ['ilanlar', 'İlanlarım'], ['islemler', 'Randevu & işlemler'], ['favoriler', 'Favoriler'], ['mesajlar', 'Mesajlar'], ['aramalar', 'Kayıtlı aramalar'], ['ayarlar', 'Ayarlar']];
  $('#app').innerHTML = `<section class="page-hero"><div class="wrap"><nav class="crumbs"><a href="index.html">Ana sayfa</a><span>/</span><span>Hesabım</span></nav><div class="head-row"><span class="avatar" style="width:56px;height:56px;font-size:20px">${esc(u.name.split(' ').map(x => x[0]).slice(0, 2).join(''))}</span><div><h1 style="margin:0">${esc(u.name)}</h1><p>${esc(u.email)} · ${fdate(u.createdAt, { month: 'long', year: 'numeric' })} tarihinden beri üye</p></div></div></div></section>
  <div class="wrap page"><div class="tabs" role="tablist" id="tabs"></div><div class="mt-lg" id="pane"></div></div>`;
  const counts = () => ({ ilanlar: T.API.mine('listings').length, islemler: T.API.mine('bookings').length + T.API.mine('orders').length, favoriler: T.favs().length, mesajlar: T.API.mine('messages').length, aramalar: T.API.mine('searches').length });
  const go = k => {
    if (!tabs.some(t => t[0] === k)) k = 'ozet';
    const cn = counts();
    $('#tabs').innerHTML = tabs.map(([t, n]) => `<button role="tab" aria-selected="${t === k}" data-t="${t}">${n}${cn[t] ? `<span class="count">${cn[t]}</span>` : ''}</button>`).join('');
    history.replaceState(null, '', '#' + k);
    const P = $('#pane');
    const statusBadge = s => `<span class="status ${s === 'iptal' ? 'no' : s === 'tamamlandı' ? 'info' : s === 'beklemede' ? 'wait' : 'ok'}">${esc(s)}</span>`;
    if (k === 'ozet') {
      const g = T.API.mine('garage'); const bk = T.API.mine('bookings').filter(b => b.status !== 'iptal' && b.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date));
      P.innerHTML = `<div class="kpis">${[['İlanlarım', cn.ilanlar, 'ilanlar'], ['Yaklaşan randevu', bk.length, 'islemler'], ['Garajdaki araç', g.length, ''], ['Favoriler', cn.favoriler, 'favoriler']].map(([n, v, t]) => `<a class="kpi" href="${t ? '#' + t : 'garaj.html'}" data-t="${t}"><span>${n}</span><b>${v}</b></a>`).join('')}</div>
      <div class="grid g2 mt-lg"><div class="card"><div class="card-head"><h3>Yaklaşan randevular</h3><a class="link small" href="#islemler" data-t="islemler">Tümü</a></div>${bk.length ? `<div class="list">${bk.slice(0, 4).map(b => `<div class="item"><span class="svc-ico">${ic('calendar')}</span><div class="grow"><b>${esc(b.title)}</b><small>${fdate(b.date)} ${esc(b.time || '')} · ${esc(b.detail)}</small></div></div>`).join('')}</div>` : '<p class="muted">Yaklaşan randevun yok.</p>'}</div>
      <div class="card"><div class="card-head"><h3>Hızlı erişim</h3></div><div class="grid g2">${['arac-sat', 'garaj', 'servis', 'degerleme', 'sigorta', 'yol-yardim'].map(s => { const v = T.svc(s); return `<a class="item" href="${s}.html" style="border:1px solid var(--line);border-radius:10px"><span class="svc-ico" style="--c:${v.color}">${ic(v.icon)}</span><b class="small">${v.name}</b></a>`; }).join('')}</div></div></div>`;
    }
    if (k === 'ilanlar') {
      const l = T.API.mine('listings');
      P.innerHTML = `<div class="row between mb"><h3>İlanlarım</h3><a class="btn btn-primary" href="arac-sat.html">${ic('plus')} Yeni ilan</a></div>` + (l.length ? `<div class="list">${l.map(c => `<div class="item"><span class="thumb car-media" style="position:relative">${T.img(c, 320, 'style="width:100%;height:100%;object-fit:cover"')}</span><div class="grow"><b>${esc(T.carName(c))} ${esc(c.trim || '')}</b><small>${tl(c.price)} · ${c.year} · ${num(c.km)} km · ${ago(c.createdAt)}</small></div>${statusBadge(c.status === 'pasif' ? 'pasif' : 'yayında')}<a class="btn btn-sm btn-outline" href="${T.carHref(c)}">Gör</a><button class="btn btn-sm btn-outline" data-price="${c.id}">Fiyat</button><button class="btn btn-sm btn-outline" data-tog="${c.id}">${c.status === 'pasif' ? 'Yayınla' : 'Durdur'}</button><button class="btn btn-sm btn-danger" data-del="${c.id}">Sil</button></div>`).join('')}</div>` : T.empty('tag', 'Henüz ilanın yok', 'Aracını 4 adımda ilana çıkar; değerleme motoru fiyat önersin.', '<a class="btn btn-primary" href="arac-sat.html">İlan ver</a>'));
      $$('[data-tog]').forEach(b => b.onclick = () => { const c = T.Store.find('listings', b.dataset.tog); T.Store.update('listings', c.id, { status: c.status === 'pasif' ? 'yayında' : 'pasif' }); go('ilanlar'); });
      $$('[data-del]').forEach(b => b.onclick = async () => { if (await T.confirm('İlanı sil', 'Bu ilan kalıcı olarak silinecek.', 'Sil', true)) { T.Store.remove('listings', b.dataset.del); T.toast('İlan silindi'); go('ilanlar'); } });
      $$('[data-price]').forEach(b => b.onclick = () => { const c = T.Store.find('listings', b.dataset.price); const d = T.modal('Fiyatı güncelle', `<form class="stack">${T.field('price', 'Yeni fiyat (₺)', { type: 'number', val: c.price, attrs: 'min="1000" step="1000"' })}<button class="btn btn-primary">Kaydet</button></form>`); d.querySelector('form').onsubmit = e => { e.preventDefault(); T.Store.update('listings', c.id, { price: +e.target.price.value }); d.close(); T.toast('Fiyat güncellendi'); go('ilanlar'); }; });
    }
    if (k === 'islemler') {
      const bk = T.API.mine('bookings'), od = T.API.mine('orders');
      const typeName = { test: 'Test sürüşü', ekspertiz: 'Ekspertiz', servis: 'Servis', yikama: 'Yıkama', kiralama: 'Kiralama', abonelik: 'Abonelik', otopark: 'Otopark', yolyardim: 'Yol yardım', sigorta: 'Sigorta', kredi: 'Kredi başvurusu', select: 'Select', muayene: 'Muayene' };
      P.innerHTML = `<h3 class="mb">Randevu ve başvurular</h3>${bk.length ? `<div class="list">${bk.map(b => `<div class="item"><span class="svc-ico">${ic('calendar')}</span><div class="grow"><b>${esc(b.title)}</b><small>${esc(typeName[b.type] || b.type)} · ${esc(b.detail || '')}${b.date ? ' · ' + fdate(b.date) : ''} ${esc(b.time || '')}${b.price ? ' · ' + tl(b.price) : ''}</small></div>${statusBadge(b.status)}${b.status !== 'iptal' && (!b.date || b.date >= todayISO()) ? `<button class="btn btn-sm btn-outline" data-ics="${b.id}">${ic('calendar')} Takvime ekle</button><button class="btn btn-sm btn-danger" data-cancel="${b.id}">İptal et</button>` : ''}</div>`).join('')}</div>` : T.empty('calendar', 'Kayıt yok', 'Servis, ekspertiz, yıkama, kiralama ve test sürüşü randevuların burada listelenir.')}
      <h3 class="mb mt-lg">Siparişler</h3>${od.length ? `<div class="list">${od.map(o => `<div class="item"><span class="svc-ico">${ic('cart')}</span><div class="grow"><b>Sipariş #${esc(o.id.slice(-6).toUpperCase())}</b><small>${o.items.map(i => esc(i.name) + ' ×' + i.qty).join(', ')} · ${tl(o.total)}</small></div>${statusBadge(o.status)}</div>`).join('')}</div>` : '<p class="muted">Henüz siparişin yok. <a class="link" href="yedek-parca.html">Yedek parçalara göz at</a></p>'}`;
      $$('[data-cancel]').forEach(b => b.onclick = async () => { if (await T.confirm('Randevuyu iptal et', 'Bu randevu iptal edilecek.', 'İptal et', true)) { T.Store.update('bookings', b.dataset.cancel, { status: 'iptal' }); T.toast('Randevu iptal edildi'); go('islemler'); } });
      $$('[data-ics]').forEach(b => b.onclick = () => T.ics(T.Store.find('bookings', b.dataset.ics)));
    }
    if (k === 'favoriler') { const l = T.favs().map(T.car).filter(Boolean); P.innerHTML = l.length ? `<div class="cars">${l.map(T.carCard).join('')}</div>` : T.empty('heart', 'Favorin yok', 'Beğendiğin ilanlardaki kalp simgesine dokun.', '<a class="btn btn-primary" href="araclar.html">Araçlara göz at</a>'); }
    if (k === 'mesajlar') { const l = T.API.mine('messages'); P.innerHTML = l.length ? `<div class="list">${l.map(m => `<div class="item"><span class="svc-ico">${ic(m.kind === 'offer' ? 'tag' : 'msg')}</span><div class="grow"><b>${esc(m.car)} · ${esc(m.to || '')}</b><small>${m.amount ? '<b>Teklif: ' + tl(m.amount) + '</b> · ' : ''}${esc(m.text)}</small></div><small class="tiny">${ago(m.createdAt)}</small><a class="btn btn-sm btn-outline" href="${T.car(m.carId) ? T.carHref(T.car(m.carId)) : '#'}">İlan</a></div>`).join('')}</div>` : T.empty('msg', 'Mesaj yok', 'Satıcılara gönderdiğin mesaj ve teklifler burada görünür.'); }
    if (k === 'aramalar') { const l = T.API.mine('searches'); P.innerHTML = l.length ? `<div class="list">${l.map(s => `<div class="item"><span class="svc-ico">${ic('search')}</span><div class="grow"><b>${esc(s.label)}</b><small>${T.allCars().filter(c => T.matchSearch(c, s.params)).length} ilan eşleşiyor · ${ago(s.createdAt)}</small></div><a class="btn btn-sm btn-outline" href="araclar.html?${new URLSearchParams(Object.entries(s.params).filter(([, v]) => v && v !== 'Tümü'))}">Aç</a><button class="btn btn-sm btn-danger" data-ds="${s.id}">Sil</button></div>`).join('')}</div>` : T.empty('bell', 'Kayıtlı arama yok', 'Araçlar sayfasında “Aramayı kaydet” ile yeni ilanlardan haberdar ol.'); $$('[data-ds]').forEach(b => b.onclick = () => { T.Store.remove('searches', b.dataset.ds); go('aramalar'); }); }
    if (k === 'ayarlar') {
      P.innerHTML = `<div class="grid g2"><div class="card"><h3>Profil</h3><form class="stack mt" id="pf">${T.field('name', 'Ad Soyad', { val: u.name, attrs: 'minlength="3"' })}${T.field('phone', 'Telefon', { type: 'tel', val: u.phone, req: false })}${T.field('city', 'Şehir', { opts: ['', ...Object.keys(T.CITIES)], val: u.city || '', req: false })}${T.field('password', 'Yeni şifre', { type: 'password', req: false, attrs: 'minlength="6" autocomplete="new-password"', hint: 'Değiştirmek istemiyorsan boş bırak' })}<button class="btn btn-primary">Kaydet</button></form></div>
      <div class="stack"><div class="card"><h3>Görünüm</h3><div class="seg mt"><button aria-pressed="${document.documentElement.dataset.theme !== 'dark'}" data-th="light">${ic('sun')} Açık</button><button aria-pressed="${document.documentElement.dataset.theme === 'dark'}" data-th="dark">${ic('moon')} Koyu</button></div></div>
      <div class="card"><h3>TCMB EVDS bağlantısı</h3><p class="small mt">EVDS API anahtarını girersen Finansman sayfası güncel taşıt kredisi faiz oranını TCMB’den çeker. Anahtarı <a class="link" href="https://evds2.tcmb.gov.tr/" target="_blank" rel="noopener">evds2.tcmb.gov.tr</a> üzerinden ücretsiz alabilirsin.</p><form class="row mt" id="evds"><input class="input" name="k" style="flex:1" placeholder="API anahtarı" value="${esc(T.Store.get('evdsKey') || '')}"><button class="btn btn-outline">Kaydet</button></form></div>
      <div class="card"><h3>Verilerin</h3><p class="small mt">Tüm kayıtların bu cihazdaki tarayıcıda saklanır.</p><div class="form-actions mt"><button class="btn btn-outline" id="exp">${ic('download')} JSON indir</button><label class="btn btn-outline">${ic('upload')} İçe aktar<input type="file" accept="application/json" id="imp" hidden></label><button class="btn btn-danger" id="wipe">${ic('trash')} Tüm verileri sil</button></div></div></div></div>`;
      $('#pf').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; const v = formData(e.target); if (!v.password) delete v.password; await T.Auth.updateProfile(v); T.toast('Profil güncellendi'); T.renderHeader(); };
      $$('[data-th]').forEach(b => b.onclick = () => { T.setTheme(b.dataset.th); go('ayarlar'); });
      $('#evds').onsubmit = e => { e.preventDefault(); T.Store.set('evdsKey', e.target.k.value.trim()); T.toast('EVDS anahtarı kaydedildi'); };
      $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(T.Store.exportAll(), null, 2)], { type: 'application/json' })); a.download = 'tasitim-verilerim.json'; a.click(); };
      $('#imp').onchange = async e => { try { const j = JSON.parse(await e.target.files[0].text()); if (await T.confirm('Verileri içe aktar', 'Mevcut verilerin bu dosyadakilerle değiştirilecek.', 'İçe aktar')) { T.Store.importAll(j); location.reload(); } } catch { T.toast('Dosya okunamadı', { err: true }); } };
      $('#wipe').onclick = async () => { if (await T.confirm('Tüm verileri sil', 'Hesabın, ilanların, garajın ve tüm kayıtların bu cihazdan kalıcı olarak silinecek.', 'Kalıcı olarak sil', true)) { T.Store.reset(); location.href = 'index.html'; } };
    }
  };
  $('#app').addEventListener('click', e => { const t = e.target.closest('[data-t]'); if (t && t.dataset.t) { e.preventDefault(); go(t.dataset.t); } });
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));
  go(location.hash.slice(1) || 'ozet');
};

/* Takvime ekle (.ics) */
T.ics = b => {
  const d = (b.date || todayISO()).replace(/-/g, ''), t = (b.time || '09:00').replace(':', '') + '00';
  const end = String(+t.slice(0, 2) + 1).padStart(2, '0') + t.slice(2);
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tasitim//TR', 'BEGIN:VEVENT', `UID:${b.id}@tasitim`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART:${d}T${t}`, `DTEND:${d}T${end}`, `SUMMARY:Taşıtım – ${b.title}`, `DESCRIPTION:${(b.detail || '').replace(/[,;]/g, ' ')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'tasitim-randevu.ics'; a.click();
};

/* ===================== KURUMSAL ===================== */
const simple = (title, sub, body, car = 'rr-sport') => {
  document.title = title + ' | Taşıtım';
  $('#app').innerHTML = `<section class="page-hero"><div class="wrap"><nav class="crumbs"><a href="index.html">Ana sayfa</a><span>/</span><span>${esc(title)}</span></nav><h1>${esc(title)}</h1><p>${esc(sub)}</p></div></section><div class="wrap page">${body}</div>`;
};
T.pages.hakkimizda = () => simple('Hakkımızda', 'Taşıtım, otomobile dair tüm ihtiyaçları tek platformda toplayan bir otomotiv süper uygulamasıdır.', `
  <div class="grid g2" style="align-items:center"><div class="article"><h3>Misyonumuz</h3><p>Araç sahibi olmanın her adımını — almayı, satmayı, finanse etmeyi, sigortalamayı, bakımı ve günlük kullanımı — şeffaf, hızlı ve güvenilir hâle getirmek.</p><h3>Neden açık veri?</h3><p>Şasi çözümleme, geri çağırma kayıtları, güvenlik puanları ve harita verileri gibi doğrulanabilir bilgileri resmî ve açık kaynaklardan çekiyoruz. Böylece gördüğün bilgi kaynağıyla birlikte gelir.</p></div>
  <div class="car-media" style="border-radius:var(--radius-lg)">${T.img(T.car('togg'), 1600)}</div></div>
  <div class="kpis mt-lg">${[['Hizmet', '25'], ['Bağlı açık API', '14'], ['Kapsanan il', '81'], ['Kurulum', 'Web + PWA']].map(([a, b]) => `<div class="kpi"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
  <div class="card mt-lg" id="mobil"><h3>Mobil uygulama</h3><p class="mt">Taşıtım bugün tarayıcıdan telefonuna uygulama olarak kurulabilir (PWA). App Store ve Google Play sürümleri hazırlık aşamasındadır; yayınlandığında bu sayfadan duyurulacaktır.</p><div class="stores"><button class="store" data-install style="border:1px solid var(--line)">${ic('download')}<span><small>Bu cihaza</small><b>Uygulamayı yükle</b></span></button></div></div>`, 'togg') || T.installPrompt();
T.pages.iletisim = () => {
  simple('İletişim', 'Soru, öneri ve iş birliği talepleri için bize yaz.', `<div class="grid g2"><div class="card pad-lg"><form class="stack" id="cf">${T.field('name', 'Ad Soyad', { val: T.Auth.user()?.name || '' })}${T.field('email', 'E-posta', { type: 'email', val: T.Auth.user()?.email || '' })}${T.field('topic', 'Konu', { opts: ['Genel soru', 'İlan ve satış', 'Hesap', 'Kurumsal / Pro', 'Basın', 'Öneri'] })}${T.field('msg', 'Mesajın', { type: 'textarea', attrs: 'minlength="10" maxlength="2000"' })}<label class="check"><input type="checkbox" required> <span><a class="link" href="yasal.html#gizlilik">Aydınlatma metnini</a> okudum.</span></label><button class="btn btn-primary btn-lg">Gönder</button></form><div id="cf-ok"></div></div>
  <div class="stack"><div class="card">${[['mail', 'E-posta', 'destek@tasitim.com'], ['phone', 'Acil durum', '112 Acil Çağrı'], ['clock', 'Destek saatleri', 'Hafta içi 09:00 – 18:00']].map(([i, a, b]) => `<div class="item" style="padding:12px 0;border:0"><span class="svc-ico">${ic(i)}</span><div class="grow"><small>${a}</small><b>${b}</b></div></div>`).join('')}</div><div class="card"><h3>Sık sorulanlar</h3><p class="mt">Cevabın büyük ihtimalle <a class="link" href="sss.html">Yardım Merkezi</a>’ndedir.</p></div></div></div>`, 'clio');
  $('#cf').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; const v = formData(e.target); const r = await T.API.create('contact', v);
    $('#cf-ok').innerHTML = '<div class="mt">' + T.successBox('Mesajın alındı', [['Talep no', r.id.slice(-6).toUpperCase()], ['Konu', v.topic]], `<a class="btn btn-light btn-sm" href="mailto:destek@tasitim.com?subject=${encodeURIComponent('[' + r.id.slice(-6).toUpperCase() + '] ' + v.topic)}&body=${encodeURIComponent(v.msg)}">E-posta ile de gönder</a>`) + '</div>'; e.target.reset(); };
};
T.pages.sss = () => {
  simple('Yardım Merkezi', 'Taşıtım hakkında en çok sorulan sorular.', `<div style="max-width:820px"><div class="field mb"><input class="input" id="fq" type="search" placeholder="Soru ara…" aria-label="Soru ara"></div><div class="acc" id="faq"></div><div class="card mt-lg"><h3>Cevap bulamadın mı?</h3><p class="mt">Bize yaz, en kısa sürede dönelim.</p><a class="btn btn-primary mt" href="iletisim.html">İletişime geç</a></div></div>`, 'passat');
  const draw = q => $('#faq').innerHTML = T.FAQ.filter(([a, b]) => !q || (a + b).toLocaleLowerCase('tr').includes(q)).map(([a, b]) => `<details><summary>${esc(a)}</summary><div>${esc(b)}</div></details>`).join('') || '<p class="muted">Sonuç yok.</p>';
  draw(''); $('#fq').oninput = e => draw(e.target.value.toLocaleLowerCase('tr').trim());
};
T.pages.yasal = () => simple('Yasal metinler', 'Kullanım koşulları, gizlilik ve çerez politikası.', `<div class="article">
  <h3 id="kosullar">Kullanım koşulları</h3><p>Taşıtım’daki örnek katalog ilanları tanıtım amaçlıdır. Kullanıcıların oluşturduğu ilanlardaki beyanlar ilan sahibine aittir. Taşıtım ödeme aracılığı yapmaz; satış, kiralama ve hizmet işlemleri ilgili taraflar arasında gerçekleşir.</p><p>Harici kaynaklardan (NHTSA, EPA, OpenStreetMap, Wikimedia, döviz servisleri) gelen veriler kaynağıyla birlikte sunulur. Doğruluk ve güncellik ilgili kaynağın sorumluluğundadır.</p>
  <h3 id="gizlilik">Gizlilik ve KVKK aydınlatma metni</h3><p>Bu sürümde hesap, ilan, randevu, garaj ve tercih verilerin yalnızca kendi cihazındaki tarayıcı depolamasında tutulur; Taşıtım sunucularına gönderilmez. Şifren SHA-256 ile özetlenerek saklanır.</p><p>Harita, adres arama ve hava durumu gibi özellikler kullanıldığında, ilgili sorgu (ör. konum koordinatı) doğrudan ilgili açık servise iletilir. Konum yalnızca “Konumumu kullan” düğmesine bastığında, tarayıcının izniyle alınır.</p><p>Verilerini Hesabım › Ayarlar bölümünden indirebilir veya tamamen silebilirsin.</p>
  <h3 id="cerez">Çerez politikası</h3><p>Zorunlu depolama; oturum, favoriler, karşılaştırma listesi ve tema tercihin için kullanılır. Analitik ve pazarlama çerezleri yalnızca onay verirsen etkinleştirilir; bu sürümde herhangi bir üçüncü taraf izleme kodu bulunmaz.</p><button class="btn btn-outline" data-cookie-prefs>Çerez tercihlerini değiştir</button></div>`, 'mercedes');
T.pages.credits = () => {
  simple('Görsel ve veri kaynakları', 'Taşıtım’da kullanılan açık API’ler ve fotoğrafların lisans bilgileri.', `<h2 class="mb">Bağlı açık API’ler</h2><div class="table-wrap"><table><thead><tr><th>Servis</th><th>Kullanım</th><th>Sağlayıcı</th></tr></thead><tbody>${[
    ['Wikipedia & Wikimedia Commons API', 'Gerçek marka/model fotoğrafları ve lisans bilgisi', 'https://commons.wikimedia.org'],
    ['OpenStreetMap Overpass API', 'Şarj, akaryakıt, servis, lastik, yıkama, otopark, kiralama, TÜVTÜRK noktaları', 'https://overpass-api.de'],
    ['OpenStreetMap harita karoları', 'Haritalar (Leaflet)', 'https://www.openstreetmap.org/copyright'],
    ['Nominatim', 'Adres arama ve ters coğrafi kodlama', 'https://nominatim.org'],
    ['NHTSA vPIC', 'VIN çözümleme, marka ve model listeleri', 'https://vpic.nhtsa.dot.gov/api/'],
    ['NHTSA Recalls / Complaints / NCAP', 'Geri çağırma, şikâyet ve güvenlik yıldızları', 'https://www.nhtsa.gov/nhtsa-datasets-and-apis'],
    ['EPA FuelEconomy.gov', 'Resmî yakıt tüketimi, menzil, CO₂', 'https://www.fueleconomy.gov/feg/ws/'],
    ['Truncgil Finans', 'Döviz ve altın kurları (Türkiye)', 'https://finans.truncgil.com'],
    ['Frankfurter', 'ECB referans kurları (yedek)', 'https://frankfurter.dev'],
    ['TCMB EVDS (isteğe bağlı)', 'Taşıt kredisi faiz oranı', 'https://evds2.tcmb.gov.tr'],
    ['TürkiyeAPI', '81 il, ilçeler ve koordinatlar', 'https://turkiyeapi.dev'],
    ['Nager.Date', 'Türkiye resmî tatilleri', 'https://date.nager.at'],
    ['Open-Meteo', 'Hava durumu ve 7 günlük tahmin', 'https://open-meteo.com'],
    ['OSRM', 'Şehirler arası sürüş mesafesi ve süresi', 'https://project-osrm.org']
  ].map(([a, b, c]) => `<tr><td><b>${a}</b></td><td style="white-space:normal">${b}</td><td><a class="link" href="${c}" target="_blank" rel="noopener">${c.replace('https://', '')}</a></td></tr>`).join('')}</tbody></table></div>
  <h2 class="mb mt-lg">Fotoğraflar</h2><p class="mb">Fotoğraflar Wikimedia Commons kaynaklarından, özgün lisansları korunarak yerel web dosyaları olarak sunulur. Türkiye çekimi olarak işaretlenen Türk plakaları orijinal fotoğrafa aittir. Web için boyutlandırma/WebP dönüşümü yapılmıştır; plakalar değiştirilmemiştir. Fotoğraflar temsili model görselleridir, satış yetkisini göstermez.</p><div class="list" id="ph"><div class="item"><span class="spin" style="border-color:#0002;border-top-color:var(--ink)"></span> Yükleniyor…</div></div>
  <p class="tiny mt">Uygulama ikonu ve logotipi Taşıtım’a aittir.</p>`, 'egea');
  Promise.all(T.CARS.filter(c => !c.gen).map(c => T.resolvePhoto(c, 640).then(p => [c, p]).catch(() => [c, null]))).then(r => {
    $('#ph').innerHTML = r.map(([c, p]) => `<div class="item">${p ? `<img class="thumb" src="${esc(p.src)}" alt="">` : `<span class="thumb ph"></span>`}<div class="grow"><b>${esc(T.carName(c))}</b><small>${p ? `${p.city?esc(p.city)+' · ':''}${p.trPlate?'Orijinal Türk plakası · ':''}${esc(p.author)} · ${p.licenseUrl ? `<a class="link" href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license)} · <a class="link" href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.file || 'Kaynak')}</a>` : 'Fotoğraf yüklenemedi (bağlantıyı kontrol et)'}</small></div></div>`).join('');
  });
};
T.pages['404'] = () => simple('Sayfa bulunamadı', 'Aradığın sayfa taşınmış veya hiç var olmamış olabilir.', T.empty('route', 'Yolunu kaybettin gibi görünüyor', 'Ana sayfadan devam edebilir veya aramayı kullanabilirsin.', '<a class="btn btn-primary" href="index.html">Ana sayfa</a> <button class="btn btn-outline" data-palette>Ara</button>'));
})();

/* =================== SIFIR ARAÇ FİYATLARI =================== */
(() => {
  const { $, $$, esc, ic, tl, num, qs, debounce } = T;
  const norm = s => String(s || '').toLocaleLowerCase('tr').replace(/^yeni\s+/, '').replace(/[^a-z0-9çğıöşü]+/g, ' ').trim();
  const BRANDMAP = { 'Jaecoo': 'Omoda & Jaecoo', 'Omoda': 'Omoda & Jaecoo', 'Seat': 'SEAT', 'Citroen': 'Citroën' };
  T.newPriceFor = (brand, model) => {
    if (!T.NEWCARS) return null;
    const list = T.NEWCARS[BRANDMAP[brand] || brand]; if (!list) return null;
    const m = norm(model).split(' ')[0]; if (!m) return null;
    const hits = list.filter(r => norm(r[0]).split(' ')[0] === m || (/^\d+$/.test(m) && norm(r[0]).split(' ').includes(m)) || norm(r[0]).replace(/\s/g, '') === norm(model).replace(/\s/g, ''));
    if (!hits.length) return null;
    const VAR = ['hatchback', 'sedan', 'cross', 'station', 'wagon', 'coupe', 'coupé', 'cabrio', 'elektrik', 'hybrid', 'hibrit'];
    const extra = norm(model).split(' ').slice(1).filter(w => VAR.includes(w));
    if (extra.length) { const ok = hits.filter(r => extra.every(w => norm(r[0]).includes(w))); if (!ok.length) return null; hits.splice(0, hits.length, ...ok); }
    const best = hits.sort((a, b) => (a[2] || a[1]) - (b[2] || b[1]))[0];
    return { model: best[0], list: best[1], camp: best[2], price: best[2] || best[1], src: T.NEWCARS_SRC[BRANDMAP[brand] || brand] };
  };
  T.pages.sifir = () => {
    const all = T.newCars();
    const brands = [...new Set(all.map(c => c.brand))].sort((a, b) => a.localeCompare(b, 'tr'));
    const bodies = [...new Set(all.map(c => c.body))];
    const month = new Date(T.NEWCARS_AT + '-01').toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
    const cheapest = all.slice().sort((a, b) => a.price - b.price)[0];
    T.shell('sifir', `<div class="nc-sum">${[['Marka', brands.length], ['Model', all.length], ['En uygun', `${esc(cheapest.brand)} ${esc(cheapest.model)} · ${tl(cheapest.price)}`], ['Fiyat dönemi', month]].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
      <form class="card nc-f" id="ncf" role="search"><div class="field"><label for="nc-q">Ara</label><input class="input" id="nc-q" name="q" type="search" placeholder="Örn. Clio, SUV, elektrik" value="${esc(qs('q') || '')}"></div>
        <div class="field"><label for="nc-b">Marka</label><select id="nc-b" name="brand"><option value="">Tüm markalar</option>${brands.map(b => `<option ${qs('brand') === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></div>
        <div class="field"><label for="nc-max">En fazla</label><select id="nc-max" name="max"><option value="">Fiyat sınırı yok</option>${[1500000, 2000000, 2500000, 3000000, 4000000, 6000000, 10000000].map(x => `<option value="${x}">${tl(x)}</option>`).join('')}</select></div>
        <div class="field"><label for="nc-s">Sırala</label><select id="nc-s" name="sort"><option value="asc">Fiyat: artan</option><option value="desc">Fiyat: azalan</option><option value="brand">Markaya göre</option><option value="deal">En büyük kampanya</option></select></div></form>
      <div class="nc-chips"><div class="lst-chips" role="group" aria-label="Kasa tipi">${[['', 'Tümü'], ...bodies.map(b => [b, b])].map(([k, n]) => `<button type="button" class="chip" data-nb="${esc(k)}" aria-pressed="${!k}">${esc(n)}</button>`).join('')}</div>
        <div class="lst-chips" role="group" aria-label="Yakıt">${[['', 'Tüm yakıtlar'], ['Elektrik', 'Elektrikli'], ['Hibrit', 'Hibrit'], ['Benzin', 'Benzin'], ['Dizel', 'Dizel']].map(([k, n]) => `<button type="button" class="chip" data-nf="${k}" aria-pressed="${!k}">${n}</button>`).join('')}</div></div>
      <p class="muted small" id="nc-count" aria-live="polite"></p><div class="nc-grid" id="nc-list"></div><div class="lst-more" id="nc-more"></div>
      <p class="tiny muted mt">Fiyatlar markaların ${month} tavsiye edilen anahtar teslim fiyat listelerinden alınan model başlangıç fiyatlarıdır; kampanyalı fiyat nakit alım içindir. Kasa ve yakıt bilgisi model ailesine göre gösterilir, en ucuz versiyon farklı olabilir. Kesin fiyat ve stok için bayiye danış.</p>`, { sub: `${month} itibarıyla ${brands.length} markanın ${all.length} modeli için başlangıç fiyatları.` });
    let body = '', fuel = '', shown = 24;
    const f = $('#ncf');
    const draw = () => {
      const v = Object.fromEntries(new FormData(f)); const q = norm(v.q);
      let l = all.filter(c => (!v.brand || c.brand === v.brand) && (!body || c.body === body) && (!fuel || c.fuel === fuel) && (!v.max || c.price <= +v.max) && (!q || norm(`${c.brand} ${c.model} ${c.body} ${c.fuel} ${c.fuel === 'Elektrik' ? 'elektrikli' : ''}`).includes(q)));
      l.sort(v.sort === 'desc' ? (a, b) => b.price - a.price : v.sort === 'brand' ? (a, b) => a.brand.localeCompare(b.brand, 'tr') || a.price - b.price : v.sort === 'deal' ? (a, b) => (b.camp ? b.list - b.camp : -1) - (a.camp ? a.list - a.camp : -1) : (a, b) => a.price - b.price);
      $('#nc-count').textContent = `${l.length} model${l.filter(c => c.camp).length ? ` · ${l.filter(c => c.camp).length} modelde kampanya` : ''}`;
      $('#nc-list').innerHTML = l.slice(0, shown).map(c => `<article class="nc-card"><div class="nc-top"><span class="nc-brand">${esc(c.brand)}</span>${c.camp ? `<span class="badge green">−${tl(c.list - c.camp)}</span>` : ''}</div>
        <h3>${esc(c.model)}</h3><small class="muted">${esc(c.body)} · ${esc(c.fuel)}</small>
        <div class="nc-price"><b>${tl(c.price)}<small class="muted">’den</small></b>${c.camp ? `<s class="muted">${tl(c.list)}</s>` : ''}</div>
        <div class="nc-acts"><a class="btn btn-sm btn-outline" href="finansman.html?price=${c.price}&down=${Math.round(c.price * 0.5 / 1000) * 1000}">${ic('coins')} Kredi hesapla</a><a class="btn btn-sm btn-ghost" href="araclar.html?brand=${encodeURIComponent(c.brand.split(' ')[0])}">İkinci el</a><a class="link small" href="${esc(c.src)}" target="_blank" rel="noopener">Kaynak</a></div></article>`).join('') || T.empty('search', 'Bu süzgece uyan model yok', 'Fiyat sınırını yükselt ya da süzgeçleri temizle.');
      $('#nc-more').innerHTML = l.length > shown ? `<p>${num(l.length)} modelden ${num(Math.min(shown, l.length))} tanesi gösteriliyor</p><button type="button" class="btn btn-outline" id="nc-mb">Daha fazla göster</button>` : '';
      $('#nc-mb') && ($('#nc-mb').onclick = () => { shown += 24; draw(); });
    };
    f.addEventListener('input', debounce(() => { shown = 24; draw(); }, 120)); f.addEventListener('change', () => { shown = 24; draw(); }); f.onsubmit = e => e.preventDefault();
    $$('[data-nb]').forEach(b => b.onclick = () => { body = b.dataset.nb; shown = 24; $$('[data-nb]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    $$('[data-nf]').forEach(b => b.onclick = () => { fuel = b.dataset.nf; shown = 24; $$('[data-nf]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    draw();
  };
})();

/* V26.5 · Kullanışlılık: son bakılanlar, kaldığın yerden devam */
(() => {
  const arac = T.pages.arac;
  T.pages.arac = () => {
    arac();
    const id = document.body.dataset.id || qs('id'); const c = T.car(id); if (!c) return;
    T.Store.set('recent', [c.id, ...T.Store.get('recent', []).filter(x => x !== c.id)].slice(0, 12));
  };
  const days = d => Math.ceil((new Date(d) - Date.now()) / 864e5);
  T.continueStrip = () => {
    const rec = T.Store.get('recent', []).map(T.car).filter(Boolean).slice(0, 8);
    const due = [];
    T.Store.list('garage').forEach(v => [['muayene', 'Muayene'], ['sigorta', 'Trafik sigortası'], ['kasko', 'Kasko'], ['bakim', 'Bakım']].forEach(([k, n]) => {
      if (!v[k]) return; const d = days(v[k]); if (d <= 45) due.push({ v, n, d, href: k === 'bakim' ? 'servis.html' : k === 'muayene' ? 'garaj.html' : 'sigorta.html' });
    }));
    due.sort((a, b) => a.d - b.d);
    const searches = T.Store.get('searches', []).slice(0, 5);
    if (!rec.length && !due.length && !searches.length) return '';
    return `<section class="s14 cont26"><div class="wrap">
      <div class="head14"><div><h2>Kaldığın yerden devam et</h2><p class="lead14">Son baktıkların ve yaklaşan işlerin.</p></div>${rec.length ? '<button class="btn btn-ghost btn-sm" data-clr-recent>Geçmişi temizle</button>' : ''}</div>
      ${due.length ? `<div class="cont-due">${due.slice(0, 4).map(x => `<a class="cont-task" href="${x.href}"><span class="cont-ic ${x.d < 0 ? 'late' : x.d <= 14 ? 'soon' : ''}">${ic('calendar')}</span><span><b>${x.n}</b><small>${esc(x.v.plate || x.v.brand + ' ' + x.v.model)} · ${x.d < 0 ? Math.abs(x.d) + ' gün gecikti' : x.d === 0 ? 'bugün' : x.d + ' gün kaldı'}</small></span>${ic('right')}</a>`).join('')}</div>` : ''}
      ${searches.length ? `<div class="cont-q">${searches.map(q => `<a class="chip" href="araclar.html?q=${encodeURIComponent(q)}">${ic('search')}${esc(q)}</a>`).join('')}</div>` : ''}
      ${rec.length ? `<div class="cont-rail">${rec.map(c => `<a class="cont-car" href="${T.carHref(c)}"><span class="cont-img">${T.img(c, 480)}</span><b>${esc(T.carName(c))}</b><small>${c.year} · ${num(c.km)} km · ${esc(c.city || '')}</small><strong>${tl(c.price)}</strong></a>`).join('')}</div>` : ''}
    </div></section>`;
  };
  const index = T.pages.index;
  T.pages.index = () => {
    index();
    const html = T.continueStrip(); const anchor = $('.v25-search'); if (!html || !anchor) return;
    anchor.insertAdjacentHTML('afterend', html); T.hydratePhotos?.();
    $('[data-clr-recent]')?.addEventListener('click', () => { T.Store.set('recent', []); T.Store.set('searches', []); $('.cont26').style.display = 'none'; T.toast('Geçmiş temizlendi'); });
  };
})();
(() => { const a = T.pages.araclar; if (!a) return; T.pages.araclar = () => { a(); const v = (qs('q') || '').trim(); if (v.length >= 2) T.Store.set('searches', [v, ...T.Store.get('searches', []).filter(x => x.toLocaleLowerCase('tr') !== v.toLocaleLowerCase('tr'))].slice(0, 8)); }; })();

/* V26.6 · Hasarlı araçlar */
(() => {
  const pct = c => c.damage.cleanPrice ? Math.round((1 - c.price / c.damage.cleanPrice) * 100) : 0;
  const arac = T.pages.arac;
  T.pages.arac = () => {
    arac();
    const c = T.car(document.body.dataset.id || qs('id')); if (!c || !c.damage) return;
    const d = c.damage;
    const h = [...document.querySelectorAll('.card h3')].find(x => /Boya, değişen/.test(x.textContent));
    const html = `<div class="card dmg-card"><div class="card-head"><h3>Hasar bilgisi</h3><span class="badge dmg-badge">${esc(d.label)}</span></div>
      ${d.desc ? `<p class="mt">${esc(d.desc)}</p>` : ''}
      <dl class="dmg-facts">
        <div><dt>Durum</dt><dd>${d.runs ? 'Çalışır, yürür' : 'Yürümez, çekici gerekir'}</dd></div>
        ${d.zone ? `<div><dt>Hasar bölgesi</dt><dd>${esc(d.zone)}</dd></div>` : ''}
        ${d.airbag ? '<div><dt>Hava yastığı</dt><dd>Açılmış</dd></div>' : ''}
        ${d.cleanPrice ? `<div><dt>Hasarsız benzeri</dt><dd>≈ ${tl(d.cleanPrice)}</dd></div><div><dt>Fark</dt><dd>%${pct(c)} daha ucuz</dd></div>` : ''}
      </dl>
      <div class="row wrap-row mt"><a class="btn btn-accent btn-sm" href="ekspertiz.html">${ic('shield')} Ekspertiz randevusu</a><a class="btn btn-outline btn-sm" href="arac-gecmisi.html">${ic('doc')} Hasar geçmişini sorgula</a>${d.runs ? '' : `<a class="btn btn-outline btn-sm" href="yol-yardim.html">${ic('wrench')} Çekici çağır</a>`}</div>
      <p class="tiny muted mt">Onarım maliyeti ilandaki açıklamadan tahmin edilemez. Satın almadan önce ekspertiz yaptır ve ruhsattaki şerhi kontrol et.</p></div>`;
    (h ? h.closest('.card') : $('#safety'))?.insertAdjacentHTML('beforebegin', html);
    const t = $('h1'); if (t && !t.querySelector('.dmg-badge')) t.insertAdjacentHTML('afterend', `<p class="dmg-top"><span class="badge dmg-badge">${esc(d.label)}</span> ${d.runs ? 'Yürür durumda' : 'Yürümez'}</p>`);
  };

  T.pages.hasarli = () => {
    const all = T.allCars().filter(c => c.damage);
    const P = new URLSearchParams(location.search);
    const brands = [...new Set(all.map(c => c.brand))].sort((a, b) => a.localeCompare(b, 'tr'));
    const cities = [...new Set(all.map(c => c.city))].sort((a, b) => a.localeCompare(b, 'tr'));
    const cnt = {}; all.forEach(c => cnt[c.damage.type] = (cnt[c.damage.type] || 0) + 1);
    const avg = Math.round(all.reduce((s, c) => s + pct(c), 0) / Math.max(1, all.length));
    const cheapest = all.reduce((m, c) => !m || c.price < m.price ? c : m, null);
    const INFO = {
      hasarli: 'Kaza sonrası onarılmamış araç. Fotoğraf ve açıklamadaki parçalar değişecek; onarım fiyatını servisten al.',
      agir: 'Sigorta şirketi onarımı ekonomik bulmamış (pert). Araç onarılıp yeniden trafiğe çıkmış; ruhsatta şerh bulunur, kasko ve ikinci el değeri düşüktür.',
      dolu: 'Kaportada dolu göçükleri. Çoğunlukla boyasız göçük düzeltmeyle giderilir; mekanik etkisi genelde yoktur.',
      motor: 'Kaporta sağlam, motor veya şanzıman arızalı. Revizyon maliyeti araç değerine yakın olabilir.',
      sel: 'Su kabine ya da motora girmiş. Elektronik arızalar aylar sonra çıkabilir; dikkatli ekspertiz şart.',
      yanik: 'Yangın görmüş araç. Genellikle parça veya hurda olarak alınır.',
    };
    const el = T.shell('hasarli', `
      <div class="nc-sum dmg-sum">
        <div class="card"><small class="muted">Hasarlı ilan</small><b>${num(all.length)}</b></div>
        <div class="card"><small class="muted">Yürür durumda</small><b>${num(all.filter(c => c.damage.runs).length)}</b></div>
        <div class="card"><small class="muted">Ortalama fark</small><b>%${avg} daha ucuz</b></div>
        <div class="card"><small class="muted">En uygun</small><b>${cheapest ? esc(T.carName(cheapest)) + ' · ' + tl(cheapest.price) : '-'}</b></div>
      </div>
      <div class="chips dmg-chips" role="group" aria-label="Hasar türü">${[['', 'Tümü', all.length], ...Object.entries(T.DAMAGE_TYPES).map(([k, n]) => [k, n, cnt[k] || 0])].map(([k, n, x]) => `<button type="button" class="chip" data-dt="${k}" aria-pressed="${(P.get('tur') || '') === k}">${n} <small>${num(x)}</small></button>`).join('')}</div>
      <form class="card nc-f dmg-f" id="hf" onsubmit="return false">
        ${T.field('q', 'Ara', { val: P.get('q') || '', req: false, attrs: 'placeholder="Örn. Egea, Corolla, SUV" type="search"' })}
        ${T.field('brand', 'Marka', { opts: [['', 'Tüm markalar'], ...brands], val: P.get('brand') || '', req: false })}
        ${T.field('city', 'Şehir', { opts: [['', 'Tüm şehirler'], ...cities], val: P.get('city') || '', req: false })}
        ${T.field('runs', 'Yürür durumu', { opts: [['', 'Hepsi'], ['1', 'Yürür'], ['0', 'Yürümez']], val: P.get('runs') || '', req: false })}
        ${T.field('sort', 'Sırala', { opts: [['o', 'Önerilen'], ['d', 'En büyük fark'], ['pa', 'Fiyat: artan'], ['pd', 'Fiyat: azalan'], ['y', 'En yeni model'], ['n', 'En yeni ilan']], val: P.get('sort') || 'o', req: false })}
      </form>
      <p class="muted small" id="h-count" aria-live="polite"></p>
      <div class="cars" id="h-list"></div>
      <div class="lst-more"><button type="button" class="btn btn-outline btn-lg" id="h-more">Daha fazla göster</button></div>
      <div class="grid g2 dmg-help">
        <div class="card"><h3>Hasarlı araç alırken</h3><ul class="checks">
          <li>Ruhsatta ağır hasar şerhi olup olmadığına bak.</li>
          <li>Şasi numarasıyla hasar ve kilometre geçmişini sorgula.</li>
          <li>Onarım için en az iki servisten fiyat al; parça bulunabilirliğini sor.</li>
          <li>Yürümeyen araçta çekici ücretini bütçene ekle.</li>
          <li>Kasko şirketinin aracı sigortalayıp sigortalamayacağını önceden öğren.</li>
        </ul><div class="row wrap-row mt"><a class="btn btn-accent btn-sm" href="ekspertiz.html">Ekspertiz randevusu</a><a class="btn btn-outline btn-sm" href="arac-gecmisi.html">Araç geçmişi</a></div></div>
        <div class="card"><h3>Hasar türleri ne anlama gelir?</h3>${Object.entries(T.DAMAGE_TYPES).map(([k, n]) => `<details class="dmg-q"><summary>${n}</summary><p class="small">${INFO[k]}</p></details>`).join('')}
          <div class="dmg-sell"><b>Aracın hasarlı mı?</b><p class="small muted">Hasar durumunu açıkça yaz, fotoğrafları ekle; alıcılar doğru teklif versin.</p><a class="btn btn-primary btn-sm" href="arac-sat.html">Hasarlı aracını sat</a></div></div>
      </div>`, { sub: 'Hasarlı, ağır hasar kayıtlı, dolu, sel ve arızalı araçlar. Her ilanda hasar açıklaması, yürür durumu ve hasarsız benzerine göre fiyat farkı.' });
    let type = P.get('tur') || '', n = 24, list = [];
    const f = $('#hf');
    const norm = s => String(s).toLocaleLowerCase('tr');
    const draw = () => {
      $('#h-list').innerHTML = list.length ? list.slice(0, n).map(T.carCard).join('') : T.empty('search', 'Bu kriterlere uygun hasarlı ilan yok', 'Filtreleri gevşetmeyi dene.');
      $('#h-more').parentElement.style.display = list.length > n ? '' : 'none';
      T.hydratePhotos?.();
    };
    const run = () => {
      const v = formData(f); const q = norm(v.q || '').trim();
      list = all.filter(c => (!type || c.damage.type === type) && (!v.brand || c.brand === v.brand) && (!v.city || c.city === v.city) && (v.runs === '' || v.runs == null || String(+c.damage.runs) === v.runs)
        && (!q || q.split(/\s+/).every(w => norm(`${c.brand} ${c.model} ${c.trim || ''} ${c.body} ${c.city} ${c.damage.label}`).includes(w))));
      const s = { o: (a, b) => (b.listedAt || 0) - (a.listedAt || 0), d: (a, b) => pct(b) - pct(a), pa: (a, b) => a.price - b.price, pd: (a, b) => b.price - a.price, y: (a, b) => b.year - a.year, n: (a, b) => (b.listedAt || 0) - (a.listedAt || 0) }[v.sort || 'o'];
      list.sort(s); if ((v.sort || 'o') === 'o') { const by = {}; list.forEach(c => (by[c.damage.type] = by[c.damage.type] || []).push(c)); const q = Object.values(by), out = []; const W = { hasarli: 3, agir: 2, dolu: 2, motor: 2, sel: 1, yanik: 1 }; while (q.some(x => x.length)) for (const x of q) for (let k = 0; k < (W[x[0]?.damage.type] || 1) && x.length; k++) out.push(x.shift()); list = out; } n = 24;
      $('#h-count').textContent = `${num(list.length)} hasarlı ilan`;
      $$('[data-dt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.dt === type));
      draw();
      const p = new URLSearchParams(Object.entries({ ...v, tur: type, sort: v.sort === 'o' ? '' : v.sort }).filter(([, x]) => x)); history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
    };
    f.addEventListener('input', run); f.addEventListener('change', run);
    $('.dmg-chips').onclick = e => { const b = e.target.closest('[data-dt]'); if (b) { type = b.dataset.dt; run(); } };
    $('#h-more').onclick = () => { n += 24; draw(); };
    run();
  };
})();

/* V26.7 · Fiyat analizi (katalogdaki benzer ilanlardan) ve çeşitli liste sırası */
(() => {
  let idx = null;
  const key = c => c.base || c.id;
  const build = () => { idx = new Map(); T.CARS.forEach(c => { if (c.damage) return; const k = key(c); (idx.get(k) || idx.set(k, []).get(k)).push(c); }); };
  const memo = new Map();
  T.priceStats = c => {
    if (!c || c.damage || c.user) return null;
    if (memo.has(c.id)) return memo.get(c.id);
    if (!idx) build();
    const comps = (idx.get(key(c)) || []).filter(x => Math.abs(x.year - c.year) <= 1).map(x => x.price).sort((a, b) => a - b);
    let r = null;
    if (comps.length >= 8) {
      const q = p => comps[Math.min(comps.length - 1, Math.max(0, Math.round(p * (comps.length - 1))))];
      const med = q(0.5);
      r = { n: comps.length, med, lo: q(0.1), hi: q(0.9), min: comps[0], max: comps.at(-1), ratio: c.price / med - 1 };
    }
    memo.set(c.id, r); return r;
  };
  T.diversify = (list, win = 20) => {
    const head = list.slice(0, 600), rest = list.slice(600), out = [], recent = [];
    while (head.length) {
      let i = head.findIndex(c => !recent.includes(key(c)));
      if (i < 0) i = 0;
      const [c] = head.splice(i, 1); out.push(c); recent.push(key(c)); if (recent.length > win) recent.shift();
    }
    return out.concat(rest);
  };
  const lbl = r => r.ratio <= -0.08 ? ['İyi fiyat', 'good'] : r.ratio >= 0.08 ? ['Piyasanın üstünde', 'high'] : ['Piyasa fiyatında', 'fair'];
  const arac = T.pages.arac;
  T.pages.arac = () => {
    arac();
    const c = T.car(document.body.dataset.id || qs('id')); const r = T.priceStats(c); if (!r) return;
    const [t, k] = lbl(r);
    const span = Math.max(1, r.max - r.min), pos = v => Math.min(100, Math.max(0, (v - r.min) / span * 100));
    const pctTxt = Math.abs(Math.round(r.ratio * 100));
    const html = `<div class="card pa-card"><div class="card-head"><h3>Fiyat analizi</h3><span class="badge pa-${k}">${t}</span></div>
      <p class="mt">${pctTxt < 2 ? 'Bu ilan, benzer ilanların ortanca fiyatıyla neredeyse aynı.' : `Bu ilan, benzer ilanların ortanca fiyatından <b>%${pctTxt} ${r.ratio < 0 ? 'daha ucuz' : 'daha pahalı'}</b>.`}</p>
      <div class="pa-bar" role="img" aria-label="Fiyat aralığı ${tl(r.min)} ile ${tl(r.max)} arası, bu ilan ${tl(c.price)}">
        <span class="pa-band" style="left:${pos(r.lo)}%;width:${pos(r.hi) - pos(r.lo)}%"></span>
        <span class="pa-med" style="left:${pos(r.med)}%"></span>
        <span class="pa-me" style="left:${pos(c.price)}%"></span>
      </div>
      <div class="pa-scale"><span>${tl(r.min)}</span><span>Ortanca ${tl(r.med)}</span><span>${tl(r.max)}</span></div>
      <p class="tiny muted mt">Taşıtım’daki ${num(r.n)} hasarsız ${esc(T.carName(c))} ilanından (${c.year - 1}–${c.year + 1} model) hesaplandı. Kilometre, donanım ve boya-değişen farkları fiyatı etkiler.</p>
      <a class="btn btn-outline btn-sm mt" href="araclar.html?q=${encodeURIComponent(c.brand + ' ' + c.model)}&minY=${c.year - 1}&dmg=yok&sort=pa">${ic('search')} Benzer ilanları fiyata göre gör</a></div>`;
    const h = [...document.querySelectorAll('.card h3')].find(x => x.textContent.trim() === 'Özellikler');
    h?.closest('.card').insertAdjacentHTML('beforebegin', html);
  };
})();
