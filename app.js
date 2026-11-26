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
  const errTxt = e => /permission denied/i.test(e.message) ? 'Izin database belum diatur. Jalankan SQL terbaru (supabase-setup.sql) di Supabase.' : e.message;
  const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
  const BLANK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#E5E7EB"/></svg>');
  const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (text, q) => words(q).every(w => text.toLowerCase().includes(w));
  let saveFn = null, ownProduct = false, chatQ = '', sellerId = '';
  const here = () => { const p = location.pathname.split('/').pop() || 'index.html'; return p.includes('.') ? p : p + '.html'; };
  const ini = n => norm(n || '?').split(' ').map(w => w[0]).join('').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?';
  const avatar = n => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#E4E3FA"/><text x="48" y="62" font-family="Arial,sans-serif" font-size="38" font-weight="700" text-anchor="middle" fill="#5842BE">' + ini(n) + '</text></svg>');
  const ago = d => { const s = (Date.now() - new Date(d)) / 1000; return s < 3600 ? Math.max(1, Math.round(s / 60)) + ' menit lalu' : s < 86400 ? Math.round(s / 3600) + ' jam lalu' : Math.round(s / 86400) + ' hari lalu'; };
  const CAT = { 'elektronik.html': 'elektronik', 'perlengkapan-kuliah.html': 'kuliah', 'perlengkapan-kos.html': 'kos' };
  const CATNAME = { elektronik: 'Elektronik', kuliah: 'Perlengkapan Kuliah', kos: 'Perlengkapan Kos', lainnya: 'Lainnya' };
  const likeQ = q => '%' + q.replace(/[%,_]/g, ' ').trim() + '%';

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
    const old = $('#qBanner'); if (old) old.remove();
    const b = document.createElement('div'); b.id = 'qBanner';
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
    const im = $('main img'), ims = x.imgs && x.imgs.length ? x.imgs : (x.i ? [x.i] : []);
    if (im && ims.length) {
      im.src = ims[0]; im.alt = x.t; const g = im.closest('section') || im.parentElement.parentElement;
      const thumbs = [...g.querySelectorAll('img')].filter(o => o !== im), tb = thumbs[0] && (thumbs[0].closest('button') || thumbs[0]);
      if (ims.length > 1 && tb && !tb.parentElement.contains(im)) {
        const wrap = tb.parentElement, tpl = tb.cloneNode(true); wrap.innerHTML = '';
        ims.forEach(u => { const c = tpl.cloneNode(true); (c.tagName === 'IMG' ? c : c.querySelector('img')).src = u; c.style.cursor = 'pointer'; c.addEventListener('click', () => { im.src = u; }); wrap.appendChild(c); });
      } else thumbs.forEach(o => { (o.closest('button') || o).style.display = 'none'; });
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
    const sa = $('[data-purpose=seller-profile-card] img, [data-purpose=seller-card] img'); if (sa && x.s) { sa.src = avatar(x.s); sa.alt = x.s; }
  }
  async function fillProduct(page) {
    const q = new URLSearchParams(location.search), id = q.get('id');
    if (id) {
      const { data: p } = await sb.from('products').select('*').eq('id', id).maybeSingle();
      if (!p) return toast('Barang tidak ditemukan', 'err');
      const u = me(), own = !!u && p.seller_id === u.id;
      if (own && page === 'produk.html') { location.replace('produk-saya.html?id=' + id); return; }
      ownProduct = own; sellerId = p.seller_id; chatQ = 'to=' + p.seller_id + '&p=' + p.id;
      const { data: s } = await sb.from('profiles').select('name').eq('id', p.seller_id).maybeSingle();
      fillAny({ t: p.title, p: rp(p.price), o: '', l: p.location || 'Area kampus', i: p.image_url || BLANK, imgs: p.images, k: p.condition === 'baru' ? 'Baru' : 'Bekas', d: p.description, s: s && s.name });
      if (own) { const b = [...document.querySelectorAll('button')].find(e => norm(e.textContent) === 'Chat dengan Penjual'); if (b) b.style.display = 'none'; }
    } else if (q.get('t')) fillAny({ t: q.get('t'), p: q.get('p'), o: q.get('o'), l: q.get('l'), i: q.get('i') });
  }

  async function dashboardNew() {
    const first = $('.seksi'); if (!first) return;
    const q = new URLSearchParams(location.search).get('q');
    let qy = sb.from('products').select('*').order('created_at', { ascending: false }).limit(q ? 24 : 12);
    if (q) qy = qy.ilike('title', likeQ(q));
    const { data } = await qy;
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
    first.before(sec); applyQuery();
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
      if (btn) btn.addEventListener('click', () => openSell(p.id));
      parent.insertBefore(c, tpl);
    });
    tpl.remove();
    if (!data.length) { const m = document.createElement('p'); m.textContent = 'Belum ada tawaran. Klik "Jual Barang" untuk memposting barang pertama Anda.'; m.style.cssText = 'padding:12px;color:#6B7280'; parent.appendChild(m); }
  }
  async function profilProducts() {
    const data = await mine(), tpl = $('#pane-produk article'); if (!tpl) return; const parent = tpl.parentElement;
    data.forEach(p => parent.insertBefore(tile(tpl, p), tpl)); tpl.remove();
    if (!data.length) { const m = document.createElement('p'); m.textContent = 'Belum ada barang dijual.'; m.style.cssText = 'padding:12px;color:#6B7280'; parent.appendChild(m); }
  }

  async function sellForm() {
    const f = $('[data-purpose=sell-item-form]'), v = id => document.getElementById(id).value.trim();
    const inp = document.getElementById('photo-upload-input'), dz = $('[data-purpose=photo-dropzone]');
    const thumbs = $('[data-purpose=photo-thumbnails]');
    const editId = new URLSearchParams(location.search).get('edit'), submit = f.querySelector('[type=submit]');
    const modal = new URLSearchParams(location.search).get('modal') === '1';
    if (modal) { document.body.style.background = '#fff'; const nav = $('.nav'); if (nav) nav.style.display = 'none'; }
    let gallery = [], activeIdx = 0, loc = 'Area kampus';
    const locInput = document.getElementById('lokasi');
    const preview = (src, active = 0) => {
      activeIdx = active;
      dz.style.backgroundImage = 'url("' + src + '")'; dz.style.backgroundSize = 'cover'; dz.style.backgroundPosition = 'center';
      [...dz.children].forEach(x => { if (x.tagName !== 'INPUT') x.style.visibility = 'hidden'; });
      [...thumbs.querySelectorAll('[data-thumb]')].forEach((b, i) => {
        b.style.borderColor = i === active ? '#5440D6' : 'transparent'; b.style.opacity = i === active ? '1' : '0.6';
        b.setAttribute('aria-pressed', i === active ? 'true' : 'false');
      });
    };
    const showEmpty = () => {
      activeIdx = 0; dz.style.backgroundImage = 'none';
      [...dz.children].forEach(x => { if (x.tagName !== 'INPUT') x.style.visibility = 'visible'; });
      thumbs.style.display = 'none'; thumbs.innerHTML = '';
    };
    const removePhoto = i => {
      const item = gallery.splice(i, 1)[0];
      if (item && item.file) URL.revokeObjectURL(item.src);
      if (!gallery.length) { showEmpty(); return toast('Foto dihapus'); }
      if (i < activeIdx) activeIdx--;
      if (i <= activeIdx) activeIdx = Math.min(activeIdx, gallery.length - 1);
      renderThumbs(); preview(gallery[activeIdx].src, activeIdx); toast('Foto dihapus');
    };
    const renderThumbs = () => {
      thumbs.innerHTML = '';
      gallery.forEach((item, i) => {
        const wrap = document.createElement('div'); wrap.className = 'relative h-24';
        const b = document.createElement('button'); b.type = 'button'; b.dataset.thumb = ''; b.setAttribute('aria-label', 'Tampilkan foto ' + (i + 1));
        b.className = 'w-full h-full overflow-hidden rounded-xl border-2 border-transparent transition-all cursor-pointer';
        const img = document.createElement('img'); img.src = item.src; img.alt = 'Foto ' + (i + 1); img.className = 'w-full h-full object-cover';
        b.appendChild(img); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); preview(item.src, i); });
        const del = document.createElement('button'); del.type = 'button'; del.title = 'Hapus foto'; del.setAttribute('aria-label', 'Hapus foto ' + (i + 1));
        del.className = 'absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer';
        del.innerHTML = '<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>';
        del.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); removePhoto(i); });
        wrap.append(b, del); thumbs.appendChild(wrap);
      });
      thumbs.style.display = gallery.length ? '' : 'none';
    };
    inp.addEventListener('change', () => {
      const picked = [...inp.files]; inp.value = '';
      gallery.forEach(g => { if (g.file) URL.revokeObjectURL(g.src); });
      gallery = picked.slice(0, 10).map(file => ({ src: URL.createObjectURL(file), file }));
      if (gallery.length) { renderThumbs(); preview(gallery[0].src, 0); toast(gallery.length + ' foto dipilih' + (picked.length > 10 ? ' (maksimal 10)' : '')); }
      else showEmpty();
    });
    if (locInput) { locInput.addEventListener('input', () => { loc = locInput.value.trim() || 'Area kampus'; }); }
    f.querySelectorAll('[data-purpose=form-actions] button')[1].addEventListener('click', () => { if (modal) parent.postMessage({ braga: 'sell-close' }, location.origin); else location.href = editId ? 'tawaran.html' : 'dashboard.html'; });
    if (editId) {
      const { data: p } = await sb.from('products').select('*').eq('id', editId).maybeSingle();
      if (p) {
        document.getElementById('judul').value = p.title; document.getElementById('harga').value = p.price;
        document.getElementById('kondisi').value = p.condition || ''; document.getElementById('kategori').value = p.category || '';
        document.getElementById('deskripsi').value = p.description || ''; loc = p.location || loc; if (locInput) locInput.value = loc;
        gallery = ((p.images && p.images.length) ? p.images : (p.image_url ? [p.image_url] : [])).map(src => ({ src })); if (gallery.length) { renderThumbs(); preview(gallery[0].src, 0); }
        const h = $('h1'); if (h) h.textContent = 'Edit Barang'; submit.textContent = 'Simpan';
      }
    }
    f.addEventListener('submit', async e => {
      e.preventDefault(); const n = v('harga').replace(/\D/g, ''); if (!n) return toast('Isi harga dengan angka', 'err');
      const label = submit.textContent; submit.disabled = true; submit.textContent = 'Menyimpan...';
      const fail = m => { submit.disabled = false; submit.textContent = label; toast(m, 'err'); };
      let imgs = gallery.filter(g => !g.file).map(g => g.src);
      const newFiles = gallery.filter(g => g.file).map(g => g.file);
      if (newFiles.length) {
        imgs = [];
        for (const file of newFiles) {
          const path = me().id + '/' + Date.now() + '-' + imgs.length + '-' + file.name.replace(/[^\w.\-]/g, '_');
          const { error: ue } = await sb.storage.from('produk').upload(path, file);
          if (ue) return fail('Gagal upload foto: ' + errTxt(ue));
          imgs.push(sb.storage.from('produk').getPublicUrl(path).data.publicUrl);
        }
      }
      const row = { title: v('judul'), price: +n, condition: v('kondisi'), category: v('kategori'), description: v('deskripsi'), image_url: imgs[0] || null, images: imgs, location: loc };
      const res = editId ? await sb.from('products').update(row).eq('id', editId) : await sb.from('products').insert(Object.assign({ seller_id: me().id }, row));
      if (res.error) return fail('Gagal menyimpan: ' + errTxt(res.error));
      if (modal) { parent.postMessage({ braga: 'sell-done', edit: !!editId }, location.origin); return; }
      toast(editId ? 'Perubahan disimpan!' : 'Barang berhasil diposting!'); setTimeout(() => { location.href = 'tawaran.html'; }, 900);
    });
  }

  // ---------- Chat & Akun ----------
  async function chat() {
    const u = me(); if (!u) return;
    const q = new URLSearchParams(location.search);
    const box = $('[data-purpose=messages-container]'), list = $('[data-purpose=contact-list]'), inp = $('[data-purpose=chat-input-container] input'), hd = $('[data-purpose=chat-header]');
    const layout = $('[data-purpose=chat-layout-body]'), backBtn = $('[data-purpose=chat-back]');
    const outs = box.querySelectorAll('.justify-end'), outTpl = outs[outs.length - 1].cloneNode(true);
    const inEl = [...box.children].find(c => c.classList.contains('items-start') && c.firstElementChild && c.firstElementChild.tagName === 'IMG' && c.children[1] && c.children[1].querySelectorAll(':scope > p').length === 2);
    const inTpl = inEl.cloneNode(true), ctTpl = list.firstElementChild.cloneNode(true);
    const hName = hd.querySelector('h3'), hSub = hName.nextElementSibling.querySelector('span'), hImg = hd.querySelector('img');
    hName.nextElementSibling.querySelectorAll('span').forEach((s, i) => { if (i > 0) s.style.display = 'none'; });
    const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
    const setMobileView = v => {
      if (layout) layout.dataset.mobileView = v;
      document.body.classList.toggle('braga-chat-open', v === 'chat');
    };
    document.body.classList.add('braga-chat-page');
    let msgs = [], names = {}, prods = {}, peer = q.get('to'), prod = q.get('p');
    if (peer === u.id) { toast('Ini barang Anda sendiri'); peer = null; }
    setMobileView(peer ? 'chat' : 'list');
    const clock = d => { const t = new Date(d); return t.getHours() + ':' + String(t.getMinutes()).padStart(2, '0'); };
    const other = m => m.sender_id === u.id ? m.receiver_id : m.sender_id;
    const have = id => msgs.some(m => m.id === id);
    const nm = id => names[id] || 'Pengguna';
    const loadNames = async ids => { const need = ids.filter(i => i && !names[i]); if (!need.length) return; const { data } = await sb.from('profiles').select('id,name').in('id', need); (data || []).forEach(p => { names[p.id] = p.name; }); };
    const loadProds = async ids => { const need = ids.filter(i => i && !prods[i]); if (!need.length) return; const { data } = await sb.from('products').select('id,title').in('id', need); (data || []).forEach(p => { prods[p.id] = p.title; }); };
    const bubble = m => {
      const mine = m.sender_id === u.id, c = (mine ? outTpl : inTpl).cloneNode(true), ps = c.querySelectorAll('p'), who = mine ? u.name : nm(m.sender_id);
      const im = c.querySelector('img'); im.src = avatar(who); im.alt = who; ps[0].textContent = who + ', ' + clock(m.created_at); ps[1].textContent = m.body; return c;
    };
    const renderContacts = () => {
      list.innerHTML = ''; const ids = [];
      [...msgs].reverse().forEach(m => { const o = other(m); if (!ids.includes(o)) ids.push(o); });
      if (peer && !ids.includes(peer)) ids.unshift(peer);
      if (!ids.length) { list.innerHTML = '<p style="color:#fff;font-size:12px;padding:8px">Belum ada percakapan.</p>'; return; }
      ids.forEach(id => {
        const c = ctTpl.cloneNode(true), last = [...msgs].reverse().find(m => other(m) === id), on = id === peer;
        c.querySelector('img').src = avatar(nm(id)); c.querySelector('h4').textContent = nm(id);
        c.querySelector('p').textContent = last ? (last.sender_id === u.id ? 'Anda: ' : '') + last.body : 'Mulai percakapan';
        c.classList.toggle('bg-white', !on); c.classList.toggle('bg-[#E4E3FA]', on);
        c.addEventListener('click', () => { peer = id; prod = ''; show(); });
        list.appendChild(c);
      });
    };
    const show = () => {
      renderContacts(); box.innerHTML = '';
      setMobileView(peer ? 'chat' : 'list');
      if (!peer) { box.innerHTML = '<p style="color:#6B7280;font-size:13px;padding:24px">Belum ada percakapan. Buka barang yang diposting pengguna lain, lalu klik “Chat dengan Penjual” untuk memulai.</p>'; hName.textContent = ''; hSub.textContent = ''; info.style.visibility = 'hidden'; inp.disabled = true; return; }
      info.style.visibility = ''; inp.disabled = false; hName.textContent = nm(peer); hImg.src = avatar(nm(peer));
      const conv = msgs.filter(m => other(m) === peer), pid = prod || (conv.length && conv[conv.length - 1].product_id);
      hSub.textContent = pid && prods[pid] ? prods[pid] : 'Chat COD';
      conv.forEach(m => box.appendChild(bubble(m))); box.scrollTop = box.scrollHeight;
    };
    const send = async () => {
      const t = inp.value.trim(); if (!t || !peer) return; inp.value = '';
      const { data, error } = await sb.from('messages').insert({ receiver_id: peer, body: t, product_id: prod ? +prod : null }).select().single();
      if (error) { inp.value = t; return toast('Gagal mengirim: ' + errTxt(error), 'err'); }
      if (!have(data.id)) { msgs.push(data); box.appendChild(bubble(data)); box.scrollTop = box.scrollHeight; renderContacts(); }
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    document.querySelectorAll('[data-purpose=chat-input-container] button').forEach(b => b.addEventListener('click', () => toast('Fitur ' + (b.title || 'ini') + ' belum tersedia')));
    const grp = inp.nextElementSibling, sbtn = document.createElement('button');
    sbtn.type = 'button'; sbtn.title = 'Kirim'; sbtn.setAttribute('aria-label', 'Kirim pesan'); sbtn.textContent = '➤';
    sbtn.style.cssText = 'color:#5842BE;font-size:16px;line-height:1;padding:4px 6px;cursor:pointer;background:none;border:0'; sbtn.addEventListener('click', send);
    if (grp) grp.prepend(sbtn);
    const si = $('aside input'); if (si) si.addEventListener('input', () => { [...list.children].forEach(c => { const h = c.querySelector('h4'); c.style.display = !h || h.textContent.toLowerCase().includes(si.value.toLowerCase()) ? '' : 'none'; }); });
    const info = $('[data-purpose=chat-contact-info]') || hd.firstElementChild; info.style.cursor = 'pointer'; info.addEventListener('click', () => { if (peer) location.href = 'profil-penjual.html?id=' + peer; });
    if (backBtn) backBtn.addEventListener('click', e => { e.stopPropagation(); setMobileView('list'); });
    const { data, error: merr } = await sb.from('messages').select('*').or('sender_id.eq.' + u.id + ',receiver_id.eq.' + u.id).order('created_at'); msgs = data || [];
    if (merr) toast('Chat belum siap: ' + errTxt(merr), 'err');
    await loadNames([...new Set(msgs.map(other).concat(peer ? [peer] : []))]);
    await loadProds([...new Set(msgs.map(m => m.product_id).concat(prod ? [+prod] : []))]);
    if (!peer && msgs.length && !isMobile()) peer = other(msgs[msgs.length - 1]);
    show();
    sb.channel('msg-' + u.id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'receiver_id=eq.' + u.id }, async pl => {
      const m = pl.new; if (have(m.id)) return; msgs.push(m); await loadNames([m.sender_id]); await loadProds([m.product_id]);
      if (m.sender_id === peer) { box.appendChild(bubble(m)); box.scrollTop = box.scrollHeight; } else toast('Pesan baru dari ' + nm(m.sender_id));
      renderContacts();
    }).subscribe();
  }
  function akun() {
    const u = me(); if (!u) return;
    const inp = k => { const l = [...document.querySelectorAll('label')].find(x => x.textContent.includes(k)); return l && (l.control || l.parentElement.querySelector('input,select')); };
    const f = inp('First Name'), l = inp('Last Name'), e = inp('Email Akademik'), parts = u.name.split(' ');
    if (f) f.value = parts[0]; if (l) l.value = parts.slice(1).join(' '); if (e) e.value = u.email;
    saveFn = async () => {
      const name = ((f ? f.value : '') + ' ' + (l ? l.value : '')).trim() || u.name;
      const { error } = await sb.from('profiles').update({ name }).eq('id', u.id);
      if (error) return toast('Gagal menyimpan: ' + errTxt(error), 'err');
      wr('braga_user', Object.assign({}, u, { name })); let msg = 'Perubahan disimpan';
      const mail = e ? e.value.trim() : u.email;
      if (mail && mail !== u.email) {
        const { error: ee } = await sb.auth.updateUser({ email: mail });
        if (ee) return toast('Nama disimpan, tapi gagal ubah email: ' + errTxt(ee), 'err');
        msg = 'Nama disimpan. Cek email baru Anda untuk konfirmasi perubahan email.';
      }
      toast(msg); setTimeout(() => location.reload(), 1500);
    };
  }

  // ---------- Init & penyambungan halaman ----------
  async function doSearch(inp) {
    if (!inp) return;
    const q = inp.value.trim(); if (!q) return;
    let best = null, bn = 0;
    for (const p in INDEX) { const n = INDEX[p].filter(t => match(t, q)).length; if (n > bn) { bn = n; best = p; } }
    let dbn = 0;
    try { const { count } = await sb.from('products').select('id', { count: 'exact', head: true }).ilike('title', likeQ(q)); dbn = count || 0; } catch (x) {}
    if (dbn > 0 && dbn >= bn) { location.href = 'dashboard.html?q=' + encodeURIComponent(q); return; }
    if (!best) return toast('Tidak ada barang untuk "' + q + '"', 'err');
    location.href = best + '?q=' + encodeURIComponent(q);
  }

  function init() {
    document.querySelectorAll('[data-toast]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); toast(el.dataset.toast); }));
    const inp = $('#navSearch');
    if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(inp); });
    document.querySelectorAll('.card').forEach(c => c.addEventListener('click', () => openProduct(c, 'produk.html')));
    applyQuery();
  }

  // ---------- Navigasi mobile (gaya Shopee + pencarian gaya Lazada) ----------
  const IC = {
    beranda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.8V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.8"/></svg>',
    tawaran: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg>',
    jual: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>',
    profil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
  };
  const TABS = [
    { id: 'beranda', label: 'Beranda', href: 'dashboard.html', icon: 'beranda' },
    { id: 'tawaran', label: 'Tawaran', href: 'tawaran.html', icon: 'tawaran' },
    { id: 'jual', label: 'Jual', href: 'jual-barang.html', icon: 'jual' },
    { id: 'chat', label: 'Chat', href: 'chat.html', icon: 'chat' },
    { id: 'profil', label: 'Profil', href: 'profil.html', icon: 'profil' }
  ];
  const ACTIVE = {
    'dashboard.html': 'beranda', 'elektronik.html': 'beranda', 'perlengkapan-kos.html': 'beranda',
    'perlengkapan-kuliah.html': 'beranda', 'produk.html': 'beranda', 'tawaran.html': 'tawaran',
    'jual-barang.html': 'jual', 'chat.html': 'chat', 'profil.html': 'profil', 'akun.html': 'profil',
    'produk-saya.html': 'profil', 'profil-penjual.html': 'profil', 'logout.html': 'profil'
  };

  function mobileUI() {
    if (new URLSearchParams(location.search).get('modal') === '1') return;
    const nav = document.querySelector('header.nav');
    if (!nav) return;

    // Pencarian gaya Lazada: ikon kamera + tombol "Cari"
    const cari = nav.querySelector('.nav__cari');
    if (cari && !cari.querySelector('.nav__cari-btn')) {
      const inp = cari.querySelector('input');
      const cam = document.createElement('button');
      cam.type = 'button'; cam.className = 'nav__cari-cam'; cam.title = 'Cari dengan foto'; cam.setAttribute('aria-label', 'Cari dengan foto');
      cam.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.6l1.2-2h7.4l1.2 2h1.6A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.4"/></svg>';
      cam.addEventListener('click', () => toast('Fitur cari dengan foto belum tersedia'));
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'nav__cari-btn'; btn.textContent = 'Cari';
      btn.addEventListener('click', () => doSearch(inp));
      cari.appendChild(cam); cari.appendChild(btn);
    }

    // Navigasi bawah gaya Shopee
    if (document.querySelector('.nav-bawah')) return;
    const page = here(), active = ACTIVE[page];
    const bar = document.createElement('nav');
    bar.className = 'nav-bawah'; bar.setAttribute('aria-label', 'Navigasi bawah');
    TABS.forEach(t => {
      const a = document.createElement('a');
      a.className = 'nav-bawah__item' + (t.id === 'jual' ? ' nav-bawah__jual' : '') + (active === t.id ? ' aktif' : '');
      a.href = t.href; a.setAttribute('aria-label', t.label);
      a.innerHTML = IC[t.icon] + '<span>' + t.label + '</span>';
      bar.appendChild(a);
    });
    document.body.appendChild(bar);
    document.body.classList.add('braga-has-bottomnav');
  }

  function wirePage() {
    const page = here(), u = me();
    mobileUI();
    sb.auth.getSession().then(({ data }) => {
      if (!data.session) { try { localStorage.removeItem('braga_user'); } catch (e) {} location.replace('login.html'); }
      else if (u && data.session.user.email !== u.email) wr('braga_user', Object.assign({}, u, { email: data.session.user.email }));
    });
    const si = $('header input[type=text]'); if (si && !si.id) si.id = 'navSearch';
    const nameEl = [...document.querySelectorAll('header *')].find(e => !e.children.length && e.textContent.trim() === 'Alina Putri');
    if (nameEl) {
      if (u) { nameEl.textContent = u.name; if (nameEl.nextElementSibling) nameEl.nextElementSibling.textContent = u.sub || 'Mahasiswa'; }
      const box = nameEl.closest('[data-purpose=user-profile],.nav__profil') || nameEl.parentElement.parentElement;
      box.style.cursor = 'pointer'; box.addEventListener('click', () => { location.href = 'profil.html'; });
      const av = u && box.querySelector('img'); if (av) { av.src = avatar(u.name); av.alt = u.name; }
    }
    if (page !== 'jual-barang.html') window.addEventListener('message', onSellMsg);
    init();
    if (page === 'dashboard.html') dashboardNew();
    if (page === 'produk.html' || page === 'produk-saya.html') fillProduct(page);
    if (page === 'tawaran.html') renderPosts();
    if (page === 'profil.html') ownProfile();
    if (page === 'profil-penjual.html') sellerPage();
    if (page === 'jual-barang.html') sellForm();
    if (page === 'chat.html') chat();
    if (page === 'akun.html') akun();
    const T = { 'Jual Barang': 'jual-barang.html', 'Personal Information': 'akun.html', 'Tawaran Anda': 'tawaran.html', 'Log Out': 'logout.html', 'Edit Profil': 'akun.html',
      'Edit Tawaran': 'jual-barang.html', 'Check Profile Anda': 'profil.html' };
    const go = (el, url, fn) => {
      const n = el.cloneNode(true); el.replaceWith(n); n.removeAttribute('onclick'); if (n.tagName === 'A') n.setAttribute('href', url || '#');
      n.style.cursor = 'pointer'; n.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (fn) fn(); else location.href = url; });
    };
    document.querySelectorAll('a,button').forEach(el => {
      const t = norm(el.textContent), lbl = el.getAttribute('aria-label');
      if (/^BRAGA/i.test(t) && el.closest('header')) go(el, 'dashboard.html');
      else if (t === 'Check Profile Penjual') go(el, '', () => { location.href = ownProduct ? 'profil.html' : 'profil-penjual.html' + (sellerId ? '?id=' + sellerId : ''); });
      else if (t === 'Chat dengan Penjual') go(el, '', () => { if (!chatQ) return toast('Ini barang contoh dari desain, belum punya penjual terdaftar. Chat tersedia untuk barang yang diposting pengguna.'); location.href = 'chat.html?' + chatQ; });
      else if (t === 'Jual Barang' || t === 'Edit Tawaran') { if (page !== 'jual-barang.html') go(el, '', () => openSell()); }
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
    const getCards = () => [...grid.querySelectorAll('article')], cards0 = getCards(); cards0.forEach((c, i) => c.dataset.i = i);
    const GO = { 'Elektronik': 'elektronik.html', 'Elektronik & Gadget': 'elektronik.html', 'Perlengkapan Kuliah': 'perlengkapan-kuliah.html', 'Perlengkapan Kost': 'perlengkapan-kos.html',
      'Buku & Modul': 'perlengkapan-kuliah.html?kat=buku', 'Alat Medis & Kimia': 'perlengkapan-kuliah.html?kat=medis', 'Peralatan Studio': 'perlengkapan-kuliah.html?kat=studio' };
    const RX = { buku: /buku|binder|calculus|kalkulus/i, medis: /bedah|stetoskop|jas lab|medis|kimia/i, studio: /meja gambar|studio|arsitektur|rotring/i };
    const NAME = { buku: 'Buku & Modul', medis: 'Alat Medis & Kimia', studio: 'Peralatan Studio' };
    const k = new URLSearchParams(location.search).get('kat');
    if (k && RX[k]) { kat.value = NAME[k]; cards0.forEach(c => { if (!RX[k].test(c.textContent)) c.style.display = 'none'; }); }
    kat.addEventListener('change', () => { const t = GO[kat.value]; if (t) location.href = t; });
    const price = c => +c.querySelector('.text-xl').textContent.replace(/\D/g, '');
    const rate = c => parseFloat(c.querySelector('.text-amber-600').textContent.replace('★', '')) || 0;
    urut.addEventListener('change', () => {
      const v = urut.value, ord = c => +(c.dataset.i || -1);
      getCards().sort((a, b) => v === 'Harga Terendah' ? price(a) - price(b) : v === 'Harga Tertinggi' ? price(b) - price(a) : v.startsWith('Rating') ? rate(b) - rate(a) : ord(a) - ord(b))
        .forEach(c => grid.appendChild(c));
    });
    grid.addEventListener('click', async e => {
      const c = e.target.closest('article'); if (!c) return; const b = e.target.closest('button');
      if (!b) return openProduct(c, 'produk.html');
      const s = (c.querySelector('.font-semibold.text-slate-800') || {}).textContent || 'penjual', nego = b.textContent.trim().startsWith('Nego');
      if (!c.dataset.seller) { toast('Ini barang contoh dari desain, belum punya penjual terdaftar. Chat tersedia untuk barang yang diposting pengguna.'); return; }
      if (c.dataset.seller === (me() || {}).id) return toast('Ini barang Anda sendiri');
      if (nego) {
        const { error } = await sb.from('messages').insert({ receiver_id: c.dataset.seller, product_id: +c.dataset.id, body: 'Halo, apakah masih bisa nego untuk "' + c.dataset.title + '"?' });
        if (error) return toast('Gagal mengirim: ' + errTxt(error), 'err');
      }
      location.href = 'chat.html?to=' + c.dataset.seller + '&p=' + c.dataset.id;
    });
    listDb(here(), cards0, grid);
  }

  // ---------- Ulasan, follow, profil ----------
  function renderReviews(box, rows, names) {
    box.innerHTML = '';
    if (!rows.length) { const p = document.createElement('p'); p.textContent = 'Belum ada ulasan.'; p.style.cssText = 'padding:12px;color:#6B7280'; box.appendChild(p); return; }
    rows.forEach(r => {
      const n = names[r.reviewer_id] || 'Mahasiswa', c = document.createElement('div');
      c.className = 'p-4 rounded-lg bg-slate-50 border border-slate-100 mb-3';
      c.innerHTML = '<div class="flex items-center justify-between mb-2"><div class="flex items-center gap-2"><img class="w-8 h-8 rounded-full" alt=""><div><h4 class="text-sm font-bold text-slate-900"></h4><p class="text-xs text-slate-400"></p></div></div><div class="text-amber-400 text-sm"></div></div><p class="text-sm text-slate-700"></p>';
      const ps = c.querySelectorAll('p'); c.querySelector('img').src = avatar(n); c.querySelector('h4').textContent = n;
      ps[0].textContent = 'Mahasiswa • ' + ago(r.created_at); c.querySelector('.text-amber-400').textContent = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating); ps[1].textContent = r.body;
      box.appendChild(c);
    });
  }
  async function reviewsFor(id) {
    const { data } = await sb.from('reviews').select('*').eq('seller_id', id).order('created_at', { ascending: false });
    const rows = data || [], ids = [...new Set(rows.map(r => r.reviewer_id))];
    const { data: ps } = ids.length ? await sb.from('profiles').select('id,name').in('id', ids) : { data: [] };
    const names = {}; (ps || []).forEach(p => { names[p.id] = p.name; });
    return { rows, names, avg: rows.length ? (rows.reduce((a, r) => a + r.rating, 0) / rows.length).toFixed(1) : '–' };
  }
  const stat = (label, val) => {
    const l = [...document.querySelectorAll('span')].find(e => !e.children.length && e.textContent.trim() === label); if (!l) return;
    const p = l.previousElementSibling; if (p) p.textContent = val; else if (l.parentElement.firstChild.nodeType === 3) l.parentElement.firstChild.textContent = val + ' ';
  };
  async function followers(id) { const { count } = await sb.from('follows').select('*', { count: 'exact', head: true }).eq('seller_id', id); return count || 0; }
  const tile = (tpl, p) => {
    const c = tpl.cloneNode(true), im = c.querySelector('img'), h = c.querySelector('h3');
    im.src = p.image_url || BLANK; im.alt = p.title; h.textContent = p.title; h.title = p.title;
    const leaf = [...c.querySelectorAll('div,p')].filter(e => !e.children.length), pr = leaf.find(e => /^Rp/.test(norm(e.textContent)));
    if (pr) pr.textContent = rp(p.price);
    const lc = leaf.find(e => e !== pr && e.tagName === 'P'); if (lc) lc.textContent = p.location || 'Area kampus';
    c.style.cursor = 'pointer';
    c.addEventListener('click', e => { e.preventDefault(); location.href = (me() && p.seller_id === me().id ? 'produk-saya.html?id=' : 'produk.html?id=') + p.id; });
    return c;
  };
  async function ownProfile() {
    const u = me(); if (!u) return;
    const h = $('h1'); if (h) h.textContent = u.name;
    const av = $('img[alt="Alina Putri Avatar"]'); if (av) { av.src = avatar(u.name); av.alt = u.name + ' Avatar'; }
    profilProducts();
    const rv = await reviewsFor(u.id), pane = $('#pane-ulasan'); if (pane) renderReviews(pane, rv.rows, rv.names);
    stat('Rating', rv.avg); stat('Followers', await followers(u.id));
  }
  async function sellerPage() {
    const id = new URLSearchParams(location.search).get('id'), u = me(); if (!id || !u) return;
    if (id === u.id) { location.replace('profil.html'); return; }
    const fb = $('#follow-btn'), form = $('#review-form'), ta = $('#review-text');
    let on = false, fc = 0;
    const paint = () => {
      fb.textContent = on ? 'Following' : 'Follow';
      ['bg-slate-200', 'text-slate-700', 'hover:bg-slate-300'].forEach(c => fb.classList.toggle(c, on));
      ['bg-[#4e36b3]', 'hover:bg-[#432ea0]', 'text-white'].forEach(c => fb.classList.toggle(c, !on));
    };
    fb.addEventListener('click', async e => {
      e.stopImmediatePropagation();
      const r = on ? await sb.from('follows').delete().eq('seller_id', id).eq('follower_id', u.id) : await sb.from('follows').insert({ seller_id: id, follower_id: u.id });
      if (r.error) return toast('Gagal: ' + errTxt(r.error), 'err');
      on = !on; fc += on ? 1 : -1; stat('Followers', fc); paint();
    }, true);
    const sel = document.createElement('select'); sel.className = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm mb-2';
    sel.innerHTML = [5, 4, 3, 2, 1].map(n => '<option value="' + n + '">' + '★'.repeat(n) + ' (' + n + ')</option>').join(''); ta.before(sel);
    form.addEventListener('submit', async e => {
      e.preventDefault(); e.stopImmediatePropagation(); const body = ta.value.trim(); if (!body) return;
      const { error } = await sb.from('reviews').insert({ seller_id: id, reviewer_id: u.id, rating: +sel.value, body });
      if (error) return toast(error.code === '23505' ? 'Anda sudah memberi ulasan untuk penjual ini' : 'Gagal: ' + errTxt(error), 'err');
      toast('Ulasan terkirim'); setTimeout(() => location.reload(), 600);
    }, true);
    const { data: p } = await sb.from('profiles').select('id,name').eq('id', id).maybeSingle();
    if (!p) { toast('Penjual tidak ditemukan', 'err'); return; }
    $('h1').textContent = p.name; document.title = 'Profil Penjual - ' + p.name;
    const av = $('[data-purpose=seller-info] img'); if (av) { av.src = avatar(p.name); av.alt = p.name; }
    const { data: prods } = await sb.from('products').select('*').eq('seller_id', id).order('created_at', { ascending: false });
    const wrap = $('#tab-content-products > div'), tpl = wrap.querySelector('article'); wrap.innerHTML = '';
    (prods || []).forEach(x => wrap.appendChild(tile(tpl, x)));
    if (!(prods || []).length) wrap.innerHTML = '<p style="padding:12px;color:#6B7280">Belum ada barang dijual.</p>';
    const rv = await reviewsFor(id); renderReviews($('#reviews-list'), rv.rows, rv.names);
    const h2 = [...document.querySelectorAll('h2')].find(e => /Ulasan Pembeli/.test(e.textContent)); if (h2) h2.textContent = 'Ulasan Pembeli (' + rv.rows.length + ')';
    stat('Rating', rv.avg); fc = await followers(id); stat('Followers', fc);
    const { data: f0 } = await sb.from('follows').select('seller_id').eq('seller_id', id).eq('follower_id', u.id).maybeSingle(); on = !!f0; paint();
  }

  // Barang dari database di halaman kategori
  async function listDb(page, cards, grid) {
    const cat = CAT[page]; if (!cat || !cards.length) return;
    const q = new URLSearchParams(location.search).get('q');
    let qy = sb.from('products').select('*').eq('category', cat).order('created_at', { ascending: false }).limit(24);
    if (q) qy = qy.ilike('title', likeQ(q));
    const { data } = await qy; if (!data || !data.length) return;
    const ids = [...new Set(data.map(p => p.seller_id))], { data: ps } = await sb.from('profiles').select('id,name').in('id', ids);
    const nm = {}; (ps || []).forEach(p => { nm[p.id] = p.name; });
    const tpl = cards[0];
    data.slice().reverse().forEach(p => {
      const c = tpl.cloneNode(true); c.style.display = ''; c.dataset.id = p.id; c.dataset.seller = p.seller_id; c.dataset.title = p.title; delete c.dataset.i;
      const im = c.querySelector('img'); im.src = p.image_url || BLANK; im.alt = p.title;
      const h = c.querySelector('h2,h3'); h.textContent = p.title; h.title = p.title;
      c.querySelector('.text-xl').textContent = rp(p.price);
      ['.line-through', '.text-rose-500'].forEach(s => { const e = c.querySelector(s); if (e) e.remove(); });
      const sp = [...c.querySelectorAll('span')].filter(e => !e.children.length && !e.classList.contains('truncate')); if (sp[0]) sp[0].textContent = CATNAME[cat];
      const cl = c.querySelector('p'); if (cl) cl.textContent = 'Barang Baru';
      const ds = [...c.querySelectorAll('.truncate')].find(e => !e.closest('.bg-slate-50')); if (ds) ds.textContent = (p.condition === 'baru' ? 'Baru' : 'Bekas') + (p.description ? ' – ' + p.description.split('\n')[0] : '');
      const sl = c.querySelector('.font-semibold.text-slate-800'); if (sl) sl.textContent = '@' + (nm[p.seller_id] || 'penjual');
      const rt = c.querySelector('.text-amber-600'); if (rt) rt.textContent = '★ Baru';
      const lc = c.querySelector('.bg-slate-50 .truncate'); if (lc) lc.textContent = p.location || 'Area kampus';
      grid.insertBefore(c, grid.firstChild);
    });
    applyQuery();
  }

  // ---------- Pop up Jual Barang ----------
  function closeSell() { const m = $('#sellModal'); if (m) { m.remove(); document.body.style.overflow = ''; } }
  function openSell(editId) {
    if ($('#sellModal')) return;
    const o = document.createElement('div'); o.id = 'sellModal';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(17,24,39,.55);z-index:9998;display:grid;place-items:center;padding:12px';
    o.innerHTML = '<div style="position:relative;width:min(980px,100%);height:min(780px,94vh);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35)">' +
      '<iframe title="Jual Barang" src="jual-barang.html?modal=1' + (editId ? '&edit=' + editId : '') + '" style="width:100%;height:100%;border:0;background:#fff"></iframe>' +
      '<button type="button" aria-label="Tutup" style="position:absolute;top:7px;right:12px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.22);color:#fff;font-size:18px;cursor:pointer">✕</button></div>';
    o.addEventListener('click', e => { if (e.target === o) closeSell(); });
    o.querySelector('button').addEventListener('click', closeSell);
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { closeSell(); document.removeEventListener('keydown', esc); } });
    document.body.style.overflow = 'hidden'; document.body.appendChild(o);
  }
  function onSellMsg(e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.braga === 'sell-close') closeSell();
    if (e.data.braga === 'sell-done') { closeSell(); toast(e.data.edit ? 'Perubahan disimpan!' : 'Barang berhasil diposting!'); setTimeout(() => location.reload(), 900); }
  }

  return { toast, openSell, login, register, logout, guard, init, wirePage, listPage };
})();
