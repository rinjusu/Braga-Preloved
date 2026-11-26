/* Braga Preloved – script bersama (Supabase: auth, database, storage) */
const Braga = (() => {
  const INDEX = {"elektronik.html": ["Multimeter Digital Sanwa CD800a...", "Osiloskop Digital Rigol DS1054Z 50MHz", "Soldering Station Quick 936A + Mata Solder", "Arduino Uno R3 Starter Kit + Sensor Pack", "Raspberry Pi 4 Model B (4GB RAM) + Case & Fan", "Power Supply DC Digital LW-K3010D 30V 10A", "ESP32 Development Board + Starter Module", "Graphic Tablet Wacom One Small CTL-472", "Logic Analyzer USB 24MHz 8-Channel", "Monitor LED 24 Inch IPS 75Hz Full HD", "Kalkulator Ilmiah Saintifik Casio fx-991EX ClassWiz", "USB Hub Type-C 7-in-1 Adapter HDMI 4K"], "perlengkapan-kuliah.html": ["Tas Ransel Laptop Anti Air Eiger / Bodypack 20L", "Jas Lab Katun Drill Putih Tebal (Size L) + Kacamata Safety", "Meja Gambar Portable A3 Rotring + Mistar T", "Binder B5 Kokuyo Campus 26 Rings + Loose Leaf Grid", "Kalkulator Ilmiah Saintifik Casio fx-991EX ClassWiz", "Set Alat Bedah Minor / Minor Surgery Set 14 Instrumen", "Stetoskop Littmann Classic II SE Original", "Jangka Sorong Mitutoyo Dial Caliper Presisi", "Helm Proyek Safety MSA SNI + Rompi Scothlite", "Buku Teks Thomas' Calculus 14th Edition Hardcover", "Lampu Belajar LED Meja Jepit Rechargeable USB", "Botol Minum Tumbler Stainless Steel Lock&Lock 800ml"], "perlengkapan-kos.html": ["Blender Kaca Dapur Serbaguna 1.5L + Grinder Bumbu", "Kasur Lipat Busa Single 10cm Inoac", "Kipas Angin Meja 12 Inch Angin Kencang", "Mini Rice Cooker Digital 0.8L Anti Lengket Low Watt", "Panci Listrik Serbaguna 1.5L + Steamer", "Teko Listrik Pemanas Air (Electric Kettle)", "Stand Hanger Gantungan Baju & Rak Tas", "Jemuran Baju Lipat Aluminium", "Meja Lipat Belajar Lesehan Kayu", "Rak Sepatu Susun 4 Tingkat", "Dispenser Air Galon Meja Portable", "Set Sprei & Bed Single Katun Adem"], "dashboard.html": ["Buku Kalkulus & Metode Numerik Edisi 3", "Smartwatch Amazfit Bip S – GPS Aktif", "Jas Almamater Kampus + 2 Atribut", "Headphone Noise Cancelling Sony WH", "Jas Laboratorium Kimia & Biologi Kampus", "Meja Lipat Kayu Minimalis Kosan", "Meja Belajar Lipat + Karpet Duduk", "Set Alat Gambar Teknik Jangka Presisi", "Magic Com Mini 0.8L Rice Cooker Kosan", "Pen Tablet Grafis + Stand Laptop", "Jas Lab Bersih Size L Siap Pakai", "Buku Diktat Kalkulus Lengkap Catatan"]};
  const SB_URL = 'https://bfejikmsafzgafjfvvyv.supabase.co';
  const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJmZWppa21zYWZ6Z2FmamZ2dnl2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1ODk5NzksImV4cCI6MjExMTE2NTk3OX0.936ORnrc8PyqyeSxtUli9FPI0LBBw4wGryoL4Ah8wIw'; // kunci anon (publik), aman selama RLS aktif
  const sb = window.supabase.createClient(SB_URL, SB_KEY);
  const TOKEN = 'sb-bfejikmsafzgafjfvvyv-auth-token';
  const rd = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const me = () => rd('braga_user');
  const $ = s => document.querySelector(s);
  const norm = t => t.replace(/\s+/g, ' ').trim();
  const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
  const BLANK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#E5E7EB"/></svg>');
  const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (text, q) => words(q).every(w => text.toLowerCase().includes(w));
  let saveFn = null, ownProduct = false;

  function toast(msg, type) {
    let t = $('#bragaToast');
    if (!t) {
      t = document.createElement('div'); t.id = 'bragaToast';
      t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(20px);z-index:9999;max-width:90vw;padding:12px 20px;border-radius:12px;color:#fff;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;transition:.25s;pointer-events:none';
      document.body.appendChild(t);
    }
    t.textContent = msg; t.style.background = type === 'err' ? '#C81E1E' : '#1F2937';
    t.style.opacity = 1; t.style.transform = 'translateX(-50%)';
    clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translateX(-50%) translateY(20px)'; }, 3200);
  }

  // ---------- Auth ----------
  async function cacheProfile(user) {
    const { data: p } = await sb.from('profiles').select('name,nim').eq('id', user.id).maybeSingle();
    const u = { id: user.id, name: (p && p.name) || (user.user_metadata && user.user_metadata.name) || user.email, nim: p && p.nim, email: user.email, sub: 'Mahasiswa' };
    wr('braga_user', u); return u;
  }
  async function login(id, pass) {
    let email = id;
    if (!id.includes('@')) {
      const { data } = await sb.rpc('login_email', { p_nim: id });
      if (!data) return { ok: false, msg: 'NIM tidak terdaftar. Silakan daftar dulu.' };
      email = data;
    }
    const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
    if (error) return { ok: false, msg: /confirm/i.test(error.message) ? 'Email belum dikonfirmasi. Cek inbox Anda.' : 'NIM/email atau password salah.' };
    return { ok: true, user: await cacheProfile(data.user) };
  }
  async function register(d) {
    if (d.pass.length < 6) return { ok: false, msg: 'Password minimal 6 karakter.' };
    const { data: ex } = await sb.rpc('login_email', { p_nim: d.nim });
    if (ex) return { ok: false, msg: 'NIM sudah terdaftar. Silakan masuk.' };
    const { data, error } = await sb.auth.signUp({ email: d.email, password: d.pass, options: { data: { name: d.name, nim: d.nim } } });
    if (error) return { ok: false, msg: /registered/i.test(error.message) ? 'Email sudah terdaftar. Silakan masuk.' : error.message };
    if (!data.session) return { ok: true, pending: true };
    return { ok: true, user: await cacheProfile(data.user) };
  }
  async function logout() {
    try { await sb.auth.signOut(); } catch (e) {}
    try { localStorage.removeItem('braga_user'); } catch (e) {}
    location.href = 'login.html';
  }
  // guard(false): wajib login | guard(true): halaman login/daftar, lempar ke beranda jika sudah login
  function guard(isAuthPage) {
    const has = !!(rd(TOKEN) && me());
    if (isAuthPage && has) location.replace('dashboard.html');
    if (!isAuthPage && !has) location.replace('login.html');
  }

  // ---------- Pencarian & filter ----------
  function applyQuery() {
    const q = new URLSearchParams(location.search).get('q'), sel = document.body.dataset.items;
    if (!q || !sel) return;
    const inp = $('#navSearch'); if (inp) inp.value = q;
    let n = 0;
    document.querySelectorAll(sel).forEach(c => { const ok = match(c.textContent, q); c.style.display = ok ? '' : 'none'; if (ok) n++; });
    document.querySelectorAll('.seksi').forEach(s => { s.style.display = [...s.querySelectorAll('.card')].some(c => c.style.display !== 'none') ? '' : 'none'; });
    const b = document.createElement('div');
    b.style.cssText = 'margin:16px auto 0;max-width:1296px;padding:0 24px;font:600 14px Inter,system-ui,sans-serif;color:#374151';
    b.innerHTML = 'Hasil untuk “' + q.replace(/</g, '&lt;') + '”: ' + n + ' barang · <a href="' + location.pathname.split('/').pop() + '" style="color:#4F46E5">Hapus pencarian</a>';
    $('.nav').after(b);
  }

  // ---------- Produk ----------
  function openProduct(c, dest) {
    if (c.dataset.id) { location.href = 'produk.html?id=' + c.dataset.id; return; }
    const tx = s => { const e = c.querySelector(s); return e ? norm(e.textContent) : ''; };
    const img = c.querySelector('img'); let t, p, o = '', l = '';
    if (c.classList.contains('card')) { t = tx('.card__title'); p = tx('.card__price strong'); o = tx('.card__price s'); l = tx('.card__loc').replace(/^[^\w]+/, ''); }
    else if (c.querySelector('.text-xl')) { t = tx('h2,h3'); p = tx('.text-xl'); o = tx('.line-through'); l = tx('.bg-slate-50 .truncate'); }
    else {
      const h = c.querySelector('h3'); t = (h && h.title) || (img && img.alt) || norm(c.textContent);
      const m = c.textContent.match(/Rp\.?\s?[\d.]+/); p = m ? m[0] : '';
      const e = [...c.querySelectorAll('p,div')].find(x => !x.children.length && /Gedung|Lab |Kantin|Perpus/.test(x.textContent)); l = e ? norm(e.textContent) : '';
    }
    location.href = 'produk.html?' + new URLSearchParams({ t, p, o, l, i: img ? img.src : '' });
  }

  // Mengisi halaman detail (produk.html & produk-saya.html)
  function fillAny(x) {
    const h = $('h1'); if (!h) return;
    h.textContent = x.t; document.title = 'Braga Preloved Mahasiswa - ' + x.t;
    const sec = h.closest('section') || document;
    const prices = [...sec.querySelectorAll('span,div')].filter(e => !e.children.length && /^Rp\s?[\d.]+$/.test(norm(e.textContent)));
    if (prices[0] && x.p) prices[0].textContent = x.p;
    if (prices[1]) { if (x.o) prices[1].textContent = x.o; else prices[1].remove(); }
    const lk = [...sec.querySelectorAll('p,div')].find(e => !e.children.length && norm(e.textContent) === 'Lokasi:');
    if (lk && x.l && lk.nextElementSibling) lk.nextElementSibling.textContent = x.l;
    const im = $('main img');
    if (im && x.i) {
      im.src = x.i; im.alt = x.t; const g = im.closest('section') || im.parentElement.parentElement;
      g.querySelectorAll('img').forEach(o => { if (o !== im) (o.closest('button') || o).style.display = 'none'; });
    }
    const h2 = t => [...document.querySelectorAll('h2')].find(e => norm(e.textContent) === t);
    const hk = h2('Kondisi'); if (hk && hk.nextElementSibling) hk.nextElementSibling.textContent = x.k || 'Bekas – layak pakai';
    const hd = h2('Deskripsi');
    if (hd && hd.nextElementSibling) {
      const box = hd.nextElementSibling, lines = (x.d || 'Barang preloved mahasiswa, kondisi layak pakai.\nCOD di ' + (x.l || 'area kampus')).split('\n').filter(Boolean);
      if (box.tagName === 'P') box.textContent = lines.join(' ');
      else { box.innerHTML = ''; lines.forEach(s => { const p = document.createElement('p'); p.textContent = s; box.appendChild(p); }); }
    }
    const sc = $('[data-purpose=seller-profile-card] h2, [data-purpose=seller-card] span'); if (sc && x.s) sc.textContent = x.s;
  }
  async function fillProduct(page) {
    const q = new URLSearchParams(location.search), id = q.get('id');
    if (id) {
      const { data: p } = await sb.from('products').select('*').eq('id', id).maybeSingle();
      if (!p) return toast('Barang tidak ditemukan', 'err');
      const u = me(), own = !!u && p.seller_id === u.id;
      if (own && page === 'produk.html') { location.replace('produk-saya.html?id=' + id); return; }
      ownProduct = own;
      const { data: s } = await sb.from('profiles').select('name').eq('id', p.seller_id).maybeSingle();
      fillAny({ t: p.title, p: rp(p.price), o: '', l: p.location || 'Area kampus', i: p.image_url || BLANK, k: p.condition === 'baru' ? 'Baru' : 'Bekas', d: p.description, s: s && s.name });
      if (own) { const b = [...document.querySelectorAll('button')].find(e => norm(e.textContent) === 'Chat dengan Penjual'); if (b) b.style.display = 'none'; }
    } else if (q.get('t')) fillAny({ t: q.get('t'), p: q.get('p'), o: q.get('o'), l: q.get('l'), i: q.get('i') });
  }

  async function dashboardNew() {
    const first = $('.seksi'); if (!first) return;
    const { data } = await sb.from('products').select('*').order('created_at', { ascending: false }).limit(12);
    if (!data || !data.length) return;
    const sec = first.cloneNode(true); sec.querySelector('.seksi__judul').textContent = 'Baru Diposting';
    const more = sec.querySelector('.seksi__semua'); if (more) more.remove();
    const row = sec.querySelector('.baris'), tpl = row.querySelector('.card'); row.innerHTML = '';
    data.forEach(p => {
      const c = tpl.cloneNode(true); c.dataset.id = p.id;
      const im = c.querySelector('img'); im.src = p.image_url || BLANK; im.alt = p.title;
      const b = c.querySelector('.badge'); if (b) b.textContent = p.condition === 'baru' ? 'Baru' : 'Bekas';
      c.querySelector('.card__rating').textContent = 'Barang baru';
      c.querySelector('.card__title').textContent = p.title;
      c.querySelector('.card__price').innerHTML = '<strong></strong>'; c.querySelector('.card__price strong').textContent = rp(p.price);
      c.querySelector('.card__loc').textContent = '📍 ' + (p.location || 'Area kampus');
      c.addEventListener('click', () => { location.href = 'produk.html?id=' + p.id; });
      row.appendChild(c);
    });
    first.before(sec);
  }

  async function mine() {
    const u = me(); if (!u) return [];
    const { data } = await sb.from('products').select('*').eq('seller_id', u.id).order('created_at', { ascending: false });
    return data || [];
  }
  async function renderPosts() {
    const data = await mine(), tpl = document.querySelector('[data-purpose=offer-card]'); if (!tpl) return;
    const parent = tpl.parentElement;
    data.forEach(p => {
      const c = tpl.cloneNode(true); const h = c.querySelector('h3'); h.textContent = p.title; h.style.cursor = 'pointer';
      const im = c.querySelector('img'); im.src = p.image_url || BLANK; im.alt = p.title; im.style.cursor = 'pointer';
      [h, im].forEach(e => e.addEventListener('click', () => { location.href = 'produk-saya.html?id=' + p.id; }));
      c.querySelectorAll('div').forEach(d => { if (!d.children.length && /terjual/i.test(d.textContent)) d.textContent = 'Tawaran aktif'; });
      const btn = [...c.querySelectorAll('button')].find(b => /Edit/.test(b.textContent));
      if (btn) btn.addEventListener('click', () => { location.href = 'jual-barang.html?edit=' + p.id; });
      parent.insertBefore(c, tpl);
    });
    tpl.remove();
    if (!data.length) { const m = document.createElement('p'); m.textContent = 'Belum ada tawaran. Klik "Jual Barang" untuk memposting barang pertama Anda.'; m.style.cssText = 'padding:12px;color:#6B7280'; parent.appendChild(m); }
  }
  async function profilProducts() {
    const data = await mine(), tpl = $('#pane-produk article'); if (!tpl) return;
    const parent = tpl.parentElement;
    data.forEach(p => {
      const c = tpl.cloneNode(true), im = c.querySelector('img'), ps = c.querySelectorAll('p'), h = c.querySelector('h3');
      im.src = p.image_url || BLANK; im.alt = p.title; ps[0].textContent = rp(p.price); h.textContent = p.title; h.title = p.title;
      if (ps[1]) ps[1].textContent = p.location || 'Area kampus';
      c.addEventListener('click', e => { e.preventDefault(); location.href = 'produk-saya.html?id=' + p.id; });
      parent.insertBefore(c, tpl);
    });
    tpl.remove();
  }

  async function sellForm() {
    const f = $('[data-purpose=sell-item-form]'), v = id => document.getElementById(id).value.trim();
    const inp = document.getElementById('photo-upload-input'), dz = $('[data-purpose=photo-dropzone]');
    const editId = new URLSearchParams(location.search).get('edit'), submit = f.querySelector('[type=submit]'), locBtn = f.querySelector('[data-purpose=set-location-button]');
    let file = null, oldImg = '', loc = 'Area kampus';
    const preview = src => {
      dz.style.backgroundImage = 'url("' + src + '")'; dz.style.backgroundSize = 'cover'; dz.style.backgroundPosition = 'center';
      [...dz.children].forEach(x => { if (x.tagName !== 'INPUT') x.style.visibility = 'hidden'; });
    };
    inp.addEventListener('change', () => { file = inp.files[0] || null; if (file) preview(URL.createObjectURL(file)); });
    locBtn.addEventListener('click', () => { const x = prompt('Lokasi COD (mis. Gedung Isdb FST):', loc); if (x && x.trim()) { loc = x.trim(); locBtn.textContent = '📍 ' + loc; } });
    f.querySelectorAll('[data-purpose=form-actions] button')[1].addEventListener('click', () => { location.href = editId ? 'tawaran.html' : 'dashboard.html'; });
    if (editId) {
      const { data: p } = await sb.from('products').select('*').eq('id', editId).maybeSingle();
      if (p) {
        document.getElementById('judul').value = p.title; document.getElementById('harga').value = p.price;
        document.getElementById('kondisi').value = p.condition || ''; document.getElementById('kategori').value = p.category || '';
        document.getElementById('deskripsi').value = p.description || ''; loc = p.location || loc; locBtn.textContent = '📍 ' + loc;
        oldImg = p.image_url || ''; if (oldImg) preview(oldImg);
        const h = $('h1'); if (h) h.textContent = 'Edit Barang'; submit.textContent = 'Simpan';
      }
    }
    f.addEventListener('submit', async e => {
      e.preventDefault(); const n = v('harga').replace(/\D/g, ''); if (!n) return toast('Isi harga dengan angka', 'err');
      const label = submit.textContent; submit.disabled = true; submit.textContent = 'Menyimpan...';
      const fail = m => { submit.disabled = false; submit.textContent = label; toast(m, 'err'); };
      let url = oldImg;
      if (file) {
        const path = me().id + '/' + Date.now() + '-' + file.name.replace(/[^\w.\-]/g, '_');
        const { error: ue } = await sb.storage.from('produk').upload(path, file);
        if (ue) return fail('Gagal upload foto: ' + ue.message);
        url = sb.storage.from('produk').getPublicUrl(path).data.publicUrl;
      }
      const row = { title: v('judul'), price: +n, condition: v('kondisi'), category: v('kategori'), description: v('deskripsi'), image_url: url || null, location: loc };
      const res = editId ? await sb.from('products').update(row).eq('id', editId) : await sb.from('products').insert(Object.assign({ seller_id: me().id }, row));
      if (res.error) return fail('Gagal menyimpan: ' + res.error.message);
      toast(editId ? 'Perubahan disimpan!' : 'Barang berhasil diposting!'); setTimeout(() => { location.href = 'tawaran.html'; }, 900);
    });
  }

  // ---------- Chat & Akun ----------
  function chat() {
    const box = $('[data-purpose=messages-container]'), inp = $('[data-purpose=chat-input-container] input');
    const outs = box.querySelectorAll('.justify-end'), tpl = outs[outs.length - 1];
    const send = () => {
      const t = inp.value.trim(); if (!t) return; const c = tpl.cloneNode(true), ps = c.querySelectorAll('p'), d = new Date();
      ps[0].textContent = (me() ? me().name : 'Anda') + ', ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); ps[1].textContent = t;
      box.appendChild(c); inp.value = ''; box.scrollTop = box.scrollHeight;
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    const bt = [...document.querySelectorAll('[data-purpose=chat-input-container] button')].pop(); if (bt) bt.addEventListener('click', send);
    const hd = $('[data-purpose=chat-header] > div'); hd.style.cursor = 'pointer'; hd.addEventListener('click', () => { location.href = 'profil-penjual.html'; });
    document.querySelectorAll('[data-purpose=contact-list] > div').forEach(c => c.addEventListener('click', () => { if (!c.dataset.purpose) toast('Percakapan dengan ' + c.querySelector('h4').textContent + ' belum tersedia'); }));
  }
  function akun() {
    const u = me(); if (!u) return;
    const inp = k => { const l = [...document.querySelectorAll('label')].find(x => x.textContent.includes(k)); return l && (l.control || l.parentElement.querySelector('input,select')); };
    const f = inp('First Name'), l = inp('Last Name'), e = inp('Email Akademik'), parts = u.name.split(' ');
    if (f) f.value = parts[0]; if (l) l.value = parts.slice(1).join(' '); if (e) { e.value = u.email; e.readOnly = true; }
    saveFn = async () => {
      const name = ((f ? f.value : '') + ' ' + (l ? l.value : '')).trim() || u.name;
      const { error } = await sb.from('profiles').update({ name }).eq('id', u.id);
      if (error) return toast('Gagal menyimpan: ' + error.message, 'err');
      wr('braga_user', Object.assign({}, u, { name })); toast('Perubahan disimpan'); setTimeout(() => location.reload(), 700);
    };
  }

  // ---------- Init & penyambungan halaman ----------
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

  function wirePage() {
    const page = location.pathname.split('/').pop() || 'index.html', u = me();
    sb.auth.getSession().then(({ data }) => { if (!data.session) { try { localStorage.removeItem('braga_user'); } catch (e) {} location.replace('login.html'); } });
    const si = $('header input[type=text]'); if (si && !si.id) si.id = 'navSearch';
    const nameEl = [...document.querySelectorAll('header *')].find(e => !e.children.length && e.textContent.trim() === 'Alina Putri');
    if (nameEl) {
      if (u) { nameEl.textContent = u.name; if (nameEl.nextElementSibling) nameEl.nextElementSibling.textContent = u.sub || 'Mahasiswa'; }
      const box = nameEl.closest('[data-purpose=user-profile],.nav__profil') || nameEl.parentElement.parentElement;
      box.style.cursor = 'pointer'; box.addEventListener('click', () => { location.href = 'profil.html'; });
    }
    init();
    if (page === 'dashboard.html') dashboardNew();
    if (page === 'produk.html' || page === 'produk-saya.html') fillProduct(page);
    if (page === 'tawaran.html') renderPosts();
    if (page === 'profil.html') { if (u) { const h = $('h1'); if (h) h.textContent = u.name; } profilProducts(); }
    if (page === 'jual-barang.html') sellForm();
    if (page === 'chat.html') chat();
    if (page === 'akun.html') akun();
    const T = { 'Jual Barang': 'jual-barang.html', 'Personal Information': 'akun.html', 'Tawaran Anda': 'tawaran.html', 'Log Out': 'logout.html', 'Edit Profil': 'akun.html',
      'Edit Tawaran': 'jual-barang.html', 'Check Profile Anda': 'profil.html', 'Chat dengan Penjual': 'chat.html' };
    const go = (el, url, fn) => {
      const n = el.cloneNode(true); el.replaceWith(n); n.removeAttribute('onclick'); if (n.tagName === 'A') n.setAttribute('href', url || '#');
      n.style.cursor = 'pointer'; n.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (fn) fn(); else location.href = url; });
    };
    document.querySelectorAll('a,button').forEach(el => {
      const t = norm(el.textContent), lbl = el.getAttribute('aria-label');
      if (/^BRAGA/i.test(t) && el.closest('header')) go(el, 'dashboard.html');
      else if (t === 'Check Profile Penjual') go(el, '', () => { location.href = ownProduct ? 'profil.html' : 'profil-penjual.html'; });
      else if (T[t]) { if (T[t] !== page) go(el, T[t]); }
      else if (t === 'Ya, Logout' || t === 'Ya, Keluar') go(el, '', logout);
      else if (t === 'Update Changes') go(el, '', () => saveFn && saveFn());
      else if (t.startsWith('Check Barang')) { const c = el.closest('article'); go(el, '', () => openProduct(c, 'produk.html')); }
      else if (lbl === 'Pesan') go(el, 'chat.html');
      else if (lbl === 'Notifikasi') go(el, '', () => toast('Belum ada notifikasi baru'));
    });
  }

  function listPage() {
    wirePage();
    const kat = $('#filter-kategori'), urut = $('#filter-urutkan'), grid = $('[aria-label="Daftar Produk"]');
    const cards = [...grid.querySelectorAll('article')]; cards.forEach((c, i) => c.dataset.i = i);
    const GO = { 'Elektronik': 'elektronik.html', 'Elektronik & Gadget': 'elektronik.html', 'Perlengkapan Kuliah': 'perlengkapan-kuliah.html', 'Perlengkapan Kost': 'perlengkapan-kos.html',
      'Buku & Modul': 'perlengkapan-kuliah.html?kat=buku', 'Alat Medis & Kimia': 'perlengkapan-kuliah.html?kat=medis', 'Peralatan Studio': 'perlengkapan-kuliah.html?kat=studio' };
    const RX = { buku: /buku|binder|calculus|kalkulus/i, medis: /bedah|stetoskop|jas lab|medis|kimia/i, studio: /meja gambar|studio|arsitektur|rotring/i };
    const NAME = { buku: 'Buku & Modul', medis: 'Alat Medis & Kimia', studio: 'Peralatan Studio' };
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

  return { toast, login, register, logout, guard, init, wirePage, listPage };
})();
