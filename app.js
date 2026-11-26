/* Braga Preloved – script bersama (simulasi front-end, data disimpan di localStorage) */
const Braga = (() => {
  const INDEX = {"elektronik.html": ["Multimeter Digital Sanwa CD800a...", "Osiloskop Digital Rigol DS1054Z 50MHz", "Soldering Station Quick 936A + Mata Solder", "Arduino Uno R3 Starter Kit + Sensor Pack", "Raspberry Pi 4 Model B (4GB RAM) + Case & Fan", "Power Supply DC Digital LW-K3010D 30V 10A", "ESP32 Development Board + Starter Module", "Graphic Tablet Wacom One Small CTL-472", "Logic Analyzer USB 24MHz 8-Channel", "Monitor LED 24 Inch IPS 75Hz Full HD", "Kalkulator Ilmiah Saintifik Casio fx-991EX ClassWiz", "USB Hub Type-C 7-in-1 Adapter HDMI 4K"], "perlengkapan-kuliah.html": ["Tas Ransel Laptop Anti Air Eiger / Bodypack 20L", "Jas Lab Katun Drill Putih Tebal (Size L) + Kacamata Safety", "Meja Gambar Portable A3 Rotring + Mistar T", "Binder B5 Kokuyo Campus 26 Rings + Loose Leaf Grid", "Kalkulator Ilmiah Saintifik Casio fx-991EX ClassWiz", "Set Alat Bedah Minor / Minor Surgery Set 14 Instrumen", "Stetoskop Littmann Classic II SE Original", "Jangka Sorong Mitutoyo Dial Caliper Presisi", "Helm Proyek Safety MSA SNI + Rompi Scothlite", "Buku Teks Thomas' Calculus 14th Edition Hardcover", "Lampu Belajar LED Meja Jepit Rechargeable USB", "Botol Minum Tumbler Stainless Steel Lock&Lock 800ml"], "perlengkapan-kos.html": ["Blender Kaca Dapur Serbaguna 1.5L + Grinder Bumbu", "Kasur Lipat Busa Single 10cm Inoac", "Kipas Angin Meja 12 Inch Angin Kencang", "Mini Rice Cooker Digital 0.8L Anti Lengket Low Watt", "Panci Listrik Serbaguna 1.5L + Steamer", "Teko Listrik Pemanas Air (Electric Kettle)", "Stand Hanger Gantungan Baju & Rak Tas", "Jemuran Baju Lipat Aluminium", "Meja Lipat Belajar Lesehan Kayu", "Rak Sepatu Susun 4 Tingkat", "Dispenser Air Galon Meja Portable", "Set Sprei & Bed Single Katun Adem"], "dashboard.html": ["Buku Kalkulus & Metode Numerik Edisi 3", "Smartwatch Amazfit Bip S – GPS Aktif", "Jas Almamater Kampus + 2 Atribut", "Headphone Noise Cancelling Sony WH", "Jas Laboratorium Kimia & Biologi Kampus", "Meja Lipat Kayu Minimalis Kosan", "Meja Belajar Lipat + Karpet Duduk", "Set Alat Gambar Teknik Jangka Presisi", "Magic Com Mini 0.8L Rice Cooker Kosan", "Pen Tablet Grafis + Stand Laptop", "Jas Lab Bersih Size L Siap Pakai", "Buku Diktat Kalkulus Lengkap Catatan"]};
  const DEMO = {name:'Alina Putri', nim:'1234567890', email:'alina.putri@ft.ac.id', pass:'braga123', sub:'Fakultas Teknik'};
  const rd = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const users = () => [DEMO].concat(rd('braga_users') || []);
  const me = () => rd('braga_user');
  const $ = s => document.querySelector(s);
  const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (text, q) => words(q).every(w => text.toLowerCase().includes(w));

  function toast(msg, type) {
    let t = $('#bragaToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'bragaToast';
      t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(20px);z-index:9999;max-width:90vw;padding:12px 20px;border-radius:12px;color:#fff;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;transition:.25s;pointer-events:none';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.background = type === 'err' ? '#C81E1E' : '#1F2937';
    t.style.opacity = 1; t.style.transform = 'translateX(-50%)';
    clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translateX(-50%) translateY(20px)'; }, 2800);
  }

  function login(id, pass) {
    const u = users().find(x => (x.nim === id || x.email.toLowerCase() === id.toLowerCase()) && x.pass === pass);
    if (!u) return {ok:false, msg:'NIM/email atau password salah. Belum punya akun? Daftar dulu.'};
    wr('braga_user', u); return {ok:true, user:u};
  }
  function register(d) {
    if (users().some(x => x.nim === d.nim || x.email.toLowerCase() === d.email.toLowerCase()))
      return {ok:false, msg:'NIM atau email sudah terdaftar. Silakan masuk.'};
    if (d.pass.length < 6) return {ok:false, msg:'Password minimal 6 karakter.'};
    const u = {name:d.name, nim:d.nim, email:d.email, pass:d.pass, sub:'Mahasiswa'};
    wr('braga_users', (rd('braga_users') || []).concat(u)); wr('braga_user', u); return {ok:true, user:u};
  }
  function logout() { try { localStorage.removeItem('braga_user'); } catch (e) {} location.href = 'login.html'; }
  // guard(false): wajib login | guard(true): halaman login/daftar, lempar ke beranda jika sudah login
  function guard(isAuthPage) {
    if (isAuthPage && me()) location.replace('dashboard.html');
    if (!isAuthPage && !me()) location.replace('login.html');
  }

  function applyQuery() {
    const q = new URLSearchParams(location.search).get('q'), sel = document.body.dataset.items;
    if (!q || !sel) return;
    const inp = $('#navSearch'); if (inp) inp.value = q;
    let n = 0;
    document.querySelectorAll(sel).forEach(c => { const ok = match(c.textContent, q); c.style.display = ok ? 'none' : ''; c.style.display = ok ? '' : 'none'; if (ok) n++; });
    document.querySelectorAll('.seksi').forEach(s => { s.style.display = [...s.querySelectorAll('.card')].some(c => c.style.display !== 'none') ? '' : 'none'; });
    const b = document.createElement('div');
    b.style.cssText = 'margin:16px auto 0;max-width:1296px;padding:0 24px;font:600 14px Inter,system-ui,sans-serif;color:#374151';
    b.innerHTML = 'Hasil untuk “' + q.replace(/</g, '&lt;') + '”: ' + n + ' barang · <a href="' + location.pathname.split('/').pop() + '" style="color:#4F46E5">Hapus pencarian</a>';
    $('.nav').after(b);
  }

  const norm = t => t.replace(/\s+/g, ' ').trim();
  let saveFn = null;
  const updateUser = p => { const u = Object.assign({}, me(), p); wr('braga_user', u); const all = rd('braga_users'); if (all) wr('braga_users', all.map(x => x.nim === u.nim ? u : x)); };

  function openProduct(c, dest) {
    if (dest === 'produk-saya.html') { location.href = dest; return; }
    const tx = s => { const e = c.querySelector(s); return e ? norm(e.textContent) : ''; };
    const img = c.querySelector('img'); let t, p, o = '', l = '';
    if (c.classList.contains('card')) { t = tx('.card__title'); p = tx('.card__price strong'); o = tx('.card__price s'); l = tx('.card__loc').replace(/^[^\w]+/, ''); }
    else if (c.querySelector('.text-xl')) { t = tx('h2,h3'); p = tx('.text-xl'); o = tx('.line-through'); l = tx('.bg-slate-50 .truncate'); }
    else {
      const h = c.querySelector('h3'); t = (h && h.title) || (img && img.alt) || norm(c.textContent);
      const m = c.textContent.match(/Rp\.?\s?[\d.]+/); p = m ? m[0] : '';
      const e = [...c.querySelectorAll('p,div')].find(x => !x.children.length && /Gedung|Lab |Kantin|Perpus/.test(x.textContent)); l = e ? norm(e.textContent) : '';
    }
    location.href = dest + '?' + new URLSearchParams({t, p, o, l, i: img ? img.src : ''});
  }

  function fillProduct() {
    const q = new URLSearchParams(location.search), t = q.get('t'); if (!t) return;
    const S = document.querySelector('[data-purpose=product-summary-card]'), h = S.querySelector('h1');
    h.textContent = t; document.title = 'Braga Preloved Mahasiswa - ' + t;
    const pd = h.closest('div').nextElementSibling;
    if (q.get('p')) pd.children[0].textContent = q.get('p');
    if (q.get('o')) pd.children[1].textContent = q.get('o'); else if (pd.children[1]) pd.children[1].remove();
    const lk = [...S.querySelectorAll('p')].find(e => e.textContent.trim() === 'Lokasi:'); if (lk && q.get('l')) lk.nextElementSibling.textContent = q.get('l');
    const g = document.querySelector('[data-purpose=product-gallery]'), im = g.querySelector('img');
    if (q.get('i')) { im.src = q.get('i'); im.alt = t; g.querySelectorAll('button').forEach(b => { b.parentElement.style.display = 'none'; }); }
    const hs = [...document.querySelectorAll('[data-purpose=product-description] h2')];
    if (hs[0]) hs[0].nextElementSibling.textContent = 'Bekas – layak pakai';
    if (hs[1]) { const d = hs[1].nextElementSibling; d.innerHTML = ''; ['Barang preloved mahasiswa, kondisi layak pakai.', 'COD di ' + (q.get('l') || 'area kampus')].forEach(x => { const p = document.createElement('p'); p.textContent = x; d.appendChild(p); }); }
  }

  function renderPosts() {
    const tpl = document.querySelector('[data-purpose=offer-card]'); if (!tpl) return;
    const blank = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#E5E7EB"/></svg>');
    (rd('braga_posts') || []).slice().reverse().forEach(p => {
      const c = tpl.cloneNode(true); c.querySelector('h3').textContent = p.t;
      const im = c.querySelector('img'); im.src = p.img || blank; im.alt = p.t;
      c.querySelectorAll('div').forEach(d => { if (!d.children.length && /terjual/i.test(d.textContent)) d.textContent = 'Tawaran aktif'; });
      tpl.parentElement.insertBefore(c, tpl);
    });
  }

  function sellForm() {
    const f = document.querySelector('[data-purpose=sell-item-form]'), v = id => document.getElementById(id).value.trim();
    const inp = document.getElementById('photo-upload-input'), dz = document.querySelector('[data-purpose=photo-dropzone]'); let photo = '';
    inp.addEventListener('change', () => {
      const file = inp.files[0]; if (!file) return; const r = new FileReader();
      r.onload = () => {
        photo = r.result.length < 1500000 ? r.result : ''; if (!photo) toast('Foto terlalu besar untuk disimpan, hanya pratinjau');
        dz.style.backgroundImage = 'url("' + r.result + '")'; dz.style.backgroundSize = 'cover'; dz.style.backgroundPosition = 'center';
        [...dz.children].forEach(x => { if (x.tagName !== 'INPUT') x.style.visibility = 'hidden'; });
      };
      r.readAsDataURL(file);
    });
    f.addEventListener('submit', e => {
      e.preventDefault(); const n = v('harga').replace(/\D/g, ''); if (!n) return toast('Isi harga dengan angka', 'err');
      wr('braga_posts', (rd('braga_posts') || []).concat({t: v('judul'), p: 'Rp ' + Number(n).toLocaleString('id-ID'), k: v('kondisi'), c: v('kategori'), d: v('deskripsi'), img: photo}));
      toast('Barang berhasil diposting!'); setTimeout(() => { location.href = 'tawaran.html'; }, 900);
    });
    f.querySelectorAll('[data-purpose=form-actions] button')[1].addEventListener('click', () => { location.href = 'dashboard.html'; });
    f.querySelector('[data-purpose=set-location-button]').addEventListener('click', () => toast('Lokasi ditetapkan: area kampus Anda'));
  }

  function chat() {
    const box = document.querySelector('[data-purpose=messages-container]'), inp = document.querySelector('[data-purpose=chat-input-container] input');
    const outs = box.querySelectorAll('.justify-end'), tpl = outs[outs.length - 1];
    const send = () => {
      const t = inp.value.trim(); if (!t) return; const c = tpl.cloneNode(true), ps = c.querySelectorAll('p'), d = new Date();
      ps[0].textContent = (me() ? me().name : 'Anda') + ', ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); ps[1].textContent = t;
      box.appendChild(c); inp.value = ''; box.scrollTop = box.scrollHeight;
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    const bt = [...document.querySelectorAll('[data-purpose=chat-input-container] button')].pop(); if (bt) bt.addEventListener('click', send);
    const hd = document.querySelector('[data-purpose=chat-header] > div'); hd.style.cursor = 'pointer'; hd.addEventListener('click', () => { location.href = 'profil-penjual.html'; });
    document.querySelectorAll('[data-purpose=contact-list] > div').forEach(c => c.addEventListener('click', () => { if (!c.dataset.purpose) toast('Percakapan dengan ' + c.querySelector('h4').textContent + ' belum tersedia'); }));
  }

  function akun() {
    const u = me(); if (!u) return;
    const inp = k => { const l = [...document.querySelectorAll('label')].find(x => x.textContent.includes(k)); return l && (l.control || l.parentElement.querySelector('input,select')); };
    const f = inp('First Name'), l = inp('Last Name'), e = inp('Email Akademik'), parts = u.name.split(' ');
    if (f) f.value = parts[0]; if (l) l.value = parts.slice(1).join(' '); if (e) e.value = u.email;
    saveFn = () => { updateUser({name: ((f ? f.value : '') + ' ' + (l ? l.value : '')).trim() || u.name, email: e ? e.value : u.email}); toast('Perubahan disimpan'); setTimeout(() => location.reload(), 700); };
  }

  function init() {
    document.querySelectorAll('[data-toast]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); toast(el.dataset.toast); }));
    const inp = $('#navSearch');
    if (inp) inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const q = inp.value.trim(); if (!q) return;
      let best = null, bn = 0;
      for (const p in INDEX) { const n = INDEX[p].filter(t => match(t, q)).length; if (n > bn) { bn = n; best = p; } }
      if (!best) return toast('Tidak ada barang untuk "' + q + '"', 'err');
      location.href = best + '?q=' + encodeURIComponent(q);
    });
    document.querySelectorAll('.card').forEach(c => c.addEventListener('click', () => openProduct(c, 'produk.html')));
    applyQuery();
  }

  // Menyambungkan header, sidebar, dan tombol di semua halaman (berdasarkan teks tombol)
  function wirePage() {
    const page = location.pathname.split('/').pop() || 'index.html', u = me();
    const si = document.querySelector('header input[type=text]'); if (si && !si.id) si.id = 'navSearch';
    const nameEl = [...document.querySelectorAll('header *')].find(e => !e.children.length && e.textContent.trim() === 'Alina Putri');
    if (nameEl) {
      if (u) { nameEl.textContent = u.name; if (nameEl.nextElementSibling) nameEl.nextElementSibling.textContent = u.sub || 'Mahasiswa'; }
      const box = nameEl.closest('[data-purpose=user-profile],.nav__profil') || nameEl.parentElement.parentElement;
      box.style.cursor = 'pointer'; box.addEventListener('click', () => { location.href = 'profil.html'; });
    }
    init();
    if (page === 'produk.html') fillProduct();
    if (page === 'tawaran.html') renderPosts();
    if (page === 'jual-barang.html') sellForm();
    if (page === 'chat.html') chat();
    if (page === 'akun.html') akun();
    if (page === 'profil.html' && u) { const h = document.querySelector('h1'); if (h) h.textContent = u.name; }
    const T = {'Jual Barang':'jual-barang.html', 'Personal Information':'akun.html', 'Tawaran Anda':'tawaran.html', 'Log Out':'logout.html', 'Edit Profil':'akun.html',
      'Edit Tawaran':'jual-barang.html', 'Check Profile Anda':'profil.html', 'Check Profile Penjual':'profil-penjual.html', 'Chat dengan Penjual':'chat.html'};
    const go = (el, url, fn) => {
      const n = el.cloneNode(true); el.replaceWith(n); n.removeAttribute('onclick'); if (n.tagName === 'A') n.setAttribute('href', url || '#');
      n.style.cursor = 'pointer'; n.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (fn) fn(); else location.href = url; });
    };
    document.querySelectorAll('a,button').forEach(el => {
      const t = norm(el.textContent), lbl = el.getAttribute('aria-label');
      if (/^BRAGA/i.test(t) && el.closest('header')) go(el, 'dashboard.html');
      else if (T[t]) { if (T[t] !== page) go(el, T[t]); }
      else if (t === 'Ya, Logout' || t === 'Ya, Keluar') go(el, '', logout);
      else if (t === 'Update Changes') go(el, '', () => saveFn && saveFn());
      else if (t.startsWith('Check Barang')) { const c = el.closest('article'); go(el, '', () => openProduct(c, page === 'profil.html' ? 'produk-saya.html' : 'produk.html')); }
      else if (lbl === 'Pesan') go(el, 'chat.html');
      else if (lbl === 'Notifikasi') go(el, '', () => toast('Belum ada notifikasi baru'));
    });
  }

  function listPage() {
    wirePage();
    const kat = $('#filter-kategori'), urut = $('#filter-urutkan'), grid = $('[aria-label="Daftar Produk"]');
    const cards = [...grid.querySelectorAll('article')]; cards.forEach((c, i) => c.dataset.i = i);
    const GO = {'Elektronik':'elektronik.html','Elektronik & Gadget':'elektronik.html','Perlengkapan Kuliah':'perlengkapan-kuliah.html','Perlengkapan Kost':'perlengkapan-kos.html',
      'Buku & Modul':'perlengkapan-kuliah.html?kat=buku','Alat Medis & Kimia':'perlengkapan-kuliah.html?kat=medis','Peralatan Studio':'perlengkapan-kuliah.html?kat=studio'};
    const RX = {buku:/buku|binder|calculus|kalkulus/i, medis:/bedah|stetoskop|jas lab|medis|kimia/i, studio:/meja gambar|studio|arsitektur|rotring/i};
    const NAME = {buku:'Buku & Modul', medis:'Alat Medis & Kimia', studio:'Peralatan Studio'};
    const k = new URLSearchParams(location.search).get('kat');
    if (k && RX[k]) { kat.value = NAME[k]; cards.forEach(c => { if (!RX[k].test(c.textContent)) c.style.display = 'none'; }); }
    kat.addEventListener('change', () => { const t = GO[kat.value]; if (t) location.href = t; });
    const price = c => +c.querySelector('.text-xl').textContent.replace(/\D/g, '');
    const rate = c => parseFloat(c.querySelector('.text-amber-600').textContent.replace('★', ''));
    urut.addEventListener('change', () => {
      const v = urut.value;
      [...cards].sort((a, b) => v === 'Harga Terendah' ? price(a) - price(b) : v === 'Harga Tertinggi' ? price(b) - price(a) : v.startsWith('Rating') ? rate(b) - rate(a) : a.dataset.i - b.dataset.i)
        .forEach(c => grid.appendChild(c));
    });
    grid.addEventListener('click', e => {
      const c = e.target.closest('article'); if (!c) return; const b = e.target.closest('button');
      if (!b) return openProduct(c, 'produk.html');
      const s = (c.querySelector('.font-semibold.text-slate-800') || {}).textContent || 'penjual';
      if (b.textContent.trim().startsWith('Nego')) toast('Tawaran nego dikirim ke ' + s); else location.href = 'chat.html';
    });
  }

  return {toast, login, register, logout, guard, init, wirePage, listPage};
})();
