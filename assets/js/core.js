/* Taşıtım — ortak arayüz: başlık, menüler, arama, bildirimler, hesap, modal, toast */
'use strict';
window.T = window.T || {};

/* ---------- yardımcılar ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${T.ICONS[k] || T.ICONS.spark}</svg>`;
const tl = (n, d = 0) => '₺' + Number(n || 0).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
const num = n => Number(n || 0).toLocaleString('tr-TR');
const fdate = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => d ? new Date(d).toLocaleDateString('tr-TR', o) : '—';
const ago = d => { const s = (Date.now() - new Date(d)) / 1000; if (s < 60) return 'az önce'; if (s < 3600) return Math.floor(s / 60) + ' dk önce'; if (s < 86400) return Math.floor(s / 3600) + ' sa önce'; return Math.floor(s / 86400) + ' gün önce'; };
const qs = k => new URLSearchParams(location.search).get(k);
const debounce = (f, ms = 250) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const todayISO = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const formData = f => Object.fromEntries(new FormData(f));
Object.assign(T, { $, $$, esc, ic, tl, num, fdate, ago, qs, debounce, todayISO, formData });

T.page = document.body.dataset.page || 'index';
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
/* Gerçek fotoğraflar: <img data-photo="ilanId"> veya <img data-pq="Marka Model"> — Wikipedia/Commons'tan çözümlenir */
T.titlesFor = c => c.wiki || [`${c.brand} ${c.model}`, `${c.brand} ${String(c.model).split(' ')[0]}`];
T.cropStyle = c => c.crop ? `style="object-position:${c.crop};transform:scale(${c.zoom || 1});transform-origin:${c.crop}"` : '';
T.img = (c, w = 960, attrs = '') => c.photo ? `<img src="${esc(c.photo)}" alt="${esc(T.carName(c))}" ${attrs}>` : `<img src="${esc(c.imageCredit?.src || BLANK)}" data-photo="${esc(c.id)}" data-w="${w}" alt="${esc(T.carName(c))}" ${/style=/.test(attrs) ? '' : T.cropStyle(c)} ${attrs}>`;
T.imgQ = (q, w = 960, attrs = '') => `<img src="${BLANK}" data-pq="${esc(q)}" data-w="${w}" alt="${esc(q)}" ${attrs}>`;
T.resolvePhoto = (c, w = 1920) => c.imageCredit ? Promise.resolve(c.imageCredit) : c.photo ? Promise.resolve({ src: c.photo, own: true }) : c.file ? T.ext.commonsInfo([c.file], w).then(r => r[0] || null) : T.ext.photo(c.wiki ? c.id : 'm:' + (c.brand + ' ' + c.model).toLocaleLowerCase('tr'), T.titlesFor(c), w);
T.cutSVG = (c, src, title = '') => {
  const k = T.CUT[c.id]; const [x0, y0, x1, y1] = k.box; const w = x1 - x0, h = y1 - y0;
  const px = w * .05, pt = h * .12, pb = h * .1; const u = 'c' + Math.random().toString(36).slice(2, 8);
  return `<svg class="cut cut-in" viewBox="${(x0 - px).toFixed(0)} ${(y0 - pt).toFixed(0)} ${(w + 2 * px).toFixed(0)} ${(h + pt + pb).toFixed(0)}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(T.carName(c))}">${title ? `<title>${esc(title)}</title>` : ''}<defs><clipPath id="${u}"><path d="${k.d}"/></clipPath><filter id="f${u}" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="${(w * .012).toFixed(1)}"/></filter></defs><ellipse cx="${(x0 + x1) / 2}" cy="${y1 - h * .025}" rx="${(w * .46).toFixed(0)}" ry="${(h * .05).toFixed(0)}" fill="#0E1120" opacity=".42" filter="url(#f${u})"/><image href="${esc(src)}" x="0" y="0" width="${k.W}" height="${k.H}" clip-path="url(#${u})" preserveAspectRatio="none"/></svg>`;
};
/* Erişilebilirlik: .field içindeki etiketi ilk form öğesine bağla */
T.linkLabels = (root = document) => { root.querySelectorAll('.field > label:not([for])').forEach(l => { const f = l.parentElement.querySelector('input:not([type=checkbox]):not([type=radio]),select,textarea'); if (!f || f.closest('label') === l) return; if (!f.id) f.id = 'f' + Math.random().toString(36).slice(2, 8); l.htmlFor = f.id; }); };
/* ---------- Türk plakası: fotoğraftaki plakanın üstüne perspektifle oturtulur ---------- */
T.plateHTML = (no, { frame = false, band = 0 } = {}) => `<div class="trp${frame ? ' trp-frame' : ''}" style="--band:${band}"><div class="trp-in"><span class="trp-tr" aria-hidden="true">TR</span><span class="trp-no">${esc(no)}</span></div></div>`;
T.homography = (w, h, q) => {
  // (0,0),(w,0),(w,h),(0,h) -> q[0..3]; CSS matrix3d döndürür
  const src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], B = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v); }
  for (let c = 0; c < 8; c++) { let m = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; [B[c], B[m]] = [B[m], B[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c]; } }
  const [a, b, c, d, e, f, g, hh] = B.map((x, i) => x / A[i][i]);
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
};
T.placePlate = (img, c) => {
  const host = img.parentElement; if (!host || !c.plate) return;
  let ov = host.querySelector(':scope > .trp-ov');
  if (!ov) { ov = document.createElement('div'); ov.className = 'trp-ov'; ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = T.plateHTML(c.plate.no, c.plate); host.appendChild(ov); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; }
  const show = img.dataset.plateSrc && img.currentSrc.split('?')[0] === img.dataset.plateSrc.split('?')[0] && img.naturalWidth;
  ov.hidden = !show; if (!show) return;
  const cs = getComputedStyle(img), iw = img.naturalWidth, ih = img.naturalHeight, cw = img.clientWidth, ch = img.clientHeight;
  const fit = cs.objectFit, s = fit === 'contain' ? Math.min(cw / iw, ch / ih) : fit === 'fill' ? null : Math.max(cw / iw, ch / ih);
  const rw = s ? iw * s : cw, rh = s ? ih * s : ch;
  const pos = cs.objectPosition.split(' ').map((v, i) => v.endsWith('%') ? parseFloat(v) / 100 * ((i ? ch - rh : cw - rw)) : parseFloat(v) || 0);
  const ox = img.offsetLeft + pos[0], oy = img.offsetTop + pos[1];
  const q = c.plate.q.map(([fx, fy]) => [ox + fx * rw, oy + fy * rh]);
  const el = ov.firstElementChild, W = 520, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const asp = (d(q[0], q[3]) + d(q[1], q[2])) / Math.max(1, d(q[0], q[1]) + d(q[3], q[2]));
  const H = c.plate.frame ? Math.max(118, Math.round(W * asp)) : Math.round(110 / (1 - (c.plate.band || 0)));
  el.style.width = W + 'px'; el.style.height = H + 'px';
  if (c.plate.frame) el.firstElementChild.style.top = Math.round((H - 110) / 2) + 'px';
  el.style.transform = T.homography(W, H, q);
  const span = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); ov.style.setProperty('--px', span);
};
T._plateRO = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(es => es.forEach(e => { const c = T.car(e.target.dataset.photo); if (c) T.placePlate(e.target, c); })) : null;
T.useCutouts = false; // V16: gerçek fotoğraflar arka planlarıyla kullanılır
T.hydratePhotos = () => {
  $$('img[data-photo]:not([data-h]),img[data-pq]:not([data-h]),[data-photo-bg]:not([data-h])').forEach(async el => {
    el.dataset.h = 1;
    let c = el.dataset.photo ? T.car(el.dataset.photo) : null;
    const bg = el.dataset.photoBg; if (bg) c = T.car(bg) || { brand: bg, model: '', wiki: [bg] };
    if (!c && el.dataset.pq) { const q = el.dataset.pq; const [brand, ...m] = q.includes('|') ? q.split('|') : q.split(' '); c = { brand: brand.trim(), model: m.join(' ').trim() }; }
    if (!c) return;
    try {
      const p = await T.resolvePhoto(c, +(el.dataset.w || 1920));
      if (!p) { el.closest('.car-media,.gallery')?.classList.add('no-photo'); return; }
      if (bg) { const im = new Image(); im.onload = () => { el.style.backgroundImage = `url("${p.src}")`; el.classList.add('ok'); }; im.src = p.src; }
      else if (T.useCutouts && c.id && T.CUT && T.CUT[c.id] && !c.photo) {
        el.dispatchEvent(new CustomEvent('photo', { detail: p }));
        const s = document.createElement('div'); s.className = 'studio'; if (c.tint) s.style.setProperty('--tint', c.tint);
        s.innerHTML = T.cutSVG(c, p.src, p.author ? `Fotoğraf: ${p.author} · ${p.license}` : '');
        if (el.parentElement && c.tint) el.parentElement.style.setProperty('--tint', c.tint);
        el.replaceWith(s); return;
      }
      else {
        if (c.plate && !c.catalogDemo && el.tagName === 'IMG') { el.dataset.plateSrc = p.src; el.addEventListener('load', () => T.placePlate(el, c)); T._plateRO?.observe(el); }
        el.onload = () => { el.classList.add('ok'); el.closest('.car-media,.gallery')?.classList.remove('no-photo'); };
        el.onerror = () => { if (el.dataset.failed) return; el.dataset.failed = '1'; el.closest('.car-media,.gallery')?.classList.add('no-photo'); el.src = BLANK; };
        if (el.getAttribute('src') !== p.src) el.src = p.src;
        if (el.complete && el.naturalWidth > 1) el.classList.add('ok');
      }
      el.dispatchEvent(new CustomEvent('photo', { detail: p }));
    } catch { el.closest('.car-media,.gallery')?.classList.add('no-photo'); }
  });
};
new MutationObserver(debounce(() => { T.ext && T.hydratePhotos(); T.linkLabels(); }, 30)).observe(document.documentElement, { childList: true, subtree: true });
T.allCars = () => [...T.Store.list('listings').filter(l => l.status !== 'pasif').map(l => ({ ...l, user: true })), ...T.CARS];
T._cidx = null; T.car = id => { if (!T._cidx || T._cidx.n !== T.CARS.length) { T._cidx = new Map(T.CARS.map(c => [c.id, c])); T._cidx.n = T.CARS.length; } return T._cidx.get(id) || T.allCars().find(c => c.id === id); };
T.uniqueModels = list => { const s = new Set(); return list.filter(c => { const k = c.base || c.id; if (s.has(k)) return false; s.add(k); return true; }); };
T.carName = c => `${c.brand} ${c.model}`;
T.carHref = c => !c.gen && T.CARS.some(x => x.id === c.id) ? `arac-${c.id}.html` : `arac.html?id=${encodeURIComponent(c.id)}`;
T.carPh = () => `<div class="placeholder-car">${ic('car')}</div>`;

/* ---------- toast ---------- */
T.toast = (msg, { err = false, href = '', action = '' } = {}) => {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : '');
  t.innerHTML = ic(err ? 'alert' : 'checkc') + `<span>${esc(msg)}</span>` + (href ? `<a href="${esc(href)}">${esc(action || 'Görüntüle')}</a>` : '');
  box.append(t); setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, 4200);
};

/* ---------- modal ---------- */
T.modal = (title, html, { wide = false, cls = '' } = {}) => {
  const d = document.createElement('dialog'); d.className = 'modal ' + (wide ? 'wide ' : '') + cls;
  d.innerHTML = (title ? `<div class="modal-head"><h3>${title}</h3><button class="icon-btn" data-x aria-label="Kapat">${ic('x')}</button></div>` : '') + `<div class="modal-body">${html}</div>`;
  document.body.append(d); d.showModal();
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); });
  d.addEventListener('close', () => d.remove());
  return d;
};
T.confirm = (title, text, yes = 'Onayla', danger = false) => new Promise(res => {
  const d = T.modal(title, `<p>${esc(text)}</p><div class="form-actions" style="justify-content:flex-end"><button class="btn btn-outline" data-no>Vazgeç</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-yes>${esc(yes)}</button></div>`);
  d.querySelector('[data-yes]').onclick = () => { res(true); d.close(); };
  d.querySelector('[data-no]').onclick = () => d.close();
  d.addEventListener('close', () => res(false));
});

/* ---------- auth ---------- */
T.requireAuth = (why = 'Bu işlem için giriş yapmalısın.') => new Promise(res => { if (T.Auth.user()) return res(true); T.authModal('login', why, () => res(true), () => res(false)); });
T.authModal = (mode = 'login', why = '', onOk, onCancel) => {
  let done = false;
  const d = T.modal(mode === 'login' ? 'Giriş yap' : 'Hesap oluştur', '');
  const draw = () => {
    d.querySelector('.modal-head h3').textContent = mode === 'login' ? 'Giriş yap' : 'Hesap oluştur';
    d.querySelector('.modal-body').innerHTML = `${why ? `<div class="note">${ic('info')}<span>${esc(why)}</span></div>` : ''}
    <form class="stack" novalidate>
      ${mode === 'register' ? `<div class="field"><label for="a-name">Ad Soyad</label><input id="a-name" name="name" required autocomplete="name" minlength="3"></div>` : ''}
      <div class="field"><label for="a-email">E-posta</label><input id="a-email" name="email" type="email" required autocomplete="email"></div>
      ${mode === 'register' ? `<div class="field"><label for="a-phone">Telefon <small>(isteğe bağlı)</small></label><input id="a-phone" name="phone" type="tel" autocomplete="tel" placeholder="05xx xxx xx xx"></div>` : ''}
      <div class="field"><label for="a-pass">Şifre</label><input id="a-pass" name="password" type="password" required minlength="6" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}"><small>${mode === 'register' ? 'En az 6 karakter' : ''}</small></div>
      ${mode === 'register' ? `<label class="check"><input type="checkbox" name="kvkk" required> <span><a class="link" href="yasal.html#gizlilik" target="_blank">Aydınlatma metnini</a> okudum, kabul ediyorum.</span></label>` : ''}
      <p class="small" data-err style="color:var(--red)" role="alert"></p>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${mode === 'login' ? 'Giriş yap' : 'Hesabımı oluştur'}</button>
      <p class="small" style="text-align:center">${mode === 'login' ? 'Hesabın yok mu? <button type="button" class="link" data-sw>Hemen oluştur</button>' : 'Zaten üye misin? <button type="button" class="link" data-sw>Giriş yap</button>'}</p>
      <p class="tiny" style="text-align:center">Hesap bilgilerin bu cihazda saklanır; şifren özetlenerek (SHA-256) tutulur.</p>
    </form>`;
    const f = d.querySelector('form');
    f.querySelector('[data-sw]').onclick = () => { mode = mode === 'login' ? 'register' : 'login'; draw(); };
    f.onsubmit = async e => {
      e.preventDefault(); if (!T.validate(f)) return;
      const v = formData(f);
      try { mode === 'login' ? await T.Auth.login(v.email, v.password) : await T.Auth.register(v); done = true; d.close(); T.toast('Hoş geldin ' + T.Auth.user().name.split(' ')[0] + '!'); T.renderHeader(); onOk && onOk(); }
      catch (err) { f.querySelector('[data-err]').textContent = err.message; }
    };
    setTimeout(() => f.querySelector('input')?.focus(), 30);
  };
  draw();
  d.addEventListener('close', () => { if (!done && onCancel) onCancel(); });
};

/* ---------- form doğrulama ---------- */
T.validate = f => {
  let ok = true;
  $$('input,select,textarea', f).forEach(el => {
    const fld = el.closest('.field'); const v = el.checkValidity();
    if (fld) fld.classList.toggle('invalid', !v);
    if (!v && ok) { ok = false; el.focus(); T.toast(el.validationMessage || 'Lütfen alanları kontrol et.', { err: true }); }
  });
  return ok;
};

/* ---------- favoriler & karşılaştırma ---------- */
T.favs = () => T.Store.get('favs', []);
T.toggleFav = id => { const f = T.favs(); const on = !f.includes(id); T.Store.set('favs', on ? [...f, id] : f.filter(x => x !== id)); T.toast(on ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', on ? { href: 'hesap.html#favoriler', action: 'Favorilerim' } : {}); return on; };
T.cmp = () => T.Store.get('compare', []);
T.toggleCmp = id => { let c = T.cmp(); if (c.includes(id)) c = c.filter(x => x !== id); else { if (c.length >= 3) { T.toast('En fazla 3 araç karşılaştırabilirsin.', { err: true }); return false; } c = [...c, id]; } T.Store.set('compare', c); return c.includes(id); };

T.tintOf = c => { const P = ['#DCE3FF', '#FFE2D6', '#D6F2E4', '#FFEFC2', '#E8DEFF', '#D4ECFF', '#FFDDE6']; let h = 0; for (const ch of String(c.id || c.model || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return P[h % P.length]; };
T.carCard = c => `<article class="car">
  <div class="car-media v25-media" style="--tint:${T.tintOf(c)}"><a class="car-photo-link" href="${T.carHref(c)}" aria-label="${esc(T.carName(c))} detaylarını incele">${T.img(c, 960, 'loading="lazy" decoding="async"')}</a><span class="loc">${ic('pin')}${esc(c.imageCredit?.city || c.city)}</span>
    <div class="car-badges">${c.damage ? `<span class="badge dmg-badge">${esc(c.damage.label)}</span>` : T.priceStats && (T.priceStats(c) || {}).ratio <= -0.08 ? '<span class="badge deal-badge">İyi fiyat</span>' : c.user ? '<span class="badge dark">Yeni ilan</span>' : c.select ? '<span class="badge dark">Taşıtım Select</span>' : ''}</div>
  </div>
  <button class="fav-btn" data-fav="${esc(c.id)}" aria-pressed="${T.favs().includes(c.id)}" aria-label="${esc(T.carName(c))} favorilere ekle">${ic('heart')}</button>
  <div class="car-body">
    <h3><a href="${T.carHref(c)}">${esc(c.brand)} <span class="lt">${esc(c.model)}</span></a></h3>
    <p class="small car-trim">${esc(c.trim || '')}</p>
    <div class="car-meta"><span>${c.year}</span><span>${num(c.km)} km</span><span>${esc(c.fuel)}</span></div>
    ${c.damage ? `<p class="dmg-note">${c.damage.runs ? 'Yürür' : 'Yürümez'}${c.damage.cleanPrice ? ` · hasarsız benzerinden %${Math.round((1 - c.price / c.damage.cleanPrice) * 100)} ucuz` : ''}</p>` : ''}
    <div class="car-foot"><span><span class="price">${tl(c.price)}</span><small class="tiny" style="display:block" title="%40 peşinat, 24 ay, aylık %3,49">Aylık ${tl(Math.round(c.price * .6 * .0349 / (1 - 1.0349 ** -24) / 100) * 100)}’den</small></span><label class="cmp"><input type="checkbox" data-cmp="${esc(c.id)}" ${T.cmp().includes(c.id) ? 'checked' : ''}> Karşılaştır</label></div>
  </div></article>`;

document.addEventListener('click', e => {
  const f = e.target.closest('[data-fav]'); if (f) { e.preventDefault(); const on = T.toggleFav(f.dataset.fav); $$(`[data-fav="${CSS.escape(f.dataset.fav)}"]`).forEach(b => b.setAttribute('aria-pressed', on)); }
});
document.addEventListener('change', e => {
  const c = e.target.closest('[data-cmp]'); if (c) { const on = T.toggleCmp(c.dataset.cmp); c.checked = on; T.renderCmpBar(); }
});
T.renderCmpBar = () => {
  $('.cmp-bar')?.remove(); const ids = T.cmp(); if (!ids.length || T.page === 'karsilastir') return;
  const cars = ids.map(T.car).filter(Boolean);
  const b = document.createElement('div'); b.className = 'cmp-bar';
  b.innerHTML = `<div class="thumbs-mini">${cars.map(c => T.img(c, 320)).join('')}</div><b class="small">${cars.length} araç seçildi</b><a class="btn btn-primary btn-sm" href="karsilastir.html">Karşılaştır</a><button class="icon-btn" aria-label="Seçimi temizle">${ic('x')}</button>`;
  b.querySelector('button').onclick = () => { T.Store.set('compare', []); $$('[data-cmp]').forEach(x => x.checked = false); T.renderCmpBar(); };
  document.body.append(b);
};

/* ---------- başlık ---------- */
const NAV = [['araclar.html', 'Araç Al'], ['arac-sat.html', 'Araç Sat'], ['servis.html', 'Servis'], ['cuzdan.html', 'Kampanyalar'], ['garaj.html', 'Garajım']];
const NAV2 = [
  ['Araç al', [['araclar', 'Satılık araçlar'], ['sifir', 'Sıfır araç fiyatları'], ['hasarli', 'Hasarlı araçlar'], ['select', 'Taşıtım Select'], ['acik-artirma', 'Açık artırma'], ['akilli-oneriler', 'Sana uygun araçlar'], ['karsilastir', 'Karşılaştır', 'scale']]],
  ['Araç sat', [['arac-sat', 'İlan ver'], ['degerleme', 'Değerleme'], ['arac-gecmisi', 'Araç geçmişi'], ['ekspertiz', 'Ekspertiz']]],
  ['Garajım', [['garaj', 'Dijital Garaj'], ['cuzdan', 'Cüzdan ve kuponlar'], ['yakit', 'Yakıt ve rota'], ['yikama', 'Yıkama']]],
  ['Finans', [['finansman', 'Taşıt kredisi'], ['sigorta', 'Sigorta ve kasko'], ['abonelik', 'Araç aboneliği']]],
  ['Bakım', [['servis', 'Servis randevusu'], ['yedek-parca', 'Yedek parça'], ['yol-yardim', 'Yol yardım']]],
  ['Yolda', [['sarj', 'Şarj istasyonları'], ['otopark', 'Otopark'], ['kiralama', 'Araç kiralama']]],
  ['Topluluk', [['topluluk', 'Topluluk'], ['haberler', 'Rehberler']]]
];
T.renderHeader = () => {
  const u = T.Auth.user();
  const unread = T.Store.list('notifs').filter(n => !n.read).length;
  const cur = location.pathname.split('/').pop() || 'index.html';
  const biz = ['filo.html', 'pro.html'].includes(cur);
  const h = $('#site-header') || document.createElement('header');
  h.id = 'site-header'; h.className = 'site-header';
  const svcIc = k => T.SERVICES.find(s => s[0] === k);
  h.innerHTML = `<div class="wrap nav">
    <a class="brand" href="index.html" aria-label="Taşıtım ana sayfa"><img class="mark" src="assets/img/icon-192.png" alt=""><img class="word word-dark" src="assets/img/wordmark.png" alt="Taşıtım"><img class="word word-light" src="assets/img/wordmark-light.png" alt=""></a>
    <nav class="nseg hide-sm" aria-label="Kullanıcı türü"><a href="index.html" ${biz ? '' : 'aria-current="page"'}>Bireysel</a><a href="filo.html" ${biz ? 'aria-current="page"' : ''}>Kurumsal</a></nav>
    <div class="nav-actions">
      <a class="nav-link hide-sm hide-md" href="cuzdan.html">Kampanyalar</a>
      <a class="nav-link hide-sm hide-md" href="sss.html">Yardım</a>
      <button class="icon-btn" data-palette aria-label="Ara">${ic('search')}</button>
      <div class="rel"><button class="icon-btn" data-notifs aria-label="Bildirimler${unread ? ` (${unread} okunmamış)` : ''}">${ic('bell')}${unread ? `<span class="dot-badge">${unread > 9 ? '9+' : unread}</span>` : ''}</button></div>
      <button class="icon-btn hide-sm" data-theme-toggle aria-label="Tema değiştir">${ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
      ${u ? `<div class="rel"><button class="icon-btn" data-account aria-label="Hesabım"><span class="avatar">${esc(u.name.split(' ').map(x => x[0]).slice(0, 2).join('').toLocaleUpperCase('tr'))}</span></button></div><a class="btn btn-accent hide-sm" href="arac-sat.html">İlan ver</a>` : `<button class="btn btn-outline hide-sm" data-login>Giriş yap</button><button class="btn btn-accent hide-sm" data-register>Hesap aç</button>`}
      <button class="icon-btn menu-toggle" data-drawer aria-label="Menüyü aç">${ic('menu')}</button>
    </div></div>
    <div class="subnav"><nav class="wrap" aria-label="Ana menü">${NAV2.map(([t, items], i) => { const on = items.some(([k]) => cur === k + '.html'); return `<div class="dd"><button aria-expanded="false" data-dd="${i}" ${on ? 'aria-current="true"' : ''}>${t}${ic('down')}</button><div class="dd-menu" hidden>${items.map(([k, n]) => { const s = svcIc(k); return `<a href="${k}.html" ${cur === k + '.html' ? 'aria-current="page"' : ''}><span class="dd-ic">${ic(s ? s[3] : 'grid')}</span><span><b>${n}</b>${s ? `<small>${s[2]}</small>` : ''}</span></a>`; }).join('')}</div></div>`; }).join('')}
      <button class="dd-all" data-mega aria-expanded="false">Tüm hizmetler</button></nav></div>`;
  if (!h.isConnected) document.body.prepend(h);
  $$('[data-dd]', h).forEach(b => {
    const m = b.nextElementSibling;
    const set = v => { $$('.dd-menu', h).forEach(x => { if (x !== m) { x.hidden = true; x.previousElementSibling.setAttribute('aria-expanded', 'false'); } }); m.hidden = !v; b.setAttribute('aria-expanded', v); };
    b.onclick = e => { e.stopPropagation(); set(m.hidden); };
    b.parentElement.onmouseenter = () => matchMedia('(hover:hover)').matches && set(true);
    b.parentElement.onmouseleave = () => matchMedia('(hover:hover)').matches && set(false);
  });
  if (!T._ddDoc) { T._ddDoc = 1; document.addEventListener('click', e => { if (!e.target.closest('.dd')) $$('.dd-menu').forEach(x => { x.hidden = true; x.previousElementSibling.setAttribute('aria-expanded', 'false'); }); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.dd-menu').forEach(x => { x.hidden = true; x.previousElementSibling.setAttribute('aria-expanded', 'false'); }); }); }
  let tb = $('#tabbar-m'); if (!tb) { tb = document.createElement('nav'); tb.id = 'tabbar-m'; tb.className = 'tabbar-m'; tb.setAttribute('aria-label', 'Alt menü'); document.body.append(tb); }
  tb.innerHTML = [['index.html', 'car', 'Keşfet'], ['araclar.html', 'search', 'Araçlar'], ['garaj.html', 'garage', 'Garajım'], ['#hizmetler', 'grid', 'Hizmetler'], ['hesap.html', 'user', 'Hesap']].map(([href, i, t]) => `<a href="${href}" ${href === '#hizmetler' ? 'data-drawer' : ''} ${cur === href ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></a>`).join('');
};

T.closePopovers = () => { $$('.popover').forEach(p => p.remove()); $('#mega')?.remove(); $$('.dd-menu').forEach(x => x.hidden = true); $$('[data-mega]').forEach(b => b.setAttribute('aria-expanded', 'false')); };
const mega = btn => {
  if ($('#mega')) return T.closePopovers();
  T.closePopovers();
  const m = document.createElement('div'); m.id = 'mega'; m.className = 'mega';
  m.innerHTML = `<div class="wrap mega-grid">${T.GROUPS.map(([g, n]) => `<div><h4>${n}</h4>${T.SERVICES.filter(s => s[5] === g).map(s => `<a href="${s[0]}.html"><span class="svc-ico" style="--c:${s[4]}">${ic(s[3])}</span><span><b>${s[1]}</b><small>${s[2]}</small></span></a>`).join('')}</div>`).join('')}</div>`;
  $('#site-header').append(m); btn.setAttribute('aria-expanded', 'true');
};
const popover = (anchor, html) => { T.closePopovers(); const p = document.createElement('div'); p.className = 'popover'; p.innerHTML = html; anchor.parentElement.append(p); return p; };
const notifPanel = btn => {
  const list = T.Store.list('notifs').slice(0, 30);
  const p = popover(btn, `<div class="popover-head"><b>Bildirimler</b>${list.length ? '<button class="link small" data-readall>Tümünü okundu say</button>' : ''}</div>
    <div class="popover-list">${list.length ? list.map(n => `<a href="${esc(n.href || '#')}" data-n="${n.id}" class="${n.read ? '' : 'unread'}"><span class="svc-ico" style="--c:#1E6FB8">${ic('bell')}</span><span><b>${esc(n.title)}</b><small>${esc(n.body)}</small><br><small class="tiny">${ago(n.createdAt)}</small></span></a>`).join('') : `<div class="empty" style="border:0">${ic('bell')}<b>Bildirim yok</b>Randevu, teklif ve garaj hatırlatmaların burada görünür.</div>`}</div>`);
  p.querySelector('[data-readall]')?.addEventListener('click', () => { T.Store.set('notifs', T.Store.list('notifs').map(n => ({ ...n, read: true }))); T.closePopovers(); T.renderHeader(); });
  $$('[data-n]', p).forEach(a => a.addEventListener('click', () => T.Store.update('notifs', a.dataset.n, { read: true })));
};
const accountMenu = btn => {
  const u = T.Auth.user();
  const p = popover(btn, `<div class="popover-head"><span><b>${esc(u.name)}</b><br><small class="muted">${esc(u.email)}</small></span></div>
   <div class="menu">${[['hesap.html', 'user', 'Hesabım'], ['hesap.html#ilanlar', 'tag', 'İlanlarım'], ['hesap.html#islemler', 'calendar', 'Randevu & işlemler'], ['hesap.html#favoriler', 'heart', 'Favorilerim'], ['hesap.html#mesajlar', 'msg', 'Mesajlar'], ['garaj.html', 'garage', 'Dijital Garaj']].map(([h, i, t]) => `<a href="${h}">${ic(i)} ${t}</a>`).join('')}<button data-logout>${ic('logout')} Çıkış yap</button></div>`);
  p.querySelector('[data-logout]').onclick = () => { T.Auth.logout(); T.closePopovers(); T.renderHeader(); T.toast('Çıkış yapıldı'); if (T.page === 'hesap') location.reload(); };
};
const drawer = () => {
  const u = T.Auth.user();
  const bd = document.createElement('div'); bd.className = 'drawer-backdrop';
  const d = document.createElement('aside'); d.className = 'drawer'; d.setAttribute('aria-label', 'Menü');
  d.innerHTML = `<div class="drawer-head"><a class="brand" href="index.html"><img class="mark" src="assets/img/icon-192.png" alt=""><img class="word word-dark" src="assets/img/wordmark.png" alt="Taşıtım" style="height:22px"><img class="word word-light" src="assets/img/wordmark-light.png" alt="" style="height:22px"></a><button class="icon-btn" data-close aria-label="Kapat">${ic('x')}</button></div>
    <div class="row">${u ? `<a class="btn btn-outline btn-sm" href="hesap.html">${ic('user')} ${esc(u.name.split(' ')[0])}</a>` : '<button class="btn btn-outline btn-sm" data-login>Giriş yap</button>'}<a class="btn btn-primary btn-sm" href="arac-sat.html">${ic('plus')} İlan ver</a><button class="btn btn-ghost btn-sm" data-theme-toggle>${ic('moon')} Tema</button></div>
    ${T.GROUPS.map(([g, n]) => `<h4>${n}</h4>${T.SERVICES.filter(s => s[5] === g).map(s => `<a class="d-link" href="${s[0]}.html"><span class="svc-ico" style="--c:${s[4]}">${ic(s[3])}</span>${s[1]}</a>`).join('')}`).join('')}
    <h4>Taşıtım</h4>${[['hakkimizda.html', 'Hakkımızda'], ['sss.html', 'Sıkça Sorulan Sorular'], ['iletisim.html', 'İletişim']].map(([h, t]) => `<a class="d-link" href="${h}">${t}</a>`).join('')}`;
  const close = () => { bd.remove(); d.remove(); document.body.style.overflow = ''; };
  bd.onclick = close; d.querySelector('[data-close]').onclick = close;
  document.body.append(bd, d); document.body.style.overflow = 'hidden'; d.querySelector('[data-close]').focus();
  d.addEventListener('keydown', e => e.key === 'Escape' && close());
};

/* ---------- komut paleti (arama) ---------- */
T.palette = (initial = '') => {
  const d = T.modal('', `<div class="palette-input">${ic('search')}<input type="search" placeholder="Araç, hizmet veya rehber ara…" aria-label="Ara" value="${esc(initial)}"><span class="kbd">Esc</span></div><div class="palette-list" role="listbox"></div>`, { cls: 'palette' });
  const inp = d.querySelector('input'), list = d.querySelector('.palette-list'); let sel = 0;
  const norm = s => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
  const run = () => {
    const q = norm(inp.value.trim()); const m = s => !q || q.split(/\s+/).every(w => norm(s).includes(w));
    const svc = T.SERVICES.filter(s => m(s[1] + ' ' + s[2] + ' ' + s[6])).slice(0, q ? 8 : 6);
    const cars = T.uniqueModels(T.allCars().filter(c => m(`${c.brand} ${c.model} ${c.trim} ${c.city} ${c.fuel} ${c.year}`))).slice(0, 6);
    const arts = T.ARTICLES.filter(a => m(a.title + ' ' + a.cat + ' ' + a.summary)).slice(0, 4);
    const pages = [['hesap.html', 'Hesabım'], ['karsilastir.html', 'Araç karşılaştırma'], ['sss.html', 'Sıkça sorulan sorular'], ['iletisim.html', 'İletişim'], ['hakkimizda.html', 'Hakkımızda'], ['yasal.html', 'Gizlilik ve kullanım koşulları']].filter(p => q && m(p[1]));
    let html = '';
    if (!q) {
      const hist = T.Store.get('searches', []).slice(0, 4);
      if (hist.length) html += '<h6>Son aramaların</h6>' + hist.map(h => `<a href="araclar.html?q=${encodeURIComponent(h)}" role="option" data-sq="${esc(h)}"><span class="svc-ico">${ic('search')}</span><span><b>${esc(h)}</b></span></a>`).join('');
      const rec = T.Store.get('recent', []).map(T.car).filter(Boolean).slice(0, 3);
      if (rec.length) html += '<h6>Son baktıkların</h6>' + rec.map(c => `<a href="${T.carHref(c)}" role="option"><span class="pal-thumb">${T.img(c, 320)}</span><span><b>${esc(T.carName(c))}</b><small>${c.year} · ${num(c.km)} km · ${tl(c.price)}</small></span></a>`).join('');
      html += '<h6>Hızlı işlemler</h6>' + [['garaj.html', 'car', 'Plakamı garajıma ekle'], ['garaj.html?kayit=1', 'fuel', 'Yakıt veya servis kaydı gir'], ['degerleme.html', 'tag', 'Aracımın değerini öğren'], ['finansman.html', 'wallet', 'Kredi taksiti hesapla'], ['sifir.html', 'coins', 'Sıfır araç fiyatları']].map(([h, i, t]) => `<a href="${h}" role="option"><span class="svc-ico" style="--c:#1E6FB8">${ic(i)}</span><span><b>${t}</b></span></a>`).join('');
    }
    if (svc.length) html += '<h6>Hizmetler</h6>' + svc.map(s => `<a href="${s[0]}.html" role="option"><span class="svc-ico" style="--c:${s[4]}">${ic(s[3])}</span><span><b>${s[1]}</b><small>${s[2]}</small></span></a>`).join('');
    if (cars.length) html += '<h6>Araçlar</h6>' + cars.map(c => `<a href="${T.carHref(c)}" role="option"><span class="pal-thumb">${T.img(c, 320)}</span><span><b>${esc(T.carName(c))} ${esc(c.trim || '')}</b><small>${c.year} · ${num(c.km)} km · ${tl(c.price)}</small></span></a>`).join('');
    if (arts.length) html += '<h6>Rehber</h6>' + arts.map(a => `<a href="haberler.html?yazi=${a.id}" role="option"><span class="svc-ico" style="--c:#1E6FB8">${ic('news')}</span><span><b>${esc(a.title)}</b><small>${esc(a.cat)} · ${a.min} dk</small></span></a>`).join('');
    if (pages.length) html += '<h6>Sayfalar</h6>' + pages.map(p => `<a href="${p[0]}" role="option"><span class="svc-ico">${ic('doc')}</span><span><b>${p[1]}</b></span></a>`).join('');
    if (q) html += `<h6>Tüm sonuçlar</h6><a href="araclar.html?q=${encodeURIComponent(inp.value.trim())}" role="option"><span class="svc-ico">${ic('search')}</span><span><b>“${esc(inp.value.trim())}” için tüm ilanları göster</b></span></a>`;
    list.innerHTML = html || `<div class="empty" style="border:0">${ic('search')}<b>Sonuç bulunamadı</b>Farklı bir kelime dene.</div>`;
    sel = 0; mark();
  };
  const mark = () => { const a = $$('a', list); a.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); a[sel]?.scrollIntoView({ block: 'nearest' }); };
  inp.addEventListener('input', run);
  const saveQ = () => { const v = inp.value.trim(); if (v.length < 2) return; T.Store.set('searches', [v, ...T.Store.get('searches', []).filter(x => x.toLocaleLowerCase('tr') !== v.toLocaleLowerCase('tr'))].slice(0, 8)); };
  list.addEventListener('click', e => { if (e.target.closest('a')) saveQ(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') saveQ(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); d.close(); return; } const a = $$('a', list); if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, a.length - 1); mark(); e.preventDefault(); } if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); mark(); e.preventDefault(); } if (e.key === 'Enter' && a[sel]) { location.href = a[sel].getAttribute('href'); } });
  run(); setTimeout(() => inp.focus(), 20);
};

/* ---------- sayfa başlığı / iskelet ---------- */
T.pageHero = (slug, { title, sub, actions = '', alt = false } = {}) => {
  const s = T.svc(slug) || {};
  const g = T.GROUPS.find(x => x[0] === s.group);
  const cars = T.CARS.filter(c => !c.gen); let h = 0; for (const ch of slug || 'x') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<section class="page-hero ${alt ? 'alt' : ''}" style="--c:${s.color || 'var(--brand)'}"><div class="wrap">
    <nav class="crumbs" aria-label="Konum"><a href="index.html">Ana sayfa</a><span>/</span>${g ? `<span>${g[1]}</span><span>/</span>` : ''}<span aria-current="page">${esc(title || s.name)}</span></nav>
    <div class="head-row">${s.icon ? `<span class="svc-ico" style="--c:${s.color}">${ic(s.icon)}</span>` : ''}<h1>${esc(title || s.name)}</h1></div>
    <p class="sub">${esc(sub || s.long || '')}</p>${actions ? `<div class="hero-actions">${actions}</div>` : ''}</div></section>`;
};
T.sideNav = () => `<aside class="side" aria-label="Hizmetler">${T.GROUPS.map(([g, n]) => `<h4>${n}</h4>${T.SERVICES.filter(s => s[5] === g).map(s => `<a href="${s[0]}.html" ${s[0] === T.page ? 'aria-current="page"' : ''}>${ic(s[3])}${s[1]}</a>`).join('')}`).join('')}</aside>`;
T.shell = (slug, content, heroOpts = {}) => {
  $('#app').innerHTML = T.pageHero(slug, heroOpts) + `<div class="wrap layout">${T.sideNav()}<div class="content" id="content">${content}</div></div>`;
  const s = T.svc(slug); if (s && !heroOpts.keepTitle) document.title = `${heroOpts.title || s.name} | Taşıtım`;
  return $('#content');
};
T.plateTag = (p, sm = false) => `<span class="plate${sm ? ' sm' : ''}" aria-label="Plaka ${esc(p)}"><span class="tr" aria-hidden="true">TR</span><span class="no">${esc(p)}</span></span>`;
T.empty = (icon, title, text, cta = '') => `<div class="empty">${ic(icon)}<b>${esc(title)}</b><p>${esc(text)}</p>${cta ? `<div class="mt">${cta}</div>` : ''}</div>`;
T.note = (text, warn = false) => `<div class="note ${warn ? 'warn' : ''}">${ic(warn ? 'alert' : 'info')}<span>${text}</span></div>`;
T.field = (name, label, { type = 'text', req = true, attrs = '', opts = null, val = '', hint = '', cls = '' } = {}) => {
  const id = 'f-' + name + '-' + Math.random().toString(36).slice(2, 6);
  const control = opts ? `<select id="${id}" name="${name}" ${req ? 'required' : ''} ${attrs}>${opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select>`
    : type === 'textarea' ? `<textarea id="${id}" name="${name}" ${req ? 'required' : ''} ${attrs}>${esc(val)}</textarea>`
    : `<input id="${id}" name="${name}" type="${type}" value="${esc(val)}" ${req ? 'required' : ''} ${attrs}>`;
  return `<div class="field ${cls}"><label for="${id}">${label}</label>${control}${hint ? `<small>${hint}</small>` : ''}</div>`;
};
T.slots = (name, taken = []) => `<div class="slots">${['09:00', '10:00', '11:00', '12:00', '13:30', '14:30', '15:30', '16:30', '17:30'].map(t => `<label><input type="radio" name="${name}" value="${t}" required ${taken.includes(t) ? 'disabled' : ''}>${t}</label>`).join('')}</div>`;
T.takenSlots = (type, date) => T.Store.list('bookings').filter(b => b.type === type && b.date === date && b.status !== 'iptal').map(b => b.time);

/* Ortak rezervasyon kaydı */
T.book = async (type, title, detail, extra = {}) => {
  const b = await T.API.create('bookings', { type, title, detail, status: 'onaylandı', ...extra });
  T.notify(title + ' oluşturuldu', [detail, extra.date && fdate(extra.date), extra.time].filter(Boolean).join(' · '), 'hesap.html#islemler');
  return b;
};
T.successBox = (title, lines, links = '') => `<div class="result"><span class="row">${ic('checkc')}<b style="color:#fff">${esc(title)}</b></span><hr><dl>${lines.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${links ? `<div class="form-actions mt">${links}</div>` : ''}</div>`;

/* ---------- harita yardımcıları (Leaflet + OSM) ---------- */
T.map = async (el, center, zoom = 12) => {
  try {
    const L = await T.ext.leaflet();
    el.innerHTML = ''; el.style.height = el.style.height || '420px';
    const m = L.map(el, { scrollWheelZoom: false }).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları' }).addTo(m);
    const layer = L.layerGroup().addTo(m);
    return { L, m, layer };
  } catch (e) { el.innerHTML = T.empty('pin', 'Harita yüklenemedi', e.message); return null; }
};
T.dotIcon = (L, color = '#0B6E4F', label = '') => L.divIcon({ className: '', html: `<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2px solid #fff;box-shadow:0 3px 8px #0004;display:grid;place-items:center"><b style="transform:rotate(45deg);color:#fff;font:700 10px Inter,sans-serif">${label}</b></div>`, iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24] });
T.meIcon = L => L.divIcon({ className: '', html: '<div style="width:16px;height:16px;border-radius:50%;background:#1E6FB8;border:3px solid #fff;box-shadow:0 0 0 6px #1E6FB840"></div>', iconSize: [16, 16], iconAnchor: [8, 8] });

/* Konum seçici: şehir listesi + "konumumu kullan" + adres arama */
T.locPicker = (onPick, { label = 'Konum' } = {}) => {
  const id = 'loc' + Math.random().toString(36).slice(2, 6);
  setTimeout(() => {
    const root = document.getElementById(id); if (!root) return;
    const sel = root.querySelector('select'), btn = root.querySelector('[data-me]'), q = root.querySelector('input'), sug = root.querySelector('[data-sug]');
    const saved = T.Store.get('lastLoc');
    sel.onchange = () => { if (sel.value) { const c = T.CITIES[sel.value]; T.Store.set('lastLoc', { lat: c[0], lon: c[1], label: sel.value }); onPick(c[0], c[1], sel.value); } };
    btn.onclick = async () => {
      btn.disabled = true; btn.innerHTML = '<span class="spin" style="border-color:#0002;border-top-color:currentColor"></span> Konum alınıyor';
      try { const [la, lo] = await T.ext.locate(); let lbl = 'Konumum'; try { lbl = (await T.ext.reverse(la, lo)).label; } catch {} T.Store.set('lastLoc', { lat: la, lon: lo, label: lbl, me: true }); sel.value = ''; onPick(la, lo, lbl, true); }
      catch (e) { T.toast(e.message, { err: true }); }
      btn.disabled = false; btn.innerHTML = ic('locate') + ' Konumumu kullan';
    };
    const search = debounce(async () => {
      const v = q.value.trim(); if (v.length < 3) { sug.innerHTML = ''; return; }
      try { const r = await T.ext.geocode(v); sug.innerHTML = r.length ? r.map((x, i) => `<button type="button" class="item" data-i="${i}" style="width:100%;text-align:left">${ic('pin')}<span class="grow small">${esc(x.name)}</span></button>`).join('') : '<p class="small muted" style="padding:10px">Sonuç yok</p>';
        $$('[data-i]', sug).forEach(b => b.onclick = () => { const x = r[b.dataset.i]; q.value = x.name.split(',').slice(0, 2).join(','); sug.innerHTML = ''; T.Store.set('lastLoc', { lat: x.lat, lon: x.lon, label: q.value }); onPick(x.lat, x.lon, q.value); }); }
      catch { sug.innerHTML = '<p class="small muted" style="padding:10px">Adres servisine ulaşılamadı.</p>'; }
    }, 450);
    q.oninput = search;
    if (saved) { if (T.CITIES[saved.label]) sel.value = saved.label; onPick(saved.lat, saved.lon, saved.label, saved.me); }
    else { sel.value = 'İstanbul'; sel.onchange(); }
  });
  return `<div id="${id}" class="form-grid three" style="align-items:end">
    <div class="field"><label>${label}: şehir</label><select><option value="">Seç…</option>${Object.keys(T.CITIES).map(c => `<option>${c}</option>`).join('')}</select></div>
    <div class="field rel"><label>veya adres ara</label><input type="search" placeholder="Örn. Kadıköy Moda" autocomplete="off"><div data-sug class="list" style="position:absolute;top:100%;left:0;right:0;z-index:20;margin-top:4px;box-shadow:var(--shadow)"></div></div>
    <button type="button" class="btn btn-outline" data-me style="height:48px">${ic('locate')} Konumumu kullan</button></div>`;
};

/* ---------- footer ---------- */
T.renderFooter = () => {
  const f = document.createElement('footer'); f.className = 'site-footer';
  const col = (t, links) => `<div><h5>${t}</h5>${links.map(([h, x]) => `<a href="${h}">${x}</a>`).join('')}</div>`;
  f.innerHTML = `<div class="wrap">
    <div class="foot-top"><div class="foot-apps"><button class="appb" data-install>${ic('download')}<span><small>Ücretsiz</small><b>Telefonuna yükle</b></span></button><a class="appb" href="index.html">${ic('globe')}<span><small>Tarayıcıda</small><b>Web’de kullan</b></span></a></div>
      <div class="foot-contact"><a href="mailto:destek@tasitim.com">destek@tasitim.com</a><a href="iletisim.html">Bize yazın</a></div></div>
    <div class="foot-grid">
      ${col('Araç al', [['araclar.html', 'Satılık araçlar'], ['select.html', 'Taşıtım Select'], ['acik-artirma.html', 'Açık artırma'], ['karsilastir.html', 'Karşılaştır']])}
      ${col('Araç sat', [['arac-sat.html', 'İlan ver'], ['degerleme.html', 'Değerleme'], ['arac-gecmisi.html', 'Araç geçmişi'], ['ekspertiz.html', 'Ekspertiz']])}
      ${col('Hizmetler', [['garaj.html', 'Dijital Garaj'], ['finansman.html', 'Taşıt kredisi'], ['sigorta.html', 'Sigorta'], ['servis.html', 'Servis'], ['yol-yardim.html', 'Yol yardım']])}
      ${col('Kurumsal', [['filo.html', 'Filo yönetimi'], ['pro.html', 'Galeriler için Pro'], ['hakkimizda.html', 'Hakkımızda'], ['haberler.html', 'Rehberler']])}
      ${col('Destek', [['sss.html', 'Sıkça sorulanlar'], ['iletisim.html', 'İletişim'], ['cuzdan.html', 'Kampanyalar'], ['photo-credits.html', 'Veri kaynakları']])}
    </div>
    <p class="foot-legal">Taşıtım bir araç hizmetleri platformudur; banka, sigorta şirketi veya galeri değildir. Kredi ve sigorta hesaplamaları bilgi amaçlıdır, nihai teklif ilgili kurum tarafından verilir. Katalog ilanları tanıtım amaçlıdır.</p>
    <div class="foot-bottom"><nav><a href="yasal.html#kosullar">Kullanım koşulları</a><a href="yasal.html#gizlilik">Gizlilik ve KVKK</a><button data-cookie-prefs>Çerez tercihleri</button><a href="yasal.html#cerez">Çerez politikası</a></nav>
      <div class="socials"><a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram">${ic('ig')}</a><a href="https://www.youtube.com/" target="_blank" rel="noopener" aria-label="YouTube">${ic('yt')}</a><a href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn">${ic('li')}</a><span>© ${new Date().getFullYear()} Taşıtım</span></div></div></div>`;
  document.body.append(f);
  T.installPrompt?.();
  if (!$('.helpdock')) {
    const seen = T.Store.get('helpSeen');
    let shown = null; try { shown = sessionStorage.getItem('tsHelp'); sessionStorage.setItem('tsHelp', 1); } catch {}
    document.body.insertAdjacentHTML('beforeend', `<div class="helpdock">${seen || shown ? '' : `<div class="bubble" role="status">Merhaba! Bir araç, hizmet ya da soru mu arıyorsun? <button data-help>Hemen sor</button></div>`}<button class="fab" data-help aria-label="Yardım ve arama">${ic('msg')}</button></div>`);
    setTimeout(() => { const b = $('.helpdock .bubble'); if (b) { b.classList.add('out'); setTimeout(() => b.remove(), 400); } }, 7000);
  }
};
T.help = () => { T.Store.set('helpSeen', 1); $('.helpdock .bubble')?.remove(); T.palette ? T.palette() : (location.href = 'sss.html'); };

/* ---------- çerez bildirimi ---------- */
T.cookie = (force = false) => {
  if (!force && T.Store.get('cookie')) return;
  $('.cookie')?.remove();
  const c = T.Store.get('cookie') || { analytics: false, marketing: false };
  const el = document.createElement('div'); el.className = 'cookie'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Çerez tercihleri');
  el.innerHTML = `<b>Çerez tercihleri</b><p>Zorunlu depolama; oturum, favoriler ve ayarların için kullanılır. Diğerleri isteğe bağlıdır. <a class="link" href="yasal.html#cerez">Ayrıntılar</a></p>
   <details ${force ? 'open' : ''}><summary class="small link" style="cursor:pointer">Tercihleri ayarla</summary><div class="stack small mt"><label class="check"><input type="checkbox" checked disabled> Zorunlu</label><label class="check"><input type="checkbox" data-k="analytics" ${c.analytics ? 'checked' : ''}> Analitik</label><label class="check"><input type="checkbox" data-k="marketing" ${c.marketing ? 'checked' : ''}> Pazarlama</label><button class="btn btn-outline btn-sm" data-c="save">Seçimi kaydet</button></div></details>
   <div class="form-actions mt"><button class="btn btn-outline btn-sm" data-c="none">Yalnız zorunlu</button><button class="btn btn-primary btn-sm" data-c="all">Tümünü kabul et</button></div>`;
  el.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; const v = { analytics: false, marketing: false };
    if (b.dataset.c === 'all') v.analytics = v.marketing = true; if (b.dataset.c === 'save') $$('[data-k]', el).forEach(x => v[x.dataset.k] = x.checked);
    T.Store.set('cookie', { ...v, at: new Date().toISOString() }); el.remove(); T.toast('Çerez tercihlerin kaydedildi'); };
  document.body.append(el);
};

/* ---------- tema ---------- */
T.setTheme = t => { document.documentElement.dataset.theme = t; T.Store.set('theme', t); T.renderHeader(); };

/* ---------- garaj hatırlatmaları ---------- */
T.sysNotify = (title, body) => { try { if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return; const opt = { body, icon: 'assets/img/icon-192.png', badge: 'assets/img/icon-64.png', tag: title }; if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(r => r.showNotification(title, opt)).catch(() => new Notification(title, opt)); else new Notification(title, opt); } catch (e) {} };
T.checkReminders = () => {
  const sent = T.Store.get('remSent', {}); let changed = false;
  T.Store.list('garage').forEach(v => [['muayene', 'Muayene'], ['sigorta', 'Trafik sigortası'], ['kasko', 'Kasko'], ['bakim', 'Periyodik bakım']].forEach(([k, n]) => {
    if (!v[k]) return; const days = Math.ceil((new Date(v[k]) - Date.now()) / 864e5); const key = v.id + k + v[k];
    if (days <= 30 && !sent[key]) { const tt = `${n} yaklaşıyor`, bb = `${v.plate || v.name || v.brand + ' ' + v.model}: ${days < 0 ? Math.abs(days) + ' gün gecikti' : days === 0 ? 'bugün' : days + ' gün kaldı'} (${fdate(v[k])})`; T.notify(tt, bb, 'garaj.html'); T.sysNotify(tt, bb); sent[key] = 1; changed = true; }
  }));
  if (changed) T.Store.set('remSent', sent);
};

/* ---------- global olaylar ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b) { if (!e.target.closest('.popover')) T.closePopovers(); return; }
  if (b.matches('[data-mega]')) { e.preventDefault(); return mega(b); }
  if (b.matches('[data-palette]')) return T.palette();
  if (b.matches('[data-notifs]')) { if (b.parentElement.querySelector('.popover')) return T.closePopovers(); return notifPanel(b); }
  if (b.matches('[data-account]')) { if (b.parentElement.querySelector('.popover')) return T.closePopovers(); return accountMenu(b); }
  if (b.matches('[data-login]')) { $$('.drawer,.drawer-backdrop').forEach(x => x.remove()); document.body.style.overflow = ''; return T.authModal('login', '', () => location.hash === '' && T.page === 'hesap' && location.reload()); }
  if (b.matches('[data-drawer]')) { e.preventDefault(); return drawer(); }
  if (b.matches('[data-register]')) return T.authModal('register', '', () => T.page === 'hesap' && location.reload());
  if (b.matches('[data-help]')) return T.help();
  if (b.matches('[data-theme-toggle]')) return T.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  if (b.matches('[data-cookie-prefs]')) return T.cookie(true);
  if (!b.closest('.popover') && !b.closest('#mega')) T.closePopovers();
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); T.palette(); }
  else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); T.palette(); }
  if (e.key === 'Escape') T.closePopovers();
});
window.addEventListener('store', e => { if (['notifs', 'session', 'users', '*'].includes(e.detail)) T.renderHeader(); if (['compare', '*'].includes(e.detail)) T.renderCmpBar(); });

/* ---------- başlat ---------- */
T.boot = () => {
  const th = T.Store.get('theme'); if (th) document.documentElement.dataset.theme = th;
  const skip = document.createElement('a'); skip.className = 'skip'; skip.href = '#app'; skip.textContent = 'İçeriğe geç'; document.body.prepend(skip);
  T.renderHeader(); T.renderFooter(); T.checkReminders();
  const run = T.pages && (T.pages[T.page] || T.pages._service);
  try { run && run(); } catch (err) { console.error(err); $('#app').innerHTML = `<div class="wrap page">${T.empty('alert', 'Sayfa yüklenirken hata oluştu', err.message, '<a class="btn btn-primary" href="index.html">Ana sayfa</a>')}</div>`; }
  T.renderCmpBar(); T.cookie();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -60px' }) : null;
  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
};

/* ---------- Taşıtım Puan & kuponlar ---------- */
T.COUPONS = [
  { code: 'HOSGELDIN', title: 'Hoş geldin indirimi', desc: 'Tüm Taşıtım hizmetlerinde %15', pct: 15, types: '*', min: 0 },
  { code: 'YIKAMA150', title: 'Yıkamada ₺150', desc: 'Detaylı ve iç-dış yıkama paketlerinde', amt: 150, types: ['yikama'], min: 600 },
  { code: 'EKSPERTIZ10', title: 'Ekspertizde %10', desc: 'Kapsamlı ve Premium pakette', pct: 10, types: ['ekspertiz'], min: 3000 },
  { code: 'PARCA250', title: 'Yedek parçada ₺250', desc: '₺2.000 ve üzeri siparişlerde', amt: 250, types: ['order'], min: 2000 },
  { code: 'SERVIS20', title: 'Servis işçiliğinde %20', desc: 'Periyodik bakım randevularında', pct: 20, types: ['servis'], min: 0 }
];
T.points = () => T.API.mine('points').reduce((s, p) => s + p.n, 0);
T.addPoints = (n, reason) => { if (!T.Auth.user() || !n) return; T.Store.add('points', { n: Math.round(n), reason, owner: T.Auth.user().email }); };
T.myCoupons = () => { if (!T.Auth.user()) return []; const used = T.API.mine('couponUse').map(x => x.code); return T.COUPONS.filter(c => !used.includes(c.code)); };
T.couponValue = (c, type, price) => { if (!c || (c.types !== '*' && !c.types.includes(type)) || price < (c.min || 0)) return 0; return Math.min(price, c.pct ? Math.round(price * c.pct / 100) : c.amt); };
/* Kupon alanı: form içine yerleştirilir, getPrice() ile güncel fiyatı okur */
T.couponField = (type, getPrice) => {
  const id = 'cp' + Math.random().toString(36).slice(2, 6);
  setTimeout(() => { const box = document.getElementById(id); if (!box) return; const sel = box.querySelector('select'), out = box.querySelector('[data-o]');
    const upd = () => { const c = T.COUPONS.find(x => x.code === sel.value); const p = getPrice(); const v = T.couponValue(c, type, p);
      out.innerHTML = !sel.value ? `<span class="tiny">Kazanacağın puan: <b>${Math.round(p / 20)}</b></span>` : v ? `<span class="badge green">−${tl(v)} indirim · ödenecek ${tl(p - v)}</span>` : `<span class="badge amber">Bu kupon bu işlem için geçerli değil${c && c.min ? ' (en az ' + tl(c.min) + ')' : ''}</span>`; };
    sel.onchange = upd; box.closest('form')?.addEventListener('change', upd); box.closest('form')?.addEventListener('input', upd); upd(); });
  const list = T.myCoupons().filter(c => c.types === '*' || c.types.includes(type));
  return `<div class="field" id="${id}"><label>Kupon ${T.Auth.user() ? '' : '<small>(giriş yapınca görünür)</small>'}</label><select name="coupon"><option value="">Kupon kullanma</option>${list.map(c => `<option value="${c.code}">${c.code} — ${esc(c.title)}</option>`).join('')}</select><div data-o style="margin-top:6px"></div></div>`;
};
T.redeem = (code, type, price) => { const c = T.COUPONS.find(x => x.code === code); const v = T.couponValue(c, type, price); if (v) T.Store.add('couponUse', { code, type, value: v, owner: T.Auth.user()?.email }); return { discount: v, final: price - v }; };

/* T.book'u kupon ve puanla genişlet */
const _book = T.book;
T.book = async (type, title, detail, extra = {}) => {
  if (extra.price && extra.coupon) { const r = T.redeem(extra.coupon, type, extra.price); extra.discount = r.discount; extra.price = r.final; }
  delete extra.coupon;
  const b = await _book(type, title, detail, extra);
  if (extra.price && extra.status !== 'beklemede') { const p = Math.round(extra.price / 20); T.addPoints(p, title); }
  return b;
};
T.listingNo = c => { let h = 2166136261; for (const ch of String(c.id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return String(1040000000 + ((h >>> 0) % 59000000)); };
