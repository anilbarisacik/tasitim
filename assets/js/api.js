/* Taşıtım — veri katmanı ve harici API bağlantıları
 *
 * 1) T.Store  : kullanıcı verileri (localStorage). Tek anahtar: "tasitim:v9".
 * 2) T.API    : uygulamanın kullandığı tek veri arayüzü. config.baseUrl boşsa
 *               T.Store kullanılır; doluysa aynı çağrılar REST sunucunuza gider:
 *               GET {base}/{koleksiyon}, POST {base}/{koleksiyon},
 *               PATCH {base}/{koleksiyon}/{id}, DELETE {base}/{koleksiyon}/{id}
 * 3) T.ext    : ücretsiz, anahtarsız harici servisler
 *               OpenStreetMap Overpass · Nominatim · NHTSA vPIC · Frankfurter ·
 *               Open-Meteo · OSRM
 */
'use strict';
window.T = window.T || {};

/* ---------------- Store ---------------- */
T.Store = (() => {
  const KEY = 'tasitim:v9';
  let mem = {};
  let ok = true;
  try { mem = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { ok = false; mem = {}; }
  const save = () => { if (!ok) return; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { console.warn('Depolama dolu', e); } };
  const emit = col => window.dispatchEvent(new CustomEvent('store', { detail: col }));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  // Diğer sekmelerle eşitle
  window.addEventListener('storage', e => { if (e.key === KEY) { try { mem = JSON.parse(e.newValue || '{}') || {}; emit('*'); } catch {} } });
  return {
    available: () => ok,
    get(k, d = null) { return k in mem ? mem[k] : d; },
    set(k, v) { mem[k] = v; save(); emit(k); return v; },
    list(col) { const v = mem[col]; return Array.isArray(v) ? v : []; },
    add(col, item) { const it = { id: uid(), createdAt: new Date().toISOString(), ...item }; mem[col] = [it, ...this.list(col)]; save(); emit(col); return it; },
    update(col, id, patch) { let out = null; mem[col] = this.list(col).map(x => x.id === id ? (out = { ...x, ...patch, updatedAt: new Date().toISOString() }) : x); save(); emit(col); return out; },
    remove(col, id) { mem[col] = this.list(col).filter(x => x.id !== id); save(); emit(col); },
    find(col, id) { return this.list(col).find(x => x.id === id) || null; },
    exportAll() { return JSON.parse(JSON.stringify(mem)); },
    importAll(obj) { mem = obj || {}; save(); emit('*'); },
    reset() { mem = {}; save(); emit('*'); },
    uid
  };
})();

/* ---------------- API facade ---------------- */
T.API = (() => {
  const config = { baseUrl: '', token: '' }; // kendi sunucunuz: config.baseUrl = 'https://api.ornek.com'
  const remote = async (method, path, body) => {
    const r = await fetch(config.baseUrl.replace(/\/$/, '') + path, {
      method, headers: { 'Content-Type': 'application/json', ...(config.token ? { Authorization: 'Bearer ' + config.token } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!r.ok) throw new Error('Sunucu hatası ' + r.status);
    return r.status === 204 ? null : r.json();
  };
  const owned = item => { const u = T.Auth && T.Auth.user(); return u ? { ...item, owner: u.email } : item; };
  return {
    config,
    async list(col) { return config.baseUrl ? remote('GET', '/' + col) : T.Store.list(col); },
    async create(col, item) { return config.baseUrl ? remote('POST', '/' + col, owned(item)) : T.Store.add(col, owned(item)); },
    async update(col, id, patch) { return config.baseUrl ? remote('PATCH', `/${col}/${id}`, patch) : T.Store.update(col, id, patch); },
    async remove(col, id) { return config.baseUrl ? remote('DELETE', `/${col}/${id}`) : T.Store.remove(col, id); },
    /* Kullanıcıya ait kayıtlar */
    mine(col) { const u = T.Auth && T.Auth.user(); return T.Store.list(col).filter(x => !x.owner || (u && x.owner === u.email)); }
  };
})();

/* ---------------- Auth (yerel) ---------------- */
T.Auth = (() => {
  const hash = async s => {
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tasitim::' + s));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    } catch { let h = 2166136261; for (const c of 'tasitim::' + s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16); }
  };
  return {
    user() { const e = T.Store.get('session'); return e ? T.Store.list('users').find(u => u.email === e) || null : null; },
    async register({ name, email, phone, password }) {
      email = String(email).trim().toLowerCase();
      if (T.Store.list('users').some(u => u.email === email)) throw new Error('Bu e-posta ile kayıtlı bir hesap var. Giriş yapmayı dene.');
      const u = T.Store.add('users', { name: name.trim(), email, phone: phone || '', pass: await hash(password) });
      T.Store.set('session', email);
      T.notify('Hoş geldin ' + u.name.split(' ')[0] + '!', 'Hesabın oluşturuldu. Garajına ilk aracını ekleyerek başlayabilirsin.', 'garaj.html');
      T.Store.add("points", { n: 250, reason: "Hoş geldin puanı", owner: email });
      return u;
    },
    async login(email, password) {
      email = String(email).trim().toLowerCase();
      const u = T.Store.list('users').find(x => x.email === email);
      if (!u || u.pass !== await hash(password)) throw new Error('E-posta veya şifre hatalı.');
      T.Store.set('session', email); return u;
    },
    logout() { T.Store.set('session', null); },
    async updateProfile(patch) { const u = this.user(); if (!u) return; if (patch.password) { patch.pass = await hash(patch.password); delete patch.password; } return T.Store.update('users', u.id, patch); }
  };
})();

T.notify = (title, body = '', href = '') => T.Store.add('notifs', { title, body, href, read: false });

/* ---------------- Harici servisler ---------------- */
T.ext = (() => {
  const CACHE = 'tasitim:cache';
  const cacheGet = (k, ttl) => { try { const c = JSON.parse(sessionStorage.getItem(CACHE + k) || 'null'); if (c && Date.now() - c.t < ttl) return c.v; } catch {} return undefined; };
  const cacheSet = (k, v) => { try { sessionStorage.setItem(CACHE + k, JSON.stringify({ t: Date.now(), v })); } catch {} };
  const withTimeout = (p, ms = 15000) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms); return [c.signal, () => clearTimeout(t)]; };
  async function getJSON(url, { ttl = 10 * 60e3, opts = {}, timeout = 15000 } = {}) {
    const hit = cacheGet(url + (opts.body || ''), ttl); if (hit !== undefined) return hit;
    const [signal, done] = withTimeout(null, timeout);
    try {
      const r = await fetch(url, { ...opts, signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json(); cacheSet(url + (opts.body || ''), j); return j;
    } finally { done(); }
  }
  const dist = (a, b, c, d) => { const R = 6371, r = x => x * Math.PI / 180; const dl = r(c - a), dn = r(d - b); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

  /* OpenStreetMap Overpass — gerçek POI'ler */
  const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
  async function pois(kind, lat, lon, radius = 6000) {
    const filters = {
      charging: ['["amenity"="charging_station"]'],
      parking: ['["amenity"="parking"]'],
      fuel: ['["amenity"="fuel"]'],
      wash: ['["amenity"="car_wash"]'],
      repair: ['["shop"="car_repair"]', '["shop"="tyres"]'],
      parts: ['["shop"="car_parts"]'],
      dealer: ['["shop"="car"]'],
      tyres: ['["shop"="tyres"]'],
      rental: ['["amenity"="car_rental"]'],
      inspection: ['["amenity"="vehicle_inspection"]']
    }[kind];
    const body = '[out:json][timeout:25];(' + filters.map(f => `node${f}(around:${radius},${lat},${lon});way${f}(around:${radius},${lat},${lon});`).join('') + ');out center tags 120;';
    let last;
    for (const url of OVERPASS) {
      try {
        const j = await getJSON(url, { ttl: 30 * 60e3, timeout: 28000, opts: { method: 'POST', body: 'data=' + encodeURIComponent(body), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } } });
        return (j.elements || []).map(e => {
          const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon, t = e.tags || {};
          return { id: e.type + '/' + e.id, lat: la, lon: lo, tags: t, name: t.name || t.brand || t.operator || null, km: dist(lat, lon, la, lo),
            address: [t['addr:street'], t['addr:housenumber'], t['addr:district'] || t['addr:suburb'], t['addr:city']].filter(Boolean).join(' '),
            osm: `https://www.openstreetmap.org/${e.type}/${e.id}` };
        }).filter(p => p.lat != null).sort((a, b) => a.km - b.km);
      } catch (e) { last = e; }
    }
    throw last || new Error('Overpass erişilemedi');
  }

  /* Nominatim — adres / şehir arama */
  async function geocode(q) {
    const j = await getJSON('https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=tr&limit=6&accept-language=tr&q=' + encodeURIComponent(q), { ttl: 24 * 3600e3 });
    return j.map(x => ({ name: x.display_name, lat: +x.lat, lon: +x.lon }));
  }
  async function reverse(lat, lon) {
    const j = await getJSON(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=tr&zoom=16&lat=${lat}&lon=${lon}`, { ttl: 24 * 3600e3 });
    const a = j.address || {}; return { label: [a.road, a.suburb || a.neighbourhood, a.town || a.city_district, a.city || a.province].filter(Boolean).join(', ') || j.display_name, city: a.province || a.city || '' };
  }

  /* NHTSA vPIC — VIN çözümleme ve model listesi */
  async function decodeVin(vin) {
    const j = await getJSON(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${encodeURIComponent(vin)}?format=json`, { ttl: 24 * 3600e3, timeout: 20000 });
    return (j.Results || [])[0] || {};
  }
  async function models(make) {
    const j = await getJSON(`https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/${encodeURIComponent(make)}?format=json`, { ttl: 7 * 24 * 3600e3, timeout: 20000 });
    return [...new Set((j.Results || []).map(r => r.Model_Name.trim()))].sort((a, b) => a.localeCompare(b, 'tr'));
  }

  /* NHTSA — geri çağırma, NCAP güvenlik puanı, şikâyetler (ABD verisi, model bazlı) */
  const nhtsaModel = m => String(m || '').replace(/\s*(Serisi|Series)\s*/i, ' Series').trim();
  async function recalls(make, model, year) {
    const j = await getJSON(`https://api.nhtsa.gov/recalls/recallsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(nhtsaModel(model))}&modelYear=${year}`, { ttl: 24 * 3600e3, timeout: 15000 });
    return (j.results || j.Results || []).map(r => ({ id: r.NHTSACampaignNumber, date: r.ReportReceivedDate, component: r.Component, summary: r.Summary, consequence: r.Consequence, remedy: r.Remedy }));
  }
  async function safety(make, model, year) {
    const base = 'https://api.nhtsa.gov/SafetyRatings';
    const v = await getJSON(`${base}/modelyear/${year}/make/${encodeURIComponent(make)}/model/${encodeURIComponent(nhtsaModel(model))}`, { ttl: 7 * 864e5, timeout: 15000 });
    const first = (v.Results || [])[0]; if (!first) return null;
    const d = await getJSON(`${base}/VehicleId/${first.VehicleId}`, { ttl: 7 * 864e5, timeout: 15000 });
    const r = (d.Results || [])[0] || {};
    return { desc: r.VehicleDescription, overall: r.OverallRating, front: r.OverallFrontCrashRating, side: r.OverallSideCrashRating, rollover: r.RolloverRating, variants: (v.Results || []).length };
  }
  async function complaints(make, model, year) {
    const j = await getJSON(`https://api.nhtsa.gov/complaints/complaintsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(nhtsaModel(model))}&modelYear=${year}`, { ttl: 24 * 3600e3, timeout: 15000 });
    const list = j.results || []; const by = {};
    list.forEach(c => String(c.components || 'Diğer').split(',').forEach(k => { k = k.trim(); by[k] = (by[k] || 0) + 1; }));
    return { total: list.length, top: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 6), crashes: list.filter(c => c.crash).length, fires: list.filter(c => c.fire).length };
  }

  /* EPA FuelEconomy.gov — resmi tüketim verisi */
  async function fuelEconomy(make, model, year) {
    const hdr = { headers: { Accept: 'application/json' } };
    const asArr = x => !x ? [] : Array.isArray(x) ? x : [x];
    const m = await getJSON(`https://www.fueleconomy.gov/ws/rest/vehicle/menu/model?year=${year}&make=${encodeURIComponent(make)}`, { ttl: 7 * 864e5, opts: hdr });
    const models = asArr(m && m.menuItem).map(x => x.value);
    const want = String(model).toLowerCase().split(' ')[0];
    const hit = models.find(x => x.toLowerCase() === String(model).toLowerCase()) || models.find(x => x.toLowerCase().startsWith(want)) || models.find(x => x.toLowerCase().includes(want));
    if (!hit) return { models, options: [] };
    const o = await getJSON(`https://www.fueleconomy.gov/ws/rest/vehicle/menu/options?year=${year}&make=${encodeURIComponent(make)}&model=${encodeURIComponent(hit)}`, { ttl: 7 * 864e5, opts: hdr });
    return { models, model: hit, options: asArr(o && o.menuItem).map(x => ({ id: x.value, text: x.text })) };
  }
  async function fuelVehicle(id) {
    const v = await getJSON(`https://www.fueleconomy.gov/ws/rest/vehicle/${id}`, { ttl: 7 * 864e5, opts: { headers: { Accept: 'application/json' } } });
    const l100 = mpg => mpg > 0 ? 235.215 / mpg : null;
    return { text: `${v.year} ${v.make} ${v.model}`, combined: l100(+v.comb08), city: l100(+v.city08), highway: l100(+v.highway08), co2: +v.co2TailpipeGpm ? +v.co2TailpipeGpm / 1.609 : null,
      kwh100: +v.combE > 0 ? +v.combE / 1.609 : null, range: +v.range > 0 ? +v.range * 1.609 : null, fuel: v.fuelType, engine: [v.displ && v.displ + ' L', v.cylinders && v.cylinders + ' silindir', v.trany].filter(Boolean).join(' · ') };
  }

  /* Döviz & altın — önce Truncgil Finans (Türkiye piyasası), olmazsa Frankfurter (ECB) */
  const trNum = v => typeof v === 'number' ? v : parseFloat(String(v || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
  async function fx() {
    try { const r = await fxLive(); try { localStorage.setItem('tasitim.fxData', JSON.stringify({ r, t: Date.now() })); } catch {} return r; }
    catch (e) { let c = null; try { c = JSON.parse(localStorage.getItem('tasitim.fxData')); } catch {} if (c && c.r && Date.now() - c.t < 7 * 864e5) return { ...c.r, stale: true }; throw e; }
  }
  async function fxLive() {
    const pick = (o, ...keys) => { for (const k of keys) if (o && o[k] != null && !isNaN(trNum(o[k]))) return trNum(o[k]); return NaN; };
    for (const url of ['https://finans.truncgil.com/v4/today.json', 'https://finans.truncgil.com/today.json']) {
      try {
        const j = await getJSON(url, { ttl: 15 * 60e3, timeout: 9000 });
        const g = k => j[k] || j[k.toLowerCase()] || {};
        const sell = k => pick(g(k), 'Selling', 'Satış', 'satis');
        const buy = k => pick(g(k), 'Buying', 'Alış', 'alis');
        const gold = g('GRA').Selling ? g('GRA') : g('gram-altin');
        const out = { src: 'Truncgil Finans', date: j.Update_Date || j.Update_Date_Time || j.Tarih || '', USD: sell('USD'), EUR: sell('EUR'), GBP: sell('GBP'),
          buy: { USD: buy('USD'), EUR: buy('EUR'), GBP: buy('GBP') }, GOLD: pick(gold, 'Selling', 'Satış'), change: { USD: pick(g('USD'), 'Change', 'Değişim'), EUR: pick(g('EUR'), 'Change', 'Değişim') } };
        if (out.USD > 1 && out.EUR > 1) return out;
      } catch {}
    }
    let j;
    try { j = await getJSON('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=TRY,USD,GBP', { ttl: 60 * 60e3 }); }
    catch { j = await getJSON('https://api.frankfurter.app/latest?from=EUR&to=TRY,USD,GBP', { ttl: 60 * 60e3 }); }
    const r = j.rates; return { src: 'Avrupa Merkez Bankası (Frankfurter)', date: j.date, EUR: r.TRY, USD: r.TRY / r.USD, GBP: r.TRY / r.GBP, GOLD: NaN };
  }

  /* TCMB EVDS — isteğe bağlı (kullanıcının kendi API anahtarıyla). Varsayılan seri: taşıt kredisi faiz oranı */
  async function evds(series = 'TP.KTF11') {
    const key = T.Store.get('evdsKey'); if (!key) throw new Error('EVDS anahtarı girilmedi');
    const d = n => { const x = new Date(Date.now() - n * 864e5); return `${String(x.getDate()).padStart(2, '0')}-${String(x.getMonth() + 1).padStart(2, '0')}-${x.getFullYear()}`; };
    const j = await getJSON(`https://evds2.tcmb.gov.tr/service/evds/series=${series}&startDate=${d(120)}&endDate=${d(0)}&type=json`, { ttl: 6 * 3600e3, opts: { headers: { key } } });
    const items = (j.items || []).filter(i => i[series.replace(/\./g, '_')] != null);
    const last = items[items.length - 1]; if (!last) throw new Error('Veri yok');
    return { date: last.Tarih, value: parseFloat(last[series.replace(/\./g, '_')]) };
  }

  /* TürkiyeAPI — 81 il ve ilçeleri */
  async function provinces() {
    const k = 'tasitim:prov'; try { const c = JSON.parse(localStorage.getItem(k) || 'null'); if (c && Date.now() - c.t < 30 * 864e5) return c.v; } catch {}
    const j = await getJSON('https://api.turkiyeapi.dev/v1/provinces?fields=name,coordinates,districts', { ttl: 864e5, timeout: 12000 });
    const v = (j.data || []).map(p => ({ name: p.name, lat: p.coordinates?.latitude, lon: p.coordinates?.longitude, districts: (p.districts || []).map(d => d.name).sort((a, b) => a.localeCompare(b, 'tr')) }))
      .filter(p => p.lat).sort((a, b) => a.name.localeCompare(b.name, 'tr'));
    if (v.length) try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), v })); } catch {}
    return v;
  }

  /* Nager.Date — Türkiye resmi tatilleri */
  async function holidays(year = new Date().getFullYear()) {
    const k = 'tasitim:hol' + year; try { const c = JSON.parse(localStorage.getItem(k) || 'null'); if (c) return c; } catch {}
    const [a, b] = await Promise.all([year, year + 1].map(y => getJSON(`https://date.nager.at/api/v3/PublicHolidays/${y}/TR`, { ttl: 864e5, timeout: 9000 }).catch(() => [])));
    const map = {}; [...a, ...b].forEach(h => map[h.date] = h.localName || h.name);
    if (Object.keys(map).length) try { localStorage.setItem(k, JSON.stringify(map)); } catch {}
    return map;
  }

  /* Gerçek araç fotoğrafları — Wikipedia sayfa görseli + Wikimedia Commons (CC lisanslı, HD) */
  const PHOTO_KEY = 'tasitim:photos:v2';
  let photoCache; try { photoCache = JSON.parse(localStorage.getItem(PHOTO_KEY) || '{}'); } catch { photoCache = {}; }
  const savePhotos = () => { try { localStorage.setItem(PHOTO_KEY, JSON.stringify(photoCache)); } catch {} };
  const strip = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.replace(/\s+/g, ' ').trim(); };
  async function commonsInfo(files, width = 1920) {
    const j = await getJSON('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=Artist|LicenseShortName|LicenseUrl&iiurlwidth=' + width + '&titles=' + encodeURIComponent(files.map(f => 'File:' + f).join('|')), { ttl: 7 * 864e5, timeout: 15000 });
    return Object.values(j.query?.pages || {}).filter(p => p.imageinfo).map(p => { const i = p.imageinfo[0], m = i.extmetadata || {};
      return { file: p.title.replace(/^File:/, ''), w: i.width, h: i.height, src: i.thumburl || i.url, full: i.url, page: i.descriptionurl,
        author: strip(m.Artist?.value) || 'Wikimedia Commons', license: m.LicenseShortName?.value || 'CC', licenseUrl: m.LicenseUrl?.value || '' }; });
  }
  const photoPending = {};
  async function photo(key, titles, width = 1920) {
    const ck = key + '@' + width;
    if (photoCache[ck] && Date.now() - photoCache[ck].t < 14 * 864e5) return photoCache[ck].v;
    if (photoPending[ck]) return photoPending[ck];
    return photoPending[ck] = (async () => {
      for (const lang of ['en', 'tr', 'de']) {
        const j = await getJSON(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=name|original&titles=` + encodeURIComponent(titles.join('|')), { ttl: 7 * 864e5, timeout: 12000 }).catch(() => null);
        const pages = Object.values(j?.query?.pages || {});
        const order = titles.map(t => { const norm = (j?.query?.redirects || []).find(r => r.from === t)?.to || (j?.query?.normalized || []).find(n => n.from === t)?.to || t; return pages.find(p => p.title === norm || p.title === t); }).filter(p => p && p.pageimage && p.original && p.original.width >= 1200 && !/\.svg$/i.test(p.pageimage));
        if (order[0]) {
          const [info] = await commonsInfo([order[0].pageimage], width).catch(() => [null]);
          const v = info || { file: order[0].pageimage, src: order[0].original.source, full: order[0].original.source, w: order[0].original.width, h: order[0].original.height, page: `https://${lang}.wikipedia.org/wiki/File:${encodeURIComponent(order[0].pageimage)}`, author: 'Wikipedia', license: 'Wikimedia', licenseUrl: '' };
          v.article = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(order[0].title.replace(/ /g, '_'))}`;
          photoCache[ck] = { t: Date.now(), v }; savePhotos(); return v;
        }
      }
      photoCache[ck] = { t: Date.now(), v: null }; savePhotos(); return null;
    })().finally(() => delete photoPending[ck]);
  }
  /* Galeri: Commons'ta model araması, yalnız büyük dış çekim fotoğraflar */
  async function gallery(query, max = 4) {
    const j = await getJSON('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch=' + encodeURIComponent(query + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=Artist|LicenseShortName|LicenseUrl&iiurlwidth=1600', { ttl: 7 * 864e5, timeout: 15000 });
    const bad = /interior|innen|cockpit|dashboard|engine|motor|logo|badge|emblem|wheel|felge|seat|sitz|trunk|kofferraum|detail|steering|lenkrad|rear light|heckleuchte|headlight|scheinwerfer|instrument|tail|interieur|int[ée]rieur/i;
    return Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).filter(p => p.imageinfo && !bad.test(p.title)).map(p => { const i = p.imageinfo[0], m = i.extmetadata || {};
      return { file: p.title.replace(/^File:/, ''), w: i.width, h: i.height, src: i.thumburl || i.url, page: i.descriptionurl, author: strip(m.Artist?.value) || 'Wikimedia Commons', license: m.LicenseShortName?.value || 'CC', licenseUrl: m.LicenseUrl?.value || '' }; })
      .filter(p => p.w >= 1600 && p.w / p.h > 1.25 && p.w / p.h < 2.1).slice(0, max);
  }

  /* Open-Meteo — hava durumu */
  async function weather(lat, lon) {
    return getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,precipitation&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`, { ttl: 30 * 60e3 });
  }
  const wmo = c => c == null ? ['—', 'cloud'] : c === 0 ? ['Açık', 'sun'] : c <= 3 ? ['Parçalı bulutlu', 'cloud'] : c <= 48 ? ['Sisli', 'cloud'] : c <= 57 ? ['Çisenti', 'rain'] : c <= 67 ? ['Yağmurlu', 'rain'] : c <= 77 ? ['Karlı', 'cloud'] : c <= 82 ? ['Sağanak', 'rain'] : c <= 86 ? ['Kar sağanağı', 'cloud'] : ['Gök gürültülü', 'rain'];

  /* OSRM — sürüş mesafesi */
  async function route(a, b) {
    const j = await getJSON(`https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=false`, { ttl: 24 * 3600e3, timeout: 20000 });
    if (!j.routes || !j.routes[0]) throw new Error('Rota bulunamadı');
    return { km: j.routes[0].distance / 1000, min: j.routes[0].duration / 60 };
  }

  /* Tarayıcı konumu */
  function locate() {
    return new Promise((res, rej) => {
      if (!navigator.geolocation) return rej(new Error('Tarayıcın konum özelliğini desteklemiyor.'));
      navigator.geolocation.getCurrentPosition(p => res([p.coords.latitude, p.coords.longitude]), e => rej(new Error(e.code === 1 ? 'Konum izni verilmedi. Şehir seçerek devam edebilirsin.' : 'Konum alınamadı.')), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
    });
  }

  /* Leaflet'i ihtiyaç anında yükle */
  let leafletP;
  function leaflet() {
    if (window.L) return Promise.resolve(window.L);
    return leafletP || (leafletP = new Promise((res, rej) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; document.head.append(css);
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js';
      s.onload = () => res(window.L); s.onerror = () => { leafletP = null; rej(new Error('Harita kütüphanesi yüklenemedi (internet bağlantısını kontrol et).')); };
      document.head.append(s);
    }));
  }

  return { recalls, safety, complaints, fuelEconomy, fuelVehicle, pois, geocode, reverse, decodeVin, models, fx, evds, provinces, holidays, photo, gallery, commonsInfo, photoCache: () => photoCache, weather, wmo, route, locate, leaflet, dist, trNum };
})();
