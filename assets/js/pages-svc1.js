/* Taşıtım — ortak servis yardımcıları + Al & Sat ve Finans sayfaları */
'use strict';
(() => {
const { $, $$, esc, ic, tl, num, fdate, ago, qs, debounce, todayISO, formData } = T;
const P = T.pages;
const YEARS = Array.from({ length: 26 }, (_, i) => new Date().getFullYear() - i);
const BRANDS = ['Alfa Romeo', 'Audi', 'BMW', 'BYD', 'Chery', 'Citroën', 'Cupra', 'Dacia', 'DS', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jaguar', 'Jeep', 'Kia', 'Land Rover', 'Lexus', 'Mazda', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot', 'Porsche', 'Renault', 'Seat', 'Skoda', 'Subaru', 'Suzuki', 'Tesla', 'Togg', 'Toyota', 'Volkswagen', 'Volvo'];
const PARTS = ['Kaput', 'Tavan', 'Bagaj', 'Ön tampon', 'Arka tampon', 'Sol ön çamurluk', 'Sağ ön çamurluk', 'Sol ön kapı', 'Sağ ön kapı', 'Sol arka kapı', 'Sağ arka kapı', 'Sol arka çamurluk', 'Sağ arka çamurluk'];
T.BRANDS = BRANDS;
const brandList = () => `<datalist id="dl-br">${BRANDS.map(b => `<option>${b}</option>`).join('')}</datalist>`;

/* Marka seçilince NHTSA'dan model önerileri */
T.modelSuggest = (brandInput, listId) => {
  const dl = document.getElementById(listId); if (!dl || !brandInput) return;
  const load = debounce(async () => {
    const b = brandInput.value.trim(); if (b.length < 2) return;
    const local = T.allCars().filter(c => c.brand.toLowerCase() === b.toLowerCase()).map(c => c.model);
    let remote = []; try { remote = await T.ext.models(b.replace('Citroën', 'Citroen')); } catch {}
    dl.innerHTML = [...new Set([...local, ...remote])].slice(0, 200).map(m => `<option>${esc(m)}</option>`).join('');
  }, 400);
  brandInput.addEventListener('input', load); brandInput.addEventListener('change', load); load();
};

/* İl listesi: TürkiyeAPI (81 il), olmazsa yerel liste */
T.provinceSelect = async (sel, val = '') => {
  const fill = names => { sel.innerHTML = names.map(n => `<option ${n === val ? 'selected' : ''}>${esc(n)}</option>`).join(''); };
  fill(Object.keys(T.CITIES));
  try { const p = await T.ext.provinces(); if (p.length) { p.forEach(x => T.CITIES[x.name] = T.CITIES[x.name] || [x.lat, x.lon]); fill(p.map(x => x.name)); } } catch {}
  if (val) sel.value = val;
};

/* Tatil kontrolü */
T.holidayCheck = (dateInput, msgEl) => {
  const check = async () => { const h = await T.ext.holidays().catch(() => ({})); const d = dateInput.value; const day = new Date(d).getDay();
    msgEl.innerHTML = h[d] ? `<span class="badge amber">${ic('alert')} ${esc(h[d])} — resmî tatil, randevu verilemiyor</span>` : day === 0 ? `<span class="badge amber">Pazar günleri kapalı</span>` : '';
    dateInput.setCustomValidity(h[d] || day === 0 ? 'Bu tarihte randevu verilemiyor' : ''); };
  dateInput.addEventListener('change', check); check();
};

/* Değerleme motoru (model tabanlı tahmin) */
T.estimate = ({ brand, model, year, km, fuel, gear, condition = 'iyi', tramer = 0, painted = 0, changed = 0 }) => {
  const b = String(brand || '').toLowerCase(), m = String(model || '').toLowerCase();
  const premium = ['bmw', 'mercedes-benz', 'audi', 'volvo', 'land rover', 'porsche', 'lexus', 'jaguar', 'tesla', 'mini', 'ds', 'cupra', 'alfa romeo'];
  const budget = ['fiat', 'renault', 'dacia', 'suzuki', 'chery', 'mg', 'citroën', 'opel'];
  let base = premium.includes(b) ? 3400000 : budget.includes(b) ? 1150000 : 1600000;
  if (/sport|range rover|911|cayenne|x5|x6|gle|gls|q7|q8|s-class|s serisi|7 serisi|7 series/.test(m)) base *= 2.6;
  else if (/5 seri|5 series|e-class|e serisi|a6|xc90|glc|x3|q5|model y|model s|passat|superb|t10x/.test(m)) base *= 1.35;
  else if (/suv|tiguan|kuga|sportage|tucson|3008|5008|c-hr|rav4|qashqai|duster|kadjar|austral/.test(m)) base *= 1.18;
  const ref = T.CARS.find(c => c.brand.toLowerCase() === b && m && c.model.toLowerCase().startsWith(m.split(' ')[0]));
  const age = Math.max(0, new Date().getFullYear() - +year);
  let v = ref ? ref.price * Math.pow(1.1, ref.year - +year) : base * Math.pow(0.88, Math.min(age, 3)) * Math.pow(0.93, Math.max(0, age - 3));
  const expected = Math.max(1, age) * 16000; const kmDiff = (+km - expected) / Math.max(expected, 16000);
  v *= 1 - Math.max(-0.08, Math.min(0.22, kmDiff * 0.09));
  if (ref) v *= 1 - Math.max(-0.08, Math.min(0.2, (+km - ref.km) / 100000 * 0.08));
  v *= { 'çok iyi': 1.04, iyi: 1, orta: 0.93, kötü: 0.82 }[condition] || 1;
  if (fuel === 'Elektrik') v *= 0.97; if (fuel === 'Hibrit') v *= 1.04; if (gear === 'Manuel') v *= 0.95;
  v -= Math.min(+tramer || 0, v * 0.3) * 0.7; v *= 1 - (+painted || 0) * 0.012 - (+changed || 0) * 0.03;
  const r = x => Math.round(x / 5000) * 5000;
  return { mid: r(v), low: r(v * 0.94), high: r(v * 1.06), quick: r(v * 0.9), future: [1, 2, 3, 4, 5].map(y => r(v * Math.pow(0.92, y))) };
};

/* Resim küçült (ilan fotoğrafları için) */
T.shrink = (file, max = 1280, q = 0.78) => new Promise((res, rej) => {
  const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
    const s = Math.min(1, max / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', q)); }; im.src = fr.result; }; fr.readAsDataURL(file);
});

/* ---------- OSM nokta gezgini (harita + liste) ---------- */
T.poi = (root, { kinds, label, color = '#0B6E4F', extra = () => '', onPick = null, pickText = 'Seç', radius = 6000, filter = null, filters = '' }) => {
  root.innerHTML = `<div class="card">${T.locPicker(go, { label: 'Konum' })}${filters ? `<div class="row mt">${filters}</div>` : ''}</div>
    <div class="card" style="padding:0;overflow:hidden"><div data-map style="height:420px"></div></div>
    <div class="row between"><b data-count>&nbsp;</b><span class="tiny">Veri: © OpenStreetMap katkıcıları (Overpass API)</span></div><div class="list" data-list></div>`;
  let mapP = null, center = null, data = [];
  const draw = () => {
    const list = (filter ? data.filter(filter) : data).slice(0, 60);
    $('[data-count]', root).textContent = `${list.length} ${label} bulundu`;
    $('[data-list]', root).innerHTML = list.length ? list.map((p, i) => `<div class="item" data-i="${i}"><span class="svc-ico" style="--c:${color}">${ic('pin')}</span><div class="grow"><b>${esc(p.name || 'İsimsiz ' + label.replace(/ları$|leri$/, ''))}</b><small>${p.km.toFixed(1).replace('.', ',')} km${p.address ? ' · ' + esc(p.address) : ''}${p.tags.opening_hours ? ' · ' + esc(p.tags.opening_hours) : ''}</small>${extra(p)}</div>
      <div class="row" style="flex-wrap:nowrap">${p.tags.phone || p.tags['contact:phone'] ? `<a class="btn btn-sm btn-outline" href="tel:${esc((p.tags.phone || p.tags['contact:phone']).split(';')[0].replace(/\s/g, ''))}" aria-label="Ara">${ic('phone')}</a>` : ''}<a class="btn btn-sm btn-outline" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" aria-label="Yol tarifi">${ic('route')}</a>${onPick ? `<button class="btn btn-sm btn-primary" data-pick="${i}">${pickText}</button>` : ''}</div></div>`).join('')
      : T.empty('pin', `Yakında ${label} bulunamadı`, 'Farklı bir konum dene veya haritayı uzaklaştır.');
    mapP && mapP.then(mm => { if (!mm) return; mm.layer.clearLayers(); const pts = [];
      L_me(mm); list.forEach((p, i) => { const mk = mm.L.marker([p.lat, p.lon], { icon: T.dotIcon(mm.L, color, i + 1), title: p.name || label, alt: p.name || label, keyboard: true }).addTo(mm.layer).bindPopup(`<b>${esc(p.name || label)}</b><br>${p.km.toFixed(1)} km<br>${extra(p).replace(/<[^>]+>/g, ' ')}`); pts.push([p.lat, p.lon]); mk.on('click', () => { const el = $(`[data-i="${i}"]`, root); el && el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); });
      if (pts.length) mm.m.fitBounds([...pts.slice(0, 15), center], { padding: [30, 30], maxZoom: 15 }); });
    $$('[data-pick]', root).forEach(b => b.onclick = () => onPick(list[b.dataset.pick]));
  };
  const L_me = mm => mm.L.marker(center, { icon: T.meIcon(mm.L), title: 'Seçilen konum', alt: 'Seçilen konum' }).addTo(mm.layer).bindPopup('Seçilen konum');
  async function go(lat, lon) {
    center = [lat, lon];
    if (!mapP) mapP = T.map($('[data-map]', root), center, 13); else mapP.then(mm => mm && mm.m.setView(center, 13));
    $('[data-count]', root).innerHTML = `<span class="row"><span class="spin" style="border-color:#0002;border-top-color:var(--ink)"></span> ${label} aranıyor…</span>`; $('[data-list]', root).innerHTML = '';
    try { data = []; for (const k of kinds) data.push(...await T.ext.pois(k, lat, lon, radius)); if (data.length < 4) for (const k of kinds) data.push(...await T.ext.pois(k, lat, lon, radius * 3));
      const seen = new Set(); data = data.filter(p => !seen.has(p.id) && seen.add(p.id)).sort((a, b) => a.km - b.km); draw(); }
    catch (e) { $('[data-count]', root).textContent = ''; $('[data-list]', root).innerHTML = T.empty('alert', 'Harita verisine ulaşılamadı', 'OpenStreetMap servisi şu an yanıt vermiyor. Biraz sonra tekrar dene.', '<button class="btn btn-outline" data-retry>Tekrar dene</button>'); $('[data-retry]', root).onclick = () => go(lat, lon); }
  }
  return { redraw: draw, get data() { return data; } };
};

/* =================== HIZLI SATIŞ (ilan sihirbazı) =================== */
P['arac-sat'] = () => {
  const el = T.shell('arac-sat', `<div class="card pad-lg"><div class="stepper" id="stp"></div><form id="wz" novalidate></form></div>${brandList()}<datalist id="dl-md"></datalist>`);
  const d = { brand: qs('brand') || '', model: qs('model') || '', year: qs('year') || new Date().getFullYear() - 3, km: qs('km') || '', fuel: 'Benzin', gear: 'Otomatik', body: 'Sedan', color: '', city: T.Auth.user()?.city || 'İstanbul', tramer: 0, dmgType: '', dmgRuns: '1', painted: [], changed: [], features: '', desc: '', photos: [], price: '', sellerName: T.Auth.user()?.name || '', phone: T.Auth.user()?.phone || '', seller: 'Bireysel' };
  let step = 0; const steps = ['Araç bilgileri', 'Durum ve donanım', 'Fotoğraflar', 'Fiyat ve yayın'];
  const save = () => Object.assign(d, formData($('#wz')), { painted: $$('[name=painted]:checked').map(x => x.value), changed: $$('[name=changed]:checked').map(x => x.value) });
  const render = () => {
    $('#stp').innerHTML = steps.map((s, i) => `<div class="${i < step ? 'done' : i === step ? 'on' : ''}">${i + 1}. ${s}</div>`).join('');
    const f = $('#wz');
    if (step === 0) f.innerHTML = `<div class="form-grid three">${T.field('brand', 'Marka', { val: d.brand, attrs: 'list="dl-br" autocomplete="off"' })}${T.field('model', 'Model', { val: d.model, attrs: 'list="dl-md" autocomplete="off"', hint: 'Öneriler NHTSA model veritabanından' })}${T.field('trim', 'Paket / motor', { val: d.trim || '', req: false, attrs: 'placeholder="Örn. 1.5 TSI Elegance"' })}
      ${T.field('year', 'Model yılı', { opts: YEARS, val: d.year })}${T.field('km', 'Kilometre', { type: 'number', val: d.km, attrs: 'min="0" max="1500000"' })}${T.field('fuel', 'Yakıt', { opts: ['Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG & Benzin'], val: d.fuel })}
      ${T.field('gear', 'Vites', { opts: ['Otomatik', 'Manuel'], val: d.gear })}${T.field('body', 'Kasa', { opts: ['Sedan', 'Hatchback', 'SUV', 'Station Wagon', 'Coupe', 'Cabrio', 'Pick-up', 'MPV'], val: d.body })}${T.field('color', 'Renk', { val: d.color, req: false })}
      ${T.field('engine', 'Motor hacmi / batarya', { val: d.engine || '', req: false, attrs: 'placeholder="1.6 L veya 60 kWh"' })}${T.field('hp', 'Motor gücü (hp)', { type: 'number', val: d.hp || '', req: false, attrs: 'min="40" max="1500"' })}<div class="field"><label for="city">Şehir</label><select id="city" name="city"></select></div></div>`;
    if (step === 1) f.innerHTML = `<div class="stack">${T.field('tramer', 'Hasar kaydı tutarı (₺)', { type: 'number', val: d.tramer, attrs: 'min="0"', hint: 'Bilmiyorsan TRAMER’e “TRAMER boşluk şasi no” yazıp 5664’e SMS gönderebilirsin.' })}
      <div class="grid g2">${T.field('dmgType', 'Hasar durumu', { opts: [['', 'Hasarsız'], ...Object.entries(T.DAMAGE_TYPES || {})], val: d.dmgType, req: false, hint: 'Hasarlı araçlar “Hasarlı araçlar” sayfasında da listelenir.' })}${T.field('dmgRuns', 'Araç yürür mü?', { opts: [['1', 'Evet, yürür'], ['0', 'Hayır, yürümez']], val: d.dmgRuns, req: false })}</div>
      <div class="grid g2"><div><b class="small">Boyalı parçalar</b><div class="choice-grid mt" style="grid-template-columns:repeat(2,1fr)">${PARTS.map(p => `<label class="check"><input type="checkbox" name="painted" value="${p}" ${d.painted.includes(p) ? 'checked' : ''}>${p}</label>`).join('')}</div></div>
      <div><b class="small">Değişen parçalar</b><div class="choice-grid mt" style="grid-template-columns:repeat(2,1fr)">${PARTS.map(p => `<label class="check"><input type="checkbox" name="changed" value="${p}" ${d.changed.includes(p) ? 'checked' : ''}>${p}</label>`).join('')}</div></div></div>
      ${T.field('features', 'Donanım (virgülle ayır)', { val: d.features, req: false, attrs: 'placeholder="Cam tavan, Geri görüş kamerası, Isıtmalı koltuk"' })}${T.field('desc', 'Açıklama', { type: 'textarea', val: d.desc, req: false, attrs: 'maxlength="1500" placeholder="Bakımları yetkili serviste yapıldı…"' })}</div>`;
    if (step === 2) { f.innerHTML = `<div class="stack">${T.note('En fazla 8 fotoğraf ekleyebilirsin. Fotoğraf eklemezsen ilanında aracının modeline ait katalog fotoğrafı kullanılır; kendi fotoğrafların ilanının daha çok ilgi görmesini sağlar.')}
      <label class="empty" style="display:block;cursor:pointer">${ic('upload')}<b>Fotoğraf seç veya sürükle</b><p>JPG, PNG, WebP · otomatik küçültülür</p><input type="file" accept="image/*" multiple hidden id="ph-in"></label><div class="thumbs" id="ph-list" style="flex-wrap:wrap"></div>
      <div><b class="small">Önizleme: modelin gerçek fotoğrafı</b><div class="car-media mt" style="border-radius:12px;max-width:480px;position:relative">${T.imgQ(d.brand + ' ' + d.model, 960, 'style="width:100%;height:100%;object-fit:cover"')}</div></div></div>`;
      const drawPh = () => { $('#ph-list').innerHTML = d.photos.map((p, i) => `<div style="position:relative"><img src="${p}" style="width:140px;height:90px;object-fit:cover;border-radius:10px" alt=""><button type="button" class="fav-btn" style="width:28px;height:28px;top:4px;right:4px" data-rmp="${i}" aria-label="Kaldır">${ic('x')}</button>${i === 0 ? '<span class="badge dark" style="position:absolute;left:4px;bottom:4px">Kapak</span>' : ''}</div>`).join(''); $$('[data-rmp]').forEach(b => b.onclick = () => { d.photos.splice(+b.dataset.rmp, 1); drawPh(); }); };
      const add = async files => { for (const fl of [...files].slice(0, 8 - d.photos.length)) { try { d.photos.push(await T.shrink(fl)); } catch { T.toast('Bir fotoğraf okunamadı', { err: true }); } } drawPh(); };
      $('#ph-in').onchange = e => add(e.target.files); const drop = f.querySelector('.empty'); drop.ondragover = e => e.preventDefault(); drop.ondrop = e => { e.preventDefault(); add(e.dataTransfer.files); }; drawPh(); }
    if (step === 3) { const est = T.estimate({ ...d, painted: d.painted.length, changed: d.changed.length });
      f.innerHTML = `<div class="grid g2"><div class="stack">${T.field('price', 'Satış fiyatı (₺)', { type: 'number', val: d.price || est.mid, attrs: 'min="10000" step="1000"' })}
        <div class="seg">${[['quick', 'Hızlı satış'], ['mid', 'Piyasa ortası'], ['high', 'Üst sınır']].map(([k, n]) => `<button type="button" data-p="${est[k]}" aria-pressed="false">${n}: ${tl(est[k])}</button>`).join('')}</div>
        ${T.field('sellerName', 'İlanda görünecek ad', { val: d.sellerName })}${T.field('phone', 'Telefon', { type: 'tel', val: d.phone, req: false, attrs: 'placeholder="05xx xxx xx xx" pattern="[0-9 +()-]{10,}"' })}${T.field('seller', 'Satıcı tipi', { opts: ['Bireysel', 'Galeri'], val: d.seller })}
        <label class="check"><input type="checkbox" required> <span>Bilgilerin doğru olduğunu ve <a class="link" href="yasal.html#kosullar" target="_blank">ilan kurallarını</a> kabul ediyorum.</span></label></div>
        <div class="result"><span class="small" style="color:#c9d5e3">Tahmini değer aralığı</span><span class="big">${tl(est.low)} – ${tl(est.high)}</span><p class="small">Model yılı, kilometre, hasar ve donanım beyanına göre hesaplanan model tabanlı tahmindir; piyasa ilanlarından alınmış canlı veri değildir.</p><hr><dl><dt>Araç</dt><dd>${esc(d.brand)} ${esc(d.model)} ${d.year}</dd><dt>Kilometre</dt><dd>${num(d.km)} km</dd><dt>Boyalı / değişen</dt><dd>${d.painted.length} / ${d.changed.length}</dd><dt>Fotoğraf</dt><dd>${d.photos.length || 'Temsilî'}</dd></dl></div></div>`;
      $$('[data-p]', f).forEach(b => b.onclick = () => { f.price.value = b.dataset.p; $$('[data-p]', f).forEach(x => x.setAttribute('aria-pressed', x === b)); }); }
    f.insertAdjacentHTML('beforeend', `<div class="form-actions mt-lg" style="justify-content:space-between">${step ? '<button type="button" class="btn btn-outline" data-back>' + ic('left') + ' Geri</button>' : '<span></span>'}<button class="btn btn-accent btn-lg">${step < 3 ? 'Devam et' : ic('check') + ' İlanı yayınla'}</button></div>`);
    if (step === 0) { T.modelSuggest(f.brand, 'dl-md'); T.provinceSelect(f.city, d.city); }
    f.querySelector('[data-back]')?.addEventListener('click', () => { save(); step--; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  };
  $('#wz').onsubmit = async e => {
    e.preventDefault(); if (!T.validate(e.target)) return; save();
    if (step < 3) { step++; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (!await T.requireAuth('İlan yayınlamak için giriş yapmalısın.')) return;
    const c = await T.API.create('listings', { brand: d.brand.trim(), model: d.model.trim(), trim: d.trim, year: +d.year, km: +d.km, fuel: d.fuel, gear: d.gear, body: d.body, color: d.color, city: d.city, engine: d.engine, hp: d.hp ? +d.hp : null,
      tramer: +d.tramer || 0, damage: d.dmgType ? { type: d.dmgType, label: T.DAMAGE_TYPES[d.dmgType], desc: d.desc || '', runs: d.dmgRuns !== '0', zone: '', parts: [], airbag: false, cleanPrice: 0 } : null, painted: d.painted, changed: d.changed, features: d.features.split(',').map(x => x.trim()).filter(Boolean), desc: d.desc, photo: d.photos[0] || null, photos: d.photos, price: +d.price, sellerName: d.sellerName, phone: d.phone, seller: d.seller, status: 'yayında' });
    T.notify('İlanın yayında', `${T.carName(c)} · ${tl(c.price)}`, T.carHref(c));
    T.Store.list('searches').forEach(s => { if (T.matchSearch(c, s.params)) T.notify('Kayıtlı aramana uygun yeni ilan', `${s.label}: ${T.carName(c)}`, T.carHref(c)); });
    T.toast('İlanın yayınlandı!'); setTimeout(() => location.href = T.carHref(c), 600);
  };
  render();
};

/* =================== DEĞERLEME =================== */
P.degerleme = () => {
  T.shell('degerleme', `<div class="grid g2" style="align-items:start"><div class="card pad-lg"><form id="vf" class="stack">
    <div class="form-grid">${T.field('brand', 'Marka', { val: qs('brand') || '', attrs: 'list="dl-br" autocomplete="off"' })}${T.field('model', 'Model', { val: qs('model') || '', attrs: 'list="dl-md" autocomplete="off"' })}${T.field('year', 'Model yılı', { opts: YEARS, val: qs('year') || new Date().getFullYear() - 4 })}${T.field('km', 'Kilometre', { type: 'number', val: qs('km') || '', attrs: 'min="0" max="1500000"' })}
    ${T.field('fuel', 'Yakıt', { opts: ['Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG & Benzin'] })}${T.field('gear', 'Vites', { opts: ['Otomatik', 'Manuel'] })}${T.field('condition', 'Genel durum', { opts: ['çok iyi', 'iyi', 'orta', 'kötü'], val: 'iyi' })}${T.field('tramer', 'Hasar kaydı (₺)', { type: 'number', val: 0, attrs: 'min="0"' })}
    ${T.field('painted', 'Boyalı parça sayısı', { type: 'number', val: 0, attrs: 'min="0" max="13"' })}${T.field('changed', 'Değişen parça sayısı', { type: 'number', val: 0, attrs: 'min="0" max="13"' })}</div>
    <button class="btn btn-accent btn-lg">${ic('chart')} Değeri hesapla</button></form></div><div id="vout" class="stack">${T.empty('chart', 'Sonuç burada görünecek', 'Formu doldur; fiyat aralığı, 5 yıllık değer projeksiyonu ve modelin kronik sorun sinyalleri gelsin.')}</div></div>
    <div class="card"><div class="card-head"><h3>Değerleme geçmişin</h3></div><div id="vh"></div></div>${brandList()}<datalist id="dl-md"></datalist>`);
  const f = $('#vf'); T.modelSuggest(f.brand, 'dl-md');
  const hist = () => { const l = T.API.mine('valuations'); $('#vh').innerHTML = l.length ? `<div class="list">${l.slice(0, 8).map(v => `<div class="item"><span class="svc-ico">${ic('chart')}</span><div class="grow"><b>${esc(v.brand)} ${esc(v.model)} ${v.year}</b><small>${num(v.km)} km · ${tl(v.low)} – ${tl(v.high)} · ${ago(v.createdAt)}</small></div><a class="btn btn-sm btn-outline" href="arac-sat.html?brand=${encodeURIComponent(v.brand)}&model=${encodeURIComponent(v.model)}&year=${v.year}&km=${v.km}">İlan ver</a></div>`).join('')}</div>` : '<p class="muted small">Henüz değerleme yapmadın.</p>'; };
  f.onsubmit = async e => {
    e.preventDefault(); if (!T.validate(f)) return; const v = formData(f); const r = T.estimate(v);
    const now = new Date().getFullYear(); const mx = Math.max(r.mid, ...r.future);
    $('#vout').innerHTML = `<div class="result"><span class="small" style="color:#c9d5e3">${esc(v.brand)} ${esc(v.model)} · ${v.year} · ${num(v.km)} km</span><span class="big">${tl(r.low)} – ${tl(r.high)}</span><dl><dt>Hızlı satış fiyatı</dt><dd>${tl(r.quick)}</dd><dt>Önerilen ilan fiyatı</dt><dd>${tl(r.mid)}</dd></dl><hr><p class="small">Model tabanlı tahmindir; gerçek ilan verisi değildir. Ekspertiz sonucu fiyatı değiştirebilir.</p><div class="form-actions mt"><a class="btn btn-light" href="arac-sat.html?brand=${encodeURIComponent(v.brand)}&model=${encodeURIComponent(v.model)}&year=${v.year}&km=${v.km}">${ic('tag')} Bu fiyatla ilan ver</a><a class="btn btn-glass" href="ekspertiz.html">Ekspertiz</a></div></div>
      <div class="card"><h3>5 yıllık değer projeksiyonu</h3><div class="bars mt" style="margin-bottom:26px">${[r.mid, ...r.future].map((x, i) => `<div style="height:${Math.round(x / mx * 100)}%"><em>${(x / 1e6).toFixed(2).replace('.', ',')} mn</em><span>${now + i}</span></div>`).join('')}</div></div>
      <div class="card" id="cmpl"><div class="card-head"><h3>Kronik sorun sinyali</h3><span class="tiny">Kaynak: NHTSA şikâyet veritabanı</span></div><p class="small muted">Yükleniyor…</p></div>`;
    T.API.create('valuations', { ...v, ...r }).then(hist);
    try { const c = await T.ext.complaints(v.brand, v.model, v.year); const mxc = c.top[0]?.[1] || 1;
      $('#cmpl').innerHTML = `<div class="card-head"><h3>Kronik sorun sinyali</h3><span class="tiny">Kaynak: NHTSA (ABD)</span></div>` + (c.total ? `<p class="small">${v.year} ${esc(v.brand)} ${esc(v.model)} için ${c.total} sürücü şikâyeti kayıtlı${c.crashes ? `, ${c.crashes} tanesi kaza ile ilişkili` : ''}. En sık bildirilen bileşenler:</p><div class="stack mt">${c.top.map(([k, n]) => `<div><div class="row between small"><span>${esc(k)}</span><b>${n}</b></div><div class="meter warn"><i style="width:${n / mxc * 100}%"></i></div></div>`).join('')}</div>` : '<p class="small muted">Bu model/yıl için ABD şikâyet kaydı yok (model ABD’de satılmıyor olabilir).</p>');
    } catch { $('#cmpl').innerHTML = '<h3>Kronik sorun sinyali</h3><p class="small muted mt">NHTSA servisine şu an ulaşılamadı.</p>'; }
  };
  hist(); if (qs('brand') && qs('km')) f.requestSubmit();
};

/* =================== AÇIK ARTIRMA =================== */
P['acik-artirma'] = () => {
  T.shell('acik-artirma', `${T.note('Verdiğin teklifler hesabına kaydedilir; sayaç bittiğinde sonuç bildirim olarak gelir. Gerçek satış veya ödeme oluşmaz.')}<div class="cars" id="lots"></div><div class="card"><h3>Teklif geçmişim</h3><div id="mybids" class="mt"></div></div>`);
  let anchor = T.Store.get('auctionAnchor'); if (!anchor || Date.now() - anchor > 5 * 864e5) { anchor = Date.now(); T.Store.set('auctionAnchor', anchor); }
  const lots = [['rr-sport', 46, 9500000, 50000], ['bmw', 26, 2600000, 25000], ['tesla', 6, 1950000, 20000], ['egea', 70, 690000, 10000]].map(([id, h, start, step]) => ({ id: 'lot-' + id, car: T.car(id), end: anchor + h * 3600e3, start, step }));
  const bidsFor = l => T.Store.list('bids').filter(b => b.lot === l.id).sort((a, b) => b.amount - a.amount);
  const top = l => bidsFor(l)[0]?.amount || l.start;
  const fmt = ms => { if (ms <= 0) return 'Sona erdi'; const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (d ? d + 'g ' : '') + `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
  const draw = () => {
    const u = T.Auth.user();
    $('#lots').innerHTML = lots.map(l => { const b = bidsFor(l), mine = u && b[0]?.owner === u.email, left = l.end - Date.now(); return `<article class="car"><div class="car-media">${T.img(l.car, 960)}<div class="car-badges">${left > 0 ? '<span class="badge dark"><span class="live-dot"></span> Canlı</span>' : '<span class="badge dark">Kapandı</span>'}${mine ? '<span class="badge dark">En yüksek teklif sende</span>' : ''}</div></div>
      <div class="car-body"><h3><a href="${T.carHref(l.car)}">${esc(T.carName(l.car))}</a></h3><p class="small">${esc(l.car.trim)} · ${l.car.year} · ${num(l.car.km)} km</p>
      <div class="row between mt"><div><small class="tiny">Güncel teklif</small><div class="price">${tl(top(l))}</div></div><div style="text-align:right"><small class="tiny">Kalan süre</small><div class="lot-timer ${left < 3600e3 ? 'ending' : ''}" data-end="${l.end}">${fmt(left)}</div></div></div>
      <small class="tiny">${b.length} teklif · artış adımı ${tl(l.step)}</small>
      <button class="btn ${left > 0 ? 'btn-accent' : 'btn-outline'} btn-block mt" data-bid="${l.id}" ${left > 0 ? '' : 'disabled'}>${left > 0 ? 'Teklif ver' : 'Artırma kapandı'}</button></div></article>`; }).join('');
    const my = u ? T.Store.list('bids').filter(b => b.owner === u.email) : [];
    $('#mybids').innerHTML = my.length ? `<div class="list">${my.map(b => { const l = lots.find(x => x.id === b.lot); return l ? `<div class="item"><span class="svc-ico">${ic('gavel')}</span><div class="grow"><b>${esc(T.carName(l.car))}</b><small>${tl(b.amount)} · ${ago(b.createdAt)}</small></div>${top(l) === b.amount ? '<span class="status ok">En yüksek</span>' : '<span class="status wait">Geçildi</span>'}</div>` : ''; }).join('')}</div>` : '<p class="muted small">Henüz teklif vermedin.</p>';
  };
  $('#lots').onclick = async e => {
    const b = e.target.closest('[data-bid]'); if (!b) return; if (!await T.requireAuth('Teklif vermek için giriş yapmalısın.')) return;
    const l = lots.find(x => x.id === b.dataset.bid); const min = top(l) + l.step;
    const d = T.modal('Teklif ver · ' + esc(T.carName(l.car)), `<form class="stack">${T.field('amount', 'Teklifin (₺)', { type: 'number', val: min, attrs: `min="${min}" step="${l.step}"`, hint: `En az ${tl(min)} · ${tl(l.step)} katları` })}<div class="seg">${[1, 2, 5].map(k => `<button type="button" data-add="${min + (k - 1) * l.step}">${tl(min + (k - 1) * l.step)}</button>`).join('')}</div>${T.note('Teklif bağlayıcıdır ve geri alınamaz (örnek artırma).', true)}<button class="btn btn-accent btn-lg">Teklifi onayla</button></form>`);
    const f = d.querySelector('form'); $$('[data-add]', f).forEach(x => x.onclick = () => f.amount.value = x.dataset.add);
    f.onsubmit = async ev => { ev.preventDefault(); if (!T.validate(f)) return; const a = +f.amount.value; if (a < top(l) + l.step) return T.toast('Teklif güncel fiyatın altında kaldı', { err: true });
      await T.API.create('bids', { lot: l.id, amount: a }); T.notify('Teklifin alındı', `${T.carName(l.car)} · ${tl(a)}`, 'acik-artirma.html'); d.close(); T.toast('Teklifin kaydedildi — şu an en yüksek teklif sende'); draw(); };
  };
  draw();
  const tick = setInterval(() => { if (!document.body.contains($('#lots'))) return clearInterval(tick);
    $$('[data-end]').forEach(x => { const left = +x.dataset.end - Date.now(); x.textContent = fmt(left); x.classList.toggle('ending', left < 3600e3); });
    const u = T.Auth.user(); if (!u) return; const done = T.Store.get('auctionDone', {});
    lots.forEach(l => { if (l.end < Date.now() && !done[l.id]) { done[l.id] = 1; T.Store.set('auctionDone', done); const w = bidsFor(l)[0]; if (w && w.owner === u.email) T.notify('Açık artırmayı kazandın!', `${T.carName(l.car)} · ${tl(w.amount)}`, 'acik-artirma.html'); draw(); } });
  }, 1000);
};

/* =================== TAŞITIM SELECT =================== */
P.select = () => {
  const cars = T.allCars().filter(c => c.select);
  T.shell('select', `<div class="grid g3">${[['shield', '150 nokta kontrol', 'Motor, şanzıman, şasi, elektronik ve kaporta; bağımsız ekspertiz raporu ilanla birlikte.'], ['repeat', '14 gün iade hakkı', 'Teslimden sonraki 14 gün / 1.000 km içinde koşulsuz iade.'], ['key', '12 ay mekanik garanti', 'Motor ve şanzıman arızalarına karşı Taşıtım Select garantisi.']].map(([i, t, d]) => `<div class="card"><span class="svc-ico" style="--c:#1E6FB8">${ic(i)}</span><h3 class="mt">${t}</h3><p>${d}</p></div>`).join('')}</div>
    <div class="row between"><h2>Select araçlar <span class="muted" style="font-size:18px">(${cars.length})</span></h2><a class="btn btn-outline" href="araclar.html?select=1">Filtreyle aç</a></div><div class="cars">${T.uniqueModels(cars).slice(0, 12).map(T.carCard).join('')}</div>
    <div class="card pad-lg"><div class="grid g2"><div><h3>Kontrol listesi</h3><div class="acc mt">${[['Motor ve aktarma (38 nokta)', 'Kompresyon, yağ kaçağı, turbo, triger, şanzıman geçişleri, debriyaj, diferansiyel.'], ['Şasi ve kaporta (34 nokta)', 'Şasi ölçümü, boya kalınlığı, değişen parça tespiti, sel ve yangın izleri.'], ['Elektrik ve elektronik (29 nokta)', 'Arıza kodu taraması, akü, şarj sistemi, sürüş destek sistemleri, multimedya.'], ['Yürüyen aksam (27 nokta)', 'Fren, süspansiyon, rot-balans, lastik yaşı ve diş derinliği.'], ['İç mekân ve konfor (22 nokta)', 'Klima, koltuk mekanizmaları, cam ve tavan, döşeme kondisyonu.']].map(([a, b]) => `<details><summary>${a}</summary><div>${b}</div></details>`).join('')}</div></div>
      <div><h3>Aracını Select’e başvur</h3><p class="mt">Model yılı 2018 ve sonrası, 150.000 km altındaki araçlar başvurabilir.</p><form id="sf" class="stack mt">${T.field('car', 'Araç (marka model yıl)', { attrs: 'placeholder="Toyota Corolla 2022"' })}${T.field('km', 'Kilometre', { type: 'number', attrs: 'min="0" max="150000"' })}${T.field('city', 'Şehir', { opts: Object.keys(T.CITIES) })}<button class="btn btn-primary">Başvuruyu gönder</button></form></div></div></div>`);
  $('#sf').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; if (!await T.requireAuth()) return; const v = formData(e.target); await T.book('select', 'Select başvurusu', `${v.car} · ${num(v.km)} km · ${v.city}`, { status: 'beklemede' }); e.target.reset(); T.toast('Başvurun alındı; ekspertiz randevusu için seninle iletişime geçilecek.', { href: 'hesap.html#islemler' }); };
};

/* =================== AKILLI ÖNERİLER =================== */
P['akilli-oneriler'] = () => {
  T.shell('akilli-oneriler', `<div class="card pad-lg"><form id="af" class="stack">
    <div class="form-grid">${T.field('budget', 'Bütçen (₺)', { type: 'number', val: 2000000, attrs: 'min="200000" step="50000"' })}${T.field('use', 'Ağırlıklı kullanım', { opts: ['Şehir içi', 'Uzun yol', 'Karışık', 'Arazi / kış'] })}
    ${T.field('family', 'Genelde kaç kişi?', { opts: [['1', '1–2 kişi'], ['3', '3–4 kişi'], ['5', '5+ kişi']] })}${T.field('km', 'Yıllık km', { opts: [['10000', '10.000 altı'], ['20000', '10–25 bin'], ['35000', '25.000 üstü']] })}</div>
    <div><b class="small">Senin için önemli olanlar</b><div class="choice-grid mt">${[['eco', 'Düşük yakıt / enerji'], ['comfort', 'Konfor ve donanım'], ['safety', 'Güvenlik'], ['value', 'Değerini koruma'], ['perf', 'Performans'], ['green', 'Elektrikli / hibrit']].map(([k, n]) => `<label class="choice"><input type="checkbox" name="p_${k}" value="1"><b>${n}</b></label>`).join('')}</div></div>
    <button class="btn btn-accent btn-lg">${ic('spark')} Önerileri getir</button></form></div><div id="ao"></div>`);
  $('#af').onsubmit = e => {
    e.preventDefault(); const v = formData(e.target); const B = +v.budget;
    const res = T.allCars().map(c => {
      let s = 50; const why = [];
      if (c.price <= B) { s += 15; why.push('bütçene uygun'); } else if (c.price <= B * 1.1) { s += 4; why.push('bütçeni %10’dan az aşıyor'); } else s -= 30;
      const green = /Hibrit|Elektrik/.test(c.fuel);
      if (v.use === 'Şehir içi' && (green || c.body === 'Hatchback')) { s += 10; why.push('şehir içinde verimli'); }
      if (v.use === 'Uzun yol' && (c.body === 'Sedan' || c.fuel === 'Dizel' || c.fuel === 'Hibrit')) { s += 10; why.push('uzun yolda konforlu'); }
      if (v.use === 'Arazi / kış' && c.body === 'SUV') { s += 12; why.push('yüksek sürüş ve SUV gövde'); }
      if (+v.family >= 3 && c.body === 'SUV') { s += 8; why.push('geniş iç hacim'); } if (+v.family === 1 && c.body === 'Hatchback') s += 5;
      if (v.p_eco && (green || c.fuel === 'LPG & Benzin')) { s += 10; why.push('düşük işletme maliyeti'); }
      if (v.p_green && green) { s += 12; why.push(c.fuel.toLowerCase() + ' motor'); }
      if (v.p_comfort && (c.features || []).length >= 5) { s += 8; why.push('zengin donanım'); }
      if (v.p_safety && c.select) { s += 8; why.push('Select 150 nokta kontrol'); }
      if (v.p_value && ['Toyota', 'Mercedes-Benz', 'BMW', 'Volkswagen', 'Togg'].includes(c.brand)) { s += 8; why.push('ikinci elde değerini korur'); }
      if (v.p_perf && (c.hp || 0) >= 250) { s += 10; why.push(c.hp + ' hp güç'); }
      if (+v.km >= 35000 && (c.fuel === 'Dizel' || green)) { s += 6; why.push('yüksek km için uygun'); }
      if (!c.tramer) s += 4; if (c.year >= new Date().getFullYear() - 2) s += 4;
      return { c, s: Math.max(0, Math.min(99, s)), why };
    }).sort((a, b) => b.s - a.s); const seenR = new Set(); res.splice(0, res.length, ...res.filter(r => { const k = r.c.base || r.c.id; if (seenR.has(k)) return false; seenR.add(k); return true; }).slice(0, 5));
    $('#ao').innerHTML = `<h2 class="mb">Sana en uygun ${res.length} araç</h2><div class="list">${res.map(({ c, s, why }) => `<div class="item"><span class="score" style="--v:${s}"><span>${s}</span></span><span class="thumb car-media" style="width:120px;height:76px;position:relative">${T.img(c, 320, 'style="width:100%;height:100%;object-fit:cover"')}</span><div class="grow"><b>${esc(T.carName(c))} ${esc(c.trim)}</b><small>${tl(c.price)} · ${c.year} · ${num(c.km)} km · ${esc(c.fuel)}</small><div class="features mt" style="gap:5px">${why.slice(0, 4).map(w => `<span class="badge teal">${esc(w)}</span>`).join('')}</div></div><a class="btn btn-outline btn-sm" href="${T.carHref(c)}">İncele</a></div>`).join('')}</div>`;
    $('#ao').scrollIntoView({ behavior: 'smooth' });
  };
};

/* =================== ARAÇ GEÇMİŞİ (VIN) =================== */
const vinCheck = vin => {
  const map = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
  const w = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  const sum = [...vin].reduce((s, ch, i) => s + (isNaN(ch) ? map[ch] || 0 : +ch) * w[i], 0); const r = sum % 11;
  return (r === 10 ? 'X' : String(r)) === vin[8];
};
const WMI = { NM0: 'Ford Otosan (Türkiye)', NMT: 'Toyota Türkiye', VF1: 'Renault (Fransa)', VF3: 'Peugeot (Fransa)', VF7: 'Citroën (Fransa)', NM4: 'Tofaş (Türkiye)', ZFA: 'Fiat (İtalya)', WVW: 'Volkswagen (Almanya)', WVG: 'Volkswagen SUV (Almanya)', WBA: 'BMW (Almanya)', WDD: 'Mercedes-Benz (Almanya)', W1K: 'Mercedes-Benz (Almanya)', W1N: 'Mercedes-Benz SUV (Almanya)', WAU: 'Audi (Almanya)', TMB: 'Škoda (Çekya)', VSS: 'SEAT (İspanya)', SAL: 'Land Rover (BK)', YV1: 'Volvo (İsveç)', '5YJ': 'Tesla (ABD)', LRW: 'Tesla (Çin)', XW8: 'Volkswagen (Rusya)', KMH: 'Hyundai (Kore)', NLH: 'Hyundai Assan (Türkiye)', KNA: 'Kia (Kore)', JTD: 'Toyota (Japonya)', SB1: 'Toyota (BK)', NLT: 'Togg (Türkiye)', UU1: 'Dacia (Romanya)', TMA: 'Hyundai (Çekya)', W0L: 'Opel (Almanya)' };
P['arac-gecmisi'] = () => {
  T.shell('arac-gecmisi', `<div class="card pad-lg"><form id="vin" class="row" style="align-items:end"><div class="field" style="flex:1;min-width:240px"><label for="vin-in">Şasi numarası (VIN)</label><input id="vin-in" name="vin" required maxlength="17" minlength="17" pattern="[A-HJ-NPR-Za-hj-npr-z0-9]{17}" placeholder="17 karakter · örn. 5YJ3E1EA7KF317000" style="text-transform:uppercase;font-family:ui-monospace,monospace;letter-spacing:.06em" value="${esc(qs('vin') || '')}"><small>Ruhsatın (E) bölümünde yazar. I, O ve Q harfleri bulunmaz.</small></div><button class="btn btn-accent btn-lg">${ic('search')} Sorgula</button></form></div>
    <div id="vr" class="stack"></div>
    <div class="card"><h3>Türkiye’deki resmî sorgular</h3><p class="small mt">Hasar, kilometre ve muayene kayıtları Türkiye’de açık API olarak sunulmuyor; aşağıdaki resmî kanallardan ücretsiz veya ücretli olarak sorgulanabilir.</p><div class="grid g3 mt">${[['msg', 'TRAMER hasar kaydı', '“TRAMER boşluk şasi no” yazıp 5664’e SMS gönder (ücretli).', 'sms:5664?body=TRAMER%20'], ['doc', 'e-Devlet araç sorguları', 'Muayene, kilometre ve araç bilgisi sorgu hizmetleri.', 'https://www.turkiye.gov.tr/arama?aranan=ara%C3%A7+sorgulama'], ['shield', 'TÜVTÜRK', 'Muayene randevusu ve istasyon bilgisi.', 'https://www.tuvturk.com.tr']].map(([i, t, d, h]) => `<a class="card" href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} style="display:block"><span class="svc-ico">${ic(i)}</span><h4 class="mt">${t}</h4><p class="small">${d}</p></a>`).join('')}</div></div>
    <div class="card"><h3>Sorgu geçmişin</h3><div id="vh" class="mt"></div></div>`);
  const f = $('#vin'); const inp = $('#vin-in'); inp.oninput = () => inp.value = inp.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '');
  const hist = () => { const l = T.API.mine('vinlog'); $('#vh').innerHTML = l.length ? `<div class="list">${l.slice(0, 10).map(x => `<a class="item" href="?vin=${x.vin}"><span class="svc-ico">${ic('doc')}</span><div class="grow"><b style="font-family:ui-monospace,monospace">${esc(x.vin)}</b><small>${esc(x.label)} · ${ago(x.createdAt)}</small></div></a>`).join('')}</div>` : '<p class="muted small">Henüz sorgu yapmadın.</p>'; };
  f.onsubmit = async e => {
    e.preventDefault(); if (!T.validate(f)) return; const vin = inp.value.trim().toUpperCase(); const R = $('#vr');
    const chk = vinCheck(vin); const wmi = WMI[vin.slice(0, 3)];
    R.innerHTML = `<div class="card"><div class="row"><span class="spin" style="border-color:#0002;border-top-color:var(--ink)"></span> NHTSA vPIC veritabanında çözümleniyor…</div></div>`;
    try {
      const d = await T.ext.decodeVin(vin);
      const rows = [['Marka', d.Make], ['Model', d.Model], ['Model yılı', d.ModelYear], ['Donanım', [d.Trim, d.Series].filter(Boolean).join(' ')], ['Kasa tipi', d.BodyClass], ['Kapı', d.Doors], ['Motor', [d.DisplacementL && (+d.DisplacementL).toFixed(1) + ' L', d.EngineCylinders && d.EngineCylinders + ' silindir', d.EngineHP && d.EngineHP + ' hp'].filter(Boolean).join(' · ')], ['Yakıt', [d.FuelTypePrimary, d.FuelTypeSecondary].filter(Boolean).join(' / ')], ['Elektrifikasyon', d.ElectrificationLevel], ['Çekiş', d.DriveType], ['Şanzıman', d.TransmissionStyle], ['Üretici', d.Manufacturer], ['Üretim yeri', [d.PlantCity, d.PlantCountry].filter(Boolean).join(', ')], ['Hava yastıkları', [d.AirBagLocFront && 'ön', d.AirBagLocSide && 'yan', d.AirBagLocCurtain && 'perde'].filter(Boolean).join(', ')]].filter(([, v]) => v && String(v).trim());
      const okData = d.Make && d.Make.trim();
      const label = okData ? `${d.Make} ${d.Model || ''} ${d.ModelYear || ''}`.trim() : (wmi || 'Çözümlenemedi');
      T.API.create('vinlog', { vin, label }).then(hist);
      R.innerHTML = `<div class="card pad-lg"><div class="card-head"><div><span class="tiny">VIN</span><h3 style="font-family:ui-monospace,monospace;letter-spacing:.05em">${esc(vin)}</h3></div><div class="row">${chk ? '<span class="badge green">Kontrol hanesi geçerli</span>' : '<span class="badge amber">Kontrol hanesi tutmuyor</span>'}${wmi ? `<span class="badge blue">${esc(wmi)}</span>` : ''}</div></div>
        ${!chk ? T.note('9. hane kontrol hanesi uyuşmuyor. Kuzey Amerika dışı (Avrupa/Türkiye) üretimlerde bu normal olabilir; yine de numarayı ruhsatla karşılaştır.', true) : ''}
        ${okData ? `<div class="grid g2 mt" style="align-items:start"><div class="specs" style="grid-template-columns:repeat(2,1fr)">${rows.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div><div class="car-media" style="border-radius:12px;position:relative">${T.imgQ(`${d.Make.charAt(0) + d.Make.slice(1).toLowerCase()} ${d.Model || ''}`.trim(), 1280, 'style="width:100%;height:100%;object-fit:cover"')}</div></div>` : T.empty('alert', 'Bu VIN NHTSA veritabanında çözümlenemedi', (d.ErrorText || '').split(';')[0] + (wmi ? ` Üretici kodu: ${wmi}.` : ''))}
        <p class="tiny mt">Kaynak: NHTSA vPIC (ABD Ulaştırma Bakanlığı). ABD dışı pazar araçlarında bazı alanlar boş gelebilir.</p></div>
        ${okData && d.ModelYear ? '<div class="card" id="rc"><h3>Geri çağırma ve şikâyetler</h3><p class="small muted mt">Yükleniyor…</p></div>' : ''}`;
      if (okData && d.ModelYear) {
        const [rc, cp] = await Promise.all([T.ext.recalls(d.Make, d.Model, d.ModelYear).catch(() => null), T.ext.complaints(d.Make, d.Model, d.ModelYear).catch(() => null)]);
        $('#rc').innerHTML = `<div class="card-head"><h3>Geri çağırma ve şikâyetler</h3><span class="tiny">NHTSA</span></div>` + (rc ? (rc.length ? `<p><b>${rc.length} geri çağırma kampanyası</b> bu model/yıl için kayıtlı.</p><div class="acc mt">${rc.map(x => `<details><summary>${esc(x.component)} <span class="tiny">${esc(x.id)} · ${esc(x.date || '')}</span></summary><div><p>${esc(x.summary)}</p>${x.consequence ? `<p class="mt"><b>Risk:</b> ${esc(x.consequence)}</p>` : ''}${x.remedy ? `<p class="mt"><b>Çözüm:</b> ${esc(x.remedy)}</p>` : ''}</div></details>`).join('')}</div>` : `<p>${ic('checkc', 'tiny')} Bu model/yıl için geri çağırma kaydı yok.</p>`) : '<p class="muted">Geri çağırma servisine ulaşılamadı.</p>') + (cp && cp.total ? `<p class="mt small">${cp.total} sürücü şikâyeti · en sık: ${cp.top.slice(0, 3).map(([k, n]) => `${esc(k)} (${n})`).join(', ')}</p>` : '');
      }
    } catch (err) { R.innerHTML = T.empty('alert', 'NHTSA servisine ulaşılamadı', 'İnternet bağlantını kontrol edip tekrar dene.'); }
  };
  hist(); if (qs('vin')) f.requestSubmit();
};

/* =================== FİNANSMAN =================== */
P.finansman = () => {
  T.shell('finansman', `<div class="kpis" id="fx">${['Dolar', 'Euro', 'Sterlin', 'Gram altın'].map(n => `<div class="kpi"><span>${n}</span><b>—</b><small>yükleniyor</small></div>`).join('')}</div>
  <div class="grid g2" style="align-items:start"><div class="card pad-lg"><form id="lf" class="stack">
    <div class="form-grid">${T.field('price', 'Araç fiyatı (₺)', { type: 'number', val: qs('price') || 1500000, attrs: 'min="50000" step="1000"' })}${T.field('down', 'Peşinat (₺)', { type: 'number', val: qs('down') || 600000, attrs: 'min="0" step="1000"' })}
    ${T.field('term', 'Vade', { opts: [6, 12, 18, 24, 36, 48].map(x => [x, x + ' ay']), val: qs('term') || 24 })}${T.field('rate', 'Aylık akdi faiz (%)', { type: 'number', val: qs('rate') || 3.49, attrs: 'min="0" max="15" step="0.01"', hint: '<span id="evds-h">Bankanın teklifindeki oranı gir.</span>' })}
    ${T.field('kkdf', 'KKDF (%)', { type: 'number', val: 15, attrs: 'min="0" max="50" step="0.5"' })}${T.field('bsmv', 'BSMV (%)', { type: 'number', val: 15, attrs: 'min="0" max="50" step="0.5"' })}${T.field('fee', 'Dosya masrafı (₺)', { type: 'number', val: 0, attrs: 'min="0"', req: false })}${T.field('cur', 'Gösterim', { opts: [['TRY', 'Türk lirası'], ['EUR', 'Euro karşılığı'], ['USD', 'Dolar karşılığı']] })}</div>
    <p class="tiny">Vergi oranları bireysel krediler içindir; güncel oranları ve kredi limitlerini bankanla teyit et.</p>
    <button class="btn btn-accent btn-lg">${ic('coins')} Hesapla</button></form></div><div id="lo" class="stack"></div></div><div class="card" id="plan" hidden></div><section class="bk" id="bank-offers"></section><section class="bk" id="loan-camps"></section>`);
  let rates = null;
  T.ext.fx().then(r => { rates = r; $('#fx').innerHTML = [['Dolar', r.USD, r.change?.USD], ['Euro', r.EUR, r.change?.EUR], ['Sterlin', r.GBP], ['Gram altın', r.GOLD]].map(([n, v, ch]) => `<div class="kpi"><span>${n}</span><b>${v > 0 ? v.toLocaleString('tr-TR', { maximumFractionDigits: n === 'Gram altın' ? 0 : 4 }) + ' ₺' : '—'}</b><small>${ch && !isNaN(ch) ? `<span style="color:${ch >= 0 ? 'var(--green)' : 'var(--red)'}">%${ch.toFixed(2)}</span> · ` : ''}${esc(r.src)}</small></div>`).join(''); calc(); }).catch(() => { $('#fx').innerHTML = `<div class="kpi" style="grid-column:1/-1"><span>Döviz kurları</span><b style="font-size:16px">Kur servislerine ulaşılamadı</b></div>`; });
  T.ext.evds().then(r => { $('#evds-h').innerHTML = `TCMB EVDS taşıt kredisi (yıllık %${r.value.toFixed(2)}, ${esc(r.date)}) ≈ aylık %${(r.value / 12).toFixed(2)} <button type="button" class="link" id="use-evds">kullan</button>`; $('#use-evds').onclick = () => { $('[name=rate]').value = (r.value / 12).toFixed(2); calc(); }; }).catch(e => { if (T.Store.get('evdsKey')) $('#evds-h').textContent = 'EVDS verisi alınamadı: ' + e.message; else $('#evds-h').innerHTML = 'Bankanın teklifindeki oranı gir. <a class="link" href="hesap.html#ayarlar">TCMB EVDS’yi bağla</a>'; });
  const f = $('#lf');
  function calc() {
    const v = formData(f); const principal = Math.max(0, +v.price - +v.down); const n = +v.term;
    const r = +v.rate / 100 * (1 + (+v.kkdf + +v.bsmv) / 100);
    const pay = r ? principal * r / (1 - (1 + r) ** -n) : principal / n; const total = pay * n + (+v.fee || 0);
    const cv = x => v.cur !== 'TRY' && rates ? `${num(Math.round(x / rates[v.cur]))} ${v.cur === 'EUR' ? '€' : '$'}` : tl(Math.round(x));
    const ltv = principal / +v.price * 100;
    $('#lo').innerHTML = `<div class="result"><span class="small" style="color:#c9d5e3">Aylık taksit</span><span class="big">${cv(pay)}</span><dl><dt>Kredi tutarı</dt><dd>${cv(principal)}</dd><dt>Toplam geri ödeme</dt><dd>${cv(total)}</dd><dt>Toplam faiz + vergi</dt><dd>${cv(total - principal)}</dd><dt>Efektif aylık maliyet</dt><dd>%${(r * 100).toFixed(2)}</dd><dt>Kredi / araç değeri</dt><dd>%${ltv.toFixed(0)}</dd></dl><div class="form-actions mt"><button class="btn btn-light" id="apply">${ic('doc')} Ön başvuru oluştur</button><button class="btn btn-glass" id="show-plan">Ödeme planı</button></div></div>
      ${principal <= 0 ? T.note('Peşinat araç fiyatına eşit veya fazla; krediye gerek yok.') : ''}`;
    T.drawBanks(principal, n, v);
    $('#apply').onclick = async () => { if (!await T.requireAuth('Ön başvuru hesabına kaydedilir.')) return; await T.book('kredi', 'Taşıt kredisi ön başvurusu', `${tl(principal)} · ${n} ay · %${v.rate}`, { status: 'beklemede', price: Math.round(pay) }); T.toast('Ön başvurun kaydedildi. Bankalara iletmek için ödeme planını indirebilirsin.', { href: 'hesap.html#islemler' }); };
    $('#show-plan').onclick = () => {
      let bal = principal; const rows = []; for (let i = 1; i <= n; i++) { const it = bal * +v.rate / 100, tax = it * (+v.kkdf + +v.bsmv) / 100, pr = pay - it - tax; bal = Math.max(0, bal - pr); rows.push([i, pay, pr, it, tax, bal]); }
      const pl = $('#plan'); pl.hidden = false;
      pl.innerHTML = `<div class="card-head"><h3>Ödeme planı</h3><button class="btn btn-sm btn-outline" id="csv">${ic('download')} CSV indir</button></div><div class="table-wrap" style="max-height:420px"><table><thead><tr><th>Ay</th><th class="num">Taksit</th><th class="num">Anapara</th><th class="num">Faiz</th><th class="num">KKDF+BSMV</th><th class="num">Kalan</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(x => `<td class="num">${tl(x, 2)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      $('#csv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿Ay;Taksit;Anapara;Faiz;Vergi;Kalan\n' + rows.map(r => [r[0], ...r.slice(1).map(x => x.toFixed(2).replace('.', ','))].join(';')).join('\n')], { type: 'text/csv' })); a.download = 'odeme-plani.csv'; a.click(); };
      pl.scrollIntoView({ behavior: 'smooth' });
    };
  }
  f.addEventListener('input', debounce(calc, 150)); f.onsubmit = e => { e.preventDefault(); if (T.validate(f)) calc(); }; calc();
};


/* =================== BANKA TEKLİFLERİ =================== */
T.BANKS = [
  { id: 'ziraat', name: 'Ziraat Bankası', kind: 'Kamu', site: 'https://www.ziraatbank.com.tr' },
  { id: 'vakif', name: 'VakıfBank', kind: 'Kamu', site: 'https://www.vakifbank.com.tr' },
  { id: 'halk', name: 'Halkbank', kind: 'Kamu', site: 'https://www.halkbank.com.tr' },
  { id: 'is', name: 'İş Bankası', kind: 'Özel', site: 'https://www.isbank.com.tr', loan: 'https://www.isbank.com.tr/TR/bireysel/krediler/tasit-kredisi/Sayfalar/tasit-kredisi.aspx' },
  { id: 'garanti', name: 'Garanti BBVA', kind: 'Özel', site: 'https://www.garantibbva.com.tr', loan: 'https://www.garantibbva.com.tr/krediler/tasit-kredisi' },
  { id: 'akbank', name: 'Akbank', kind: 'Özel', site: 'https://www.akbank.com', camp: 'https://www.akbank.com/kampanyalar' },
  { id: 'yapikredi', name: 'Yapı Kredi', kind: 'Özel', site: 'https://www.yapikredi.com.tr' },
  { id: 'qnb', name: 'QNB', kind: 'Özel', site: 'https://www.qnb.com.tr' },
  { id: 'deniz', name: 'DenizBank', kind: 'Özel', site: 'https://www.denizbank.com' },
  { id: 'teb', name: 'TEB', kind: 'Özel', site: 'https://www.teb.com.tr' },
  { id: 'ing', name: 'ING', kind: 'Özel', site: 'https://www.ing.com.tr' },
  { id: 'kuveyt', name: 'Kuveyt Türk', kind: 'Katılım', site: 'https://www.kuveytturk.com.tr' },
  { id: 'tfkb', name: 'Türkiye Finans', kind: 'Katılım', site: 'https://www.turkiyefinans.com.tr' },
  { id: 'albaraka', name: 'Albaraka Türk', kind: 'Katılım', site: 'https://www.albaraka.com.tr' }
];
/* Banka anlaşması yapıldığında: T.OFFERS_URL bir sunucu adresine ayarlanır; yanıt
   [{ bank:'garanti', rate:3.39, minTerm:12, maxTerm:48, minAmount:50000, maxAmount:2000000, fee:0, campaign:'…', url:'…', updatedAt:'2026-12-23' }] biçiminde olmalıdır. */
T.OFFERS_URL = '';
T._offers = null;
T.loadOffers = async () => {
  if (!T.OFFERS_URL) return [];
  if (T._offers) return T._offers;
  try { const r = await fetch(T.OFFERS_URL); T._offers = r.ok ? await r.json() : []; } catch (e) { T._offers = []; }
  return T._offers;
};
T.drawBanks = async (principal, n, v) => {
  const box = document.getElementById('bank-offers'); if (!box) return;
  const kk = 1 + ((+v.kkdf || 0) + (+v.bsmv || 0)) / 100;
  const pay = rate => { const r = rate / 100 * kk; return r ? principal * r / (1 - (1 + r) ** -n) : principal / n; };
  const mine = T.Store.get('bankRates') || {};
  const api = await T.loadOffers();
  const rows = T.BANKS.map(b => { const o = api.find(x => x.bank === b.id); const rate = o ? +o.rate : (mine[b.id] != null && mine[b.id] !== '' ? +mine[b.id] : null); return { b, o, rate, pay: rate != null && principal > 0 ? pay(rate) : null }; });
  const priced = rows.filter(r => r.pay != null).sort((a, b) => a.pay - b.pay);
  const best = priced[0];
  const order = [...priced, ...rows.filter(r => r.pay == null)];
  const fmt = x => tl(Math.round(x));
  box.innerHTML = `<div class="bk-h"><div><h2>Bankaların taşıt kredisi teklifleri</h2><p class="muted">${principal > 0 ? `${fmt(principal)} kredi, ${n} ay vade için. ` : ''}Bankanın sitesindeki aylık faiz oranını yaz; taksit, toplam ödeme ve en uygun teklif anında hesaplanır. Yazdığın oranlar bu cihazda saklanır.</p></div>${priced.length ? `<button type="button" class="btn btn-ghost btn-sm" id="bk-clear">Oranları temizle</button>` : ''}</div>
    ${best ? `<div class="bk-best">${ic('check')}<span><b>${esc(best.b.name)}</b> en uygun: aylık ${fmt(best.pay)}, toplam ${fmt(best.pay * n + (+v.fee || 0))}${priced.length > 1 ? ` · en pahalı teklife göre ${fmt((priced[priced.length - 1].pay - best.pay) * n)} daha az` : ''}</span></div>` : ''}
    <div class="bk-list">${order.map(({ b, o, rate, pay: p }) => `<div class="bk-row ${best && b === best.b ? 'on' : ''}">
      <div class="bk-name"><span class="bk-ini" aria-hidden="true">${esc(b.name.slice(0, 1))}</span><span><b>${esc(b.name)}</b><small class="muted">${b.kind === 'Katılım' ? 'Katılım bankası · kâr payı' : b.kind === 'Kamu' ? 'Kamu bankası' : 'Özel banka'}${o && o.updatedAt ? ' · ' + esc(o.updatedAt) : ''}</small></span></div>
      <label class="bk-rate"><span class="sr-only">${esc(b.name)} aylık faiz oranı</span><span class="bk-pct">%</span><input class="input" type="number" inputmode="decimal" min="0" max="15" step="0.01" placeholder="Aylık oran" data-bank="${b.id}" value="${rate != null ? rate : ''}" ${o ? 'readonly' : ''}></label>
      <div class="bk-pay">${p != null ? `<b>${fmt(p)}</b><small class="muted">aylık · toplam ${fmt(p * n + (+v.fee || 0))}</small>` : `<small class="muted">Oran girilmedi</small>`}</div>
      <div class="bk-links"><a class="btn btn-outline btn-sm" href="${esc(o?.url || b.loan || b.site)}" target="_blank" rel="noopener">${b.loan || o?.url ? 'Taşıt kredisi' : 'Bankanın sitesi'}</a>${b.camp ? `<a class="btn btn-ghost btn-sm" href="${esc(b.camp)}" target="_blank" rel="noopener">Kampanyalar</a>` : ''}</div>
      ${o && o.campaign ? `<p class="bk-camp">${ic('tag')} ${esc(o.campaign)}</p>` : ''}</div>`).join('')}</div>
    <p class="tiny muted">Oranlar kişiye, vadeye ve tutara göre değişir; kesin teklifi banka verir. Taşıtım bir banka değildir ve kredi vermez.</p>`;
  box.querySelectorAll('[data-bank]').forEach(inp => inp.addEventListener('change', () => { const all = T.Store.get('bankRates') || {}; all[inp.dataset.bank] = inp.value === '' ? '' : Math.max(0, Math.min(15, +inp.value)); T.Store.set('bankRates', all); T.drawBanks(principal, n, v); }));
  const clr = document.getElementById('bk-clear'); if (clr) clr.onclick = () => { T.Store.set('bankRates', {}); T.drawBanks(principal, n, v); };
  T.drawLoanCamps();
};
T.drawLoanCamps = () => {
  const box = document.getElementById('loan-camps'); if (!box || box.dataset.done) return; box.dataset.done = 1;
  const items = [
    ['shield', 'Ekspertizde %10', 'Krediyle alacağın aracı kontrol ettir. EKSPERTIZ10 kuponu kapsamlı ve premium pakette geçerli.', 'ekspertiz.html', 'Ekspertiz randevusu'],
    ['umbrella', 'Kasko teklifini karşılaştır', 'Bankalar taşıt kredisinde çoğunlukla kasko ister. Üç teminat seviyesini yan yana gör.', 'sigorta.html', 'Kasko teklifleri'],
    ['wallet', 'Hoş geldin indirimi', 'İlk hesabını açınca tüm Taşıtım hizmetlerinde %15 indirim kuponu (HOSGELDIN).', 'cuzdan.html', 'Cüzdana git'],
    ['coins', 'Her işlemde puan', 'Kredi ön başvurusu dahil Taşıtım üzerinden yaptığın işlemler puan kazandırır.', 'cuzdan.html', 'Puanlarım']
  ];
  box.innerHTML = `<h2>Kampanyalar</h2><div class="bk-camps">${items.map(([i, t, d, h, a]) => `<a class="bk-cp" href="${h}"><span class="svc-ico">${ic(i)}</span><b>${t}</b><p>${d}</p><span class="link">${a}</span></a>`).join('')}</div>
    <p class="tiny muted mt">Bankaların kendi taşıt kredisi kampanyaları için yukarıdaki listeden bankanın sitesine git.</p>`;
};

/* =================== SİGORTA =================== */
P.sigorta = () => {
  const pre = qs('arac') && T.car(qs('arac'));
  T.shell('sigorta', `<div class="grid g2" style="align-items:start"><div class="card pad-lg"><div class="seg mb" id="kind"><button aria-pressed="true" data-k="kasko">Kasko</button><button aria-pressed="false" data-k="trafik">Zorunlu trafik</button></div><form id="if" class="stack">
    <div class="form-grid">${T.field('car', 'Araç', { val: pre ? `${T.carName(pre)} ${pre.year}` : '', attrs: 'placeholder="Marka model yıl"' })}${T.field('value', 'Araç değeri (₺)', { type: 'number', val: pre ? pre.price : 1500000, attrs: 'min="100000" step="1000"' })}
    ${T.field('city', 'Şehir', { opts: Object.keys(T.CITIES), val: pre ? pre.city : 'İstanbul' })}${T.field('age', 'Sürücü yaşı', { type: 'number', val: 35, attrs: 'min="18" max="90"' })}
    ${T.field('step', 'Hasarsızlık basamağı', { opts: [[0, '0. basamak'], [1, '1'], [2, '2'], [3, '3'], [4, '4 (indirimli)'], [5, '5'], [6, '6'], [7, '7 (en yüksek indirim)']], val: 4 })}${T.field('use', 'Kullanım', { opts: ['Hususi', 'Ticari'] })}</div>
    <button class="btn btn-accent btn-lg">${ic('umbrella')} Teklifleri hesapla</button></form></div><div id="io" class="stack">${T.empty('umbrella', 'Teklifler burada', 'Formu doldur; üç farklı teminat seviyesi için tahmini primleri karşılaştır.')}</div></div>`);
  let kind = 'kasko'; if (qs('kind') === 'trafik') setTimeout(() => $('#kind [data-k=trafik]').click()); $('#kind').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; $$('#kind button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('[name=value]').closest('.field').hidden = kind === 'trafik'; };
  $('#if').onsubmit = e => {
    e.preventDefault(); if (!T.validate(e.target)) return; const v = formData(e.target);
    const cityF = { 'İstanbul': 1.25, 'Ankara': 1.1, 'İzmir': 1.1, 'Bursa': 1.05, 'Antalya': 1.08 }[v.city] || 1; const ageF = +v.age < 25 ? 1.35 : +v.age > 65 ? 1.15 : 1; const stepF = [1.45, 1.3, 1.15, 1, .9, .8, .7, .6][+v.step]; const useF = v.use === 'Ticari' ? 1.3 : 1;
    const plans = kind === 'kasko' ? [['Dar kasko', .014, ['Çarpma & çarpışma', 'Yangın & hırsızlık', 'Yol yardım (1 kez)']], ['Genişletilmiş kasko', .021, ['Dar kasko +', 'Doğal afet & sel', 'İkame araç 7 gün', 'Cam hasarı muafiyetsiz']], ['Tam kapsam', .029, ['Genişletilmiş +', 'Yetkili servis garantisi', 'İkame araç 15 gün', 'Mini onarım', 'Anahtar kaybı']]]
      : [['Zorunlu trafik', 0, ['Karşı tarafa maddi hasar', 'Karşı tarafa bedeni hasar', 'Yasal limitler']], ['Trafik + İMM', 0, ['Zorunlu trafik +', 'İhtiyari mali mesuliyet (artırılmış limit)']], ['Trafik + İMM + Ferdi kaza', 0, ['Trafik + İMM +', 'Sürücü ve yolcu ferdi kaza']]];
    const base = kind === 'kasko' ? +v.value : 0;
    const res = plans.map(([n, r, cov], i) => ({ n, cov, p: Math.round((kind === 'kasko' ? base * r : [7200, 9400, 11800][i]) * cityF * ageF * stepF * useF / 10) * 10 }));
    $('#io').innerHTML = res.map((x, i) => `<div class="card plan ${i === 1 ? 'pop' : ''}">${i === 1 ? '<span class="tag badge accent">En çok tercih edilen</span>' : ''}<div class="row between"><h3>${x.n}</h3><span class="price">${tl(x.p)}<small class="tiny"> /yıl</small></span></div><ul>${x.cov.map(c => `<li>${ic('check')}${c}</li>`).join('')}</ul><div class="row between"><small class="tiny">Peşin veya 9 taksit: ${tl(Math.round(x.p / 9))}/ay</small><button class="btn btn-primary btn-sm" data-pick="${i}">Teklifi kaydet</button></div></div>`).join('') + T.note('Tutarlar araç değeri, şehir, yaş ve hasarsızlık basamağına göre hesaplanan tahminlerdir. Kesin prim; ruhsat, sürücü bilgileri ve sigorta şirketinin tarifesiyle belirlenir. Trafik sigortası primleri yasal tavan tarifeye tabidir.');
    $$('[data-pick]').forEach(b => b.onclick = async () => { if (!await T.requireAuth()) return; const x = res[b.dataset.pick]; await T.book('sigorta', x.n + ' teklifi', `${v.car} · ${v.city}`, { status: 'beklemede', price: x.p }); T.toast('Teklif kaydedildi', { href: 'hesap.html#islemler' }); });
  };
};

/* =================== EKSPERTİZ =================== */
P.ekspertiz = () => {
  const pre = qs('arac') && T.car(qs('arac'));
  const pk = [['temel', 'Temel', 2450, 'Boya-kaporta, OBD arıza tarama, yol testi'], ['kapsamli', 'Kapsamlı', 3950, 'Temel + motor, şanzıman, yürüyen aksam, fren testi'], ['premium', 'Premium', 5650, 'Kapsamlı + dyno güç testi, şasi ölçümü, akü & şarj analizi']];
  T.shell('ekspertiz', `<div class="card pad-lg"><form id="ef" class="stack"><div class="choice-grid">${pk.map(([k, n, p, d], i) => `<label class="choice"><input type="radio" name="pkg" value="${k}" ${i === 1 ? 'checked' : ''} required><b>${n}</b><small>${d}</small><span class="price">${tl(p)}</span></label>`).join('')}</div>
    <div class="form-grid">${T.field('car', 'Ekspertize girecek araç', { val: pre ? `${T.carName(pre)} ${pre.year} · ${pre.city}` : '', attrs: 'placeholder="Marka model yıl / ilan"' })}${T.field('plate', 'Plaka', { req: false, attrs: 'placeholder="34 ABC 123" style="text-transform:uppercase"' })}
    <div class="field"><label for="ec">Şehir</label><select id="ec" name="city"></select></div>${T.field('date', 'Tarih', { type: 'date', val: todayISO(1), attrs: `min="${todayISO(1)}" max="${todayISO(45)}"` })}</div><div id="hol"></div>
    <div class="field"><span>Saat</span><div id="sl"></div></div>${T.couponField('ekspertiz', () => (pk.find(x => x[0] === ($('#ef [name=pkg]:checked') || {}).value) || pk[1])[2])}<button class="btn btn-accent btn-lg">${ic('calendar')} Randevuyu oluştur</button></form><div id="eo" class="mt"></div></div>
    <h2>Yakınındaki TÜVTÜRK muayene istasyonları</h2><p class="muted">Zorunlu periyodik muayene için. Randevu <a class="link" href="https://www.tuvturk.com.tr" target="_blank" rel="noopener">tuvturk.com.tr</a> üzerinden alınır.</p><div id="tv" class="stack"></div>`);
  const f = $('#ef'); T.provinceSelect(f.city, pre ? pre.city : (T.Auth.user()?.city || 'İstanbul'));
  const slots = () => $('#sl').innerHTML = T.slots('time', T.takenSlots('ekspertiz', f.date.value)); slots(); f.date.addEventListener('change', slots); T.holidayCheck(f.date, $('#hol'));
  f.onsubmit = async e => { e.preventDefault(); if (!T.validate(f)) return; if (!await T.requireAuth('Randevu için giriş yapmalısın.')) return; const v = formData(f); const p = pk.find(x => x[0] === v.pkg);
    const b = await T.book('ekspertiz', `${p[1]} ekspertiz`, `${v.car} · ${v.city}`, { date: v.date, time: v.time, price: p[2], coupon: v.coupon });
    $('#eo').innerHTML = T.successBox('Ekspertiz randevun oluşturuldu', [['Paket', p[1]], ['Tarih', fdate(v.date) + ' ' + v.time], ['Şehir', v.city], ['Ücret', tl(b.price) + (b.discount ? ' (−' + tl(b.discount) + ')' : '')]], '<a class="btn btn-light btn-sm" href="hesap.html#islemler">Randevularım</a>'); slots(); };
  T.poi($('#tv'), { kinds: ['inspection'], label: 'muayene istasyonu', color: '#1E6FB8', radius: 15000, extra: p => p.tags.operator ? `<br><span class="badge blue">${esc(p.tags.operator)}</span>` : '' });
};

/* =================== CÜZDAN =================== */
P.cuzdan = () => {
  const CATS = [['Yakıt', '#B7791F'], ['Bakım & onarım', '#1E6FB8'], ['Sigorta & kasko', '#5B4BB7'], ['Vergi & harç', '#C8323A'], ['Otopark & otoyol', '#0B6E4F'], ['Yıkama & bakım', '#B7791F'], ['Diğer', '#8a96a6']];
  T.shell('cuzdan', `<div class="grid g2" style="align-items:start"><div class="result"><span class="small" style="color:#c9d5e3">Taşıtım Puan bakiyen</span><span class="big">${num(T.points())} puan</span><p class="small">Randevu, sipariş, yakıt kaydı ve topluluk katkılarıyla kazanırsın. Her 20 ₺ harcama = 1 puan.</p>${T.Auth.user() ? '' : '<button class="btn btn-light btn-sm mt" data-login>Giriş yap</button>'}<hr><div class="small" id="ph"></div></div>
    <div class="card"><div class="card-head"><h3>Kuponların</h3><span class="tiny">Ödeme adımında seçilir</span></div><div class="list" id="cl"></div></div></div>
    <div class="card"><div class="card-head"><h3>${ic('fuel')} Yakıt kampanyaları</h3><span class="badge">Altyapı hazır</span></div><p>Akaryakıt markalarıyla yapılacak iş birlikleri bu alanda plakana tanımlanır; kampanya API’si <code>T.API.list('campaigns')</code> üzerinden beslenir. Şu an aktif bir akaryakıt kampanyası yok.</p></div>
    <div class="kpis" id="wk"></div><div class="grid g2" style="align-items:start"><div class="card"><h3>Gider ekle</h3><form id="wf" class="stack mt"><div class="form-grid">${T.field('cat', 'Kategori', { opts: CATS.map(c => c[0]) })}${T.field('amount', 'Tutar (₺)', { type: 'number', attrs: 'min="1" step="0.01"' })}${T.field('date', 'Tarih', { type: 'date', val: todayISO() })}<div class="field"><label for="wv">Araç</label><select id="wv" name="vehicle"><option value="">Genel</option>${T.API.mine('garage').map(g => `<option>${esc(g.plate || g.name)}</option>`).join('')}</select></div></div>${T.field('note', 'Açıklama', { req: false })}<button class="btn btn-primary">Kaydet</button></form></div>
    <div class="card"><div class="card-head"><h3>Kategorilere göre (bu yıl)</h3></div><div id="wc" class="stack"></div></div></div>
    <div class="card"><div class="card-head"><h3>Hareketler</h3><div class="row"><select class="input" id="wm" aria-label="Dönem" style="height:38px;width:auto"></select><button class="btn btn-sm btn-outline" id="wcsv">${ic('download')} CSV</button></div></div><div id="wl"></div></div>`);
  const months = [...Array(12)].map((_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; });
  $('#wm').innerHTML = '<option value="">Tüm zamanlar</option>' + months.map(m => `<option value="${m}">${new Date(m + '-01').toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</option>`).join('');
  const draw = () => {
    const all = T.API.mine('expenses').sort((a, b) => b.date.localeCompare(a.date)); const m = $('#wm').value; const l = m ? all.filter(x => x.date.startsWith(m)) : all;
    const y = String(new Date().getFullYear()); const ty = all.filter(x => x.date.startsWith(y)); const sum = a => a.reduce((s, x) => s + +x.amount, 0);
    const thisM = sum(all.filter(x => x.date.startsWith(months[0]))), lastM = sum(all.filter(x => x.date.startsWith(months[1])));
    $('#wk').innerHTML = [['Bu ay', tl(thisM), lastM ? `${thisM >= lastM ? '▲' : '▼'} geçen ay ${tl(lastM)}` : ''], ['Bu yıl', tl(sum(ty)), ty.length + ' kayıt'], ['Aylık ortalama', tl(sum(ty) / (new Date().getMonth() + 1)), y], ['En büyük kalem', ty.length ? CATS.map(c => [c[0], sum(ty.filter(x => x.cat === c[0]))]).sort((a, b) => b[1] - a[1])[0][0] : '—', '']].map(([a, b, c]) => `<div class="kpi"><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join('');
    const tot = sum(ty) || 1; $('#wc').innerHTML = ty.length ? CATS.map(([c, col]) => { const s = sum(ty.filter(x => x.cat === c)); return s ? `<div><div class="row between small"><span>${c}</span><b>${tl(s)}</b></div><div class="meter"><i style="width:${s / tot * 100}%;background:${col}"></i></div></div>` : ''; }).join('') : '<p class="muted small">Gider ekledikçe dağılım burada oluşur.</p>';
    $('#wl').innerHTML = l.length ? `<div class="table-wrap"><table><thead><tr><th>Tarih</th><th>Kategori</th><th>Araç</th><th>Açıklama</th><th class="num">Tutar</th><th></th></tr></thead><tbody>${l.map(x => `<tr><td>${fdate(x.date, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td><span class="badge" style="background:${(CATS.find(c => c[0] === x.cat) || CATS[6])[1]}22">${esc(x.cat)}</span></td><td>${esc(x.vehicle || '—')}</td><td>${esc(x.note || '')}</td><td class="num"><b>${tl(x.amount, 2)}</b></td><td><button class="btn btn-sm btn-ghost" data-del="${x.id}" aria-label="Sil">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : T.empty('wallet', 'Kayıt yok', 'İlk giderini ekleyerek başla.');
    $$('[data-del]').forEach(b => b.onclick = () => { T.Store.remove('expenses', b.dataset.del); draw(); });
    $('#wcsv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿Tarih;Kategori;Araç;Açıklama;Tutar\n' + l.map(x => [x.date, x.cat, x.vehicle || '', (x.note || '').replace(/;/g, ','), String(x.amount).replace('.', ',')].join(';')).join('\n')], { type: 'text/csv' })); a.download = 'tasitim-giderler.csv'; a.click(); };
  };
  const used = T.API.mine('couponUse');
  $('#cl').innerHTML = T.COUPONS.map(c => { const u = used.find(x => x.code === c.code); return `<div class="item" style="${u ? 'opacity:.5' : ''}"><span class="svc-ico" style="--c:#C8323A">${ic('tag')}</span><div class="grow"><b>${esc(c.title)}</b><small>${esc(c.desc)}${c.min ? ' · en az ' + tl(c.min) : ''}</small></div><code class="badge">${c.code}</code>${u ? `<span class="status info">Kullanıldı (−${tl(u.value)})</span>` : T.Auth.user() ? '<span class="status ok">Geçerli</span>' : ''}</div>`; }).join('');
  $('#ph').innerHTML = T.API.mine('points').slice(0, 5).map(p => `<div class="row between"><span>${esc(p.reason)}</span><b style="color:#fff">+${p.n}</b></div>`).join('') || 'Henüz puan hareketi yok.';
  $('#wf').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; await T.API.create('expenses', { ...formData(e.target), amount: +e.target.amount.value }); e.target.amount.value = ''; e.target.note.value = ''; T.toast('Gider kaydedildi'); draw(); };
  $('#wm').onchange = draw; draw();
};
})();
