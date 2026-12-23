/* Taşıtım — Garaj (merkez), Bakım & Yol, Mobilite, Kurumsal sayfaları */
'use strict';
(() => {
const { $, $$, esc, ic, tl, num, fdate, ago, qs, debounce, todayISO, formData } = T;
const P = T.pages;
const YEARS = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);
const daysTo = d => Math.ceil((new Date(d + 'T12:00') - new Date(todayISO() + 'T12:00')) / 864e5);
const dueBadge = d => { if (!d) return '<span class="badge">Tarih yok</span>'; const n = daysTo(d); return `<span class="badge ${n < 0 ? 'red' : n <= 30 ? 'amber' : 'green'}">${n < 0 ? Math.abs(n) + ' gün gecikti' : n === 0 ? 'Bugün' : n + ' gün kaldı'}</span>`; };
const vName = v => v.plate || `${v.brand} ${v.model}`;
const vImg = (v, w = 960, attrs = '') => v.photo ? `<img src="${esc(v.photo)}" alt="" ${attrs}>` : T.imgQ(`${v.brand}|${v.model}`, w, attrs);
const plateFmt = s => String(s || '').toLocaleUpperCase('tr').replace(/\s+/g, ' ').trim();
const plateOk = s => /^(0[1-9]|[1-7][0-9]|8[01])\s?[A-ZÇĞİÖŞÜ]{1,3}\s?\d{2,5}$/.test(plateFmt(s));
const myVehicles = () => T.API.mine('garage');
const vehicleOpts = () => myVehicles().map(v => [vName(v), `${vName(v)} · ${v.brand} ${v.model}`]);
/* MTV son ödeme: Ocak ve Temmuz sonları */
const nextMTV = () => { const n = new Date(), y = n.getFullYear(); const c = [`${y}-01-31`, `${y}-07-31`, `${y + 1}-01-31`].find(d => daysTo(d) >= 0); return c; };
const nextTyre = () => { const n = new Date(), y = n.getFullYear(); const c = [`${y}-04-01`, `${y}-12-01`, `${y + 1}-04-01`].find(d => daysTo(d) >= 0); return { date: c, label: c.endsWith('12-01') ? 'Kış lastiğine geçiş' : 'Yaz lastiğine geçiş' }; };

/* ========================== DİJİTAL GARAJ ========================== */
/* ========================== ARAÇ GÜNLÜĞÜ (tek kayıt sistemi) ========================== */
const VT = {
  yakit: { n: 'Yakıt', ic: 'fuel', poi: 'fuel', placeL: 'İstasyon', c: '#D97706' },
  servis: { n: 'Servis ve bakım', ic: 'wrench', poi: 'repair', placeL: 'Servis', c: '#1E6FB8', ops: ['Periyodik bakım', 'Yağ ve filtre', 'Arıza onarım', 'Fren', 'Kaporta ve boya', 'Elektrik', 'Klima', 'Akü', 'Diğer'] },
  lastik: { n: 'Lastik', ic: 'gear', poi: 'tyres', placeL: 'Lastikçi', c: '#374151', ops: ['Kışlık lastiğe geçiş', 'Yazlık lastiğe geçiş', 'Yeni lastik', 'Rot ve balans', 'Lastik tamiri', 'Rotasyon'] },
  yikama: { n: 'Yıkama', ic: 'wash', poi: 'wash', placeL: 'Yıkamacı', c: '#0EA5E9', ops: ['Dış yıkama', 'İç ve dış yıkama', 'Detaylı temizlik', 'Pasta ve cila'] },
  muayene: { n: 'Muayene', ic: 'shield', poi: 'inspection', placeL: 'Muayene istasyonu', c: '#047857', ops: ['Geçti', 'Hafif kusurlu', 'Ağır kusurlu', 'Emniyetsiz'] },
  parca: { n: 'Parça ve aksesuar', ic: 'cart', poi: 'parts', placeL: 'Mağaza', c: '#7C3AED' },
  sigorta: { n: 'Sigorta ve kasko', ic: 'umbrella', placeL: 'Şirket veya acente', c: '#BE185D', ops: ['Trafik sigortası', 'Kasko', 'İMM'] },
  park: { n: 'Otopark ve otoyol', ic: 'park', poi: 'parking', placeL: 'Yer', c: '#0F766E', ops: ['Otopark', 'Köprü ve otoyol', 'Feribot'] },
  vergi: { n: 'Vergi ve ceza', ic: 'doc', placeL: 'Kurum', c: '#B91C1C', ops: ['MTV', 'Trafik cezası', 'Harç', 'Diğer'] },
  diger: { n: 'Diğer', ic: 'wallet', placeL: 'Yer', c: '#6B7280' }
};
const CAT2T = { 'Bakım & onarım': 'servis', 'Sigorta & kasko': 'sigorta', 'Vergi & harç': 'vergi', 'Otopark & otoyol': 'park', 'Yıkama & bakım': 'yikama', 'Lastik': 'lastik', 'Diğer': 'diger' };
const BK2T = { servis: 'servis', yikama: 'yikama', ekspertiz: 'servis', parca: 'parca', order: 'parca', yolyardim: 'servis', sigorta: 'sigorta' };
T.VLOG_TYPES = VT;
const vlogOf = v => {
  const L = [];
  T.API.mine('fuellog').filter(f => f.vehicleId === v.id).forEach(f => L.push({ src: 'fuellog', id: f.id, type: 'yakit', date: f.date, km: +f.km || null, place: f.station || '', lat: f.lat, lon: f.lon, amount: +f.total || 0, op: f.full ? 'Depo full' : '', info: `${String(f.liters).replace('.', ',')} ${v.fuel === 'Elektrik' ? 'kWh' : 'L'}${f.liters && f.total ? ' · ' + tl(f.total / f.liters, 2) + '/' + (v.fuel === 'Elektrik' ? 'kWh' : 'L') : ''}`, note: f.note || '' }));
  T.API.mine('expenses').filter(x => (x.vehicleId ? x.vehicleId === v.id : x.vehicle === vName(v)) && x.cat !== 'Yakıt').forEach(x => L.push({ src: 'expenses', id: x.id, type: x.type || CAT2T[x.cat] || 'diger', date: x.date, km: +x.km || null, place: x.place || '', lat: x.lat, lon: x.lon, amount: +x.amount || 0, op: x.op || '', info: [x.tyreBrand, x.tyreSize, x.storage ? 'Lastikler: ' + x.storage : ''].filter(Boolean).join(' · '), note: x.note || '' }));
  T.API.mine('bookings').filter(x => (v.plate && String(x.detail).includes(v.plate)) || String(x.detail).includes(`${v.brand} ${v.model}`)).forEach(x => L.push({ src: 'booking', id: x.id, type: BK2T[x.type] || 'servis', date: x.date || String(x.createdAt || '').slice(0, 10), km: null, place: 'Taşıtım üzerinden', amount: +x.price || 0, op: x.title, info: x.detail, note: x.status === 'beklemede' ? 'Onay bekliyor' : '', taşıtım: true }));
  return L.filter(x => x.date).sort((a, b) => b.date.localeCompare(a.date) || (b.km || 0) - (a.km || 0));
};
const vlogForm = (v, preset = 'yakit', redraw) => {
  const prevPlaces = t => [...new Set(vlogOf(v).filter(x => x.type === t && x.place && x.src !== 'booking').map(x => x.place))].slice(0, 12);
  const d = T.modal('Araç günlüğüne kayıt ekle', `<form class="stack vlf" id="vlf">
    <fieldset class="vl-types"><legend class="sr-only">Kayıt türü</legend>${Object.entries(VT).map(([k, t]) => `<label class="vl-type"><input type="radio" name="type" value="${k}" ${k === preset ? 'checked' : ''}><span style="--c:${t.c}">${ic(t.ic)}${t.n}</span></label>`).join('')}</fieldset>
    <div class="form-grid">${T.field('date', 'Tarih', { type: 'date', val: todayISO(), attrs: `max="${todayISO()}"` })}${T.field('km', 'Kilometre', { type: 'number', val: v.km || '', req: false, attrs: 'min="0" max="3000000"' })}</div>
    <div class="field vl-place"><label for="vl-place" id="vl-place-l">İstasyon</label><input class="input" id="vl-place" name="place" list="vl-dl" autocomplete="off" placeholder="Örn. Opet Kadıköy" required><datalist id="vl-dl"></datalist><input type="hidden" name="lat"><input type="hidden" name="lon">
      <div class="vl-near"><button type="button" class="btn btn-ghost btn-sm" id="vl-near">${ic('locate')} Yakınımdakileri göster</button><div id="vl-near-l" class="vl-chips" aria-live="polite"></div></div></div>
    <div class="form-grid" id="vl-dyn"></div>
    ${T.field('amount', 'Ödenen tutar (₺)', { type: 'number', attrs: 'min="0" step="0.01"' })}
    ${T.field('note', 'Not', { req: false, attrs: 'placeholder="İsteğe bağlı: fatura no, yapılan işlemin ayrıntısı…"' })}
    <button class="btn btn-accent btn-lg">${ic('check')} Kaydet</button></form>`, { wide: true });
  const f = d.querySelector('form');
  const dyn = () => {
    const t = f.type.value, cfg = VT[t];
    $('#vl-place-l', d).textContent = cfg.placeL; f.place.placeholder = { yakit: 'Örn. Opet Kadıköy', servis: 'Örn. Ataşehir Yetkili Servis', lastik: 'Örn. Bostancı Lastik', yikama: 'Örn. Moda Oto Yıkama', muayene: 'Örn. TÜVTÜRK Kartal', park: 'Örn. İSPARK Kadıköy' }[t] || 'Yer veya firma adı';
    $('#vl-dl', d).innerHTML = prevPlaces(t).map(p => `<option value="${esc(p)}">`).join('');
    $('#vl-near', d).hidden = !cfg.poi; $('#vl-near-l', d).innerHTML = '';
    const unit = v.fuel === 'Elektrik' ? 'kWh' : 'Litre';
    $('#vl-dyn', d).innerHTML = (cfg.ops ? T.field('op', 'İşlem', { opts: cfg.ops }) : '')
      + (t === 'yakit' ? T.field('liters', unit, { type: 'number', attrs: 'min="0.1" step="0.01"' }) + `<label class="check" style="align-self:end;padding-bottom:12px"><input type="checkbox" name="full" checked> Depoyu doldurdum</label>` : '')
      + (t === 'lastik' ? T.field('tyreBrand', 'Lastik markası', { req: false }) + T.field('tyreSize', 'Ebat', { req: false, attrs: 'placeholder="205/55 R16"' }) + T.field('storage', 'Diğer takım nerede saklanıyor', { req: false, attrs: 'placeholder="Örn. aynı lastikçide, lastik otelinde"' }) : '');
  };
  f.addEventListener('change', e => { if (e.target.name === 'type') { f.place.value = ''; f.lat.value = ''; f.lon.value = ''; dyn(); } });
  f.place.addEventListener('input', () => { f.lat.value = ''; f.lon.value = ''; });
  dyn();
  $('#vl-near', d).onclick = async () => {
    const box = $('#vl-near-l', d), kind = VT[f.type.value].poi; box.innerHTML = '<small class="muted">Konumun alınıyor…</small>';
    try {
      const [la, lo] = await T.ext.locate(); box.innerHTML = '<small class="muted">Yakındaki yerler aranıyor…</small>';
      const ps = (await T.ext.pois(kind, la, lo, 3000)).filter(p => p.name).slice(0, 10);
      box.innerHTML = ps.length ? ps.map((p, i) => `<button type="button" class="chip" data-pi="${i}">${esc(p.name)} <small>${p.km < 1 ? Math.round(p.km * 1000) + ' m' : p.km.toFixed(1).replace('.', ',') + ' km'}</small></button>`).join('') : '<small class="muted">3 km içinde kayıtlı yer bulunamadı; adını kendin yazabilirsin.</small>';
      box.querySelectorAll('[data-pi]').forEach(b => b.onclick = () => { const p = ps[+b.dataset.pi]; f.place.value = p.name + (p.tags['addr:district'] || p.tags['addr:suburb'] ? ' ' + (p.tags['addr:district'] || p.tags['addr:suburb']) : ''); f.lat.value = p.lat; f.lon.value = p.lon; box.querySelectorAll('[data-pi]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    } catch (e) { box.innerHTML = `<small class="muted">${esc(e.message || 'Konum alınamadı')}. Yerin adını kendin yazabilirsin.</small>`; }
  };
  f.onsubmit = async e => {
    e.preventDefault(); if (!T.validate(f)) return;
    const x = formData(f), t = x.type, km = x.km ? +x.km : null, lat = x.lat ? +x.lat : undefined, lon = x.lon ? +x.lon : undefined;
    if (t === 'yakit') {
      const ex = await T.API.create('expenses', { cat: 'Yakıt', type: 'yakit', amount: +x.amount, date: x.date, vehicle: vName(v), vehicleId: v.id, place: x.place, note: `${x.liters} ${v.fuel === 'Elektrik' ? 'kWh' : 'L'} · ${x.place}` });
      await T.API.create('fuellog', { vehicleId: v.id, date: x.date, km: km || v.km, liters: +x.liters, total: +x.amount, station: x.place, full: !!x.full, lat, lon, note: x.note, expenseId: ex && ex.id });
    } else {
      await T.API.create('expenses', { cat: VT[t].n, type: t, amount: +x.amount, date: x.date, vehicle: vName(v), vehicleId: v.id, place: x.place, lat, lon, km, op: x.op || '', note: x.note, tyreBrand: x.tyreBrand, tyreSize: x.tyreSize, storage: x.storage });
    }
    if (km && km > (v.km || 0)) T.Store.update('garage', v.id, { km, kmLog: [...(v.kmLog || []), { date: x.date, km }] });
    T.addPoints(10, 'Araç günlüğü kaydı'); d.close(); T.toast(`${VT[t].n} kaydı eklendi · +10 puan`); redraw && redraw();
  };
};
const vlogRemove = r => { if (r.src === 'fuellog') { const f = T.Store.list('fuellog').find(x => x.id === r.id); if (f && f.expenseId) T.Store.remove('expenses', f.expenseId); T.Store.remove('fuellog', r.id); } else if (r.src === 'expenses') T.Store.remove('expenses', r.id); };
const vlogCSV = (v, L) => { const rows = [['Tarih', 'Tür', 'İşlem', 'Yer', 'Kilometre', 'Tutar (TL)', 'Ayrıntı', 'Not'], ...L.map(r => [r.date, VT[r.type].n, r.op, r.place, r.km || '', String(r.amount.toFixed(2)).replace('.', ','), r.info, r.note])]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';')).join('\n')], { type: 'text/csv' })); a.download = `arac-gunlugu-${(v.plate || v.model).replace(/\s+/g, '-')}.csv`; a.click(); };
const vlogRender = (gp, v, redraw, filter = 'all') => {
  const L = vlogOf(v); const present = [...new Set(L.map(r => r.type))];
  if (!L.length) { gp.innerHTML = T.empty('doc', 'Günlük boş', 'Yakıt aldığın istasyonu, gittiğin servisi, lastikçiyi ve yıkamacıyı kaydet; aracının bütün geçmişi burada birikir. Satarken alıcıya gösterebilirsin.', `<button class="btn btn-accent" id="vl-add0">${ic('plus')} İlk kaydı ekle</button>`); $('#vl-add0').onclick = () => vlogForm(v, 'yakit', redraw); return; }
  const list = L.filter(r => filter === 'all' || r.type === filter);
  const total = list.reduce((s, r) => s + r.amount, 0);
  let month = '';
  gp.innerHTML = `<div class="vl-bar"><div class="lst-chips" role="group" aria-label="Kayıt türü">${[['all', 'Tümü'], ...present.map(k => [k, VT[k].n])].map(([k, n]) => `<button type="button" class="chip" data-vf="${k}" aria-pressed="${k === filter}">${n}</button>`).join('')}</div>
      <div class="row"><button type="button" class="btn btn-accent btn-sm" id="vl-add">${ic('plus')} Kayıt ekle</button><button type="button" class="btn btn-ghost btn-sm" id="vl-csv">${ic('download')} CSV</button></div></div>
    <p class="small muted">${list.length} kayıt · toplam ${tl(total)}</p>
    <ol class="vl-list">${list.map(r => { const m = r.date.slice(0, 7); const head = m !== month ? (month = m, `<li class="vl-month">${fdate(r.date + '', { month: 'long', year: 'numeric' })}</li>`) : ''; const t = VT[r.type] || VT.diger;
      return head + `<li class="vl-item"><span class="vl-ico" style="--c:${t.c}">${ic(t.ic)}</span><div class="vl-main"><b>${esc(r.op && r.type !== 'yakit' ? r.op : t.n)}${r.type === 'yakit' && r.op ? ' <small class="muted">· ' + esc(r.op) + '</small>' : ''}</b>
        <span class="vl-place">${r.taşıtım ? '<span class="badge blue">Taşıtım</span> ' : ''}${r.lat ? `<a class="link" href="https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lon}" target="_blank" rel="noopener">${esc(r.place)}</a>` : esc(r.place || '—')}</span>
        <small class="muted">${fdate(r.date)}${r.km ? ' · ' + num(r.km) + ' km' : ''}${r.info ? ' · ' + esc(r.info) : ''}${r.note ? ' · ' + esc(r.note) : ''}</small></div>
        <div class="vl-amt">${r.amount ? `<b>${tl(r.amount, r.amount % 1 ? 2 : 0)}</b>` : ''}${r.src !== 'booking' ? `<button type="button" class="icon-btn" data-vdel="${r.src}:${r.id}" aria-label="Kaydı sil">${ic('trash')}</button>` : ''}</div></li>`; }).join('')}</ol>`;
  gp.querySelectorAll('[data-vf]').forEach(b => b.onclick = () => vlogRender(gp, v, redraw, b.dataset.vf));
  $('#vl-add').onclick = () => vlogForm(v, filter !== 'all' ? filter : 'yakit', redraw);
  $('#vl-csv').onclick = () => vlogCSV(v, list);
  gp.querySelectorAll('[data-vdel]').forEach(b => b.onclick = async () => { const [src, id] = b.dataset.vdel.split(':'); if (await T.confirm('Kaydı sil', 'Bu kayıt araç günlüğünden silinecek.', 'Sil', true)) { vlogRemove({ src, id }); redraw(); } });
};
const vlogPlaces = (gp, v) => {
  const L = vlogOf(v).filter(r => r.place && r.src !== 'booking');
  if (!L.length) { gp.innerHTML = T.empty('pin', 'Henüz yer yok', 'Kayıt ekledikçe en çok gittiğin istasyon, servis ve lastikçiler burada toplanır.'); return; }
  const by = {}; L.forEach(r => { const k = r.type; by[k] = by[k] || {}; const p = by[k][r.place] = by[k][r.place] || { n: 0, sum: 0, last: '', lat: r.lat, lon: r.lon }; p.n++; p.sum += r.amount; if (r.date > p.last) p.last = r.date; if (r.lat) { p.lat = r.lat; p.lon = r.lon; } });
  const tyre = vlogOf(v).find(r => r.type === 'lastik');
  const lastSvc = vlogOf(v).find(r => r.type === 'servis');
  gp.innerHTML = `<div class="vl-sum">${[
      ['fuel', 'En çok gittiğin istasyon', by.yakit ? Object.entries(by.yakit).sort((a, b) => b[1].n - a[1].n)[0] : null, x => `${x[1].n} dolum · ${tl(x[1].sum)}`],
      ['wrench', 'Son servis', lastSvc ? [lastSvc.place, lastSvc] : null, x => `${fdate(x[1].date)}${x[1].km ? ' · ' + num(x[1].km) + ' km' : ''} · ${esc(x[1].op || '')}`],
      ['gear', 'Lastikler', tyre ? [tyre.place, tyre] : null, x => `${esc(x[1].op || '')} · ${fdate(x[1].date)}${x[1].info ? ' · ' + esc(x[1].info) : ''}`]
    ].map(([i, t, x, s]) => `<div class="vl-sc"><span class="svc-ico">${ic(i)}</span><div><small class="muted">${t}</small><b>${x ? esc(x[0]) : '—'}</b><small>${x ? s(x) : 'Kayıt yok'}</small></div></div>`).join('')}</div>
    ${Object.entries(by).map(([k, ps]) => `<h4 class="mt">${ic(VT[k].ic)} ${VT[k].n}</h4><div class="table-wrap"><table><thead><tr><th>${VT[k].placeL}</th><th class="num">Gidiş</th><th class="num">Toplam</th><th>Son gidiş</th><th></th></tr></thead><tbody>${Object.entries(ps).sort((a, b) => b[1].n - a[1].n).map(([n, p]) => `<tr><td><b>${esc(n)}</b></td><td class="num">${p.n}</td><td class="num">${tl(p.sum)}</td><td>${fdate(p.last)}</td><td>${p.lat ? `<a class="link small" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">Yol tarifi</a>` : ''}</td></tr>`).join('')}</tbody></table></div>`).join('')}`;
};

/* ========================== ARAÇ PASAPORTU ========================== */
const b64u = {
  enc: bytes => { let s = ''; bytes.forEach(b => s += String.fromCharCode(b)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec: str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)); return Uint8Array.from(s, c => c.charCodeAt(0)); }
};
const zipStr = async str => { const data = new TextEncoder().encode(str); if (typeof CompressionStream === 'undefined') return 'r' + b64u.enc(data); const out = await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(); return 'z' + b64u.enc(new Uint8Array(out)); };
const unzipStr = async s => { const bytes = b64u.dec(s.slice(1)); if (s[0] === 'r') return new TextDecoder().decode(bytes); const out = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(); return new TextDecoder().decode(out); };
T.passportLink = async (v, { plate = false, money = false } = {}) => {
  const L = vlogOf(v).filter(r => r.src !== 'booking' || r.amount);
  const fuel = L.filter(r => r.type === 'yakit');
  const data = { v: 1, at: todayISO(), car: { b: v.brand, m: v.model, y: v.year, km: v.km, f: v.fuel, g: v.gear, c: v.color || '', p: plate ? v.plate || '' : '', mu: v.muayene || '' },
    log: L.filter(r => r.type !== 'yakit').slice(0, 120).map(r => [r.date, r.type, r.op || '', r.place || '', r.km || 0, money ? Math.round(r.amount) : 0, (r.info || '').slice(0, 80)]),
    fuel: fuel.length ? { n: fuel.length, first: fuel[fuel.length - 1].date, last: fuel[0].date, places: [...new Set(fuel.map(r => r.place).filter(Boolean))].slice(0, 5) } : null,
    cons: (() => { const f = T.API.mine('fuellog').filter(x => x.vehicleId === v.id && x.full).sort((a, b) => a.km - b.km); if (f.length < 2) return null; const all = T.API.mine('fuellog').filter(x => x.vehicleId === v.id); const lit = all.filter(x => x.km > f[0].km && x.km <= f[f.length - 1].km).reduce((s, x) => s + +x.liters, 0); const d = f[f.length - 1].km - f[0].km; return d > 0 ? +(lit / d * 100).toFixed(1) : null; })(),
    km: (v.kmLog || []).slice(-24).map(x => [x.date, x.km]) };
  return `${location.origin}${location.pathname.replace(/[^/]*$/, '')}pasaport.html#p=${await zipStr(JSON.stringify(data))}`;
};
P.pasaport = async () => {
  const hash = new URLSearchParams(location.hash.slice(1)).get('p');
  if (hash) {
    const C = T.shell('pasaport', '<div id="ps"><p class="muted">Pasaport açılıyor…</p></div>', { title: 'Araç Pasaportu' });
    let d; try { d = JSON.parse(await unzipStr(hash)); } catch (e) { $('#ps').innerHTML = T.empty('alert', 'Bağlantı açılamadı', 'Pasaport bağlantısı eksik kopyalanmış olabilir. Gönderen kişiden bağlantıyı yeniden iste.', '<a class="btn btn-primary" href="pasaport.html">Kendi pasaportunu oluştur</a>'); return; }
    const c = d.car, L = d.log || [];
    const byType = t => L.filter(r => r[1] === t);
    const svc = byType('servis'), tyre = byType('lastik'), insp = byType('muayene');
    const lastSvc = svc[0], lastInsp = insp[0];
    const yrs = L.length ? Math.max(1, Math.round((new Date(L[0][0]) - new Date(L[L.length - 1][0])) / 3.15e10 * 10) / 10) : 0;
    const row = r => { const t = VT[r[1]] || VT.diger; return `<li class="vl-item"><span class="vl-ico" style="--c:${t.c}">${ic(t.ic)}</span><div class="vl-main"><b>${esc(r[2] || t.n)}</b><span class="vl-place">${esc(r[3] || '—')}</span><small class="muted">${fdate(r[0])}${r[4] ? ' · ' + num(r[4]) + ' km' : ''}${r[6] ? ' · ' + esc(r[6]) : ''}</small></div><div class="vl-amt">${r[5] ? `<b>${tl(r[5])}</b>` : ''}</div></li>`; };
    document.title = `${c.b} ${c.m} ${c.y} · Araç Pasaportu | Taşıtım`;
    $('#ps').innerHTML = `<article class="pp">
      <header class="pp-head card pad-lg"><div class="pp-ph car-media">${(() => { const cat = T.CARS.find(x => !x.gen && x.brand === c.b && x.model === c.m && x.imageCredit); return cat ? T.img(cat, 960) : T.imgQ(`${c.b}|${c.m}`, 960, 'alt=""'); })()}</div>
        <div class="pp-id"><small class="muted">Araç Pasaportu · ${fdate(d.at)} tarihinde oluşturuldu</small><h2>${esc(c.b)} ${esc(c.m)} <span class="muted">${c.y}</span></h2>
          <p>${num(c.km)} km · ${esc(c.f)} · ${esc(c.g)}${c.c ? ' · ' + esc(c.c) : ''}</p>${c.p ? T.plateTag(c.p) : ''}
          <div class="pp-stats">${[['Kayıt', num(L.length + (d.fuel ? d.fuel.n : 0))], ['Kayıt süresi', yrs ? String(yrs).replace('.', ',') + ' yıl' : '—'], ['Son servis', lastSvc ? (lastSvc[4] ? num(lastSvc[4]) + ' km' : fdate(lastSvc[0])) : '—'], ['Ortalama tüketim', d.cons ? String(d.cons).replace('.', ',') + (c.f === 'Elektrik' ? ' kWh' : ' L') + '/100 km' : '—']].map(([k, x]) => `<div><small>${k}</small><b>${x}</b></div>`).join('')}</div></div></header>
      <div class="pp-grid">
        <section class="card"><h3>${ic('wrench')} Servis ve bakım</h3>${svc.length ? `<ol class="vl-list">${svc.map(row).join('')}</ol>` : '<p class="muted small">Kayıt yok.</p>'}</section>
        <section class="card"><h3>${ic('gear')} Lastik</h3>${tyre.length ? `<ol class="vl-list">${tyre.map(row).join('')}</ol>` : '<p class="muted small">Kayıt yok.</p>'}
          <h3 class="mt">${ic('shield')} Muayene</h3>${insp.length ? `<ol class="vl-list">${insp.map(row).join('')}</ol>` : `<p class="muted small">${c.mu ? 'Sonraki muayene: ' + fdate(c.mu) : 'Kayıt yok.'}</p>`}
          ${d.fuel ? `<h3 class="mt">${ic('fuel')} Yakıt</h3><p class="small">${d.fuel.n} dolum kaydı (${fdate(d.fuel.first)} – ${fdate(d.fuel.last)})${d.fuel.places.length ? '<br><span class="muted">Sık kullanılan istasyonlar: ' + d.fuel.places.map(esc).join(', ') + '</span>' : ''}</p>` : ''}</section>
      </div>
      ${L.filter(r => !['servis', 'lastik', 'muayene'].includes(r[1])).length ? `<section class="card mt"><h3>Diğer kayıtlar</h3><ol class="vl-list">${L.filter(r => !['servis', 'lastik', 'muayene'].includes(r[1])).map(row).join('')}</ol></section>` : ''}
      <p class="tiny muted mt">Bu pasaporttaki bilgiler araç sahibinin Taşıtım araç günlüğüne girdiği kayıtlardan oluşur; Taşıtım tarafından doğrulanmamıştır. Satın almadan önce bağımsız ekspertiz yaptırmanı öneririz.</p>
      <div class="pp-cta card pad-lg"><div><h3>Kendi aracının pasaportunu tut</h3><p class="muted">Yakıtını, servisini, lastikçini tek yerde kaydet; satarken geçmişini tek bağlantıyla göster.</p></div><div class="row"><a class="btn btn-accent btn-lg" href="garaj.html?ekle=1">${ic('plus')} Aracını ücretsiz ekle</a><a class="btn btn-outline" href="ekspertiz.html">Ekspertiz randevusu</a></div></div>
      <div class="row mt no-print"><button type="button" class="btn btn-ghost btn-sm" onclick="print()">${ic('download')} PDF olarak kaydet</button></div></article>`;
    T.hydratePhotos?.();
    return;
  }
  const C = T.shell('pasaport', '<div id="ps"></div>');
  const draw = () => {
    if (!T.Auth.user()) { $('#ps').innerHTML = T.empty('doc', 'Pasaport için aracını ekle', 'Araç günlüğüne girdiğin servis, lastik, muayene ve yakıt kayıtlarından tek bağlantılık bir geçmiş oluşturulur. Satarken alıcıya, bakımda ustana gönderirsin.', `<button type="button" class="btn btn-accent" id="ps-in">Giriş yap veya hesap aç</button>`); $('#ps-in').onclick = async () => { if (await T.requireAuth('Pasaport için giriş yap.')) draw(); }; return; }
    const vs = T.API.mine('garage'); if (!vs.length) { $('#ps').innerHTML = T.empty('garage', 'Garajın boş', 'Önce aracını garajına ekle, birkaç kayıt gir; pasaportun hazır olsun.', '<a class="btn btn-accent" href="garaj.html?ekle=1">Araç ekle</a>'); return; }
    const pre = qs('v');
    $('#ps').innerHTML = `<div class="grid g2" style="align-items:start"><form class="card pad-lg stack" id="pf2"><h3 style="margin:0">Pasaport bağlantısı oluştur</h3>
      ${T.field('v', 'Araç', { opts: vs.map(v => [v.id, `${v.plate ? v.plate + ' · ' : ''}${v.brand} ${v.model} ${v.year}`]), val: pre || T.Store.get('garageSel') || vs[0].id })}
      <label class="check"><input type="checkbox" name="plate"> <span>Plakayı göster</span></label>
      <label class="check"><input type="checkbox" name="money"> <span>Ödediğim tutarları göster</span></label>
      <p class="small muted" id="pf2-c"></p>
      <button class="btn btn-accent btn-lg">${ic('share')} Bağlantıyı oluştur</button></form>
      <div class="card pad-lg" id="pf2-o"><h3 style="margin-top:0">Nasıl çalışır?</h3><ol class="rent-steps"><li>Araç günlüğüne servis, lastik, muayene ve yakıt kayıtlarını gir.</li><li>Burada bağlantıyı oluştur; plaka ve tutarları göstermek isteyip istemediğini seç.</li><li>Bağlantıyı alıcıya, ustana ya da sigortacına gönder. Açan kişi aracın geçmişini düzenli bir sayfada görür.</li></ol><p class="tiny muted">Bağlantı oluşturulduğu andaki kayıtları içerir; yeni kayıt girersen yeni bağlantı oluştur.</p></div></div>`;
    const f = $('#pf2'); const cnt = () => { const v = vs.find(x => x.id === f.v.value); const n = vlogOf(v).length; $('#pf2-c').textContent = n ? `${n} kayıt pasaporta eklenecek.` : 'Bu aracın günlüğünde henüz kayıt yok; önce garajdan birkaç kayıt ekle.'; }; f.v.onchange = cnt; cnt();
    f.onsubmit = async e => { e.preventDefault(); const v = vs.find(x => x.id === f.v.value); const url = await T.passportLink(v, { plate: f.plate.checked, money: f.money.checked });
      const msg = `${v.brand} ${v.model} ${v.year} aracımın bakım ve servis geçmişi: ${url}`;
      $('#pf2-o').innerHTML = `<h3 style="margin-top:0">Bağlantın hazır</h3><div class="field"><label for="pf2-url">Pasaport bağlantısı</label><input class="input" id="pf2-url" readonly value="${esc(url)}"></div>
        <div class="row mt"><button type="button" class="btn btn-primary" id="pf2-copy">${ic('doc')} Kopyala</button><a class="btn btn-outline" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp ile gönder</a>${navigator.share ? `<button type="button" class="btn btn-outline" id="pf2-share">${ic('share')} Paylaş</button>` : ''}<a class="btn btn-ghost" href="${esc(url)}" target="_blank" rel="noopener">Önizle</a></div>`;
      $('#pf2-copy').onclick = async () => { try { await navigator.clipboard.writeText(url); T.toast('Bağlantı kopyalandı'); } catch (er) { $('#pf2-url').select(); T.toast('Bağlantıyı seçip kopyala'); } };
      $('#pf2-share') && ($('#pf2-share').onclick = () => navigator.share({ title: 'Araç Pasaportu', text: msg, url }).catch(() => {}));
      T.Store.set('passMade', 1); T.addPoints(25, 'Araç pasaportu'); };
  };
  draw();
};
addEventListener('hashchange', () => { if (T.page === 'pasaport') location.reload(); });

/* ========================== BAŞLANGIÇ REHBERİ ========================== */
const onboardCard = (v, draw) => {
  if (T.Store.get('obDone')) return '';
  const steps = [
    ['Aracını ekle', true, null],
    ['Muayene ve sigorta tarihlerini gir', !!(v.muayene || v.sigorta || v.kasko), 'edit'],
    ['Günlüğe ilk kaydını ekle', vlogOf(v).length > 0, 'log'],
    ['Ruhsat ya da poliçe fotoğrafı ekle', T.API.mine('docs').some(d => d.vehicleId === v.id), 'doc'],
    ['Hatırlatma bildirimlerini aç', typeof Notification !== 'undefined' && Notification.permission === 'granted', 'notif'],
    ['Araç pasaportunu oluştur', !!T.Store.get('passMade'), 'pass']
  ];
  const done = steps.filter(s => s[1]).length; if (done === steps.length) return '';
  return `<div class="card ob mt"><div class="ob-h"><div><h3>Garajını tamamla</h3><p class="small muted">${done}/${steps.length} adım · her adım aracının takibini güçlendirir</p></div><button type="button" class="icon-btn" id="ob-x" aria-label="Rehberi gizle">${ic('x')}</button></div>
    <div class="ob-bar" role="progressbar" aria-valuenow="${Math.round(done / steps.length * 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Garaj tamamlanma"><i style="width:${done / steps.length * 100}%"></i></div>
    <ol class="ob-list">${steps.map(([t, ok, a]) => `<li class="${ok ? 'ok' : ''}">${ic(ok ? 'checkc' : 'right')}<span>${t}</span>${!ok && a ? `<button type="button" class="btn btn-sm ${a === 'log' ? 'btn-accent' : 'btn-outline'}" data-ob="${a}">${{ edit: 'Tarihleri gir', log: 'Kayıt ekle', doc: 'Belge ekle', notif: 'Bildirimleri aç', pass: 'Oluştur' }[a]}</button>` : ''}</li>`).join('')}</ol></div>`;
};
T.enableNotifs = async () => {
  if (typeof Notification === 'undefined') { T.toast('Bu tarayıcı bildirimleri desteklemiyor.', { err: true }); return false; }
  const p = await Notification.requestPermission();
  if (p === 'granted') { T.Store.set('remSent', {}); T.checkReminders(); T.toast('Bildirimler açık. Yaklaşan tarihler Taşıtım’ı açtığında bildirim olarak gelir.'); return true; }
  T.toast('Bildirim izni verilmedi. Tarayıcı ayarlarından açabilirsin.', { err: true }); return false;
};

P.garaj = () => {
  const el = T.shell('garaj', '<div id="gx"></div>', { sub: 'Aracını bir kez kaydet; değerinden kredisine, muayeneden yakıt tüketimine kadar her şeyi buradan takip et.' });
  const vForm = (v = {}) => `<form class="stack" id="vf"><div class="form-grid three">
      ${T.field('plate', 'Plaka', { val: v.plate || '', attrs: 'placeholder="34 ABC 123" style="text-transform:uppercase" maxlength="12"' })}${T.field('brand', 'Marka', { val: v.brand || '', attrs: 'list="dl-gb" autocomplete="off"' })}${T.field('model', 'Model', { val: v.model || '', attrs: 'list="dl-gm" autocomplete="off"' })}
      ${T.field('year', 'Model yılı', { opts: YEARS, val: v.year || new Date().getFullYear() - 3 })}${T.field('km', 'Güncel kilometre', { type: 'number', val: v.km || '', attrs: 'min="0" max="2000000"' })}${T.field('fuel', 'Yakıt', { opts: ['Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG & Benzin'], val: v.fuel || 'Benzin' })}
      ${T.field('gear', 'Vites', { opts: ['Otomatik', 'Manuel'], val: v.gear || 'Otomatik' })}${T.field('vin', 'Şasi no (VIN)', { val: v.vin || '', req: false, attrs: 'maxlength="17" style="text-transform:uppercase"' })}${T.field('color', 'Renk', { val: v.color || '', req: false })}</div>
    <h4>Önemli tarihler <small class="tiny">— hatırlatma için</small></h4><div class="form-grid three">
      ${T.field('muayene', 'Muayene bitişi', { type: 'date', val: v.muayene || '', req: false })}${T.field('sigorta', 'Trafik sigortası bitişi', { type: 'date', val: v.sigorta || '', req: false })}${T.field('kasko', 'Kasko bitişi', { type: 'date', val: v.kasko || '', req: false })}
      ${T.field('bakim', 'Sonraki bakım tarihi', { type: 'date', val: v.bakim || '', req: false })}${T.field('bakimKm', 'Sonraki bakım km', { type: 'number', val: v.bakimKm || '', req: false, attrs: 'min="0"' })}${T.field('purchasePrice', 'Alış fiyatı (₺)', { type: 'number', val: v.purchasePrice || '', req: false, attrs: 'min="0"' })}</div>
    <button class="btn btn-accent btn-lg">${ic('check')} ${v.id ? 'Değişiklikleri kaydet' : 'Garajıma ekle'}</button></form><datalist id="dl-gb">${T.BRANDS.map(b => `<option>${b}</option>`).join('')}</datalist><datalist id="dl-gm"></datalist>`;
  const openForm = (v = {}) => {
    const d = T.modal(v.id ? 'Aracı düzenle' : 'Garajına araç ekle', vForm(v), { wide: true }); const f = d.querySelector('form'); T.modelSuggest(f.brand, 'dl-gm');
    f.onsubmit = async e => { e.preventDefault(); if (!T.validate(f)) return; const x = formData(f); x.plate = plateFmt(x.plate); x.vin = x.vin.toUpperCase();
      if (!plateOk(x.plate)) { T.toast('Plaka formatı geçersiz (örn. 34 ABC 123)', { err: true }); f.plate.focus(); return; }
      x.year = +x.year; x.km = +x.km;
      if (v.id) { T.Store.update('garage', v.id, x); T.toast('Araç güncellendi'); } else { const n = await T.API.create('garage', { ...x, kmLog: [{ date: todayISO(), km: x.km }] }); T.Store.set('garageSel', n.id); T.addPoints(100, 'Garaja araç ekleme'); T.toast('Aracın garajına eklendi · +100 puan'); }
      d.close(); T.checkReminders(); draw(); };
  };
  const draw = async () => {
    const u = T.Auth.user(); const G = $('#gx');
    if (!u) { G.innerHTML = `<div class="grid g2" style="align-items:center"><div class="stack"><h2>Aracının her şeyi tek ekranda</h2><ul class="checks" style="margin:0">${['Muayene, sigorta, kasko, MTV ve bakım hatırlatmaları', 'Güncel tahmini satış değeri ve tek tıkla ilan', 'Yakıt günlüğü ile gerçek tüketim (L/100 km)', 'Araç günlüğü: yakıt aldığın istasyon, gittiğin servis, lastikçi ve yıkamacı tek yerde', 'Geri çağırma kontrolü ve Taşıtım Puan kazanımı'].map(x => `<li style="color:var(--ink)">${ic('checkc')}${x}</li>`).join('')}</ul><div><button class="btn btn-accent btn-lg" data-login>Giriş yap ve aracını ekle</button></div></div><div class="car-media" style="border-radius:var(--radius-lg)">${T.img(T.car('togg'), 1280)}</div></div>`; return; }
    const vs = myVehicles();
    if (!vs.length) { G.innerHTML = T.empty('garage', 'Garajın boş', 'İlk aracını ekle; hatırlatmalar, değer takibi ve yakıt günlüğü hemen başlasın. İlk araca +100 Taşıtım Puan.', `<button class="btn btn-accent btn-lg" id="add1">${ic('plus')} Araç ekle</button>`); $('#add1').onclick = () => openForm(); return; }
    let sel = T.Store.get('garageSel'); if (!vs.some(v => v.id === sel)) sel = vs[0].id; const v = vs.find(x => x.id === sel);
    const est = T.estimate({ brand: v.brand, model: v.model, year: v.year, km: v.km, fuel: v.fuel, gear: v.gear });
    const exps = T.API.mine('expenses').filter(x => x.vehicle === vName(v)); const yr = String(new Date().getFullYear());
    const fuel = T.API.mine('fuellog').filter(x => x.vehicleId === v.id).sort((a, b) => a.km - b.km);
    const cons = (() => { const full = fuel.filter(f => f.full); if (full.length < 2) return null; const first = full[0], last = full[full.length - 1]; const liters = fuel.filter(f => f.km > first.km && f.km <= last.km).reduce((s, f) => s + +f.liters, 0); const dist = last.km - first.km; return dist > 0 ? liters / dist * 100 : null; })();
    const costYear = exps.filter(x => x.date.startsWith(yr)).reduce((s, x) => s + +x.amount, 0);
    const kmLog = (v.kmLog || []).slice().sort((a, b) => a.date.localeCompare(b.date)); const kmSpan = kmLog.length > 1 ? (new Date(kmLog[kmLog.length - 1].date) - new Date(kmLog[0].date)) / 864e5 : 0; const kmYear = kmSpan >= 30 ? (kmLog[kmLog.length - 1].km - kmLog[0].km) / Math.max(1, (new Date(kmLog[kmLog.length - 1].date) - new Date(kmLog[0].date)) / 864e5) * 365 : null;
    const tyre = nextTyre();
    const dates = [['muayene', 'Araç muayenesi', v.muayene, 'https://www.tuvturk.com.tr', 'TÜVTÜRK randevu'], ['sigorta', 'Trafik sigortası', v.sigorta, 'sigorta.html?kind=trafik', 'Teklif al'], ['kasko', 'Kasko', v.kasko, 'sigorta.html', 'Teklif al'], ['bakim', 'Periyodik bakım' + (v.bakimKm ? ` · ${num(v.bakimKm)} km` : ''), v.bakim, 'servis.html?plate=' + encodeURIComponent(v.plate || ''), 'Randevu al'], ['mtv', 'MTV taksiti (son gün)', nextMTV(), 'https://dijital.gib.gov.tr/', 'GİB’de öde'], ['lastik', tyre.label + ' (önerilen)', tyre.date, 'yedek-parca.html?cat=Lastik', 'Lastik bak']];
    const bakimKmLeft = v.bakimKm ? v.bakimKm - v.km : null;
    G.innerHTML = `<div class="row" style="gap:10px;overflow:auto;padding-bottom:4px">${vs.map(x => `<button class="veh-tab" aria-pressed="${x.id === v.id}" data-sel="${x.id}">${x.plate ? T.plateTag(x.plate, true) : ''}<span>${esc(x.brand)} ${esc(x.model)}</span></button>`).join('')}<button class="btn btn-ghost" id="addv">${ic('plus')} Araç ekle</button></div>
      <div class="card pad-lg mt"><div class="grid g2" style="align-items:center"><div class="car-media" style="border-radius:var(--radius);position:relative">${vImg(v, 1280, 'style="width:100%;height:100%;object-fit:cover"')}${v.plate ? `<div style="position:absolute;left:14px;bottom:14px">${T.plateTag(v.plate)}</div>` : ''}</div>
        <div class="stack"><div><span class="eyebrow">${esc(v.brand)}</span><h2 style="margin-top:2px">${esc(v.model)} <span class="muted" style="font-weight:600">${v.year}</span></h2><p>${num(v.km)} km · ${esc(v.fuel)} · ${esc(v.gear)}${v.color ? ' · ' + esc(v.color) : ''}${v.vin ? ` · <a class="link" href="arac-gecmisi.html?vin=${esc(v.vin)}">VIN sorgula</a>` : ''}</p></div>
          <div class="result" style="padding:18px"><span class="small" style="color:#c9d5e3">Tahmini güncel değer</span><span class="big" style="font-size:32px">${tl(est.low)} – ${tl(est.high)}</span>${v.purchasePrice ? `<p class="small">Alış fiyatına göre ${est.mid >= v.purchasePrice ? '▲' : '▼'} ${tl(Math.abs(est.mid - v.purchasePrice))}</p>` : ''}</div>
          <div class="grid g3 gx-acts" style="gap:8px">${[['tag', 'Aracını sat', `arac-sat.html?brand=${encodeURIComponent(v.brand)}&model=${encodeURIComponent(v.model)}&year=${v.year}&km=${v.km}`], ['chart', 'Detaylı değerle', `degerleme.html?brand=${encodeURIComponent(v.brand)}&model=${encodeURIComponent(v.model)}&year=${v.year}&km=${v.km}`], ['coins', 'Takas kredisi', `finansman.html?price=${est.mid * 1.6 | 0}&down=${est.mid}`], ['umbrella', 'Kasko teklifi', 'sigorta.html'], ['wrench', 'Servis randevusu', 'servis.html?plate=' + encodeURIComponent(v.plate || '')], ['gear', 'Uyumlu parçalar', 'yedek-parca.html?brand=' + encodeURIComponent(v.brand)]].map(([i, t, h]) => `<a class="btn btn-outline btn-sm" href="${h}" style="justify-content:flex-start">${ic(i)} ${t}</a>`).join('')}</div>
          <div class="row"><button class="btn btn-sm btn-primary" data-a="km">${ic('speed')} Km güncelle</button><button class="btn btn-sm btn-accent" data-a="log">${ic('plus')} Günlüğe kayıt ekle</button><a class="btn btn-sm btn-outline" href="pasaport.html?v=${encodeURIComponent(v.id)}">${ic('share')} Pasaport</a><button class="btn btn-sm btn-outline" data-a="doc">${ic('doc')} Belge ekle</button><button class="btn btn-sm btn-ghost" data-a="edit">${ic('edit')} Düzenle</button><button class="btn btn-sm btn-ghost" data-a="del" aria-label="Aracı sil">${ic('trash')}</button></div></div></div></div>
      ${onboardCard(v, draw)}
      <div class="kpis">${[['Bu yıl gider', tl(costYear), exps.length + ' kayıt'], ['Ortalama tüketim', cons ? cons.toFixed(1).replace('.', ',') + (v.fuel === 'Elektrik' ? ' kWh' : ' L') + '/100 km' : '—', cons ? fuel.length + ' dolum' : 'En az 2 “depo full” dolum gerekli'], ['Yıllık km (tahmini)', kmYear ? num(Math.round(kmYear)) + ' km' : '—', kmYear ? kmLog.length + ' km kaydı' : 'En az 30 günlük km kaydı gerekli'], ['Bakıma kalan', bakimKmLeft != null ? num(bakimKmLeft) + ' km' : v.bakim ? daysTo(v.bakim) + ' gün' : '—', v.bakim ? fdate(v.bakim) : 'Tarih ekle']].map(([a, b, c]) => `<div class="kpi"><span>${a}</span><b style="font-size:22px">${b}</b><small>${c}</small></div>`).join('')}</div>
      <div class="grid g2" style="align-items:start"><div class="card"><div class="card-head"><h3>Takvim ve hatırlatmalar</h3><button class="link small" data-a="edit">Tarihleri düzenle</button></div><div class="list">${dates.map(([k, n, d, h, t]) => `<div class="item"><span class="svc-ico" style="--c:${d && daysTo(d) <= 30 ? '#C8323A' : '#1E6FB8'}">${ic('calendar')}</span><div class="grow"><b>${n}</b><small>${d ? fdate(d) : 'Tarih girilmedi'}</small></div>${dueBadge(d)}<a class="btn btn-sm btn-outline" href="${h}" ${h.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${t}</a></div>`).join('')}</div><p class="tiny mt">30 gün kala bildirim alırsın. MTV son ödeme günleri Ocak ve Temmuz aylarının son günüdür; resmî tatile denk gelirse değişebilir.</p></div>
        <div class="card"><div class="card-head"><h3>Taşıtım Puan & kuponlar</h3><a class="link small" href="cuzdan.html">Cüzdan</a></div><div class="row between"><div><span class="tiny">Bakiye</span><div class="price" style="font-size:30px">${num(T.points())} <small class="tiny">puan</small></div></div><span class="badge teal">${T.myCoupons().length} kullanılabilir kupon</span></div>
          <div class="list mt">${T.myCoupons().slice(0, 4).map(c => `<div class="item"><span class="svc-ico" style="--c:#C8323A">${ic('tag')}</span><div class="grow"><b>${esc(c.title)}</b><small>${esc(c.desc)} · <code>${c.code}</code></small></div></div>`).join('') || '<p class="muted small" style="padding:14px">Tüm kuponlarını kullandın.</p>'}</div>
          <div class="note mt">${ic('fuel')}<span><b>Yakıt indirimleri:</b> akaryakıt markalarıyla anlaşmalı kampanyalar yayına girdiğinde bu alanda plakana tanımlanacak.</span></div></div></div>
      <div class="card"><div class="tabs" id="gt">${[['log', 'Araç günlüğü'], ['places', 'Gittiğim yerler'], ['fuel', 'Yakıt tüketimi'], ['km', 'Kilometre'], ['doc', 'Belgeler'], ['recall', 'Geri çağırma']].map(([k, n], i) => `<button data-gt="${k}" aria-selected="${i === 0}">${n}</button>`).join('')}</div><div id="gp" class="mt"></div></div>`;
    const tab = k => {
      $$('#gt button').forEach(b => b.setAttribute('aria-selected', b.dataset.gt === k)); const gp = $('#gp');
      if (k === 'log') vlogRender(gp, v, draw);
      if (k === 'places') vlogPlaces(gp, v);
      if (k === 'fuel') gp.innerHTML = fuel.length ? `<div class="table-wrap"><table><thead><tr><th>Tarih</th><th class="num">Km</th><th class="num">${v.fuel === 'Elektrik' ? 'kWh' : 'Litre'}</th><th class="num">Tutar</th><th class="num">Birim</th><th>Depo</th><th class="num">Tüketim</th><th></th></tr></thead><tbody>${fuel.slice().reverse().map((f, i, a) => { const prev = a[i + 1]; const c = prev && f.full ? f.liters / (f.km - prev.km) * 100 : null; return `<tr><td>${fdate(f.date, { day: 'numeric', month: 'short', year: 'numeric' })}</td><td class="num">${num(f.km)}</td><td class="num">${(+f.liters).toFixed(2).replace('.', ',')}</td><td class="num">${tl(f.total, 2)}</td><td class="num">${tl(f.total / f.liters, 2)}</td><td>${f.full ? 'Full' : 'Kısmi'}${f.station ? ' · ' + esc(f.station) : ''}</td><td class="num">${c && isFinite(c) ? c.toFixed(1).replace('.', ',') : '—'}</td><td><button class="btn btn-sm btn-ghost" data-dfuel="${f.id}">${ic('trash')}</button></td></tr>`; }).join('')}</tbody></table></div>` : T.empty('fuel', 'Yakıt kaydı yok', 'Her dolumda litre, tutar ve kilometreyi gir; gerçek tüketimini otomatik hesaplayalım.');
      if (k === 'exp') gp.innerHTML = exps.length ? `<div class="list">${exps.sort((a, b) => b.date.localeCompare(a.date)).map(x => `<div class="item"><span class="svc-ico">${ic('wallet')}</span><div class="grow"><b>${esc(x.cat)}</b><small>${fdate(x.date)} · ${esc(x.note || '')}</small></div><b>${tl(x.amount, 2)}</b></div>`).join('')}</div>` : T.empty('wallet', 'Gider yok', 'Bakım, vergi, sigorta ve diğer giderlerini ekle.');
      if (k === 'svc') { const b = T.API.mine('bookings').filter(x => (v.plate && String(x.detail).includes(v.plate)) || String(x.detail).includes(`${v.brand} ${v.model}`)); gp.innerHTML = b.length ? `<div class="list">${b.map(x => `<div class="item"><span class="svc-ico">${ic('wrench')}</span><div class="grow"><b>${esc(x.title)}</b><small>${x.date ? fdate(x.date) + ' ' + (x.time || '') + ' · ' : ''}${esc(x.detail)}</small></div><span class="status ${x.status === 'iptal' ? 'no' : 'ok'}">${esc(x.status)}</span></div>`).join('')}</div>` : T.empty('wrench', 'Servis kaydı yok', 'Bu araç için aldığın servis, yıkama ve ekspertiz randevuları burada listelenir.', `<a class="btn btn-primary" href="servis.html?plate=${encodeURIComponent(v.plate || '')}">Servis randevusu al</a>`); }
      if (k === 'km') { const mx = Math.max(...kmLog.map(x => x.km), 1), mn = Math.min(...kmLog.map(x => x.km)); gp.innerHTML = kmLog.length > 1 ? `<div class="bars" style="margin-bottom:28px">${kmLog.slice(-12).map(x => `<div style="height:${Math.max(6, (x.km - mn) / Math.max(1, mx - mn) * 100)}%"><em>${num(Math.round(x.km / 1000))}k</em><span>${fdate(x.date, { day: 'numeric', month: 'short' })}</span></div>`).join('')}</div>` : '<p class="muted">Kilometre güncelledikçe grafik oluşur.</p>'; }
      if (k === 'doc') { const docs = T.API.mine('docs').filter(d => d.vehicleId === v.id); gp.innerHTML = (docs.length ? `<div class="grid g4">${docs.map(d => `<div class="card" style="padding:10px"><a href="${d.data}" target="_blank" download="${esc(d.name)}.jpg"><img src="${d.data}" alt="${esc(d.name)}" style="width:100%;height:140px;object-fit:cover;border-radius:8px"></a><div class="row between mt"><b class="small">${esc(d.name)}</b><button class="btn btn-sm btn-ghost" data-ddoc="${d.id}">${ic('trash')}</button></div><small class="tiny">${fdate(d.createdAt)}</small></div>`).join('')}</div>` : T.empty('doc', 'Belge kasası boş', 'Ruhsat, poliçe, muayene raporu veya servis faturalarının fotoğrafını sakla.')) + T.note('Belgeler yalnızca bu cihazda saklanır.'); }
      if (k === 'recall') { gp.innerHTML = '<p class="muted">NHTSA geri çağırma veritabanı sorgulanıyor…</p>'; T.ext.recalls(v.brand, v.model, v.year).then(r => { gp.innerHTML = r.length ? `<p><b>${r.length} kayıt</b> · ${v.year} ${esc(v.brand)} ${esc(v.model)}</p><div class="acc mt">${r.map(x => `<details><summary>${esc(x.component)} <span class="tiny">${esc(x.id)}</span></summary><div><p>${esc(x.summary)}</p>${x.remedy ? `<p class="mt"><b>Çözüm:</b> ${esc(x.remedy)}</p>` : ''}</div></details>`).join('')}</div><p class="tiny mt">Türkiye’de aracının kampanyaya dahil olup olmadığını yetkili servise şasi numaranla sorabilirsin.</p>` : `<p>${ic('checkc', 'tiny')} NHTSA’da bu model/yıl için geri çağırma kaydı yok. (ABD dışı modellerde veri bulunmayabilir.)</p>`; }).catch(() => gp.innerHTML = '<p class="muted">NHTSA servisine ulaşılamadı.</p>'); }
      $$('[data-dfuel]').forEach(b => b.onclick = () => { T.Store.remove('fuellog', b.dataset.dfuel); draw(); });
      $$('[data-ddoc]').forEach(b => b.onclick = async () => { if (await T.confirm('Belgeyi sil', 'Bu belge silinecek.', 'Sil', true)) { T.Store.remove('docs', b.dataset.ddoc); draw(); } });
    };
    $('#gt').onclick = e => { const b = e.target.closest('[data-gt]'); if (b) tab(b.dataset.gt); }; tab('log'); if (new URLSearchParams(location.search).get('kayit') && !window.__kayitOpened) { window.__kayitOpened = 1; setTimeout(() => vlogForm(v, 'yakit', draw), 50); }
    $$('[data-sel]').forEach(b => b.onclick = () => { T.Store.set('garageSel', b.dataset.sel); draw(); });
    $('#addv').onclick = () => openForm();
    $('#ob-x') && ($('#ob-x').onclick = () => { T.Store.set('obDone', 1); draw(); });
    $$('[data-ob]').forEach(b => b.onclick = async () => { const a = b.dataset.ob; if (a === 'edit') return openForm(v); if (a === 'log') return vlogForm(v, 'yakit', draw); if (a === 'doc') return $('[data-a=doc]').click(); if (a === 'notif') { await T.enableNotifs(); return draw(); } if (a === 'pass') location.href = 'pasaport.html?v=' + encodeURIComponent(v.id); });
    $$('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'edit') return openForm(v);
      if (a === 'del') { if (await T.confirm('Aracı sil', `${vName(v)} garajından ve tüm yakıt/belge kayıtlarıyla birlikte silinecek.`, 'Sil', true)) { T.Store.remove('garage', v.id); T.Store.list('fuellog').filter(f => f.vehicleId === v.id).forEach(f => T.Store.remove('fuellog', f.id)); draw(); } return; }
      if (a === 'km') { const d = T.modal('Kilometre güncelle', `<form class="stack">${T.field('km', 'Güncel km', { type: 'number', val: v.km, attrs: `min="${v.km}"` })}<button class="btn btn-primary">Kaydet</button></form>`); d.querySelector('form').onsubmit = e => { e.preventDefault(); if (!T.validate(e.target)) return; const km = +e.target.km.value; T.Store.update('garage', v.id, { km, kmLog: [...(v.kmLog || []), { date: todayISO(), km }] }); d.close(); if (v.bakimKm && km >= v.bakimKm - 1000) T.notify('Bakım kilometresine yaklaştın', `${vName(v)}: ${num(v.bakimKm - km)} km kaldı`, 'servis.html'); draw(); }; }
      if (a === 'log') return vlogForm(v, 'yakit', draw);
      if (a === 'svc') return vlogForm(v, 'servis', draw);
      if (a === 'tyre') return vlogForm(v, 'lastik', draw);
      if (a === 'fuel') return vlogForm(v, 'yakit', draw);
      if (a === 'fuel-old') { const d = T.modal('Yakıt dolumu ekle', `<form class="stack"><div class="form-grid">${T.field('date', 'Tarih', { type: 'date', val: todayISO() })}${T.field('km', 'Kilometre', { type: 'number', val: v.km, attrs: 'min="0"' })}${T.field('liters', v.fuel === 'Elektrik' ? 'Şarj (kWh)' : 'Litre', { type: 'number', attrs: 'min="0.1" step="0.01"' })}${T.field('total', 'Ödenen tutar (₺)', { type: 'number', attrs: 'min="1" step="0.01"' })}${T.field('station', 'İstasyon', { req: false, attrs: 'placeholder="Örn. Opet Maslak"' })}</div><label class="check"><input type="checkbox" name="full" value="1" checked> Depoyu fulledim (tüketim hesabı için)</label><button class="btn btn-primary">Kaydet</button></form>`);
        d.querySelector('form').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; const x = formData(e.target); await T.API.create('fuellog', { vehicleId: v.id, date: x.date, km: +x.km, liters: +x.liters, total: +x.total, station: x.station, full: !!x.full });
          await T.API.create('expenses', { cat: 'Yakıt', amount: +x.total, date: x.date, vehicle: vName(v), note: `${x.liters} ${v.fuel === 'Elektrik' ? 'kWh' : 'L'}${x.station ? ' · ' + x.station : ''}` });
          if (+x.km > v.km) T.Store.update('garage', v.id, { km: +x.km, kmLog: [...(v.kmLog || []), { date: x.date, km: +x.km }] }); T.addPoints(10, 'Yakıt kaydı'); d.close(); T.toast('Dolum kaydedildi · +10 puan'); draw(); }; }
      if (a === 'exp') return vlogForm(v, 'servis', draw);
      if (a === 'exp-old') { const d = T.modal('Gider ekle', `<form class="stack"><div class="form-grid">${T.field('cat', 'Kategori', { opts: ['Bakım & onarım', 'Sigorta & kasko', 'Vergi & harç', 'Otopark & otoyol', 'Yıkama & bakım', 'Lastik', 'Diğer'] })}${T.field('amount', 'Tutar (₺)', { type: 'number', attrs: 'min="1" step="0.01"' })}${T.field('date', 'Tarih', { type: 'date', val: todayISO() })}${T.field('note', 'Açıklama', { req: false })}</div><button class="btn btn-primary">Kaydet</button></form>`);
        d.querySelector('form').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; await T.API.create('expenses', { ...formData(e.target), amount: +e.target.amount.value, vehicle: vName(v) }); d.close(); T.toast('Gider kaydedildi'); draw(); }; }
      if (a === 'doc') { const d = T.modal('Belge ekle', `<form class="stack">${T.field('name', 'Belge adı', { opts: ['Ruhsat', 'Trafik poliçesi', 'Kasko poliçesi', 'Muayene raporu', 'Servis faturası', 'Ekspertiz raporu', 'Diğer'] })}<div class="field"><label>Fotoğraf / tarama</label><input type="file" name="f" accept="image/*" required></div><button class="btn btn-primary">Kaydet</button></form>`);
        d.querySelector('form').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; try { const data = await T.shrink(e.target.f.files[0], 1400, .75); await T.API.create('docs', { vehicleId: v.id, name: e.target.name.value, data }); d.close(); T.toast('Belge kaydedildi'); draw(); tab('doc'); } catch { T.toast('Dosya kaydedilemedi (cihaz depolaması dolu olabilir)', { err: true }); } }; }
    });
  };
  draw();
  if (qs('ekle') === '1') T.requireAuth('Aracını garajına eklemek için giriş yap veya ücretsiz hesap oluştur.').then(ok => { if (ok) { draw(); openForm(qs('plaka') ? { plate: qs('plaka') } : {}); } });
};

/* ========================== SERVİS ========================== */
P.servis = () => {
  T.shell('servis', `<div id="sx" class="stack"></div>`);
  const book = (place = null) => {
    if (!T.Auth.user()) return T.requireAuth('Randevu için giriş yapmalısın.').then(ok => ok && book(place));
    const ops = [['Periyodik bakım', 3200], ['Yağ ve filtre değişimi', 2400], ['Fren kontrolü ve balata', 1900], ['Mekanik arıza tespiti', 900], ['Lastik değişimi ve balans', 800], ['Klima bakımı', 1100], ['Elektrik / elektronik arıza', 1200], ['Kaporta & boya ekspertizi', 0]];
    const d = T.modal('Servis randevusu' + (place ? ' · ' + esc(place.name || 'Servis') : ''), `<form class="stack">${place ? `<div class="note">${ic('pin')}<span><b>${esc(place.name || 'Servis noktası')}</b> · ${place.km.toFixed(1)} km${place.address ? ' · ' + esc(place.address) : ''}</span></div>` : ''}
      <div class="form-grid">${myVehicles().length ? T.field('veh', 'Araç', { opts: vehicleOpts() }) : T.field('veh', 'Araç (plaka / model)', { val: qs('plate') || '' })}${T.field('op', 'İşlem', { opts: ops.map(([n, p]) => [n, n + (p ? ` (işçilik ~${tl(p)})` : ' (keşif)')]) })}${T.field('date', 'Tarih', { type: 'date', val: todayISO(1), attrs: `min="${todayISO(1)}" max="${todayISO(60)}"` })}${T.field('note', 'Şikâyet / not', { req: false })}</div><div data-hol></div>
      <div class="field"><span>Saat</span><div data-sl></div></div>${T.couponField('servis', () => (ops.find(o => o[0] === (d && d.querySelector('[name=op]')?.value)) || ops[0])[1])}<button class="btn btn-accent btn-lg">Randevuyu onayla</button></form>`);
    const f = d.querySelector('form'); if (qs('plate') && f.veh.tagName === 'SELECT') f.veh.value = plateFmt(qs('plate'));
    const sl = () => f.querySelector('[data-sl]').innerHTML = T.slots('time', T.takenSlots('servis', f.date.value)); sl(); f.date.addEventListener('change', sl); T.holidayCheck(f.date, f.querySelector('[data-hol]'));
    f.onsubmit = async e => { e.preventDefault(); if (!T.validate(f)) return; const x = formData(f); const price = (ops.find(o => o[0] === x.op) || [0, 0])[1];
      const b = await T.book('servis', x.op, `${x.veh} · ${place?.name || 'Taşıtım anlaşmalı servis'}${x.note ? ' · ' + x.note : ''}`, { date: x.date, time: x.time, price, coupon: x.coupon, place: place ? { name: place.name, lat: place.lat, lon: place.lon } : null });
      d.close(); T.toast(`Servis randevun oluşturuldu${b.discount ? ' · ' + tl(b.discount) + ' indirim' : ''}`, { href: 'hesap.html#islemler' }); };
  };
  $('#sx').innerHTML = `<div class="card row between"><div><h3>Hızlı randevu</h3><p class="small">Servis seçmeden randevu oluştur; en yakın anlaşmalı servise yönlendirilir.</p></div><button class="btn btn-accent" id="qb">${ic('calendar')} Randevu al</button></div><div id="sp" class="stack"></div>`;
  $('#qb').onclick = () => book();
  T.poi($('#sp'), { kinds: ['repair', 'tyres'], label: 'servis', color: '#1E6FB8', onPick: book, pickText: 'Randevu', extra: p => `<br>${[p.tags.shop === 'tyres' ? 'Lastikçi' : 'Oto servis', p.tags.brand || p.tags['service:vehicle:car_repair'] && 'tamir', p.tags.website && `<a class="link" href="${esc(p.tags.website)}" target="_blank" rel="noopener">web</a>`].filter(Boolean).map(x => `<span class="badge">${x}</span>`).join(' ')}` });
};

/* ========================== YEDEK PARÇA ========================== */
P['yedek-parca'] = () => {
  const brands = [...new Set(T.PARTS.flatMap(p => p.fits))].sort((a, b) => a.localeCompare(b, 'tr'));
  const cats = [...new Set(T.PARTS.map(p => p.cat))];
  const myB = myVehicles()[0]?.brand;
  T.shell('yedek-parca', `<div class="grid" style="grid-template-columns:1fr 340px;align-items:start;gap:22px" id="yp"><div class="stack"><div class="card"><div class="form-grid three">
    <div class="field"><label for="pq">Ara</label><input id="pq" type="search" placeholder="Balata, filtre, akü…"></div>${T.field('pb', 'Aracımın markası', { opts: ['Tümü', ...brands], val: qs('brand') || myB || 'Tümü', req: false })}${T.field('pc', 'Kategori', { opts: ['Tümü', ...cats], val: qs('cat') || 'Tümü', req: false })}</div><label class="check mt"><input type="checkbox" id="oem"> Yalnız orijinal (OEM)</label></div>
    <div class="grid g3" id="pl"></div><h3 class="mt">Yakındaki yedek parça mağazaları</h3><div id="pm"></div></div>
    <aside class="card sticky" id="cart"></aside></div>`);
  if (innerWidth < 980) $('#yp').style.gridTemplateColumns = '1fr';
  const cart = () => T.Store.get('cart', []);
  const setCart = c => { T.Store.set('cart', c); drawCart(); };
  const drawList = () => {
    const q = $('#pq').value.toLocaleLowerCase('tr'), b = $('[name=pb]').value, c = $('[name=pc]').value, oem = $('#oem').checked;
    const l = T.PARTS.filter(p => (!q || (p.name + ' ' + p.brand).toLocaleLowerCase('tr').includes(q)) && (b === 'Tümü' || p.fits.includes(b)) && (c === 'Tümü' || p.cat === c) && (!oem || p.oem));
    $('#pl').innerHTML = l.length ? l.map(p => `<div class="card"><div class="row between"><span class="badge ${p.oem ? 'blue' : ''}">${p.oem ? 'Orijinal' : esc(p.cat)}</span><small class="tiny">${esc(p.brand)}</small></div><h4 class="mt">${esc(p.name)}</h4><p class="tiny mt">Uyumlu: ${p.fits.slice(0, 4).join(', ')}${p.fits.length > 4 ? '…' : ''}</p><div class="row between mt"><span class="price" style="font-size:19px">${tl(p.price)}</span><button class="btn btn-sm btn-primary" data-add="${p.id}">${ic('cart')} Ekle</button></div></div>`).join('') : `<div style="grid-column:1/-1">${T.empty('gear', 'Parça bulunamadı', 'Filtreleri değiştir.')}</div>`;
  };
  const drawCart = () => {
    const c = cart(); const items = c.map(x => ({ ...T.PARTS.find(p => p.id === x.id), qty: x.qty })).filter(x => x.name);
    const sub = items.reduce((s, x) => s + x.price * x.qty, 0); const ship = sub >= 1500 || !sub ? 0 : 89;
    $('#cart').innerHTML = `<h3>${ic('cart')} Sepet</h3>${items.length ? `<div class="mt">${items.map(x => `<div class="cart-line"><div><b class="small">${esc(x.name)}</b><br><small class="tiny">${tl(x.price)}</small></div><div class="qty"><button data-q="${x.id}" data-d="-1" aria-label="Azalt">−</button><span>${x.qty}</span><button data-q="${x.id}" data-d="1" aria-label="Artır">+</button></div><b class="small">${tl(x.price * x.qty)}</b></div>`).join('')}</div>
      <form id="co" class="stack mt"><dl class="row between small" style="margin:0"><dt>Ara toplam</dt><dd style="margin:0">${tl(sub)}</dd></dl><dl class="row between small" style="margin:0"><dt>Kargo</dt><dd style="margin:0">${ship ? tl(ship) : 'Ücretsiz'}</dd></dl>${T.couponField('order', () => sub)}
      ${T.field('addr', 'Teslimat adresi', { type: 'textarea', attrs: 'minlength="10" style="min-height:70px"' })}${T.field('pay', 'Ödeme', { opts: ['Kapıda kartla ödeme', 'Kapıda nakit ödeme', 'Mağazadan teslim al'] })}<button class="btn btn-accent btn-block">Siparişi onayla</button><p class="tiny">Online kart bilgisi alınmaz.</p></form>` : `<p class="muted mt">Sepetin boş.</p>`}`;
    $$('[data-q]', $('#cart')).forEach(b => b.onclick = () => { setCart(cart().map(x => x.id === b.dataset.q ? { ...x, qty: x.qty + +b.dataset.d } : x).filter(x => x.qty > 0)); });
    const co = $('#co'); if (co) co.onsubmit = async e => { e.preventDefault(); if (!T.validate(co)) return; if (!await T.requireAuth('Sipariş için giriş yapmalısın.')) return; const v = formData(co); const r = v.coupon ? T.redeem(v.coupon, 'order', sub) : { discount: 0, final: sub };
      const o = await T.API.create('orders', { items: items.map(x => ({ id: x.id, name: x.name, qty: x.qty, price: x.price })), subtotal: sub, ship, discount: r.discount, total: r.final + ship, addr: v.addr, pay: v.pay, status: 'hazırlanıyor' });
      T.addPoints((r.final + ship) / 20, 'Yedek parça siparişi'); T.notify('Siparişin alındı', `#${o.id.slice(-6).toUpperCase()} · ${tl(o.total)} · ${v.pay}`, 'hesap.html#islemler'); setCart([]); T.toast('Siparişin alındı', { href: 'hesap.html#islemler', action: 'Siparişlerim' }); };
  };
  $('#pl').onclick = e => { const b = e.target.closest('[data-add]'); if (!b) return; const c = cart(); const x = c.find(i => i.id === b.dataset.add); setCart(x ? c.map(i => i === x ? { ...i, qty: i.qty + 1 } : i) : [...c, { id: b.dataset.add, qty: 1 }]); T.toast('Sepete eklendi'); };
  ['#pq', '[name=pb]', '[name=pc]', '#oem'].forEach(s => $(s).addEventListener('input', drawList)); drawList(); drawCart();
  T.poi($('#pm'), { kinds: ['parts'], label: 'yedek parça mağazası', color: '#B7791F', radius: 8000 });
};

/* ========================== YOL YARDIM ========================== */
P['yol-yardim'] = () => {
  T.shell('yol-yardim', `<div class="card" style="background:#fff1f0;border-color:#ffd0cc"><div class="row between"><div class="row">${ic('alert')}<div><b style="color:#b42318">Can güvenliği tehlikedeyse önce 112’yi ara.</b><p class="small">Aracı emniyet şeridine çek, dörtlüleri yak, reflektörü 30–150 m geriye koy.</p></div></div><a class="btn btn-danger" href="tel:112">${ic('phone')} 112’yi ara</a></div></div>
    <div class="grid g2" style="align-items:start"><div class="card pad-lg"><h3>Yardım talebi oluştur</h3><form id="rf" class="stack mt">
      <div class="choice-grid" style="grid-template-columns:repeat(3,1fr)">${[['Çekici', 'truck'], ['Akü takviyesi', 'bolt'], ['Lastik değişimi', 'gear'], ['Yakıt bitti', 'fuel'], ['Kapıda kaldım', 'key'], ['Kaza', 'alert']].map(([n, i], k) => `<label class="choice" style="text-align:center"><input type="radio" name="need" value="${n}" ${k === 0 ? 'checked' : ''} required><span class="svc-ico" style="margin:0 auto 6px;--c:#C8323A">${ic(i)}</span><b class="small">${n}</b></label>`).join('')}</div>
      ${myVehicles().length ? T.field('veh', 'Araç', { opts: vehicleOpts() }) : T.field('veh', 'Araç (plaka / model)')}${T.field('phone', 'Ulaşılacak telefon', { type: 'tel', val: T.Auth.user()?.phone || '', attrs: 'pattern="[0-9 +()-]{10,}"' })}
      <div class="field"><label>Konum</label><div class="row" style="flex-wrap:nowrap"><input class="input" name="loc" required placeholder="Adres veya “Konumumu bul”" style="flex:1"><button type="button" class="btn btn-outline" id="me" aria-label="Konumumu bul" style="height:48px">${ic('locate')}</button></div><small id="coords"></small></div>
      ${T.field('note', 'Not', { type: 'textarea', req: false, attrs: 'placeholder="Otoyol km, şerit, yön…" style="min-height:70px"' })}<button class="btn btn-danger btn-lg" style="background:var(--red);color:#fff">${ic('truck')} Talebi gönder</button></form><div id="ro" class="mt"></div></div>
      <div class="stack"><div class="card" id="wx"><h3>Bulunduğun yerde hava</h3><p class="small muted mt">Konum seçince Open-Meteo’dan gelir.</p></div><div class="card"><h3>Faydalı numaralar</h3><div class="list mt">${[['112', 'Acil çağrı (ambulans, itfaiye, polis, jandarma)'], ['155', 'Polis imdat'], ['156', 'Jandarma'], ['159', 'Karayolları ulaşım bilgi']].map(([n, d]) => `<a class="item" href="tel:${n}"><span class="svc-ico" style="--c:#C8323A">${ic('phone')}</span><div class="grow"><b>${n}</b><small>${d}</small></div></a>`).join('')}</div></div></div></div>
    <h2>Yakınındaki lastikçi, servis ve akaryakıt</h2><p class="muted">Telefon numarası OpenStreetMap’te kayıtlı noktaları doğrudan arayabilirsin.</p><div id="rm"></div>`);
  let coords = null; const f = $('#rf');
  const wx = async (la, lo) => { try { const w = await T.ext.weather(la, lo); const [t, i] = T.ext.wmo(w.current.weather_code); $('#wx').innerHTML = `<h3>Bulunduğun yerde hava</h3><div class="row mt"><span class="svc-ico" style="--c:#B7791F;width:52px;height:52px">${ic(i)}</span><div><b style="font:800 28px var(--display)">${Math.round(w.current.temperature_2m)}°C</b><p class="small">${t} · rüzgâr ${Math.round(w.current.wind_speed_10m)} km/s</p></div></div>${w.current.temperature_2m <= 3 ? T.note('Yolda buzlanma olabilir; çekici gelene kadar araçta ısıtmayı kısa aralıklarla çalıştır.', true) : ''}<p class="tiny mt">Kaynak: Open-Meteo</p>`; } catch {} };
  $('#me').onclick = async () => { try { const [la, lo] = await T.ext.locate(); coords = [la, lo]; $('#coords').textContent = `${la.toFixed(5)}, ${lo.toFixed(5)}`; f.loc.value = 'Konumum'; try { f.loc.value = (await T.ext.reverse(la, lo)).label; } catch {} wx(la, lo); } catch (e) { T.toast(e.message, { err: true }); } };
  f.onsubmit = async e => { e.preventDefault(); if (!T.validate(f)) return; if (!await T.requireAuth()) return; const v = formData(f);
    const r = await T.book('yolyardim', 'Yol yardım: ' + v.need, `${v.veh} · ${v.loc}`, { status: 'beklemede', phone: v.phone, coords });
    const share = coords ? `https://www.google.com/maps?q=${coords[0]},${coords[1]}` : '';
    $('#ro').innerHTML = T.successBox('Talebin kaydedildi', [['Talep no', r.id.slice(-6).toUpperCase()], ['Hizmet', v.need], ['Konum', v.loc]], `${share ? `<button class="btn btn-light btn-sm" id="cp">${ic('copy')} Konum linkini kopyala</button>` : ''}<a class="btn btn-glass btn-sm" href="hesap.html#islemler">Taleplerim</a>`) + '<p class="small muted mt">Kasko veya trafik poliçendeki yol yardım hattını da arayabilirsin; poliçe numaran Garaj › Belgeler’de saklıysa oradan bakabilirsin. Aşağıdaki listeden en yakın lastikçi ve servisleri doğrudan arayabilirsin.</p>';
    $('#cp') && ($('#cp').onclick = () => navigator.clipboard.writeText(share).then(() => T.toast('Konum linki kopyalandı'))); };
  T.poi($('#rm'), { kinds: ['tyres', 'repair', 'fuel'], label: 'yardım noktası', color: '#C8323A', radius: 5000, extra: p => `<br><span class="badge">${p.tags.amenity === 'fuel' ? 'Akaryakıt' : p.tags.shop === 'tyres' ? 'Lastikçi' : 'Servis'}</span>${p.tags.phone ? ` <span class="badge green">${esc(p.tags.phone)}</span>` : ''}` });
  const L = T.Store.get('lastLoc'); if (L) wx(L.lat, L.lon);
};

/* ========================== YIKAMA ========================== */
P.yikama = () => {
  const pk = [['dis', 'Dış yıkama', 350, 'Köpüklü yıkama, jant, kurulama'], ['icdis', 'İç-dış yıkama', 650, 'Dış yıkama + süpürge, torpido, cam'], ['detay', 'Detaylı temizlik', 1900, 'Koltuk yıkama, tavan, motor üstü, koku giderme'], ['seramik', 'Pasta-cila + seramik', 6500, 'Boya düzeltme, 1 yıl koruma']];
  T.shell('yikama', `<div class="card" id="fc"><h3>Yıkama için en uygun gün</h3><p class="small muted mt">7 günlük tahmin yükleniyor…</p></div>
    <div class="card pad-lg"><form id="wf" class="stack"><div class="choice-grid">${pk.map(([k, n, p, d], i) => `<label class="choice"><input type="radio" name="pkg" value="${k}" ${i === 1 ? 'checked' : ''}><b>${n}</b><small>${d}</small><span class="price">${tl(p)}</span></label>`).join('')}</div>
    <div class="form-grid">${myVehicles().length ? T.field('veh', 'Araç', { opts: vehicleOpts() }) : T.field('veh', 'Araç (plaka / model)')}${T.field('date', 'Tarih', { type: 'date', val: todayISO(1), attrs: `min="${todayISO()}" max="${todayISO(30)}"` })}</div><div id="wh"></div><div class="field"><span>Saat</span><div id="ws"></div></div>
    <label class="check"><input type="checkbox" name="pickup" value="1"> Aracımı adresimden alın (+${tl(250)})</label>${T.couponField('yikama', () => price())}<button class="btn btn-accent btn-lg">${ic('wash')} Rezervasyon yap</button></form></div>
    <h2>Yakınındaki oto yıkamalar</h2><div id="wm"></div>`);
  const f = $('#wf'); const price = () => (pk.find(x => x[0] === (f.querySelector('[name=pkg]:checked') || {}).value) || pk[1])[2] + (f.pickup?.checked ? 250 : 0);
  const sl = () => $('#ws').innerHTML = T.slots('time', T.takenSlots('yikama', f.date.value)); sl(); f.date.addEventListener('change', sl); T.holidayCheck(f.date, $('#wh'));
  f.onsubmit = async e => { e.preventDefault(); if (!T.validate(f)) return; if (!await T.requireAuth()) return; const v = formData(f); const p = pk.find(x => x[0] === v.pkg);
    const b = await T.book('yikama', p[1], `${v.veh}${v.pickup ? ' · adresten alım' : ''}`, { date: v.date, time: v.time, price: price(), coupon: v.coupon }); T.toast(`Rezervasyonun oluşturuldu · ${tl(b.price)}`, { href: 'hesap.html#islemler' }); sl(); };
  const loc = T.Store.get('lastLoc') || { lat: T.CITIES['İstanbul'][0], lon: T.CITIES['İstanbul'][1], label: 'İstanbul' };
  T.ext.weather(loc.lat, loc.lon).then(w => { const d = w.daily; const score = i => { const rainNext = Math.max(d.precipitation_probability_max[i] || 0, d.precipitation_probability_max[i + 1] || 0); return 100 - rainNext; };
    const best = d.time.slice(0, 6).map((t, i) => [i, score(i)]).sort((a, b) => b[1] - a[1])[0][0];
    $('#fc').innerHTML = `<div class="card-head"><h3>Yıkama için en uygun gün · ${esc(loc.label)}</h3><span class="tiny">Open-Meteo</span></div><div class="grid" style="grid-template-columns:repeat(7,1fr);gap:8px">${d.time.map((t, i) => { const [n, ico] = T.ext.wmo(d.weather_code[i]); return `<button class="card" data-day="${t}" style="padding:12px;text-align:center;${i === best ? 'border-color:var(--teal);box-shadow:inset 0 0 0 1px var(--teal)' : ''}"><small class="tiny">${new Date(t).toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric' })}</small><span class="svc-ico" style="margin:6px auto;--c:${ico === 'rain' ? '#1E6FB8' : '#B7791F'}">${ic(ico)}</span><b>${Math.round(d.temperature_2m_max[i])}°</b><br><small class="tiny">%${d.precipitation_probability_max[i] ?? 0} yağış</small>${i === best ? '<br><span class="badge teal">En uygun</span>' : ''}</button>`; }).join('')}</div><p class="small mt">Önerimiz: sonraki 48 saatte yağış ihtimali en düşük gün. Güne tıklayarak tarih seç.</p>`;
    $$('[data-day]').forEach(b => b.onclick = () => { if (b.dataset.day < todayISO()) return; f.date.value = b.dataset.day; f.date.dispatchEvent(new Event('change')); f.scrollIntoView({ behavior: 'smooth' }); }); }).catch(() => $('#fc').innerHTML = '<h3>Hava tahmini</h3><p class="muted mt">Tahmin servisine ulaşılamadı.</p>');
  T.poi($('#wm'), { kinds: ['wash'], label: 'oto yıkama', color: '#5B4BB7' });
};

/* ========================== KİRALAMA ========================== */
P.kiralama = () => {
  const r50 = x => Math.round(x / 50) * 50;
  const CLS = { eko: 'Ekonomi', orta: 'Orta sınıf', suv: 'SUV', ev: 'Elektrikli', premium: 'Premium' };
  const clsOf = c => c.fuel === 'Elektrik' ? 'ev' : c.price >= 3500000 ? 'premium' : c.body === 'SUV' ? 'suv' : c.price < 1300000 ? 'eko' : 'orta';
  const fleet = T.CARS.filter(c => !c.gen && c.year >= 2019).map(c => ({ c, k: clsOf(c), day: Math.max(1100, r50(c.price * 0.0012)), dep: c.price >= 3500000 ? 25000 : c.price >= 2000000 ? 15000 : 7500 })).sort((a, b) => a.day - b.day);
  const EXTRAS = [['kasko', 'Muafiyetsiz tam koruma', 450, 'Hasarda cebinden para çıkmaz'], ['driver', 'Ek sürücü', 200, 'İkinci kişi de kullanabilir'], ['child', 'Çocuk koltuğu', 150, '0–12 yaş'], ['hgs', 'HGS etiketi', 100, 'Köprü ve otoyol geçişleri sonra yansıtılır']];
  const mode = ['gunluk', 'uzun', 'kirala'].includes(qs('mod')) ? qs('mod') : 'gunluk';
  const C = T.shell('kiralama', `<div class="rent-tabs seg" role="group" aria-label="Kiralama türü">${[['gunluk', 'Günlük kiralama'], ['uzun', 'Aylık ve uzun dönem'], ['kirala', 'Aracını kirala']].map(([k, n]) => `<button type="button" data-mod="${k}" aria-pressed="${k === mode}">${n}</button>`).join('')}</div><div id="rent-body"></div>`);
  const body = $('#rent-body');
  const go = m => { $$('[data-mod]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.mod === m); }); history.replaceState(null, '', 'kiralama.html' + (m === 'gunluk' ? '' : '?mod=' + m)); ({ gunluk: daily, uzun: longTerm, kirala: share })[m](); };
  $$('[data-mod]').forEach(b => b.onclick = () => go(b.dataset.mod));

  /* ---------- Günlük ---------- */
  function daily() {
    let pick = null, cls = 'all', auto = false, shown = 9;
    body.innerHTML = `<form id="rq" class="card rent-search">
      <div class="field"><label for="rq-city">Alış şehri</label><select id="rq-city" name="city"></select></div>
      ${T.field('from', 'Alış', { type: 'date', val: todayISO(2), attrs: `min="${todayISO()}"` })}${T.field('ft', 'Saat', { opts: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'], val: '10:00' })}
      ${T.field('to', 'Teslim', { type: 'date', val: todayISO(5), attrs: `min="${todayISO(1)}"` })}${T.field('tt', 'Saat', { opts: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'], val: '10:00' })}
      ${T.field('ret', 'Teslim yeri', { opts: [['same', 'Aldığım yere'], ['other', 'Başka şehre (+₺1.500)']] })}</form>
      <div class="rent-filter"><div class="lst-chips" role="group" aria-label="Araç sınıfı">${[['all', 'Tümü'], ...Object.entries(CLS)].map(([k, n]) => `<button type="button" class="chip" data-cls="${k}" aria-pressed="${k === 'all'}">${n}</button>`).join('')}</div><label class="check"><input type="checkbox" id="rq-auto"> Yalnız otomatik vites</label></div>
      <p class="muted small" id="rq-count" aria-live="polite"></p>
      <div class="rent-layout"><div><div class="rent-grid" id="rq-list"></div><div class="lst-more" id="rq-more"></div></div><aside class="rent-sum card" id="rq-sum"></aside></div>
      <section class="rent-info"><h2>Kiralarken bilmen gerekenler</h2><div class="rent-facts">${[['fuel', 'Yakıt', 'Aracı aldığın yakıt seviyesinde teslim edersin.'], ['pin', 'Kilometre', 'Günlük 300 km dahil. Aşım km başına ₺6.'], ['shield', 'Depozito', 'Kartına bloke konur, teslimden sonra 3–7 iş günü içinde kalkar.'], ['calendar', 'İptal', 'Alıştan 24 saat öncesine kadar ücretsiz iptal.'], ['user', 'Sürücü', 'En az 21 yaş ve 1 yıllık ehliyet. 25 yaş altına günlük ₺250 ek ücret.'], ['doc', 'Teslim', 'Alırken aracın etrafını videoya çek; hasarları tutanağa yazdır.']].map(([i, t, d]) => `<div><span class="svc-ico">${ic(i)}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div>
      <p class="tiny muted">Fiyatlar ve koşullar örnektir; kesin ücret ve sözleşme şartları kiralama şirketinin onayıyla belirlenir.</p></section>
      <h2 class="mt">Yakınındaki kiralama ofisleri</h2><div id="km"></div>`;
    const f = $('#rq'); T.provinceSelect(f.city, T.Auth.user()?.city || 'İstanbul');
    const days = () => { const v = formData(f); const ms = new Date(v.to + 'T' + v.tt) - new Date(v.from + 'T' + v.ft); return Math.max(1, Math.ceil(ms / 864e5 - 0.04)); };
    const disc = d => d >= 7 ? .15 : d >= 3 ? .07 : 0;
    const list = () => fleet.filter(x => (cls === 'all' || x.k === cls) && (!auto || x.c.gear !== 'Manuel'));
    const card = x => { const d = days(), dd = r50(x.day * (1 - disc(d))); return `<article class="rent-car ${pick === x ? 'on' : ''}"><div class="car-media" style="--tint:${T.tintOf(x.c)}">${T.img(x.c, 640, 'loading="lazy"')}<span class="badge dark rent-cls">${CLS[x.k]}</span></div><div class="rent-car-b"><b>${esc(T.carName(x.c))}</b><small class="muted">veya benzeri · ${esc(x.c.gear || '')} · ${esc(x.c.fuel)}</small><div class="rent-car-f"><span><span class="price">${tl(dd)}</span><small class="tiny"> /gün</small><small class="tiny muted" style="display:block">${d} gün: ${tl(dd * d)}</small></span><button type="button" class="btn ${pick === x ? 'btn-primary' : 'btn-outline'} btn-sm" data-pick="${esc(x.c.id)}" aria-pressed="${pick === x}">${pick === x ? 'Seçildi' : 'Seç'}</button></div></div></article>`; };
    const draw = () => { const l = list(); $('#rq-count').textContent = `${l.length} araç · ${days()} gün${disc(days()) ? ` · uzun kiralama indirimi %${Math.round(disc(days()) * 100)}` : ''}`; $('#rq-list').innerHTML = l.slice(0, shown).map(card).join('') || T.empty('car', 'Bu filtreye uygun araç yok', 'Sınıf ya da vites seçimini değiştir.');
      $('#rq-more').innerHTML = l.length > shown ? `<button type="button" class="btn btn-outline" id="rq-mbtn">Daha fazla göster (${l.length - shown})</button>` : '';
      $('#rq-mbtn') && ($('#rq-mbtn').onclick = () => { shown += 9; draw(); }); T.hydratePhotos?.(); summary(); };
    const calc = () => { const B = $('#rq-book'); const v = { ...formData(f), ...(B ? formData(B) : {}) }; const d = days(); const ex = EXTRAS.reduce((s, [k, , p]) => s + (v['x_' + k] ? p : 0), 0); const dd = r50(pick.day * (1 - disc(d))); const young = +v.age < 25 ? d * 250 : 0; const oneWay = v.ret === 'other' ? 1500 : 0; return { v, d, dd, ex, young, oneWay, total: dd * d + ex * d + young + oneWay }; };
    function summary() {
      const S = $('#rq-sum');
      if (!pick) { S.innerHTML = `<div class="rent-sum-empty">${ic('key')}<b>Araç seç</b><p class="small muted">Soldaki listeden bir araç seç; ek hizmetleri ve toplam ücreti burada göreceksin.</p></div>`; return; }
      const prev = S.querySelector('form') ? formData(S.querySelector('form')) : {};
      S.innerHTML = `<form id="rq-book" class="stack"><div class="rent-sum-car"><div class="car-media">${T.img(pick.c, 480)}</div><div><b>${esc(T.carName(pick.c))}</b><small class="muted">veya benzeri · ${CLS[pick.k]}</small></div></div>
        <div class="rent-ex">${EXTRAS.map(([k, n, p, d]) => `<label class="check"><input type="checkbox" name="x_${k}" value="1" ${prev['x_' + k] ? 'checked' : ''}><span><b>${n}</b> <small class="muted">+${tl(p)}/gün · ${d}</small></span></label>`).join('')}</div>
        <div class="form-grid">${T.field('age', 'Sürücü yaşı', { type: 'number', val: prev.age || 30, attrs: 'min="21" max="80"' })}${T.field('lic', 'Ehliyet (yıl)', { type: 'number', val: prev.lic || 5, attrs: 'min="1" max="60"' })}</div>
        ${T.couponField('kiralama', () => calc().total)}<div id="rq-total"></div><button class="btn btn-accent btn-lg">${ic('key')} Rezervasyonu tamamla</button><p class="tiny muted">Şimdi ödeme alınmaz. Ödeme ve depozito araç tesliminde alınır.</p></form>`;
      T.hydratePhotos?.();
      const B = $('#rq-book'); const tot = () => { const r = calc(); $('#rq-total').innerHTML = `<dl class="rent-lines"><dt>${r.d} gün × ${tl(r.dd)}</dt><dd>${tl(r.dd * r.d)}</dd>${r.ex ? `<dt>Ek hizmetler</dt><dd>${tl(r.ex * r.d)}</dd>` : ''}${r.young ? `<dt>Genç sürücü</dt><dd>${tl(r.young)}</dd>` : ''}${r.oneWay ? `<dt>Başka şehre teslim</dt><dd>${tl(r.oneWay)}</dd>` : ''}<dt class="tot">Toplam</dt><dd class="tot">${tl(r.total)}</dd><dt>Depozito (iade edilir)</dt><dd>${tl(pick.dep)}</dd></dl>`; };
      B.addEventListener('input', tot); B.addEventListener('change', tot); tot();
      B.onsubmit = async e => { e.preventDefault(); if (!T.validate(B)) return; const r = calc();
        if (r.v.to + r.v.tt <= r.v.from + r.v.ft) return T.toast('Teslim zamanı alıştan sonra olmalı.', { err: true });
        if (pick.k === 'premium' && +r.v.lic < 3) return T.toast('Premium araçlar için en az 3 yıllık ehliyet gerekir.', { err: true });
        if (!await T.requireAuth('Rezervasyon için giriş yapmalısın.')) return;
        const b = await T.book('kiralama', `${T.carName(pick.c)} kiralama`, `${r.v.city} · ${r.d} gün · ${fdate(r.v.from)} ${r.v.ft} – ${fdate(r.v.to)} ${r.v.tt}`, { date: r.v.from, time: r.v.ft, price: r.total, coupon: r.v.coupon });
        S.innerHTML = T.successBox('Rezervasyonun alındı', [['Rezervasyon no', String(b.id).slice(-6).toUpperCase()], ['Araç', T.carName(pick.c) + ' veya benzeri'], ['Alış', `${r.v.city} · ${fdate(r.v.from)} ${r.v.ft}`], ['Teslim', `${fdate(r.v.to)} ${r.v.tt}`], ['Ödenecek', tl(b.price)], ['Depozito', tl(pick.dep)]], `<a class="btn btn-light btn-sm" href="hesap.html#islemler">Rezervasyonlarım</a>`) + `<div class="rent-check"><b>Teslim alırken</b><ul>${['Aracın dört yanını ve iç kısmını videoya çek', 'Kilometre ve yakıt seviyesinin fotoğrafını çek', 'Var olan çizik ve hasarları tutanağa yazdır', 'Stepne, kriko, yangın tüpü ve ilk yardım çantasını kontrol et'].map(x => `<li>${ic('checkc')} ${x}</li>`).join('')}</ul></div>`; };
    }
    f.addEventListener('change', draw); f.addEventListener('input', debounce(draw, 200));
    $$('[data-cls]').forEach(b => b.onclick = () => { cls = b.dataset.cls; shown = 9; $$('[data-cls]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    $('#rq-auto').onchange = e => { auto = e.target.checked; shown = 9; draw(); };
    $('#rq-list').onclick = e => { const b = e.target.closest('[data-pick]'); if (!b) return; pick = fleet.find(x => x.c.id === b.dataset.pick); draw(); if (innerWidth < 981) $('#rq-sum').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    draw();
    T.poi($('#km'), { kinds: ['rental'], label: 'kiralama ofisi', color: '#1E6FB8', radius: 10000 });
  }

  /* ---------- Uzun dönem ---------- */
  function longTerm() {
    const pool = T.CARS.filter(c => !c.gen && c.year >= 2021).sort((a, b) => a.price - b.price);
    body.innerHTML = `<div class="rent-lt"><form id="lt" class="card pad-lg stack"><h2 style="margin:0">Aylık sabit ödemeyle araç kullan</h2><p class="muted">Bakım, sigorta, kasko ve vergiler aylık ücrete dahil. Sen yalnızca yakıtını alırsın.</p>
      <div class="field"><label for="lt-car">Araç</label><select id="lt-car" name="car">${pool.map(c => `<option value="${esc(c.id)}" ${c.id === (qs('car') || 'egea') ? 'selected' : ''}>${esc(T.carName(c))} · ${c.year}</option>`).join('')}</select></div>
      <fieldset class="field"><legend>Süre</legend><div class="seg">${[12, 24, 36, 48].map(m => `<label class="seg-opt"><input type="radio" name="term" value="${m}" ${m === 36 ? 'checked' : ''}><span>${m} ay</span></label>`).join('')}</div></fieldset>
      <fieldset class="field"><legend>Yıllık kilometre</legend><div class="seg">${[15000, 25000, 35000, 45000].map(k => `<label class="seg-opt"><input type="radio" name="km" value="${k}" ${k === 25000 ? 'checked' : ''}><span>${num(k)} km</span></label>`).join('')}</div></fieldset>
      ${T.field('who', 'Kim için', { opts: [['bireysel', 'Bireysel'], ['sirket', 'Şirket (fatura kesilir)']] })}
      <div id="lt-out"></div><button class="btn btn-accent btn-lg">${ic('doc')} Teklif iste</button><p class="tiny muted">Aylık ücret, araç fiyatı, süre ve kilometreye göre yapılmış bir tahmindir. Kesin teklif kiralama şirketinden gelir.</p></form>
      <aside class="card pad-lg"><div class="car-media" id="lt-ph"></div><h3 class="mt" id="lt-name"></h3><h4>Aylık ücrete dahil</h4><ul class="rent-incl">${['Periyodik bakım ve onarım', 'Kasko ve trafik sigortası', 'MTV ve muayene', 'Yaz ve kış lastiği', '7/24 yol yardımı', 'Arızada yedek araç'].map(x => `<li>${ic('checkc')} ${x}</li>`).join('')}</ul><p class="small muted">Şirketler için kiralama bedeli gider olarak yazılabilir. Çok araçlı kullanım için <a class="link" href="filo.html">filo yönetimine</a> bak.</p></aside></div>`;
    const f = $('#lt');
    const calc = () => { const v = formData(f); const c = T.car(v.car); const term = +v.term, km = +v.km;
      const res = Math.max(0.3, ({ 12: .8, 24: .68, 36: .58, 48: .5 })[term] - Math.max(0, (km - 15000) / 10000) * 0.03 * term / 12);
      const dep = c.price * (1 - res) / term, fin = c.price * (1 + res) / 2 * 0.028, svc = c.price * 0.0028 + 2500;
      const m = Math.round((dep + fin + svc) / 100) * 100; return { v, c, term, km, m, net: v.who === 'sirket' ? Math.round(m / 1.2 / 100) * 100 : null }; };
    const show = () => { const r = calc(); $('#lt-ph').innerHTML = T.img(r.c, 960); $('#lt-name').textContent = T.carName(r.c) + ' · ' + r.c.year; T.hydratePhotos?.();
      $('#lt-out').innerHTML = `<div class="result"><div class="row between"><span>Tahmini aylık ücret</span><span class="big" style="font-size:32px;margin:0">${tl(r.m)}</span></div><dl class="mt"><dt>${r.term} ay toplam</dt><dd>${tl(r.m * r.term)}</dd><dt>Toplam kilometre hakkı</dt><dd>${num(r.km * r.term / 12)} km</dd>${r.net ? `<dt>KDV hariç</dt><dd>${tl(r.net)} /ay</dd>` : ''}<dt>Aşım ücreti</dt><dd>km başına ${tl(4)}</dd></dl></div>`; };
    f.addEventListener('change', show); show();
    f.onsubmit = async e => { e.preventDefault(); const r = calc(); if (!await T.requireAuth('Teklif istemek için giriş yapmalısın.')) return;
      await T.book('kiralama', `Uzun dönem kiralama teklifi · ${T.carName(r.c)}`, `${r.term} ay · ${num(r.km)} km/yıl · ${r.v.who === 'sirket' ? 'Şirket' : 'Bireysel'} · tahmini ${tl(r.m)}/ay`, { status: 'beklemede' });
      T.toast('Teklif isteğin alındı. Kiralama şirketlerinden gelen teklifler Hesabım’da görünecek.', { href: 'hesap.html#islemler' }); };
  }

  /* ---------- Aracını kirala ---------- */
  function share() {
    const mine = T.Auth.user() ? (T.API.mine?.('garage') || []) : [];
    const head = `<div class="rent-share-hero card pad-lg"><div><h2 style="margin:0">Aracın park yerinde beklerken kazansın</h2><p class="muted">Kullanmadığın günlerde aracını doğrulanmış sürücülere kirala. Taşıtım rezervasyonu, ödemeyi ve sigortayı yönetir; sen anahtarı teslim edersin.</p></div><ol class="rent-steps">${['Garajındaki aracı seç, müsait günlerini belirle', 'Kimliği ve ehliyeti doğrulanmış sürücü rezervasyon yapar', 'Kiralama boyunca araç sigorta ile korunur', 'Kazancın teslimden sonra hesabına geçer'].map(x => `<li>${x}</li>`).join('')}</ol></div>`;
    const soon = T.note('Bu hizmet sigorta ortağıyla birlikte başlayacak. Şu an <b>ön başvuru</b> alıyoruz; başvuru ücretsizdir, sözleşme ya da ödeme içermez. Hizmet açıldığında sana haber veririz.');
    if (!T.Auth.user() || !mine.length) { body.innerHTML = head + soon + `<div class="card pad-lg mt">${T.empty('car', T.Auth.user() ? 'Garajında araç yok' : 'Önce giriş yap', T.Auth.user() ? 'Kiraya vermek istediğin aracı önce garajına ekle; bilgileri oradan alırız.' : 'Aracını kiraya vermek için giriş yapıp aracını garajına eklemelisin.', T.Auth.user() ? '<a class="btn btn-primary" href="garaj.html">Garajıma araç ekle</a>' : '<button type="button" class="btn btn-primary" id="sh-login">Giriş yap</button>')}</div>`;
      $('#sh-login') && ($('#sh-login').onclick = async () => { if (await T.requireAuth('Aracını kiraya vermek için giriş yap.')) share(); }); return; }
    body.innerHTML = head + soon + `<div class="rent-lt mt"><form id="sh" class="card pad-lg stack"><div class="field"><label for="sh-v">Araç</label><select id="sh-v" name="v">${mine.map(v => `<option value="${esc(v.id)}">${esc(vName(v))} · ${esc(v.brand)} ${esc(v.model)} ${v.year || ''}</option>`).join('')}</select></div>
      <fieldset class="field"><legend>Müsait günler</legend><div class="rent-days">${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((d, i) => `<label class="seg-opt"><input type="checkbox" name="d${i}" value="1" ${i >= 5 ? 'checked' : ''}><span>${d}</span></label>`).join('')}</div></fieldset>
      ${T.field('fill', 'Ayda ne kadarı dolar', { opts: [['0.4', 'Az (%40)'], ['0.6', 'Orta (%60)'], ['0.8', 'Yoğun (%80)']], val: '0.6', hint: 'Yeni ilanlarda doluluk genelde düşük başlar' })}
      ${T.field('hand', 'Teslim şekli', { opts: ['Elden teslim', 'Sürücü aracı benden alır, benim adresime bırakır'] })}
      <label class="check"><input type="checkbox" name="ok" required> <span>Aracımın kaskosu var ve kiralama süresince kullanmayacağım.</span></label>
      <button class="btn btn-accent btn-lg">${ic('check')} Ön başvuru yap</button></form><aside class="card pad-lg" id="sh-out"></aside></div>`;
    const f = $('#sh');
    const calc = () => { const v = formData(f); const car = mine.find(x => String(x.id) === v.v) || mine[0]; const est = T.estimate({ brand: car.brand, model: car.model, year: car.year || 2018, km: car.km || 80000, fuel: car.fuel, gear: car.gear });
      const day = Math.max(900, r50(est.mid * 0.001)); const dpw = [0, 1, 2, 3, 4, 5, 6].filter(i => v['d' + i]).length; const daysM = Math.round(dpw * 4.3 * +v.fill);
      const gross = day * daysM, fee = Math.round(gross * 0.2), net = gross - fee; const age = new Date().getFullYear() - (+car.year || 2018);
      return { car, est, day, dpw, daysM, gross, fee, net, okAge: age <= 10, okKm: (+car.km || 0) <= 200000 }; };
    const show = () => { const r = calc(); $('#sh-out').innerHTML = `<h3 style="margin-top:0">${esc(r.car.brand)} ${esc(r.car.model)} ${r.car.year || ''}</h3><p class="small muted">Tahmini değer ${tl(r.est.mid)} · önerilen günlük ücret ${tl(r.day)}</p>
      <div class="result"><div class="row between"><span>Tahmini aylık kazanç</span><span class="big" style="font-size:32px;margin:0">${tl(r.net)}</span></div><dl class="mt"><dt>Ayda kiralanan gün</dt><dd>${r.daysM} gün</dd><dt>Kira geliri</dt><dd>${tl(r.gross)}</dd><dt>Taşıtım ve sigorta payı (%20)</dt><dd>−${tl(r.fee)}</dd><dt>Yıllık</dt><dd>${tl(r.net * 12)}</dd></dl></div>
      <ul class="rent-incl mt">${[[r.okAge, 'Araç 10 yaşından genç'], [r.okKm, '200.000 km altında'], [true, 'Kasko beyanı (başvuruda onaylarsın)']].map(([ok, t]) => `<li class="${ok ? '' : 'no'}">${ic(ok ? 'checkc' : 'alert')} ${t}</li>`).join('')}</ul>
      ${r.okAge && r.okKm ? '' : T.note('Bu araç şu an kiralama koşullarını karşılamıyor; yine de ön başvuru yapabilirsin.', true)}<p class="tiny muted">Kazanç bir tahmindir; gelir vergisi yükümlülüğün olabilir. Kesin koşullar hizmet açıldığında sözleşmede yer alır.</p>`; };
    f.addEventListener('change', show); show();
    f.onsubmit = async e => { e.preventDefault(); if (!T.validate(f)) return; const r = calc(); if (!r.dpw) return T.toast('En az bir müsait gün seç.', { err: true });
      await T.book('kiralama', `Aracını kirala ön başvurusu · ${vName(r.car)}`, `Haftada ${r.dpw} gün · tahmini ${tl(r.net)}/ay`, { status: 'beklemede' });
      $('#sh-out').innerHTML = T.successBox('Ön başvurun alındı', [['Araç', `${r.car.brand} ${r.car.model}`], ['Müsaitlik', `Haftada ${r.dpw} gün`], ['Tahmini kazanç', tl(r.net) + ' /ay']], '<a class="btn btn-light btn-sm" href="hesap.html#islemler">Başvurularım</a>') + '<p class="small muted mt">Hizmet senin şehrinde açıldığında bildirim ve e-posta ile haber vereceğiz.</p>'; };
  }
  go(mode);
};

/* ========================== ABONELİK ========================== */
P.abonelik = () => {
  const cars = [['clio', 24900], ['toyota', 31900], ['togg', 36900], ['tesla', 44900], ['mercedes', 69900]];
  T.shell('abonelik', `<div class="grid g4">${[['umbrella', 'Kasko + trafik dahil'], ['wrench', 'Bakım ve lastik dahil'], ['doc', 'MTV ve muayene dahil'], ['repeat', 'Dönem sonunda değiştir']].map(([i, t]) => `<div class="card row"><span class="svc-ico">${ic(i)}</span><b class="small">${t}</b></div>`).join('')}</div>
    <div class="card pad-lg"><form id="af" class="stack"><div class="choice-grid">${cars.map(([id, p], i) => { const c = T.car(id); return `<label class="choice" style="padding:0;overflow:hidden"><input type="radio" name="car" value="${id}" ${i === 1 ? 'checked' : ''}><div class="car-media" style="aspect-ratio:16/9">${T.img(c, 640)}</div><div style="padding:12px"><b>${esc(T.carName(c))}</b><small>${esc(c.fuel)} · ${esc(c.gear)}</small><span class="price">${tl(p)}<small class="tiny"> /ay’dan</small></span></div></label>`; }).join('')}</div>
      <div class="form-grid three">${T.field('term', 'Süre', { opts: [[6, '6 ay'], [12, '12 ay'], [24, '24 ay'], [36, '36 ay']], val: 12 })}${T.field('km', 'Yıllık km paketi', { opts: [[10000, '10.000 km'], [15000, '15.000 km'], [20000, '20.000 km'], [30000, '30.000 km']], val: 15000 })}<div class="field"><label for="ac">Teslimat şehri</label><select id="ac" name="city"></select></div></div><div id="ao"></div><button class="btn btn-accent btn-lg">Abonelik başvurusu yap</button></form></div>`);
  const f = $('#af'); T.provinceSelect(f.city, 'İstanbul');
  const calc = () => { const v = formData(f); const base = cars.find(c => c[0] === v.car)[1]; const tf = { 6: 1.18, 12: 1, 24: .92, 36: .87 }[v.term]; const kf = { 10000: .95, 15000: 1, 20000: 1.07, 30000: 1.18 }[v.km]; const m = Math.round(base * tf * kf / 100) * 100; return { v, m, total: m * +v.term }; };
  const show = () => { const r = calc(); $('#ao').innerHTML = `<div class="result"><div class="row between"><span>Aylık abonelik ücreti</span><span class="big" style="font-size:30px;margin:0">${tl(r.m)}</span></div><dl class="mt"><dt>Toplam (${r.v.term} ay)</dt><dd>${tl(r.total)}</dd><dt>Aşım ücreti</dt><dd>${tl(6)} / km</dd><dt>Başlangıç</dt><dd>1 aylık depozito</dd></dl></div>`; };
  f.addEventListener('change', show); show();
  f.onsubmit = async e => { e.preventDefault(); if (!await T.requireAuth()) return; const r = calc(); const c = T.car(r.v.car); await T.book('abonelik', `${T.carName(c)} aboneliği`, `${r.v.term} ay · ${num(r.v.km)} km/yıl · ${r.v.city}`, { status: 'beklemede', price: r.m }); T.toast('Başvurun alındı; kimlik ve ehliyet doğrulaması için bilgilendirileceksin.', { href: 'hesap.html#islemler' }); };
};

/* ========================== ŞARJ ========================== */
P.sarj = () => {
  T.shell('sarj', `<div class="grid g2" style="align-items:start"><div class="card"><h3>Şarj maliyeti hesapla</h3><form id="cf" class="form-grid mt">${T.field('kwh', 'Batarya kapasitesi (kWh)', { type: 'number', val: qs('kwh') || 75, attrs: 'min="5" max="200"' })}${T.field('from', 'Mevcut doluluk (%)', { type: 'number', val: 20, attrs: 'min="0" max="100"' })}${T.field('to', 'Hedef (%)', { type: 'number', val: 80, attrs: 'min="1" max="100"' })}${T.field('price', 'kWh fiyatı (₺)', { type: 'number', val: qs('price') || 9.9, attrs: 'min="0" step="0.01"', hint: 'Operatörün güncel tarifesini gir' })}${T.field('power', 'İstasyon gücü (kW)', { opts: [[11, '11 kW AC'], [22, '22 kW AC'], [60, '60 kW DC'], [120, '120 kW DC'], [180, '180 kW DC']], val: 60 })}${T.field('cons', 'Tüketim (kWh/100 km)', { type: 'number', val: 17, attrs: 'min="8" max="40" step="0.1"' })}</form><div id="co" class="mt"></div></div>
    <div class="card"><h3>Filtre</h3><div class="seg mt" id="sf"><button aria-pressed="true" data-f="all">Tümü</button><button aria-pressed="false" data-f="dc">DC hızlı</button><button aria-pressed="false" data-f="ac">AC</button><button aria-pressed="false" data-f="free">Ücretsiz</button></div><p class="small mt">İstasyon soket ve güç bilgileri OpenStreetMap topluluğu tarafından girilir; eksik olabilir.</p></div></div><div id="sm"></div>`);
  const sock = t => { const s = []; if (t['socket:type2_combo'] || t['socket:ccs']) s.push('CCS2'); if (t['socket:chademo']) s.push('CHAdeMO'); if (t['socket:type2'] || t['socket:type2_cable']) s.push('Type 2'); if (t['socket:tesla_supercharger'] || /tesla/i.test(t.brand || t.operator || '')) s.push('Tesla'); return s; };
  const isDC = p => { const s = sock(p.tags); return s.includes('CCS2') || s.includes('CHAdeMO') || s.includes('Tesla') || /dc|hızlı|fast|supercharger|hpc/i.test(JSON.stringify(p.tags)); };
  let mode = 'all';
  const ctl = T.poi($('#sm'), { kinds: ['charging'], label: 'şarj istasyonu', color: '#0B6E4F', filter: p => mode === 'all' || (mode === 'dc' ? isDC(p) : mode === 'ac' ? !isDC(p) : p.tags.fee === 'no'),
    extra: p => `<br>${[p.tags.operator || p.tags.brand, ...sock(p.tags), p.tags.capacity && p.tags.capacity + ' soket', p.tags.fee === 'no' && 'Ücretsiz', isDC(p) ? 'DC' : 'AC'].filter(Boolean).map(x => `<span class="badge teal">${esc(x)}</span>`).join(' ')}` });
  $('#sf').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; mode = b.dataset.f; $$('#sf button').forEach(x => x.setAttribute('aria-pressed', x === b)); ctl.redraw(); };
  const f = $('#cf'); const calc = () => { const v = formData(f); const e = Math.max(0, (+v.to - +v.from) / 100 * +v.kwh); const eff = +v.power <= 22 ? 0.9 : 0.95; const kw = +v.power > 50 ? Math.min(+v.power, +v.kwh * 2) * 0.75 : +v.power; const mins = e / eff / kw * 60;
    $('#co').innerHTML = `<div class="result"><div class="row between"><span>${e.toFixed(1)} kWh şarj</span><span class="big" style="font-size:30px;margin:0">${tl(e / eff * +v.price)}</span></div><dl class="mt"><dt>Tahmini süre</dt><dd>${mins >= 60 ? Math.floor(mins / 60) + ' sa ' : ''}${Math.round(mins % 60)} dk</dd><dt>Kazanılan menzil</dt><dd>~${Math.round(e / +v.cons * 100)} km</dd><dt>100 km maliyeti</dt><dd>${tl(+v.cons * +v.price / eff, 2)}</dd></dl></div>`; };
  f.addEventListener('input', calc); calc();
};

/* ========================== OTOPARK ========================== */
P.otopark = () => {
  T.shell('otopark', `<div class="grid g2" style="align-items:start"><div class="card"><h3>Aracımı nereye park ettim?</h3><p class="small mt">Park ettiğin yeri kaydet; dönüşte tek dokunuşla yol tarifi al.</p><div id="pk" class="mt"></div></div>
    <div class="card"><h3>Ücret hesapla</h3><form id="pf" class="form-grid mt">${T.field('hours', 'Süre (saat)', { type: 'number', val: 3, attrs: 'min="0.5" max="72" step="0.5"' })}${T.field('first', 'İlk saat (₺)', { type: 'number', val: 80, attrs: 'min="0"' })}${T.field('next', 'Sonraki saatler (₺/sa)', { type: 'number', val: 40, attrs: 'min="0"' })}${T.field('day', 'Günlük tavan (₺)', { type: 'number', val: 350, attrs: 'min="0"', req: false })}</form><div id="po" class="mt"></div></div></div>
    <section class="izp card"><div class="izp-h"><div><h2>İzmir’de anlık boş yer</h2><p class="small muted">Sensörlü İzmir Büyükşehir otoparklarındaki boş yer sayısı, belediyenin açık verisinden canlı olarak gelir.</p></div><button type="button" class="btn btn-outline btn-sm" id="izp-r" hidden>Yenile</button></div><div id="izp" aria-live="polite"></div><p class="tiny muted">Veri: <a class="link" href="https://acikveri.bizizmir.com/tr/dataset/otopark-doluluk-ve-lokasyon-bilgileri" target="_blank" rel="noopener">İzmir Büyükşehir Belediyesi Açık Veri Portalı</a>, CC BY 4.0. Belediye sunucusu bazen yavaş yanıt verir.</p></section>
    <h2 class="mt">Yakınındaki otoparklar</h2><div id="pm"></div>`);
  const izBox = $('#izp'), izBtn = $('#izp-r');
  const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const izLoad = async (force = false) => {
    izBtn.hidden = true;
    let data = null, at = null;
    try { const c = JSON.parse(sessionStorage.getItem('tasitim:izpark') || 'null'); if (!force && c && Date.now() - c.at < 120000) { data = c.data; at = c.at; } } catch (e) {}
    if (!data) {
      izBox.innerHTML = `<div class="izp-load"><span class="spin" aria-hidden="true"></span> İzmir otopark verisi yükleniyor…</div>`;
      try { const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 35000);
        const r = await fetch('https://openapi.izmir.bel.tr/api/ibb/izum/otoparklar', { signal: ctl.signal }); clearTimeout(tm);
        if (!r.ok) throw new Error('HTTP ' + r.status); data = await r.json(); if (!Array.isArray(data)) throw new Error('beklenmeyen yanıt');
        at = Date.now(); try { sessionStorage.setItem('tasitim:izpark', JSON.stringify({ at, data })); } catch (e) {}
      } catch (e) { izBox.innerHTML = T.note('İzmir Büyükşehir’in otopark servisi şu an yanıt vermiyor. Birazdan yeniden dene.', true); izBtn.hidden = false; izBtn.textContent = 'Yeniden dene'; return; }
    }
    const day = DAYS[new Date().getDay()];
    const lots = data.filter(x => x && x.name && x.occupancy && x.occupancy.total).map(x => { const fr = +x.occupancy.total.free || 0, oc = +x.occupancy.total.occupied || 0, tot = fr + oc; return { x, fr, tot, pct: tot ? Math.round(oc / tot * 100) : 0 }; }).sort((a, b) => b.fr - a.fr);
    if (!lots.length) { izBox.innerHTML = T.note('Servis yanıt verdi ama şu an doluluk bilgisi olan otopark yok.'); izBtn.hidden = false; return; }
    const FIX = [[/Merekezi/g, 'Merkezi'], [/Sabanci/g, 'Sabancı'], [/Vasif Cinar/g, 'Vasıf Çınar']];
    const nm = s => FIX.reduce((a, [r, t]) => a.replace(r, t), String(s).replace(/^\d+\s+/, ''));
    izBox.innerHTML = `<div class="izp-grid">${lots.map(({ x, fr, tot, pct }) => { const open = x.status === 'Opened'; const low = fr <= Math.max(3, tot * 0.05); const hrs = x.nonstop ? '7/24 açık' : (x.openingHours && x.openingHours[day]) ? 'Bugün ' + x.openingHours[day] : '';
      return `<article class="izp-lot"><div class="izp-top"><b>${esc(nm(x.name))}</b><span class="badge ${!open ? '' : !fr ? 'red' : low ? 'amber' : 'green'}">${!open ? 'Kapalı' : !fr ? 'Dolu' : low ? 'Az yer' : 'Yer var'}</span></div>
        <div class="izp-num"><span>${fr}</span> boş yer <small class="muted">/ ${tot}</small></div><div class="izp-bar" role="img" aria-label="Doluluk yüzde ${pct}"><i style="width:${pct}%;background:${pct >= 90 ? 'var(--red)' : pct >= 70 ? '#D97706' : 'var(--green)'}"></i></div>
        <p class="tiny muted">${[x.type === 'OnStreet' ? 'Yol kenarı' : /katl[ıi]/i.test(x.name) ? 'Katlı otopark' : x.accessories && x.accessories.covered ? 'Kapalı otopark' : 'Otopark', hrs, x.isPaid === false ? 'Ücretsiz' : 'Ücretli', x.accessibility && x.accessibility.disabled ? 'Engelli park yeri var' : ''].filter(Boolean).map(esc).join(' · ')}</p>
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${+x.lat},${+x.lng}">${ic('pin')} Yol tarifi</a></article>`; }).join('')}</div>
      <p class="tiny muted">${new Date(at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} itibarıyla · ${lots.length} otopark</p>`;
    izBtn.hidden = false; izBtn.textContent = 'Yenile';
  };
  izBtn.onclick = () => izLoad(true);
  izLoad();
  const drawPk = () => { const p = T.Store.get('parked'); $('#pk').innerHTML = p ? `<div class="note">${ic('pin')}<span><b>${esc(p.label)}</b><br>${ago(p.at)} kaydedildi${p.note ? ' · ' + esc(p.note) : ''}</span></div><div class="row mt"><a class="btn btn-primary" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}&travelmode=walking">${ic('pin')} Araca yürü</a><button class="btn btn-outline" id="unp">Aracımı aldım</button></div>`
      : `<form id="pfm" class="row" style="align-items:end"><div class="field" style="flex:1"><label>Not (kat, sıra…)</label><input class="input" name="note" placeholder="Örn. B2 kat, 34 numara"></div><button class="btn btn-accent" style="height:48px">${ic('locate')} Konumu kaydet</button></form>`;
    $('#unp') && ($('#unp').onclick = () => { T.Store.set('parked', null); drawPk(); });
    $('#pfm') && ($('#pfm').onsubmit = async e => { e.preventDefault(); try { const [la, lo] = await T.ext.locate(); let label = `${la.toFixed(5)}, ${lo.toFixed(5)}`; try { label = (await T.ext.reverse(la, lo)).label; } catch {} T.Store.set('parked', { lat: la, lon: lo, label, note: e.target.note.value, at: new Date().toISOString() }); T.toast('Park yeri kaydedildi'); drawPk(); } catch (err) { T.toast(err.message, { err: true }); } }); };
  drawPk();
  const f = $('#pf'); const calc = () => { const v = formData(f); const h = Math.ceil(+v.hours); const days = Math.floor(h / 24), rest = h % 24; const one = r => r <= 0 ? 0 : +v.first + Math.max(0, r - 1) * +v.next; const cap = x => v.day ? Math.min(x, +v.day) : x; const tot = days * (v.day ? +v.day : one(24)) + cap(one(rest));
    $('#po').innerHTML = `<div class="result"><div class="row between"><span>${v.hours} saat</span><span class="big" style="font-size:30px;margin:0">${tl(tot)}</span></div><p class="small">Otoparkın ilan ettiği tarifeyi gir; İSPARK, ABB Park ve AVM tarifeleri farklıdır.</p></div>`; };
  f.addEventListener('input', calc); calc();
  T.poi($('#pm'), { kinds: ['parking'], label: 'otopark', color: '#1E6FB8', radius: 2500, filter: p => p.tags.access !== 'private',
    extra: p => `<br>${[p.tags.parking === 'multi-storey' ? 'Katlı' : p.tags.parking === 'underground' ? 'Kapalı' : p.tags.parking === 'surface' ? 'Açık' : '', p.tags.capacity && p.tags.capacity + ' araç', p.tags.fee === 'no' ? 'Ücretsiz' : p.tags.fee === 'yes' ? 'Ücretli' : '', p.tags.operator].filter(Boolean).map(x => `<span class="badge blue">${esc(x)}</span>`).join(' ')}` });
};

/* ========================== YAKIT ========================== */
P.yakit = () => {
  const cities = Object.keys(T.CITIES);
  T.shell('yakit', `<div class="grid g2" style="align-items:start"><div class="card pad-lg"><h3>Yolculuk maliyeti</h3><form id="tf" class="stack mt"><div class="form-grid">${T.field('from', 'Nereden', { opts: cities, val: T.Auth.user()?.city || 'İstanbul' })}${T.field('to', 'Nereye', { opts: cities, val: 'Ankara' })}
      ${T.field('cons', 'Tüketim (L/100 km)', { type: 'number', val: 6.5, attrs: 'min="1" max="40" step="0.1"', hint: '<span id="epa-h">Aşağıdan resmî değeri çekebilirsin</span>' })}${T.field('price', 'Yakıt fiyatı (₺/L)', { type: 'number', val: T.Store.get('fuelPrice') || '', attrs: 'min="1" step="0.01" placeholder="Pompa fiyatı"', hint: 'Güncel pompa fiyatını gir (EPDK/istasyon)' })}
      ${T.field('people', 'Kişi sayısı', { type: 'number', val: 1, attrs: 'min="1" max="9"' })}${T.field('round', 'Yön', { opts: [['1', 'Tek yön'], ['2', 'Gidiş-dönüş']] })}</div><button class="btn btn-accent btn-lg">${ic('route')} Mesafe ve maliyeti hesapla</button></form><div id="to" class="mt"></div></div>
    <div class="card pad-lg"><h3>Resmî tüketim değeri</h3><p class="small mt">ABD Çevre Koruma Ajansı (EPA) FuelEconomy.gov ölçümleri · WLTP’den farklı olabilir.</p><form id="ef" class="stack mt"><div class="form-grid three">${T.field('make', 'Marka', { val: myVehicles()[0]?.brand || 'Toyota', attrs: 'list="dl-eb"' })}${T.field('model', 'Model', { val: myVehicles()[0]?.model || 'Corolla' })}${T.field('year', 'Yıl', { opts: YEARS.filter(y => y <= new Date().getFullYear()), val: myVehicles()[0]?.year || 2023 })}</div><button class="btn btn-outline">${ic('search')} Sorgula</button></form><div id="eo" class="mt"></div><datalist id="dl-eb">${T.BRANDS.map(b => `<option>${b}</option>`).join('')}</datalist></div></div>
    <h2>Yakınındaki akaryakıt istasyonları</h2><div id="fm"></div>`);
  const tf = $('#tf');
  tf.onsubmit = async e => { e.preventDefault(); if (!T.validate(tf)) return; const v = formData(tf); T.Store.set('fuelPrice', v.price); if (v.from === v.to) return T.toast('Farklı iki şehir seç', { err: true });
    $('#to').innerHTML = '<p class="muted">OSRM ile rota hesaplanıyor…</p>';
    let r; try { r = await T.ext.route(T.CITIES[v.from], T.CITIES[v.to]); } catch { const [a, b] = [T.CITIES[v.from], T.CITIES[v.to]]; r = { km: T.ext.dist(a[0], a[1], b[0], b[1]) * 1.25, min: null, approx: true }; }
    const km = r.km * +v.round, L = km * +v.cons / 100, cost = L * +v.price;
    $('#to').innerHTML = `<div class="result"><div class="row between"><span>${esc(v.from)} → ${esc(v.to)}${v.round === '2' ? ' → ' + esc(v.from) : ''}</span><span class="big" style="font-size:30px;margin:0">${tl(cost)}</span></div><dl class="mt"><dt>Mesafe</dt><dd>${num(Math.round(km))} km${r.approx ? ' (yaklaşık)' : ''}</dd>${r.min ? `<dt>Sürüş süresi</dt><dd>${Math.floor(r.min * +v.round / 60)} sa ${Math.round(r.min * +v.round % 60)} dk</dd>` : ''}<dt>Yakıt</dt><dd>${L.toFixed(1).replace('.', ',')} L</dd><dt>Kişi başı</dt><dd>${tl(cost / +v.people)}</dd></dl><p class="small mt">Mesafe: ${r.approx ? 'kuş uçuşu × 1,25 tahmini' : 'OSRM / OpenStreetMap yol ağı'} · Otoyol ve köprü ücretleri dahil değildir.</p></div>`; };
  $('#ef').onsubmit = async e => { e.preventDefault(); const v = formData(e.target); const o = $('#eo'); o.innerHTML = '<p class="muted">EPA veritabanı sorgulanıyor…</p>';
    try { const r = await T.ext.fuelEconomy(v.make, v.model, v.year); if (!r.options.length) { o.innerHTML = `<p class="muted">${esc(v.year)} ${esc(v.make)} ${esc(v.model)} EPA veritabanında yok (ABD’de satılmayan modeller bulunmaz).${r.models.length ? ` Bu markanın kayıtlı modelleri: ${r.models.slice(0, 12).map(esc).join(', ')}` : ''}</p>`; return; }
      o.innerHTML = `<div class="field"><label>Versiyon (${esc(r.model)})</label><select class="input" id="eopt">${r.options.map(x => `<option value="${x.id}">${esc(x.text)}</option>`).join('')}</select></div><div id="ev" class="mt"></div>`;
      const show = async () => { const d = await T.ext.fuelVehicle($('#eopt').value); const f1 = x => x ? x.toFixed(1).replace('.', ',') : '—';
        $('#ev').innerHTML = `<div class="specs" style="grid-template-columns:repeat(3,1fr)">${d.kwh100 && !d.combined ? `<div><span>Tüketim</span><b>${f1(d.kwh100)} kWh/100 km</b></div><div><span>Menzil</span><b>${num(Math.round(d.range || 0))} km</b></div>` : `<div><span>Karma</span><b>${f1(d.combined)} L/100 km</b></div><div><span>Şehir içi</span><b>${f1(d.city)} L/100 km</b></div><div><span>Şehir dışı</span><b>${f1(d.highway)} L/100 km</b></div>`}<div><span>CO₂</span><b>${d.co2 ? Math.round(d.co2) + ' g/km' : '—'}</b></div><div style="grid-column:span 2"><span>Motor</span><b>${esc(d.engine || d.fuel)}</b></div></div>${d.combined ? `<button class="btn btn-sm btn-outline mt" id="use">Bu değeri yolculuk hesabında kullan</button>` : ''}`;
        $('#use') && ($('#use').onclick = () => { tf.cons.value = d.combined.toFixed(1); $('#epa-h').textContent = 'EPA: ' + d.text; T.toast('Tüketim değeri aktarıldı'); }); };
      $('#eopt').onchange = show; show();
    } catch { o.innerHTML = '<p class="muted">FuelEconomy.gov servisine ulaşılamadı.</p>'; } };
  T.poi($('#fm'), { kinds: ['fuel'], label: 'akaryakıt istasyonu', color: '#B7791F', radius: 4000, extra: p => `<br>${[p.tags.brand || p.tags.operator, p.tags['fuel:lpg'] === 'yes' && 'LPG', p.tags['fuel:diesel'] === 'yes' && 'Dizel', p.tags.shop && 'Market', p.tags['opening_hours'] === '24/7' && '7/24'].filter(Boolean).map(x => `<span class="badge amber">${esc(x)}</span>`).join(' ')}` });
};

/* ========================== TAŞITIM PRO (galeri) ========================== */
P.pro = () => {
  T.shell('pro', `<div class="kpis" id="pk"></div><div class="card"><div class="card-head"><h3>Stok</h3><div class="row"><button class="btn btn-sm btn-outline" id="csv">${ic('download')} CSV</button><button class="btn btn-sm btn-primary" id="add">${ic('plus')} Araç ekle</button></div></div><div id="pt"></div></div>`);
  const draw = () => { const s = T.API.mine('stock'); const live = s.filter(x => x.status === 'Satışta'), sold = s.filter(x => x.status === 'Satıldı');
    const margin = sold.reduce((a, x) => a + (+x.price - +x.cost), 0); const age = live.length ? live.reduce((a, x) => a + (Date.now() - new Date(x.createdAt)) / 864e5, 0) / live.length : 0;
    $('#pk').innerHTML = [['Satıştaki araç', live.length], ['Stok değeri', tl(live.reduce((a, x) => a + +x.price, 0))], ['Gerçekleşen kâr', tl(margin)], ['Ort. stok günü', Math.round(age) + ' gün']].map(([a, b]) => `<div class="kpi"><span>${a}</span><b>${b}</b></div>`).join('');
    $('#pt').innerHTML = s.length ? `<div class="table-wrap"><table><thead><tr><th>Araç</th><th>Yıl</th><th class="num">Km</th><th class="num">Maliyet</th><th class="num">Satış fiyatı</th><th class="num">Marj</th><th>Durum</th><th></th></tr></thead><tbody>${s.map(x => `<tr><td><b>${esc(x.brand)} ${esc(x.model)}</b><br><small class="tiny">${esc(x.plate || '')}</small></td><td>${x.year}</td><td class="num">${num(x.km)}</td><td class="num">${tl(x.cost)}</td><td class="num">${tl(x.price)}</td><td class="num" style="color:${x.price - x.cost >= 0 ? 'var(--green)' : 'var(--red)'}">%${((x.price - x.cost) / x.cost * 100).toFixed(1)}</td><td><select class="input" data-st="${x.id}" style="height:34px;width:auto">${['Satışta', 'Opsiyonlu', 'Satıldı', 'Hazırlıkta'].map(o => `<option ${o === x.status ? 'selected' : ''}>${o}</option>`).join('')}</select></td><td class="row" style="flex-wrap:nowrap">${x.listingId ? `<a class="btn btn-sm btn-outline" href="arac.html?id=${x.listingId}">İlan</a>` : `<button class="btn btn-sm btn-outline" data-pub="${x.id}">Yayınla</button>`}<button class="btn btn-sm btn-ghost" data-del="${x.id}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : T.empty('store', 'Stok boş', 'Galerindeki araçları ekle; maliyet, marj ve stok süresini takip et, tek tıkla Taşıtım’da yayınla.');
    $$('[data-st]').forEach(s => s.onchange = () => { T.Store.update('stock', s.dataset.st, { status: s.value }); const x = T.Store.find('stock', s.dataset.st); if (x.listingId) T.Store.update('listings', x.listingId, { status: s.value === 'Satıldı' ? 'pasif' : 'yayında' }); draw(); });
    $$('[data-del]').forEach(b => b.onclick = async () => { if (await T.confirm('Stoktan sil', 'Araç stoktan silinecek.', 'Sil', true)) { T.Store.remove('stock', b.dataset.del); draw(); } });
    $$('[data-pub]').forEach(b => b.onclick = async () => { const x = T.Store.find('stock', b.dataset.pub); const u = T.Auth.user(); const l = await T.API.create('listings', { brand: x.brand, model: x.model, trim: x.trim, year: +x.year, km: +x.km, fuel: x.fuel, gear: x.gear, body: x.body, city: x.city, price: +x.price, seller: 'Galeri', sellerName: u.name, status: 'yayında', tramer: 0, painted: [], changed: [], features: [] }); T.Store.update('stock', x.id, { listingId: l.id }); T.toast('İlan yayınlandı', { href: T.carHref(l) }); draw(); });
    $('#csv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿Marka;Model;Yıl;Km;Maliyet;Fiyat;Durum\n' + s.map(x => [x.brand, x.model, x.year, x.km, x.cost, x.price, x.status].join(';')).join('\n')], { type: 'text/csv' })); a.download = 'stok.csv'; a.click(); };
  };
  $('#add').onclick = async () => { if (!await T.requireAuth('Pro paneli hesabına bağlıdır.')) return; const d = T.modal('Stoğa araç ekle', `<form class="stack"><div class="form-grid three">${T.field('brand', 'Marka', { attrs: 'list="dl-pb"' })}${T.field('model', 'Model')}${T.field('trim', 'Paket', { req: false })}${T.field('year', 'Yıl', { opts: YEARS })}${T.field('km', 'Km', { type: 'number', attrs: 'min="0"' })}${T.field('fuel', 'Yakıt', { opts: ['Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG & Benzin'] })}${T.field('gear', 'Vites', { opts: ['Otomatik', 'Manuel'] })}${T.field('body', 'Kasa', { opts: ['Sedan', 'Hatchback', 'SUV', 'Station Wagon', 'Coupe'] })}${T.field('city', 'Şehir', { opts: Object.keys(T.CITIES) })}${T.field('plate', 'Plaka', { req: false })}${T.field('cost', 'Alış maliyeti (₺)', { type: 'number', attrs: 'min="0"' })}${T.field('price', 'Satış fiyatı (₺)', { type: 'number', attrs: 'min="0"' })}</div><button class="btn btn-primary">Ekle</button></form><datalist id="dl-pb">${T.BRANDS.map(b => `<option>${b}</option>`).join('')}</datalist>`, { wide: true });
    d.querySelector('form').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; const v = formData(e.target); await T.API.create('stock', { ...v, cost: +v.cost, price: +v.price, km: +v.km, status: 'Satışta' }); d.close(); draw(); }; };
  draw();
};

/* ========================== FİLO ========================== */
P.filo = () => {
  T.shell('filo', `<div class="kpis" id="fk"></div><div class="card"><div class="card-head"><h3>Filo araçları</h3><button class="btn btn-sm btn-primary" id="add">${ic('plus')} Araç ekle</button></div><div id="ft"></div></div>`);
  const draw = () => { const l = T.API.mine('fleet'); const due = l.filter(x => [x.muayene, x.sigorta, x.bakim].some(d => d && daysTo(d) <= 30));
    $('#fk').innerHTML = [['Toplam araç', l.length], ['Aktif sürücü', new Set(l.map(x => x.driver).filter(Boolean)).size], ['30 gün içinde işlem', due.length], ['Aylık tahmini yakıt', tl(l.reduce((a, x) => a + (+x.monthlyKm || 0) * (+x.cons || 7) / 100 * (+x.fuelPrice || 0), 0))]].map(([a, b]) => `<div class="kpi"><span>${a}</span><b>${b}</b></div>`).join('');
    $('#ft').innerHTML = l.length ? `<div class="table-wrap"><table><thead><tr><th>Plaka</th><th>Araç</th><th>Sürücü</th><th class="num">Km</th><th>Muayene</th><th>Sigorta</th><th>Bakım</th><th></th></tr></thead><tbody>${l.map(x => `<tr><td><b>${esc(x.plate)}</b></td><td>${esc(x.brand)} ${esc(x.model)}</td><td>${esc(x.driver || '—')}</td><td class="num">${num(x.km)}</td><td>${dueBadge(x.muayene)}</td><td>${dueBadge(x.sigorta)}</td><td>${dueBadge(x.bakim)}</td><td class="row" style="flex-wrap:nowrap"><button class="btn btn-sm btn-outline" data-km="${x.id}">Km</button><button class="btn btn-sm btn-ghost" data-del="${x.id}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : T.empty('layers', 'Filo boş', 'Şirket araçlarını ekle; sürücü, kilometre ve tarihleri tek tabloda izle.');
    $$('[data-del]').forEach(b => b.onclick = async () => { if (await T.confirm('Aracı çıkar', 'Araç filodan çıkarılacak.', 'Çıkar', true)) { T.Store.remove('fleet', b.dataset.del); draw(); } });
    $$('[data-km]').forEach(b => b.onclick = () => { const x = T.Store.find('fleet', b.dataset.km); const d = T.modal('Kilometre', `<form class="stack">${T.field('km', 'Güncel km', { type: 'number', val: x.km, attrs: `min="${x.km}"` })}<button class="btn btn-primary">Kaydet</button></form>`); d.querySelector('form').onsubmit = e => { e.preventDefault(); T.Store.update('fleet', x.id, { km: +e.target.km.value }); d.close(); draw(); }; });
  };
  $('#add').onclick = async () => { if (!await T.requireAuth()) return; const d = T.modal('Filoya araç ekle', `<form class="stack"><div class="form-grid three">${T.field('plate', 'Plaka', { attrs: 'style="text-transform:uppercase"' })}${T.field('brand', 'Marka')}${T.field('model', 'Model')}${T.field('driver', 'Sürücü', { req: false })}${T.field('km', 'Km', { type: 'number', attrs: 'min="0"' })}${T.field('monthlyKm', 'Aylık km', { type: 'number', val: 2500, attrs: 'min="0"' })}${T.field('cons', 'Tüketim L/100', { type: 'number', val: 6.5, attrs: 'step="0.1"' })}${T.field('fuelPrice', 'Yakıt ₺/L', { type: 'number', req: false, attrs: 'step="0.01"' })}${T.field('muayene', 'Muayene', { type: 'date', req: false })}${T.field('sigorta', 'Sigorta', { type: 'date', req: false })}${T.field('bakim', 'Bakım', { type: 'date', req: false })}</div><button class="btn btn-primary">Ekle</button></form>`, { wide: true });
    d.querySelector('form').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; const v = formData(e.target); v.plate = plateFmt(v.plate); if (!plateOk(v.plate)) return T.toast('Plaka formatı geçersiz', { err: true }); await T.API.create('fleet', { ...v, km: +v.km }); d.close(); draw(); }; };
  draw();
};

/* ========================== TOPLULUK ========================== */
P.topluluk = () => {
  if (!T.Store.get('communitySeeded')) { [['Hoş geldin! Topluluk kuralları', 'Genel', 'Saygılı ol, kişisel veri paylaşma, ilan ve reklam için Hızlı Satış’ı kullan. Sorularını marka-model ve yılıyla birlikte yazarsan daha hızlı cevap alırsın.'], ['Kış lastiğine ne zaman geçmeli?', 'Bakım', 'Hava sıcaklığı sürekli 7 °C’nin altına düştüğünde kış lastiği daha iyi tutunur. Siz hangi markaları tercih ediyorsunuz?'], ['Elektrikli araçla uzun yol deneyimleri', 'Elektrikli', 'İstanbul–Ankara arasında hangi şarj noktalarında mola veriyorsunuz? Şarj sayfasındaki haritadan bakarak rota planlamak işe yarıyor.']].forEach(([t, c, b]) => T.Store.add('posts', { title: t, cat: c, body: b, author: 'Taşıtım Ekibi', likes: [], comments: [], official: true })); T.Store.set('communitySeeded', 1); }
  const cats = ['Genel', 'Alım-satım', 'Bakım', 'Elektrikli', 'Modifiye', 'Sigorta & kredi'];
  T.shell('topluluk', `<div class="card"><form id="nf" class="stack"><div class="form-grid">${T.field('title', 'Başlık', { attrs: 'minlength="5" maxlength="120" placeholder="Sorunu veya konunu kısaca yaz"' })}${T.field('cat', 'Kategori', { opts: cats })}</div>${T.field('body', 'İçerik', { type: 'textarea', attrs: 'minlength="10" maxlength="3000"' })}<button class="btn btn-primary">Paylaş</button></form></div>
    <div class="row between"><div class="seg" id="tc"><button aria-pressed="true" data-c="">Tümü</button>${cats.map(c => `<button aria-pressed="false" data-c="${c}">${c}</button>`).join('')}</div>${T.field('sort', '<span class="sr-only">Sırala</span>', { opts: [['new', 'En yeni'], ['top', 'En beğenilen']], req: false })}</div><div id="pl" class="stack"></div>`);
  let cat = '';
  const draw = () => { const u = T.Auth.user(); const s = $('[name=sort]').value; let l = T.Store.list('posts').filter(p => !cat || p.cat === cat); if (s === 'top') l = l.sort((a, b) => b.likes.length - a.likes.length);
    $('#pl').innerHTML = l.length ? l.map(p => `<article class="card post"><div class="row between"><div class="row"><span class="avatar" style="width:32px;height:32px;font-size:12px">${esc(p.author[0])}</span><div><b class="small">${esc(p.author)}</b>${p.official ? ' <span class="badge blue">Resmî</span>' : ''}<br><small class="tiny">${ago(p.createdAt)} · ${esc(p.cat)}</small></div></div>${u && p.owner === u.email ? `<button class="btn btn-sm btn-ghost" data-dp="${p.id}">${ic('trash')}</button>` : ''}</div><h3 class="mt">${esc(p.title)}</h3><p class="mt" style="white-space:pre-line;color:var(--ink);opacity:.85">${esc(p.body)}</p>
      <div class="actions"><button data-like="${p.id}" aria-pressed="${!!(u && p.likes.includes(u.email))}">${ic('heart')} ${p.likes.length}</button><button data-cm="${p.id}">${ic('msg')} ${p.comments.length} yorum</button></div>
      <div class="comments" ${p.comments.length ? '' : 'hidden'} id="c-${p.id}">${p.comments.map(c => `<p><b>${esc(c.author)}</b> ${esc(c.text)} <small class="tiny">${ago(c.at)}</small></p>`).join('')}<form class="row mt" data-cf="${p.id}"><input class="input" name="t" aria-label="Yorum yaz" placeholder="Yorum yaz…" required minlength="2" maxlength="500" style="flex:1;height:40px"><button class="btn btn-sm btn-primary">Gönder</button></form></div></article>`).join('') : T.empty('users', 'Bu kategoride paylaşım yok', 'İlk konuyu sen aç.');
  };
  $('#pl').onclick = async e => { const b = e.target.closest('[data-like],[data-cm],[data-dp]'); if (!b) return;
    if (b.dataset.cm) { $('#c-' + b.dataset.cm).hidden = false; $('#c-' + b.dataset.cm + ' input').focus(); return; }
    if (!await T.requireAuth()) return; const u = T.Auth.user();
    if (b.dataset.like) { const p = T.Store.find('posts', b.dataset.like); T.Store.update('posts', p.id, { likes: p.likes.includes(u.email) ? p.likes.filter(x => x !== u.email) : [...p.likes, u.email] }); }
    if (b.dataset.dp && await T.confirm('Gönderiyi sil', 'Gönderin silinecek.', 'Sil', true)) T.Store.remove('posts', b.dataset.dp);
    draw(); };
  $('#pl').addEventListener('submit', async e => { const f = e.target.closest('[data-cf]'); if (!f) return; e.preventDefault(); if (!await T.requireAuth()) return; const p = T.Store.find('posts', f.dataset.cf); T.Store.update('posts', p.id, { comments: [...p.comments, { author: T.Auth.user().name, text: f.t.value.trim(), at: new Date().toISOString() }] }); draw(); });
  $('#nf').onsubmit = async e => { e.preventDefault(); if (!T.validate(e.target)) return; if (!await T.requireAuth('Paylaşım için giriş yapmalısın.')) return; const v = formData(e.target); await T.API.create('posts', { ...v, author: T.Auth.user().name, likes: [], comments: [] }); T.addPoints(20, 'Topluluk paylaşımı'); e.target.reset(); T.toast('Paylaşıldı · +20 puan'); draw(); };
  $('#tc').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; $$('#tc button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
  $('[name=sort]').onchange = draw; draw();
};

/* ========================== REHBER & HABERLER ========================== */
P.haberler = () => {
  const id = qs('yazi'); const a = id && T.ARTICLES.find(x => x.id === id);
  const saved = () => T.Store.get('readlist', []);
  if (a) {
    T.shell('haberler', `<article class="article"><span class="badge">${esc(a.cat)}</span> <small class="tiny">${a.min} dk okuma</small><h1 style="font-size:clamp(28px,3.4vw,44px);margin:14px 0 18px">${esc(a.title)}</h1><div class="car-media" style="border-radius:var(--radius-lg);margin-bottom:26px;position:relative">${T.img(T.car(a.car), 1600)}</div>
      ${a.body.map(([t, x]) => t === 'h' ? `<h3>${esc(x)}</h3>` : t === 'ul' ? `<ul>${x.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p>${esc(x)}</p>`).join('')}
      <div class="row mt-lg"><button class="btn btn-outline" id="sv">${ic('heart')} ${saved().includes(a.id) ? 'Listemden çıkar' : 'Okuma listeme ekle'}</button><button class="btn btn-ghost" id="sh">${ic('share')} Paylaş</button><a class="btn btn-ghost" href="haberler.html">${ic('left')} Tüm rehberler</a></div></article>`, { title: a.title, sub: a.summary, keepTitle: true });
    document.title = a.title + ' | Taşıtım Rehber';
    $('#sv').onclick = () => { const s = saved(); T.Store.set('readlist', s.includes(a.id) ? s.filter(x => x !== a.id) : [...s, a.id]); $('#sv').innerHTML = ic('heart') + (saved().includes(a.id) ? ' Listemden çıkar' : ' Okuma listeme ekle'); T.toast(saved().includes(a.id) ? 'Okuma listene eklendi' : 'Listeden çıkarıldı'); };
    $('#sh').onclick = async () => { try { navigator.share ? await navigator.share({ title: a.title, url: location.href }) : (await navigator.clipboard.writeText(location.href), T.toast('Bağlantı kopyalandı')); } catch {} };
    return;
  }
  const cats = [...new Set(T.ARTICLES.map(x => x.cat))];
  T.shell('haberler', `<div class="row between"><div class="seg" id="hc"><button aria-pressed="true" data-c="">Tümü</button>${cats.map(c => `<button aria-pressed="false" data-c="${c}">${c}</button>`).join('')}<button aria-pressed="false" data-c="__s">${ic('heart')} Okuma listem</button></div></div><div class="grid g3" id="hl"></div>`);
  const draw = c => { const l = T.ARTICLES.filter(x => !c || (c === '__s' ? saved().includes(x.id) : x.cat === c)); $('#hl').innerHTML = l.length ? l.map(x => `<a class="car" href="?yazi=${x.id}"><div class="car-media">${T.img(T.car(x.car), 960, 'loading="lazy"')}<div class="car-badges"><span class="badge dark">${esc(x.cat)}</span></div></div><div class="car-body"><h3>${esc(x.title)}</h3><p class="small">${esc(x.summary)}</p><small class="tiny">${x.min} dk okuma${saved().includes(x.id) ? ' · ♥ listende' : ''}</small></div></a>`).join('') : `<div style="grid-column:1/-1">${T.empty('heart', 'Okuma listen boş', 'Rehberleri okurken “Okuma listeme ekle”ye dokun.')}</div>`; };
  $('#hc').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; $$('#hc button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.c); }; draw('');
};
})();
