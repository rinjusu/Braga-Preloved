/* Braga Preloved – script bersama (Supabase: auth, database, storage) */
const Braga = (() => {
  const SB_URL = 'https://bfejikmsafzgafjfvvyv.supabase.co';
  const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJmZWppa21zYWZ6Z2FmamZ2dnl2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1ODk5NzksImV4cCI6MjExMTE2NTk3OX0.936ORnrc8PyqyeSxtUli9FPI0LBBw4wGryoL4Ah8wIw'; // kunci anon (publik), aman selama RLS aktif
  const sb = window.supabase.createClient(SB_URL, SB_KEY);
  const TOKEN = 'sb-bfejikmsafzgafjfvvyv-auth-token';
  const rd = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const me = () => rd('braga_user');
  const $ = s => document.querySelector(s);
  const norm = t => t.replace(/\s+/g, ' ').trim();
  const errTxt = e => {
    const s = e.message || String(e);
    if (/permission denied/i.test(s)) return 'Izin database belum diatur. Jalankan SQL terbaru (Supabase.sql) di Supabase.';
    if (/bucket not found/i.test(s)) return 'Bucket penyimpanan belum dibuat. Jalankan SQL terbaru (Supabase.sql).';
    if (/row-level security/i.test(s)) return 'Ditolak kebijakan keamanan (RLS). Jalankan SQL terbaru (Supabase.sql).';
    if (/notifications/i.test(s)) return 'Notifikasi belum diaktifkan di Supabase. Jalankan SQL terbaru (Supabase.sql).';
    if (/avatar_url|cover_url/i.test(s)) return 'Kolom foto profil belum ada di database. Jalankan SQL terbaru (Supabase.sql).';
    if (/Could not find the .* column|attachment_/i.test(s)) return 'Kolom lampiran belum ada di database. Jalankan SQL terbaru (Supabase.sql).';
    return s;
  };
  const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
  const BLANK = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#E5E7EB"/></svg>');
  const words = q => q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (text, q) => words(q).every(w => text.toLowerCase().includes(w));
  let saveFn = null, ownProduct = false, chatQ = '', sellerId = '', notificationPopup = null, notificationTrigger = null, notificationItems = [], notificationLoadError = '', notificationLoading = false, notificationKeyHandler = null, notificationOutsideHandler = null, notificationPositionHandler = null, searchPopup = null, searchDebounce = null, searchSeq = 0, searchKeyHandler = null, searchOutsideHandler = null, searchPositionHandler = null, searchedUsersCount = null;
  const here = () => { const p = location.pathname.split('/').pop() || 'index.html'; return p.includes('.') ? p : p + '.html'; };
  const ini = n => norm(n || '?').split(' ').map(w => w[0]).join('').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || '?';
  const avatar = n => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#E4E3FA"/><text x="48" y="62" font-family="Arial,sans-serif" font-size="38" font-weight="700" text-anchor="middle" fill="#5842BE">' + ini(n) + '</text></svg>');
  const ago = d => { const s = (Date.now() - new Date(d)) / 1000; return s < 3600 ? Math.max(1, Math.round(s / 60)) + ' menit lalu' : s < 86400 ? Math.round(s / 3600) + ' jam lalu' : Math.round(s / 86400) + ' hari lalu'; };
  const CATNAME = { elektronik: 'Elektronik', kuliah: 'Perlengkapan Kuliah', kos: 'Perlengkapan Kos', buku: 'Buku & Modul', medis: 'Alat Medis & Kimia', studio: 'Peralatan Studio', lainnya: 'Lainnya' };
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

  function closeNotifications(restoreFocus = true) {
    if (!notificationPopup) return;
    notificationPopup.remove();
    notificationPopup = null;
    if (notificationKeyHandler) document.removeEventListener('keydown', notificationKeyHandler);
    if (notificationOutsideHandler) document.removeEventListener('pointerdown', notificationOutsideHandler, true);
    if (notificationPositionHandler) {
      window.removeEventListener('resize', notificationPositionHandler);
      window.removeEventListener('scroll', notificationPositionHandler, true);
    }
    notificationKeyHandler = null;
    notificationOutsideHandler = null;
    notificationPositionHandler = null;
    if (restoreFocus && notificationTrigger && notificationTrigger.isConnected) {
      notificationTrigger.setAttribute('aria-expanded', 'false');
      notificationTrigger.removeAttribute('aria-controls');
      notificationTrigger.focus();
    }
    notificationTrigger = null;
  }

  function positionNotificationsPopup(trigger, popup) {
    if (!trigger.isConnected || !popup.isConnected) return;
    const rect = trigger.getBoundingClientRect();
    const top = Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - 180));
    const width = Math.min(440, window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
    popup.style.top = top + 'px';
    popup.style.left = left + 'px';
    popup.style.width = width + 'px';
    popup.style.maxHeight = Math.max(140, window.innerHeight - top - 12) + 'px';
  }

  function renderNotificationsPopup(user) {
    if (!notificationPopup) return;
    const list = notificationPopup.querySelector('[data-notification-list]');
    if (!list) return;
    list.replaceChildren();

    if (notificationLoading && !notificationItems.length && !notificationLoadError) {
      const empty = document.createElement('p');
      empty.textContent = 'Memuat notifikasi...';
      empty.style.cssText = 'margin:0;padding:24px 18px;text-align:center;color:#6b7280;font:14px Inter,system-ui,sans-serif';
      list.appendChild(empty);
      return;
    }
    if (notificationLoadError) {
      const error = document.createElement('p');
      error.textContent = notificationLoadError;
      error.style.cssText = 'margin:0;padding:24px 18px;text-align:center;color:#b91c1c;font:14px Inter,system-ui,sans-serif';
      list.appendChild(error);
      return;
    }
    if (!notificationItems.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Belum ada notifikasi.';
      empty.style.cssText = 'margin:0;padding:24px 18px;text-align:center;color:#6b7280;font:14px Inter,system-ui,sans-serif';
      list.appendChild(empty);
      return;
    }

    notificationItems.forEach(item => {
      const row = document.createElement('button');
      row.type = 'button';
      row.style.cssText = 'display:flex;align-items:flex-start;gap:12px;width:100%;padding:14px 16px;border:0;border-bottom:1px solid #f1f2f5;background:' + (item.unread ? '#f5f3ff' : '#fff') + ';text-align:left;cursor:pointer;font:inherit';
      const image = document.createElement('img');
      image.src = item.avatar;
      image.alt = '';
      image.style.cssText = 'width:42px;height:42px;flex:none;border-radius:50%;object-fit:cover';
      const copy = document.createElement('span');
      copy.style.cssText = 'display:block;min-width:0;flex:1';
      const title = document.createElement('span');
      title.textContent = item.actor;
      title.style.cssText = 'display:block;color:#111827;font:600 14px Inter,system-ui,sans-serif';
      const detail = document.createElement('span');
      detail.textContent = item.detail;
      detail.style.cssText = 'display:block;margin-top:3px;color:#4b5563;font:13px/1.4 Inter,system-ui,sans-serif;overflow-wrap:anywhere';
      const time = document.createElement('span');
      time.textContent = ago(item.createdAt);
      time.style.cssText = 'display:block;margin-top:6px;color:#9ca3af;font:12px Inter,system-ui,sans-serif';
      copy.append(title, detail, time);
      row.append(image, copy);
      if (item.unread) {
        const unread = document.createElement('span');
        unread.setAttribute('aria-label', 'Belum dibaca');
        unread.style.cssText = 'width:8px;height:8px;flex:none;margin-top:6px;border-radius:50%;background:#6d55d9';
        row.appendChild(unread);
      }
      row.addEventListener('click', () => {
        markNotificationsRead(user, [item.id]).finally(() => { location.href = item.href; });
      });
      list.appendChild(row);
    });
  }

  async function loadNotifications(user, reportError = false) {
    notificationLoading = true;
    renderNotificationsPopup(user);
    const { data: rows, error } = await sb.from('notifications')
      .select('id,actor_id,type,product_id,message_id,created_at,read_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) {
      notificationItems = [];
      notificationLoading = false;
      notificationLoadError = /notifications/i.test(error.message)
        ? 'Notifikasi belum diaktifkan di Supabase. Jalankan SQL terbaru di Supabase.sql.'
        : 'Gagal memuat notifikasi: ' + errTxt(error);
      if (reportError) toast(notificationLoadError, 'err');
      updateNotificationBadge();
      renderNotificationsPopup(user);
      return;
    }

    notificationLoadError = '';
    const notifications = rows || [];
    const actorIds = [...new Set(notifications.map(row => row.actor_id).filter(Boolean))];
    const productIds = [...new Set(notifications.map(row => row.product_id).filter(Boolean))];
    const messageIds = [...new Set(notifications.map(row => row.message_id).filter(Boolean))];
    const [profilesResult, productsResult, messagesResult] = await Promise.all([
      actorIds.length ? sb.from('profiles').select('id,name,avatar_url').in('id', actorIds) : Promise.resolve({ data: [], error: null }),
      productIds.length ? sb.from('products').select('id,title,image_url').in('id', productIds) : Promise.resolve({ data: [], error: null }),
      messageIds.length ? sb.from('messages').select('id,body,attachment_name,product_id').in('id', messageIds) : Promise.resolve({ data: [], error: null })
    ]);
    const relatedError = profilesResult.error || productsResult.error || messagesResult.error;
    if (relatedError) {
      notificationItems = [];
      notificationLoading = false;
      notificationLoadError = 'Gagal memuat detail notifikasi: ' + errTxt(relatedError);
      if (reportError) toast(notificationLoadError, 'err');
      updateNotificationBadge();
      renderNotificationsPopup(user);
      return;
    }
    const profiles = new Map((profilesResult.data || []).map(profile => [profile.id, profile]));
    const products = new Map((productsResult.data || []).map(product => [product.id, product]));
    const messages = new Map((messagesResult.data || []).map(message => [message.id, message]));
    const unique = new Set();
    notificationItems = notifications.flatMap(row => {
      const id = String(row.id);
      if (unique.has(id)) return [];
      unique.add(id);
      const actor = profiles.get(row.actor_id);
      const product = products.get(row.product_id);
      const message = messages.get(row.message_id);
      const type = row.type === 'message' || row.type === 'new_follower' ? row.type : 'new_product';
      const detail = type === 'message'
        ? (message && message.body) || (message && message.attachment_name ? 'Mengirim file: ' + message.attachment_name : 'Mengirim lampiran')
        : type === 'new_follower'
          ? 'Mulai mengikuti Anda'
          : product ? 'Barang baru: ' + product.title : 'Barang baru dari akun yang Anda ikuti';
      const href = type === 'message'
        ? 'chat.html?to=' + encodeURIComponent(row.actor_id) + (row.product_id ? '&p=' + encodeURIComponent(row.product_id) : '')
        : type === 'new_follower' && row.actor_id
          ? 'profil-penjual.html?id=' + encodeURIComponent(row.actor_id)
          : row.product_id ? 'marketplace.html?view=detail&id=' + encodeURIComponent(row.product_id) : 'marketplace.html';
      return [{
        id,
        type,
        actor: actor && actor.name || 'Pengguna',
        avatar: actor && actor.avatar_url || avatar(actor && actor.name || 'Pengguna'),
        detail,
        createdAt: row.created_at,
        unread: !row.read_at,
        href
      }];
    });
    notificationLoading = false;
    updateNotificationBadge();
    renderNotificationsPopup(user);
  }

  function updateNotificationBadge() {
    const dot = document.querySelector('.nav__ikon [aria-label="Notifikasi"] .dot');
    const unreadCount = notificationItems.filter(item => item.unread).length;
    if (dot) {
      dot.hidden = unreadCount === 0;
      dot.setAttribute('aria-label', unreadCount ? unreadCount + ' notifikasi belum dibaca' : 'Tidak ada notifikasi baru');
    }
  }

  async function markNotificationsRead(user, ids) {
    const unreadIds = ids.filter(id => notificationItems.some(item => item.id === id && item.unread));
    if (!unreadIds.length) return;
    const { error } = await sb.from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('user_id', user.id)
      .in('id', unreadIds)
      .is('read_at', null);
    if (error) {
      toast('Gagal menandai notifikasi dibaca: ' + errTxt(error), 'err');
      return;
    }
    notificationItems = notificationItems.map(item => unreadIds.includes(item.id) ? Object.assign({}, item, { unread: false }) : item);
    updateNotificationBadge();
    renderNotificationsPopup(user);
  }

  function initNotifications(user) {
    updateNotificationBadge();
    loadNotifications(user);
    sb.channel('notifications-' + user.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: 'user_id=eq.' + user.id }, async () => {
        await loadNotifications(user);
        if (notificationItems.some(item => item.unread)) toast('Anda memiliki notifikasi baru.');
      })
      .subscribe(status => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          notificationLoadError = 'Realtime notifikasi belum aktif. Jalankan SQL terbaru di Supabase.sql.';
          renderNotificationsPopup(user);
          if (notificationPopup) toast(notificationLoadError, 'err');
        }
      });
  }

  function toggleNotifications(trigger, user) {
    if (notificationPopup) {
      closeNotifications();
      return;
    }
    const popup = document.createElement('div');
    popup.id = 'braga-notifications-popup';
    popup.setAttribute('data-purpose', 'notifications-popup');
    popup.style.cssText = 'position:fixed;z-index:10000;display:flex;flex-direction:column;overflow:hidden;border:1px solid #e5e7eb;border-radius:18px;background:#fff;box-shadow:0 12px 36px rgba(17,24,39,.18);pointer-events:auto';
    const panel = document.createElement('section');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Notifikasi');
    panel.style.cssText = 'display:flex;min-height:0;flex:1;flex-direction:column';
    const heading = document.createElement('div');
    heading.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid #eeeef2;background:#fff';
    const title = document.createElement('h2');
    title.textContent = 'Notifikasi';
    title.style.cssText = 'margin:0;color:#111827;font:700 17px Inter,system-ui,sans-serif';
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Tutup notifikasi');
    close.textContent = '×';
    close.style.cssText = 'display:grid;width:34px;height:34px;place-items:center;border:0;border-radius:50%;background:#f3f4f6;color:#4b5563;cursor:pointer;font:24px/1 Inter,system-ui,sans-serif';
    close.addEventListener('click', closeNotifications);
    heading.append(title, close);
    const list = document.createElement('div');
    list.setAttribute('data-notification-list', '');
    list.style.cssText = 'min-height:0;overflow:auto;background:#fff';
    panel.append(heading, list);
    popup.appendChild(panel);

    notificationPopup = popup;
    notificationTrigger = trigger;
    notificationKeyHandler = e => { if (e.key === 'Escape') closeNotifications(); };
    document.addEventListener('keydown', notificationKeyHandler);
    notificationOutsideHandler = e => {
      if (!popup.contains(e.target) && !trigger.contains(e.target)) closeNotifications(false);
    };
    document.addEventListener('pointerdown', notificationOutsideHandler, true);
    notificationPositionHandler = () => positionNotificationsPopup(trigger, popup);
    window.addEventListener('resize', notificationPositionHandler);
    window.addEventListener('scroll', notificationPositionHandler, true);
    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-controls', popup.id);
    document.body.appendChild(popup);
    notificationPositionHandler();
    renderNotificationsPopup(user);
    loadNotifications(user, true).then(() => {
      if (notificationPopup !== popup) return;
      const unreadIds = notificationItems.filter(item => item.unread).map(item => item.id);
      markNotificationsRead(user, unreadIds);
    });
  }

  // ---------- Auth ----------
  async function cacheProfile(user) {
    const { data: p } = await sb.from('profiles').select('name,nim,avatar_url,cover_url').eq('id', user.id).maybeSingle();
    const u = { id: user.id, name: (p && p.name) || (user.user_metadata && user.user_metadata.name) || user.email, nim: p && p.nim, email: user.email, sub: 'Mahasiswa', avatar_url: p && p.avatar_url, cover_url: p && p.cover_url };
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
    try { await sb.auth.signOut(); } catch (e) {}
    try { localStorage.removeItem('braga_user'); } catch (e) {}
    return { ok: true };
  }
  async function requestReset(id) {
    let email = (id || '').trim();
    if (!email) return { ok: false, msg: 'Isi email terlebih dahulu.' };
    if (!email.includes('@')) {
      const { data } = await sb.rpc('login_email', { p_nim: email });
      email = data || '';
    }
    // Selalu sukses di sisi UI agar tidak membocorkan akun yang terdaftar.
    if (email) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: new URL('reset-password.html', location.href).href });
      if (error && /rate|seconds/i.test(error.message)) return { ok: false, msg: 'Terlalu sering meminta. Coba lagi sebentar.' };
    }
    return { ok: true };
  }
  async function updatePassword(pass) {
    if (!pass || pass.length < 6) return { ok: false, msg: 'Password minimal 6 karakter.' };
    const { data } = await sb.auth.getSession();
    if (!data.session) return { ok: false, msg: 'Tautan reset tidak valid atau kedaluwarsa. Minta tautan baru.' };
    const { error } = await sb.auth.updateUser({ password: pass });
    if (error) return { ok: false, msg: error.message };
    try { await sb.auth.signOut(); } catch (e) {}
    try { localStorage.removeItem('braga_user'); } catch (e) {}
    return { ok: true };
  }
  async function logout() {
    try { await sb.auth.signOut(); } catch (e) {}
    try { localStorage.removeItem('braga_user'); } catch (e) {}
    location.href = 'login.html';
  }
  // ---------- Mode tamu (halaman tetap bisa dibuka tanpa login) ----------
  let guestMode = false;
  // Hanya izinkan tujuan internal (mis. "marketplace.html?view=kos"), cegah open redirect.
  function safeTarget(t) {
    if (!t || typeof t !== 'string') return '';
    if (/[\\:]/.test(t) || t.indexOf('//') > -1) return '';
    return /^[a-z0-9][a-z0-9._-]*\.html([?#].*)?$/i.test(t) ? t : '';
  }
  function authNext() { return safeTarget(new URLSearchParams(location.search).get('next')) || 'dashboard.html'; }
  function loginUrl(next) { const t = safeTarget(next); return 'login.html' + (t ? '?next=' + encodeURIComponent(t) : ''); }
  function goLogin(next) { location.href = loginUrl(next); }

  // guard(false): wajib login | guard(true): halaman login/daftar, lempar ke beranda jika sudah login
  // guard(false, true): halaman publik – tamu boleh lihat, semua interaksi diarahkan ke login.
  function guard(isAuthPage, allowGuest) {
    const has = !!(rd(TOKEN) && me());
    if (isAuthPage && has) { location.replace(authNext()); return; }
    if (!isAuthPage && !has) {
      if (allowGuest) {
        guestMode = true;
        document.documentElement.classList.add('braga-guest');
        return;
      }
      location.replace('login.html');
    }
  }

  // ---------- Pencarian & filter ----------
  const profileHref = id => id && id === (me() || {}).id ? 'profil.html' : 'profil-penjual.html?id=' + encodeURIComponent(id);

  async function searchProfiles(q, limit = 8) {
    const clean = (q || '').replace(/[(),"\\*%_]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return { data: [], error: null };
    const pattern = '%' + clean + '%';
    const { data, error } = await sb.from('profiles')
      .select('id,name,nim,avatar_url')
      .or('name.ilike.' + pattern + ',nim.ilike.' + pattern)
      .order('name', { ascending: true })
      .limit(limit);
    return { data: data || [], error };
  }

  function closeSearchPopup() {
    if (searchDebounce) { clearTimeout(searchDebounce); searchDebounce = null; }
    if (searchPopup) { searchPopup.remove(); searchPopup = null; }
    if (searchKeyHandler) { document.removeEventListener('keydown', searchKeyHandler); searchKeyHandler = null; }
    if (searchOutsideHandler) { document.removeEventListener('pointerdown', searchOutsideHandler, true); searchOutsideHandler = null; }
    if (searchPositionHandler) {
      window.removeEventListener('resize', searchPositionHandler);
      window.removeEventListener('scroll', searchPositionHandler, true);
      searchPositionHandler = null;
    }
  }

  function positionSearchPopup(wrap, popup) {
    if (!wrap.isConnected || !popup.isConnected) return;
    const rect = wrap.getBoundingClientRect();
    const top = Math.max(8, Math.min(rect.bottom + 8, window.innerHeight - 160));
    const width = Math.min(Math.max(rect.width, 300), window.innerWidth - 24);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    popup.style.top = top + 'px';
    popup.style.left = left + 'px';
    popup.style.width = width + 'px';
    popup.style.maxHeight = Math.max(160, window.innerHeight - top - 14) + 'px';
  }

  function renderSearchPopup(inp, q, { users = [], products = [], error = '', loading = false }) {
    const wrap = inp.closest('.nav__cari') || inp.parentElement;
    if (!wrap) return;
    if (!searchPopup) {
      const popup = document.createElement('div');
      popup.id = 'braga-search-popup';
      popup.setAttribute('data-purpose', 'search-popup');
      popup.setAttribute('role', 'region');
      popup.setAttribute('aria-label', 'Hasil pencarian');
      popup.style.cssText = 'position:fixed;z-index:10000;display:flex;flex-direction:column;overflow:hidden;border:1px solid #e5e7eb;border-radius:16px;background:#fff;box-shadow:0 12px 36px rgba(17,24,39,.16);font-family:Inter,system-ui,sans-serif';
      const body = document.createElement('div');
      body.setAttribute('data-search-results', '');
      body.style.cssText = 'min-height:0;overflow-y:auto;padding:6px 0;background:#fff';
      popup.appendChild(body);

      searchPopup = popup;
      searchKeyHandler = e => { if (e.key === 'Escape') closeSearchPopup(); };
      document.addEventListener('keydown', searchKeyHandler);
      searchOutsideHandler = e => {
        if (!popup.contains(e.target) && !wrap.contains(e.target)) closeSearchPopup();
      };
      document.addEventListener('pointerdown', searchOutsideHandler, true);
      searchPositionHandler = () => positionSearchPopup(wrap, popup);
      window.addEventListener('resize', searchPositionHandler);
      window.addEventListener('scroll', searchPositionHandler, true);
      document.body.appendChild(popup);
      searchPositionHandler();
    }

    const body = searchPopup.querySelector('[data-search-results]');
    if (!body) return;
    body.replaceChildren();

    const messageRow = (text, color) => {
      const p = document.createElement('p');
      p.textContent = text;
      p.style.cssText = 'margin:0;padding:18px 16px;text-align:center;font:500 13px Inter,system-ui,sans-serif;color:' + color;
      body.appendChild(p);
    };

    if (loading) return messageRow('Mencari pengguna & barang...', '#6b7280');
    if (error) return messageRow(error, '#b91c1c');
    if (!users.length && !products.length) return messageRow('Tidak ada pengguna atau barang untuk “' + q + '”.', '#6b7280');

    const sectionTitle = label => {
      const h = document.createElement('div');
      h.textContent = label;
      h.style.cssText = 'padding:8px 14px 4px;font:700 11px Inter,system-ui,sans-serif;letter-spacing:.06em;color:#6b7280;text-transform:uppercase';
      return h;
    };

    const makeRow = (imgSrc, titleText, subText, rightText, rounded, onClick) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.style.cssText = 'display:flex;align-items:center;gap:12px;width:100%;padding:9px 14px;border:0;background:#fff;text-align:left;cursor:pointer;font:inherit';
      row.addEventListener('mouseenter', () => { row.style.background = '#f5f3ff'; });
      row.addEventListener('mouseleave', () => { row.style.background = '#fff'; });
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = '';
      img.style.cssText = 'width:38px;height:38px;flex:none;object-fit:cover;background:#eef0ff;border-radius:' + (rounded ? '50%' : '8px');
      const copy = document.createElement('span');
      copy.style.cssText = 'min-width:0;flex:1';
      const title = document.createElement('span');
      title.textContent = titleText;
      title.style.cssText = 'display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#111827;font:600 14px Inter,system-ui,sans-serif';
      const sub = document.createElement('span');
      sub.textContent = subText;
      sub.style.cssText = 'display:block;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#6b7280;font:500 12px Inter,system-ui,sans-serif';
      copy.append(title, sub);
      row.append(img, copy);
      if (rightText) {
        const badge = document.createElement('span');
        badge.textContent = rightText;
        badge.style.cssText = 'flex:none;color:#4f46e5;font:600 12px Inter,system-ui,sans-serif';
        row.appendChild(badge);
      }
      row.addEventListener('click', () => { closeSearchPopup(); onClick(); });
      return row;
    };

    const currentUser = me();
    if (users.length) {
      body.appendChild(sectionTitle('Pengguna'));
      users.forEach(user => {
        const name = user.name || 'Pengguna';
        const isSelf = currentUser && user.id === currentUser.id;
        const sub = user.nim ? 'NIM ' + user.nim : 'Mahasiswa Braga';
        body.appendChild(makeRow(
          user.avatar_url || avatar(name),
          isSelf ? name + ' (Anda)' : name,
          sub,
          'Profil →',
          true,
          () => { location.href = profileHref(user.id); }
        ));
      });
    }

    if (products.length) {
      body.appendChild(sectionTitle('Barang'));
      products.forEach(product => {
        body.appendChild(makeRow(
          product.image_url || BLANK,
          product.title,
          rp(product.price),
          '',
          false,
          () => { location.href = 'marketplace.html?view=detail&id=' + encodeURIComponent(product.id); }
        ));
      });
    }

    const footer = document.createElement('button');
    footer.type = 'button';
    footer.textContent = 'Lihat semua hasil untuk “' + q + '”';
    footer.style.cssText = 'display:block;width:100%;padding:10px 14px;border:0;border-top:1px solid #f1f2f5;background:#fafafa;color:#4f46e5;font:600 13px Inter,system-ui,sans-serif;text-align:center;cursor:pointer';
    footer.addEventListener('mouseenter', () => { footer.style.background = '#eef0ff'; });
    footer.addEventListener('mouseleave', () => { footer.style.background = '#fafafa'; });
    footer.addEventListener('click', () => { closeSearchPopup(); doSearch(inp); });
    body.appendChild(footer);
  }

  function runLiveSearch(inp) {
    const q = inp.value.trim();
    if (!q) {
      searchSeq++;
      closeSearchPopup();
      return;
    }
    const seq = ++searchSeq;
    if (!searchPopup) renderSearchPopup(inp, q, { loading: true });
    if (searchDebounce) clearTimeout(searchDebounce);
    searchDebounce = setTimeout(async () => {
      const [usersRes, productsRes] = await Promise.all([
        searchProfiles(q, 5),
        sb.from('products').select('id,title,price,image_url,category').ilike('title', likeQ(q)).order('created_at', { ascending: false }).limit(5)
      ]);
      if (seq !== searchSeq || inp.value.trim() !== q) return;
      const err = usersRes.error || productsRes.error;
      if (err) {
        renderSearchPopup(inp, q, { error: 'Gagal mencari: ' + errTxt(err) });
        return;
      }
      renderSearchPopup(inp, q, { users: usersRes.data, products: productsRes.data || [] });
    }, 200);
  }

  function updateQueryBanner(q, productCount) {
    const nav = $('.nav');
    if (!q || !nav) return;
    const old = $('#qBanner');
    if (old) old.remove();
    const b = document.createElement('div');
    b.id = 'qBanner';
    b.style.cssText = 'margin:16px auto 0;max-width:1400px;padding:0 24px;font:600 14px Inter,system-ui,sans-serif;color:#374151';
    const summary = productCount + ' barang' + (searchedUsersCount !== null ? ', ' + searchedUsersCount + ' pengguna' : '');
    b.append(document.createTextNode('Hasil untuk “' + q + '”: ' + summary + ' · '));
    const clear = document.createElement('a');
    clear.href = location.pathname.split('/').pop() || 'dashboard.html';
    clear.textContent = 'Hapus pencarian';
    clear.style.color = '#4F46E5';
    b.appendChild(clear);
    nav.after(b);
  }

  async function renderUserSearchResults(q) {
    if (!q) return;
    const { data: users, error } = await searchProfiles(q, 24);
    if (error) {
      toast('Gagal mencari pengguna: ' + errTxt(error), 'err');
      return;
    }
    searchedUsersCount = users.length;
    const sel = document.body.dataset.items;
    const visibleProducts = sel ? [...document.querySelectorAll(sel)].filter(c => c.style.display !== 'none').length : 0;
    updateQueryBanner(q, visibleProducts);

    const oldSection = $('#braga-user-search-results');
    if (oldSection) oldSection.remove();
    if (!users.length) return;

    const section = document.createElement('section');
    section.id = 'braga-user-search-results';
    section.setAttribute('aria-label', 'Pengguna yang cocok');
    section.style.cssText = 'margin:16px auto 0;max-width:1400px;padding:0 24px;font-family:Inter,system-ui,sans-serif';

    const heading = document.createElement('h2');
    heading.textContent = 'Pengguna Ditemukan (' + users.length + ')';
    heading.style.cssText = 'margin:0 0 12px;font:700 16px Inter,system-ui,sans-serif;color:#111827';
    section.appendChild(heading);

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px';

    const currentUser = me();
    users.forEach(user => {
      const name = user.name || 'Pengguna';
      const isSelf = currentUser && user.id === currentUser.id;
      const card = document.createElement('div');
      card.style.cssText = 'display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid #e5e7eb;border-radius:16px;background:#fff;box-shadow:0 1px 3px rgba(17,24,39,.05)';

      const img = document.createElement('img');
      img.src = user.avatar_url || avatar(name);
      img.alt = name;
      img.style.cssText = 'width:46px;height:46px;flex:none;border-radius:50%;object-fit:cover;background:#eef0ff;cursor:pointer';
      img.addEventListener('click', () => { location.href = profileHref(user.id); });

      const info = document.createElement('div');
      info.style.cssText = 'min-width:0;flex:1;cursor:pointer';
      info.addEventListener('click', () => { location.href = profileHref(user.id); });
      const title = document.createElement('div');
      title.textContent = isSelf ? name + ' (Anda)' : name;
      title.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 14px Inter,system-ui,sans-serif;color:#111827';
      const sub = document.createElement('div');
      sub.textContent = user.nim ? 'NIM ' + user.nim : 'Mahasiswa Braga';
      sub.style.cssText = 'margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 12px Inter,system-ui,sans-serif;color:#6b7280';
      info.append(title, sub);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:6px;flex:none';
      const profileBtn = document.createElement('a');
      profileBtn.href = profileHref(user.id);
      profileBtn.textContent = 'Profil';
      profileBtn.style.cssText = 'padding:7px 11px;border-radius:10px;background:#eef0ff;color:#4338ca;font:600 12px Inter,system-ui,sans-serif;text-decoration:none';
      actions.appendChild(profileBtn);
      if (!isSelf) {
        const chatBtn = document.createElement('a');
        chatBtn.href = 'chat.html?to=' + encodeURIComponent(user.id);
        chatBtn.textContent = 'Chat';
        chatBtn.style.cssText = 'padding:7px 11px;border-radius:10px;background:#4f46e5;color:#fff;font:600 12px Inter,system-ui,sans-serif;text-decoration:none';
        actions.appendChild(chatBtn);
      }

      card.append(img, info, actions);
      grid.appendChild(card);
    });

    section.appendChild(grid);
    const anchor = $('#qBanner') || $('.nav');
    if (anchor) anchor.after(section);
  }

  function applyQuery() {
    const q = new URLSearchParams(location.search).get('q'), sel = document.body.dataset.items;
    if (!sel) return;
    const inp = $('#navSearch');
    let n = 0;
    if (q) {
      if (inp) inp.value = q;
      document.querySelectorAll(sel).forEach(c => { const ok = match(c.textContent, q); c.style.display = ok ? '' : 'none'; if (ok) n++; });
    }
    document.querySelectorAll('[data-listing-grid]').forEach(grid => {
      const empty = grid.querySelector('[data-list-status]');
      if (!empty) return;
      const visible = [...grid.querySelectorAll('article')].some(card => card.style.display !== 'none');
      empty.hidden = visible;
      if (!visible && q) empty.textContent = 'Tidak ada barang yang cocok dengan pencarian.';
    });
    if (!q) return;
    document.querySelectorAll('.seksi').forEach(s => { s.style.display = [...s.querySelectorAll('.card')].some(c => c.style.display !== 'none') ? '' : 'none'; });
    updateQueryBanner(q, n);
  }

  // ---------- Produk ----------
  function openProduct(c) {
    if (c.dataset.id) {
      location.href = 'marketplace.html?view=detail&id=' + encodeURIComponent(c.dataset.id);
      return;
    }
    const title = c.querySelector('.card__title,h2,h3')?.textContent.trim();
    location.href = 'marketplace.html?view=kuliah' + (title ? '&q=' + encodeURIComponent(title) : '');
  }

  // Mengisi detail barang dari Supabase.
  function fillAny(x) {
    const h = $('h1'); if (!h) return;
    h.textContent = x.t; document.title = 'Braga Preloved Mahasiswa - ' + x.t;
    const sec = h.closest('section') || document;
    const prices = [...sec.querySelectorAll('[data-product-price],span,div')].filter(e => !e.children.length && (e.hasAttribute('data-product-price') || /^Rp\s?[\d.]+$/.test(norm(e.textContent))));
    if (prices[0] && x.p) prices[0].textContent = x.p;
    const origEl = sec.querySelector('[data-product-original-price]');
    if (origEl) {
      if (x.o) { origEl.textContent = x.o; origEl.hidden = false; }
      else { origEl.textContent = ''; origEl.hidden = true; }
    } else if (prices[1]) {
      if (x.o) prices[1].textContent = x.o; else prices[1].remove();
    }
    const lk = [...sec.querySelectorAll('p,div')].find(e => !e.children.length && norm(e.textContent) === 'Lokasi:');
    if (lk && x.l && lk.nextElementSibling) lk.nextElementSibling.textContent = x.l;
    const im = $('[data-purpose=product-gallery] img') || $('main img'), ims = x.imgs && x.imgs.length ? x.imgs : (x.i ? [x.i] : []);
    if (im && ims.length) {
      im.src = ims[0]; im.alt = x.t; const g = im.closest('section') || im.parentElement.parentElement;
      const thumbWrap = g.querySelector('[data-purpose=product-thumbnails]');
      if (thumbWrap) {
        thumbWrap.replaceChildren();
        if (ims.length > 1) {
          thumbWrap.hidden = false;
          const setActive = idx => {
            im.src = ims[idx];
            [...thumbWrap.children].forEach((btn, i) => {
              btn.classList.toggle('border-[#563DE0]', i === idx);
              btn.classList.toggle('border-transparent', i !== idx);
              btn.classList.toggle('opacity-60', i !== idx);
              btn.setAttribute('aria-pressed', String(i === idx));
            });
          };
          ims.forEach((u, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.setAttribute('aria-label', 'Lihat foto ' + (idx + 1));
            btn.className = 'h-20 w-20 flex-none overflow-hidden rounded-xl border-2 bg-slate-100 transition hover:opacity-100 cursor-pointer';
            const tImg = document.createElement('img');
            tImg.src = u; tImg.alt = x.t + ' ' + (idx + 1);
            tImg.className = 'h-full w-full object-cover';
            btn.appendChild(tImg);
            btn.addEventListener('click', () => setActive(idx));
            thumbWrap.appendChild(btn);
          });
          setActive(0);
        } else {
          thumbWrap.hidden = true;
        }
      } else {
        const thumbs = [...g.querySelectorAll('img')].filter(o => o !== im), tb = thumbs[0] && (thumbs[0].closest('button') || thumbs[0]);
        if (ims.length > 1 && tb && !tb.parentElement.contains(im)) {
          const wrap = tb.parentElement, tpl = tb.cloneNode(true); wrap.innerHTML = '';
          ims.forEach(u => { const c = tpl.cloneNode(true); (c.tagName === 'IMG' ? c : c.querySelector('img')).src = u; c.style.cursor = 'pointer'; c.addEventListener('click', () => { im.src = u; }); wrap.appendChild(c); });
        } else thumbs.forEach(o => { (o.closest('button') || o).style.display = 'none'; });
      }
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
    const sa = $('[data-purpose=seller-profile-card] img, [data-purpose=seller-card] img'); if (sa && x.s) { sa.src = x.sa || avatar(x.s); sa.alt = x.s; }
  }
  async function fillProduct() {
    const q = new URLSearchParams(location.search), id = q.get('id');
    if (id) {
      const detail = $('#product-detail'), empty = $('#product-detail-empty');
      if (detail) detail.hidden = true;
      if (empty) { empty.hidden = false; empty.textContent = 'Memuat detail barang dari Supabase...'; }
      const { data: p, error } = await sb.from('products').select('*').eq('id', id).maybeSingle();
      if (error || !p) {
        const message = error ? 'Gagal memuat detail barang: ' + errTxt(error) : 'Barang tidak ditemukan di Supabase.';
        if (empty) empty.textContent = message;
        toast(message, 'err');
        return;
      }
      const u = me(), own = !!u && p.seller_id === u.id;
      ownProduct = own; sellerId = p.seller_id; chatQ = 'to=' + p.seller_id + '&p=' + p.id;
      const { data: s, error: sellerError } = await sb.from('profiles').select('name,avatar_url').eq('id', p.seller_id).maybeSingle();
      if (sellerError) toast('Gagal memuat profil penjual: ' + errTxt(sellerError), 'err');
      fillAny({ t: p.title, p: rp(p.price), o: (p.original_price && Number(p.original_price) > Number(p.price)) ? rp(p.original_price) : '', l: p.location || 'Area kampus', i: p.image_url || BLANK, imgs: p.images, k: p.condition === 'baru' ? 'Baru' : 'Bekas', d: p.description, s: s && s.name || 'Penjual', sa: s && s.avatar_url || '' });
      if (empty) empty.hidden = true;
      if (detail) detail.hidden = false;
      if (own) { const b = [...document.querySelectorAll('button')].find(e => norm(e.textContent) === 'Chat dengan Penjual'); if (b) b.style.display = 'none'; }
      loadProductRecommendations(p);
    }
  }

  async function loadProductRecommendations(product) {
    const grid = $('[data-recommendation-grid]');
    const status = $('[data-recommendation-status]');
    if (!grid || !status) return;

    let query = sb.from('products').select('*').neq('id', product.id)
      .order('created_at', { ascending: false }).limit(10);
    if (product.category) query = query.eq('category', product.category);
    let { data, error } = await query;
    if (error) {
      status.textContent = 'Gagal memuat rekomendasi: ' + errTxt(error);
      toast('Gagal memuat rekomendasi barang: ' + errTxt(error), 'err');
      return;
    }

    if (!data || !data.length) {
      const fallback = await sb.from('products').select('*').neq('id', product.id)
        .order('created_at', { ascending: false }).limit(10);
      data = fallback.data;
      error = fallback.error;
      if (error) {
        status.textContent = 'Gagal memuat rekomendasi: ' + errTxt(error);
        toast('Gagal memuat rekomendasi barang: ' + errTxt(error), 'err');
        return;
      }
    }

    grid.replaceChildren();
    if (!data || !data.length) {
      status.textContent = 'Belum ada barang lain untuk direkomendasikan.';
      return;
    }

    status.hidden = true;
    data.forEach(item => {
      const link = document.createElement('a');
      link.href = 'marketplace.html?view=detail&id=' + encodeURIComponent(item.id);
      link.className = 'group flex h-[240px] w-36 flex-none flex-col overflow-hidden bg-white p-1.5 transition hover:shadow-md sm:w-[155px]';

      const image = document.createElement('img');
      image.src = item.image_url || BLANK;
      image.alt = item.title || 'Barang rekomendasi';
      image.loading = 'lazy';
      image.className = 'aspect-[4/3] w-full flex-none bg-slate-100 object-cover';

      const details = document.createElement('div');
      details.className = 'flex min-h-0 flex-1 flex-col pt-1';
      const price = document.createElement('p');
      price.textContent = rp(item.price);
      price.className = 'truncate text-lg font-bold leading-tight text-indigo-600';
      const title = document.createElement('h3');
      title.textContent = item.title || 'Barang tanpa judul';
      title.title = item.title || 'Barang tanpa judul';
      title.className = 'truncate text-xs text-slate-600 group-hover:text-indigo-700';
      const locationText = document.createElement('p');
      locationText.textContent = item.location || 'Area kampus';
      locationText.className = 'mt-1 truncate text-[10px] text-slate-500';
      const action = document.createElement('span');
      action.textContent = 'Check Barang ›';
      action.className = 'mt-auto self-end pt-2 text-[8px] text-slate-400 transition group-hover:text-indigo-600';

      details.append(price, title, locationText, action);
      link.append(image, details);
      grid.appendChild(link);
    });
  }

  async function dashboardNew() {
    const list = $('[data-dashboard-product-list]'); if (!list) return;
    const q = new URLSearchParams(location.search).get('q');
    let qy = sb.from('products').select('*').order('created_at', { ascending: false }).limit(q ? 24 : 12);
    if (q) qy = qy.ilike('title', likeQ(q));
    const { data, error } = await qy;
    const status = list.querySelector('.dashboard-list-status');
    if (error) {
      if (status) status.textContent = 'Gagal memuat barang: ' + errTxt(error);
      toast('Gagal memuat barang: ' + errTxt(error), 'err');
      return;
    }
    if (!data || !data.length) {
      if (status) status.textContent = q ? 'Tidak ada barang yang cocok dengan pencarian.' : 'Belum ada barang di Supabase.';
      return;
    }
    if (status) status.remove();
    data.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card';
      card.dataset.id = p.id;
      const media = document.createElement('div');
      media.className = 'card__media';
      const image = document.createElement('img');
      image.src = p.image_url || BLANK;
      image.alt = p.title;
      image.loading = 'lazy';
      media.appendChild(image);
      const badge = document.createElement('span');
      badge.className = 'badge badge--new';
      badge.textContent = p.condition === 'baru' ? 'Baru' : 'Bekas';
      media.appendChild(badge);
      card.appendChild(media);
      const title = document.createElement('h3');
      title.className = 'card__title';
      title.textContent = p.title;
      card.appendChild(title);
      const price = document.createElement('div');
      price.className = 'card__price';
      const amount = document.createElement('strong');
      amount.textContent = rp(p.price);
      price.appendChild(amount);
      if (p.original_price && Number(p.original_price) > Number(p.price)) {
        const orig = document.createElement('s');
        orig.textContent = rp(p.original_price);
        price.appendChild(orig);
      }
      card.appendChild(price);
      const locationText = document.createElement('div');
      locationText.className = 'card__loc';
      locationText.textContent = '📍 ' + (p.location || 'Lokasi belum diisi');
      card.appendChild(locationText);
      card.addEventListener('click', () => openProduct(card));
      list.appendChild(card);
    });
    applyQuery();
  }

  async function mine() {
    const u = me(); if (!u) return [];
    const { data } = await sb.from('products').select('*').eq('seller_id', u.id).order('created_at', { ascending: false });
    return data || [];
  }
  function productStoragePaths(p, userId) {
    const marker = '/storage/v1/object/public/produk/';
    const urls = [...(Array.isArray(p.images) ? p.images : []), p.image_url].filter(Boolean);
    const paths = new Set();
    urls.forEach(url => {
      const idx = String(url).indexOf(marker);
      if (idx === -1) return;
      const raw = String(url).slice(idx + marker.length).split('?')[0];
      try {
        const decoded = decodeURIComponent(raw);
        if (decoded && (!userId || decoded.startsWith(userId + '/'))) paths.add(decoded);
      } catch (e) {}
    });
    return [...paths];
  }
  async function deleteOffer(p) {
    const u = me(); if (!u) return { error: new Error('Silakan masuk terlebih dahulu.') };
    const { error } = await sb.from('products').delete().eq('id', p.id).eq('seller_id', u.id);
    if (error) return { error };
    const paths = productStoragePaths(p, u.id);
    if (paths.length) {
      try { await sb.storage.from('produk').remove(paths); } catch (e) {}
    }
    return { error: null };
  }
  async function renderPosts() {
    const parent = $('[data-purpose=offer-list]'); if (!parent) return;
    parent.replaceChildren();
    const data = await mine();
    data.forEach(p => {
      const c = document.createElement('article');
      c.className = 'flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-gray-200 bg-white p-4 shadow-sm';
      const content = document.createElement('div');
      const imageBox = document.createElement('div');
      imageBox.className = 'mb-3.5 h-44 w-full overflow-hidden rounded-xl bg-gray-100';
      const im = document.createElement('img');
      im.className = 'h-full w-full object-cover';
      im.src = p.image_url || BLANK;
      im.alt = p.title;
      im.loading = 'lazy';
      imageBox.appendChild(im);
      const h = document.createElement('h3');
      h.className = 'mb-4 text-sm font-bold leading-snug text-gray-900';
      h.textContent = p.title;
      content.append(imageBox, h);
      const actions = document.createElement('div');
      actions.className = 'mt-auto flex flex-col gap-2';
      const btn = document.createElement('button');
      btn.className = 'w-full rounded-lg bg-[#5842be] px-3 py-2 text-center text-xs font-semibold text-white shadow-sm transition hover:bg-[#4a36a8] disabled:cursor-not-allowed disabled:opacity-60';
      btn.type = 'button';
      btn.textContent = 'Edit Tawaran';
      btn.addEventListener('click', () => openSell(p.id));
      const delBtn = document.createElement('button');
      delBtn.className = 'w-full rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60';
      delBtn.type = 'button';
      delBtn.textContent = 'Hapus Tawaran';
      delBtn.addEventListener('click', async () => {
        if (!confirm('Hapus tawaran "' + p.title + '"? Barang yang sudah dihapus tidak bisa dikembalikan.')) return;
        delBtn.disabled = true;
        btn.disabled = true;
        delBtn.textContent = 'Menghapus...';
        const { error } = await deleteOffer(p);
        if (error) {
          delBtn.disabled = false;
          btn.disabled = false;
          delBtn.textContent = 'Hapus Tawaran';
          return toast('Gagal menghapus tawaran: ' + errTxt(error), 'err');
        }
        toast('Tawaran berhasil dihapus');
        await renderPosts();
      });
      actions.append(btn, delBtn);
      c.append(content, actions);
      [h, im].forEach(e => e.addEventListener('click', () => { location.href = 'marketplace.html?view=detail&id=' + encodeURIComponent(p.id); }));
      parent.appendChild(c);
    });
    if (!data.length) {
      const m = document.createElement('p');
      m.textContent = 'Belum ada tawaran. Klik "Jual Barang" untuk memposting barang pertama Anda.';
      m.style.cssText = 'padding:12px;color:#6B7280';
      parent.appendChild(m);
    }
  }
  async function profilProducts() {
    const parent = $('#pane-produk .grid'); if (!parent) return;
    parent.replaceChildren();
    const data = await mine();
    data.forEach(p => parent.appendChild(tile(p)));
    if (!data.length) {
      const m = document.createElement('p');
      m.textContent = 'Belum ada barang dijual.';
      m.style.cssText = 'padding:12px;color:#6B7280';
      parent.appendChild(m);
    }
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
    f.querySelectorAll('[data-purpose=form-actions] button')[1].addEventListener('click', () => { if (modal) parent.postMessage({ braga: 'sell-close' }, location.origin); else location.href = editId ? 'akun-settings.html?tab=tawaran' : 'dashboard.html'; });
    if (editId) {
      const { data: p } = await sb.from('products').select('*').eq('id', editId).maybeSingle();
      if (p) {
        const hasDiscount = p.original_price && Number(p.original_price) > Number(p.price);
        document.getElementById('judul').value = p.title;
        document.getElementById('harga').value = hasDiscount ? p.original_price : p.price;
        if (document.getElementById('harga-diskon')) document.getElementById('harga-diskon').value = hasDiscount ? p.price : '';
        document.getElementById('kondisi').value = p.condition || ''; document.getElementById('kategori').value = p.category || '';
        document.getElementById('deskripsi').value = p.description || ''; loc = p.location || loc; if (locInput) locInput.value = loc;
        gallery = ((p.images && p.images.length) ? p.images : (p.image_url ? [p.image_url] : [])).map(src => ({ src })); if (gallery.length) { renderThumbs(); preview(gallery[0].src, 0); }
        const h = $('h1'); if (h) h.textContent = 'Edit Barang'; submit.textContent = 'Simpan';
      }
    }
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const n = v('harga').replace(/\D/g, '');
      const d = document.getElementById('harga-diskon') ? v('harga-diskon').replace(/\D/g, '') : '';
      if (!n || +n <= 0) return toast('Isi harga dengan angka', 'err');
      if (d && +d <= 0) return toast('Isi harga diskon dengan angka yang valid', 'err');
      if (d && +d >= +n) return toast('Harga diskon harus lebih kecil dari harga asli', 'err');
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
      const row = { title: v('judul'), price: d ? +d : +n, original_price: d ? +n : null, condition: v('kondisi'), category: v('kategori'), description: v('deskripsi'), image_url: imgs[0] || null, images: imgs, location: loc };
      const res = editId ? await sb.from('products').update(row).eq('id', editId) : await sb.from('products').insert(Object.assign({ seller_id: me().id }, row));
      if (res.error) return fail('Gagal menyimpan: ' + errTxt(res.error));
      if (modal) { parent.postMessage({ braga: 'sell-done', edit: !!editId }, location.origin); return; }
      toast(editId ? 'Perubahan disimpan!' : 'Barang berhasil diposting!'); setTimeout(() => { location.href = 'akun-settings.html?tab=tawaran'; }, 900);
    });
  }

  // ---------- Chat & Akun ----------
  async function chat() {
    const u = me(); if (!u) return;
    const q = new URLSearchParams(location.search);
    const sendProductGreeting = q.get('greeting') === '1';
    const box = $('[data-purpose=messages-container]'), list = $('[data-purpose=contact-list]'), inp = $('[data-purpose=chat-input-container] input'), hd = $('[data-purpose=chat-header]');
    const layout = $('[data-purpose=chat-layout-body]'), backBtn = $('[data-purpose=chat-back]');
    const makeBubble = outgoing => {
      const row = document.createElement('div');
      row.className = outgoing ? 'flex items-start justify-end gap-2' : 'flex items-start gap-2';
      const content = document.createElement('div');
      content.className = (outgoing ? 'bg-[#00BFA5]' : 'bg-[#5D52EE]') + ' text-white px-3 py-1.5 rounded-md max-w-[280px] shadow-sm' + (outgoing ? ' text-right' : '');
      const stamp = document.createElement('p');
      stamp.className = 'text-[9px] text-white/70 mb-0.5 leading-none';
      const body = document.createElement('p');
      body.className = 'text-xs font-bold leading-snug';
      content.append(stamp, body);
      const image = document.createElement('img');
      image.className = 'w-6 h-6 rounded-full object-cover shrink-0 mt-0.5';
      image.alt = '';
      if (outgoing) row.append(content, image);
      else row.append(image, content);
      return row;
    };
    const outTpl = makeBubble(true), inTpl = makeBubble(false);
    const ctTpl = document.createElement('button');
    ctTpl.type = 'button';
    ctTpl.className = 'bg-white rounded-xl p-3 flex items-center gap-3.5 shadow-sm hover:bg-slate-50 transition cursor-pointer w-full text-left';
    const contactImage = document.createElement('img');
    contactImage.className = 'w-10 h-10 rounded-full object-cover shrink-0';
    const contactContent = document.createElement('div');
    contactContent.className = 'flex-1 min-w-0';
    const contactName = document.createElement('h4');
    contactName.className = 'text-xs font-bold text-gray-900 truncate';
    const contactMessage = document.createElement('p');
    contactMessage.className = 'text-[11px] text-gray-600 truncate font-normal mt-0.5';
    contactContent.append(contactName, contactMessage);
    ctTpl.append(contactImage, contactContent);
    list.replaceChildren();
    box.replaceChildren();
    const hName = hd.querySelector('h3'), hSub = hName.nextElementSibling.querySelector('span'), hImg = hd.querySelector('img');
    hName.nextElementSibling.querySelectorAll('span').forEach((s, i) => { if (i > 0) s.style.display = 'none'; });
    hName.textContent = '';
    hSub.textContent = '';
    hImg.removeAttribute('src');
    const info = hd.querySelector('[data-purpose=chat-contact-info]');
    info.style.visibility = 'hidden';
    const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
    const setMobileView = v => {
      if (layout) layout.dataset.mobileView = v;
      document.body.classList.toggle('braga-chat-open', v === 'chat');
    };
    document.body.classList.add('braga-chat-page');
    let msgs = [], names = {}, avatars = {}, prods = {}, productImages = {}, peer = q.get('to'), prod = q.get('p');
    let staged = null, sending = false;
    if (peer === u.id) { toast('Ini barang Anda sendiri'); peer = null; }
    setMobileView(peer ? 'chat' : 'list');
    const clock = d => { const t = new Date(d); return t.getHours() + ':' + String(t.getMinutes()).padStart(2, '0'); };
    const other = m => m.sender_id === u.id ? m.receiver_id : m.sender_id;
    const have = id => msgs.some(m => m.id === id);
    const nm = id => names[id] || 'Pengguna';
    const avatarFor = id => avatars[id] || (id === u.id && u.avatar_url) || avatar(nm(id));
    const loadNames = async ids => {
      const need = ids.filter(i => i && !names[i]);
      if (!need.length) return;
      const { data } = await sb.from('profiles').select('id,name,avatar_url').in('id', need);
      (data || []).forEach(profile => {
        names[profile.id] = profile.name || 'Pengguna';
        avatars[profile.id] = profile.avatar_url;
      });
    };
    const loadProds = async ids => {
      const need = ids.filter(i => i && !prods[i]);
      if (!need.length) return;
      const { data, error } = await sb.from('products').select('id,title,image_url,images').in('id', need);
      if (error) {
        toast('Gagal memuat detail barang di chat: ' + errTxt(error), 'err');
        return;
      }
      (data || []).forEach(p => {
        prods[p.id] = p.title;
        productImages[p.id] = p.image_url || (p.images && p.images[0]) || '';
      });
    };
    const fsize = n => n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
    const isImg = (type, name) => /^image\//.test(type || '') || /\.(png|jpe?g|gif|webp)$/i.test(name || '');
    const fext = name => ((name || '').split('.').pop() || '').toUpperCase().slice(0, 4) || 'FILE';
    const signed = {};
    const urlFor = (m, img) => signed[m.attachment_path] || (signed[m.attachment_path] = sb.storage.from('chat').createSignedUrl(m.attachment_path, 3600, img ? undefined : { download: m.attachment_name }).then(r => r.data && r.data.signedUrl).catch(() => null));
    const openImageViewer = (src, name) => {
      const overlay = document.createElement('div');
      overlay.setAttribute('role', 'presentation');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(15,23,42,.88)';
      const dialog = document.createElement('div');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      dialog.setAttribute('aria-label', name || 'Pratinjau gambar');
      dialog.style.cssText = 'position:relative;display:flex;align-items:center;justify-content:center;width:min(1200px,calc(100vw - 48px));max-height:100%';
      const close = document.createElement('button');
      close.type = 'button'; close.setAttribute('aria-label', 'Tutup gambar'); close.textContent = '×';
      close.style.cssText = 'position:absolute;top:-16px;right:-16px;z-index:1;width:40px;height:40px;border:0;border-radius:50%;background:#fff;color:#111827;font-size:28px;line-height:1;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.25)';
      const image = document.createElement('img');
      image.src = src; image.alt = name || 'Gambar lampiran';
      image.style.cssText = 'display:block;max-width:100%;max-height:calc(100dvh - 48px);object-fit:contain;border-radius:8px;box-shadow:0 8px 32px rgba(0,0,0,.35)';
      const closeViewer = () => { document.removeEventListener('keydown', onKeyDown); overlay.remove(); };
      const onKeyDown = e => { if (e.key === 'Escape') closeViewer(); };
      close.addEventListener('click', closeViewer);
      overlay.addEventListener('click', e => { if (e.target === overlay) closeViewer(); });
      dialog.append(image, close); overlay.appendChild(dialog);
      document.addEventListener('keydown', onKeyDown);
      document.body.appendChild(overlay);
      close.focus();
    };
    const attEl = m => {
      const img = isImg(m.attachment_type, m.attachment_name);
      const a = document.createElement(img ? 'button' : 'a');
      let attachmentUrl = null;
      a.title = m.attachment_name;
      if (img) {
        a.type = 'button'; a.setAttribute('aria-label', 'Perbesar gambar ' + m.attachment_name);
        a.style.cssText = 'display:block;margin-top:6px;max-width:240px;padding:0;border:0;background:transparent;text-align:left;cursor:zoom-in';
        const im = document.createElement('img'); im.alt = m.attachment_name; im.style.cssText = 'max-width:100%;max-height:220px;min-height:60px;border-radius:10px;background:rgba(255,255,255,.2);display:block'; a.appendChild(im);
        a.addEventListener('click', () => {
          if (attachmentUrl) openImageViewer(attachmentUrl, m.attachment_name);
          else toast('Gambar belum selesai dimuat. Coba lagi sebentar.', 'err');
        });
      } else {
        a.target = '_blank'; a.rel = 'noopener';
        a.style.cssText = 'display:flex;align-items:center;gap:8px;margin-top:6px;max-width:240px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.2);color:#fff;text-decoration:none';
        const ic = document.createElement('span'); ic.textContent = fext(m.attachment_name); ic.style.cssText = 'flex:0 0 auto;font-size:9px;font-weight:800;letter-spacing:.03em;padding:5px 6px;border-radius:6px;background:rgba(255,255,255,.28)';
        const meta = document.createElement('span'); meta.style.cssText = 'min-width:0';
        const nmEl = document.createElement('b'); nmEl.textContent = m.attachment_name; nmEl.style.cssText = 'display:block;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        const sz = document.createElement('small'); sz.textContent = fsize(m.attachment_size || 0) + ' · Unduh'; sz.style.cssText = 'opacity:.85;font-size:10px';
        meta.append(nmEl, sz); a.append(ic, meta);
      }
      urlFor(m, img).then(url => { if (!url) return; attachmentUrl = url; if (img) a.firstChild.src = url; else a.href = url; });
      return a;
    };
    const bubble = m => {
      const mine = m.sender_id === u.id, c = (mine ? outTpl : inTpl).cloneNode(true), ps = c.querySelectorAll('p'), who = mine ? u.name : nm(m.sender_id);
      const im = c.querySelector('img'); im.src = avatarFor(m.sender_id); im.alt = who; ps[0].textContent = who + ', ' + clock(m.created_at); ps[1].textContent = m.body;
      if (!m.body) ps[1].style.display = 'none';
      if (m.body.trim() === 'Apakah barang ini masih ada?' && m.product_id && productImages[m.product_id]) {
        const productImage = document.createElement('button');
        productImage.type = 'button';
        productImage.setAttribute('aria-label', 'Perbesar foto barang ' + (prods[m.product_id] || ''));
        productImage.style.cssText = 'display:block;margin:4px 0 7px;max-width:240px;padding:0;border:0;border-radius:8px;background:transparent;cursor:zoom-in;overflow:hidden';
        const image = document.createElement('img');
        image.src = productImages[m.product_id];
        image.alt = prods[m.product_id] || 'Foto barang yang ditanyakan';
        image.style.cssText = 'display:block;width:100%;max-height:220px;object-fit:cover;border-radius:8px';
        productImage.appendChild(image);
        productImage.addEventListener('click', () => openImageViewer(image.src, image.alt));
        ps[0].after(productImage);
      }
      if (m.attachment_path) ps[1].parentElement.appendChild(attEl(m));
      return c;
    };
    const renderContacts = () => {
      list.innerHTML = ''; const ids = [];
      [...msgs].reverse().forEach(m => { const o = other(m); if (!ids.includes(o)) ids.push(o); });
      if (peer && !ids.includes(peer)) ids.unshift(peer);
      if (!ids.length) { list.innerHTML = '<p style="color:#fff;font-size:12px;padding:8px">Belum ada percakapan.</p>'; return; }
      ids.forEach(id => {
        const c = ctTpl.cloneNode(true), last = [...msgs].reverse().find(m => other(m) === id), on = id === peer;
        c.querySelector('img').src = avatarFor(id); c.querySelector('h4').textContent = nm(id);
        c.querySelector('p').textContent = last ? (last.sender_id === u.id ? 'Anda: ' : '') + (last.body || (isImg(last.attachment_type, last.attachment_name) ? 'Foto' : 'Dokumen: ' + (last.attachment_name || 'Lampiran'))) : 'Mulai percakapan';
        c.classList.toggle('bg-white', !on); c.classList.toggle('bg-[#E4E3FA]', on);
        c.addEventListener('click', () => { peer = id; prod = ''; show(); });
        list.appendChild(c);
      });
    };
    const show = () => {
      renderContacts(); box.innerHTML = '';
      setMobileView(peer ? 'chat' : 'list');
      if (!peer) { box.innerHTML = '<p style="color:#6B7280;font-size:13px;padding:24px">Belum ada percakapan. Buka barang yang diposting pengguna lain, lalu klik “Chat dengan Penjual” untuk memulai.</p>'; hName.textContent = ''; hSub.textContent = ''; info.style.visibility = 'hidden'; inp.disabled = true; return; }
      info.style.visibility = ''; inp.disabled = false; hName.textContent = nm(peer); hImg.src = avatarFor(peer); hImg.alt = nm(peer);
      const conv = msgs.filter(m => other(m) === peer), pid = prod || (conv.length && conv[conv.length - 1].product_id);
      hSub.textContent = pid && prods[pid] ? prods[pid] : 'Chat COD';
      conv.forEach(m => box.appendChild(bubble(m))); box.scrollTop = box.scrollHeight;
    };
    const send = async () => {
      const txt = inp.value.trim(); if ((!txt && !staged) || !peer || sending) return;
      sending = true; if (typeof sbtn !== 'undefined') sbtn.style.opacity = '.4';
      const done = () => { sending = false; if (typeof sbtn !== 'undefined') sbtn.style.opacity = ''; };
      let att = {}, path = '';
      if (staged) {
        path = u.id + '/' + peer + '/' + Date.now() + '-' + staged.name.replace(/[^\w.\-]/g, '_');
        const { error: ue } = await sb.storage.from('chat').upload(path, staged, { contentType: staged.type || 'application/octet-stream' });
        if (ue) { done(); toast('Gagal upload lampiran: ' + errTxt(ue), 'err'); return false; }
        att = { attachment_path: path, attachment_name: staged.name, attachment_type: staged.type || '', attachment_size: staged.size };
      }
      const { data, error } = await sb.from('messages').insert(Object.assign({ receiver_id: peer, body: txt, product_id: prod ? +prod : null }, att)).select().single();
      if (error) { if (path) sb.storage.from('chat').remove([path]); done(); toast('Gagal mengirim: ' + errTxt(error), 'err'); return false; }
      inp.value = ''; unstage(); done();
      if (!have(data.id)) { msgs.push(data); box.appendChild(bubble(data)); box.scrollTop = box.scrollHeight; renderContacts(); }
      return true;
    };
    // --- lampiran: pilih file, pratinjau, lalu kirim dengan tombol kirim ---
    const EXT = /\.(jpe?g|png|gif|webp|pdf|docx?|xlsx?|pptx?|txt|csv|zip)$/i, MAXB = 10 * 1024 * 1024;
    const inbox = $('[data-purpose=chat-input-container]'), bar = document.createElement('div'), fileIn = document.createElement('input');
    fileIn.type = 'file'; fileIn.hidden = true; fileIn.accept = '.jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip';
    bar.style.cssText = 'display:none;align-items:center;gap:10px;padding:8px 12px;margin-bottom:8px;background:#fff;border:1px solid #E5E7EB;border-radius:12px;font:600 12px Inter,system-ui,sans-serif;color:#111827';
    inbox.prepend(bar); inbox.appendChild(fileIn);
    const unstage = () => { staged = null; bar.style.display = 'none'; bar.innerHTML = ''; fileIn.value = ''; };
    const stage = f => {
      if (!EXT.test(f.name)) return toast('Jenis file tidak didukung. Boleh: gambar, PDF, Word, Excel, PowerPoint, TXT, CSV, ZIP.', 'err');
      if (f.size > MAXB) return toast('Ukuran file maksimal 10 MB', 'err');
      if (!peer) return toast('Pilih percakapan dulu sebelum melampirkan file', 'err');
      staged = f; bar.innerHTML = ''; bar.style.display = 'flex';
      const th = document.createElement(isImg(f.type, f.name) ? 'img' : 'span');
      if (th.tagName === 'IMG') { th.src = URL.createObjectURL(f); th.alt = ''; th.style.cssText = 'width:40px;height:40px;object-fit:cover;border-radius:8px'; } else { th.textContent = fext(f.name); th.style.cssText = 'flex:0 0 auto;font-size:9px;font-weight:800;letter-spacing:.03em;padding:7px 8px;border-radius:6px;background:#EDEDFA;color:#5842BE'; }
      const meta = document.createElement('div'); meta.style.cssText = 'flex:1;min-width:0';
      const n1 = document.createElement('div'); n1.textContent = f.name; n1.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      const n2 = document.createElement('div'); n2.textContent = fsize(f.size) + ' · siap dikirim'; n2.style.cssText = 'font-weight:500;color:#6B7280;font-size:11px';
      meta.append(n1, n2);
      const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Batalkan lampiran'); x.style.cssText = 'border:0;background:none;cursor:pointer;font-size:16px;color:#6B7280'; x.addEventListener('click', unstage);
      bar.append(th, meta, x);
    };
    fileIn.addEventListener('change', () => { if (fileIn.files[0]) stage(fileIn.files[0]); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
    const attachBtn = $('[data-purpose=chat-attach]');
    if (attachBtn) attachBtn.addEventListener('click', () => fileIn.click());
    const grp = inp.nextElementSibling, sbtn = document.createElement('button');
    sbtn.type = 'button'; sbtn.title = 'Kirim'; sbtn.setAttribute('aria-label', 'Kirim pesan');
    sbtn.style.cssText = 'display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:#5842BE;color:#fff;cursor:pointer;border:0;flex:0 0 auto';
    sbtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"></path><path d="M22 2l-7 20-4-9-9-4 20-7z"></path></svg>';
    sbtn.addEventListener('click', send);
    if (grp) grp.prepend(sbtn);
    const si = $('aside input'); if (si) si.addEventListener('input', () => { [...list.children].forEach(c => { const h = c.querySelector('h4'); c.style.display = !h || h.textContent.toLowerCase().includes(si.value.toLowerCase()) ? '' : 'none'; }); });
    info.style.cursor = 'pointer'; info.addEventListener('click', () => { if (peer) location.href = 'profil-penjual.html?id=' + peer; });
    if (backBtn) backBtn.addEventListener('click', e => { e.stopPropagation(); setMobileView('list'); });
    const { data, error: merr } = await sb.from('messages').select('*').or('sender_id.eq.' + u.id + ',receiver_id.eq.' + u.id).order('created_at'); msgs = data || [];
    if (merr) toast('Chat belum siap: ' + errTxt(merr), 'err');
    await loadNames([...new Set(msgs.map(other).concat(peer ? [peer] : [], [u.id]))]);
    await loadProds([...new Set(msgs.map(m => m.product_id).concat(prod ? [+prod] : []))]);
    if (!peer && msgs.length && !isMobile()) peer = other(msgs[msgs.length - 1]);
    show();
    if (sendProductGreeting && peer && prod && !merr) {
      const greeting = 'Apakah barang ini masih ada?';
      const alreadySent = msgs.some(message =>
        message.sender_id === u.id
        && message.receiver_id === peer
        && String(message.product_id) === String(prod)
        && message.body.trim() === greeting
      );
      let greetingSent = alreadySent;
      if (!alreadySent) {
        inp.value = greeting;
        greetingSent = await send();
      }
      if (greetingSent) {
        q.delete('greeting');
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : ''));
      }
    }
    if (q.get('nego') === '1' && peer && prod && !merr) {
      const question = 'Apakah produk ini bisa di nego?';
      const alreadySent = msgs.some(message =>
        message.sender_id === u.id
        && message.receiver_id === peer
        && String(message.product_id) === String(prod)
        && message.body.trim() === question
      );
      let questionSent = alreadySent;
      if (!alreadySent) {
        inp.value = question;
        questionSent = await send();
      }
      if (questionSent) {
        q.delete('nego');
        history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : ''));
      }
    }
    sb.channel('msg-' + u.id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: 'receiver_id=eq.' + u.id }, async pl => {
      const m = pl.new; if (have(m.id)) return; msgs.push(m); await loadNames([m.sender_id]); await loadProds([m.product_id]);
      if (m.sender_id === peer) { box.appendChild(bubble(m)); box.scrollTop = box.scrollHeight; } else toast('Pesan baru dari ' + nm(m.sender_id));
      renderContacts();
    }).subscribe();
  }
  async function akun() {
    const u = me(); if (!u) return;
    const { data: profile, error: profileError } = await sb.from('profiles').select('name,nim,avatar_url,cover_url').eq('id', u.id).maybeSingle();
    if (profileError) return toast('Gagal memuat profil: ' + errTxt(profileError), 'err');
    const currentProfile = profile || {};
    const currentName = currentProfile.name || u.name;
    const cachedUser = Object.assign({}, u, {
      name: currentName,
      avatar_url: currentProfile.avatar_url || null,
      cover_url: currentProfile.cover_url || null
    });
    wr('braga_user', cachedUser);
    const inp = k => { const l = [...document.querySelectorAll('label')].find(x => x.textContent.includes(k)); return l && (l.control || l.parentElement.querySelector('input,select')); };
    const f = inp('First Name'), l = inp('Last Name'), e = inp('Email Akademik'), parts = currentName.split(' ');
    if (f) f.value = parts[0]; if (l) l.value = parts.slice(1).join(' '); if (e) e.value = u.email;
    const avatarPreview = $('[data-purpose=avatar-preview]');
    const coverPreview = $('[data-purpose=cover-preview]');
    const avatarInput = $('[data-purpose=avatar-input]');
    const coverInput = $('[data-purpose=cover-input]');
    const avatarButton = $('[data-purpose=avatar-upload-button]');
    const coverButton = $('[data-purpose=cover-upload-button]');
    if (avatarPreview) avatarPreview.src = currentProfile.avatar_url || avatar(currentName);
    if (coverPreview && currentProfile.cover_url) coverPreview.src = currentProfile.cover_url;
    const uploadProfileImage = async (kind, file, input, button, preview) => {
      if (!file) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        if (input) input.value = '';
        return toast('Pilih gambar JPG, PNG, atau WebP.', 'err');
      }
      if (file.size > 5 * 1024 * 1024) {
        if (input) input.value = '';
        return toast('Ukuran gambar maksimal 5 MB.', 'err');
      }
      const oldText = button ? button.textContent : '';
      if (input) input.disabled = true;
      if (button) button.textContent = 'Mengunggah...';
      const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
      const path = u.id + '/profile/' + kind + '-' + Date.now() + '.' + extension;
      const { error: uploadError } = await sb.storage.from('produk').upload(path, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false
      });
      if (uploadError) {
        if (input) input.disabled = false;
        if (button) button.textContent = oldText;
        if (input) input.value = '';
        return toast('Gagal mengunggah gambar: ' + errTxt(uploadError), 'err');
      }
      const url = sb.storage.from('produk').getPublicUrl(path).data.publicUrl;
      const column = kind === 'avatar' ? 'avatar_url' : 'cover_url';
      const { error: saveError } = await sb.from('profiles').update({ [column]: url }).eq('id', u.id);
      if (saveError) {
        const { error: cleanupError } = await sb.storage.from('produk').remove([path]);
        if (input) input.disabled = false;
        if (button) button.textContent = oldText;
        if (input) input.value = '';
        const cleanupMessage = cleanupError ? ' Gambar sementara juga gagal dihapus: ' + errTxt(cleanupError) : '';
        return toast('Gambar diunggah tetapi gagal menyimpan profil: ' + errTxt(saveError) + cleanupMessage, 'err');
      }
      currentProfile[column] = url;
      cachedUser[column] = url;
      wr('braga_user', cachedUser);
      if (preview) preview.src = url;
      if (input) input.disabled = false;
      if (button) button.textContent = oldText;
      if (input) input.value = '';
      toast(kind === 'avatar' ? 'Foto profil berhasil diperbarui.' : 'Foto sampul berhasil diperbarui.');
    };
    if (avatarInput) avatarInput.addEventListener('change', () => uploadProfileImage('avatar', avatarInput.files[0], avatarInput, avatarButton, avatarPreview));
    if (coverInput) coverInput.addEventListener('change', () => uploadProfileImage('cover', coverInput.files[0], coverInput, coverButton, coverPreview));
    saveFn = async () => {
      const name = ((f ? f.value : '') + ' ' + (l ? l.value : '')).trim() || u.name;
      const { error } = await sb.from('profiles').update({ name }).eq('id', u.id);
      if (error) return toast('Gagal menyimpan: ' + errTxt(error), 'err');
      cachedUser.name = name;
      wr('braga_user', cachedUser); let msg = 'Perubahan disimpan';
      const mail = e ? e.value.trim() : u.email;
      if (mail && mail !== u.email) {
        const { error: ee } = await sb.auth.updateUser({ email: mail });
        if (ee) return toast('Nama disimpan, tapi gagal ubah email: ' + errTxt(ee), 'err');
        msg = 'Nama disimpan. Cek email baru Anda untuk konfirmasi perubahan email.';
      }
      toast(msg); setTimeout(() => location.reload(), 1500);
    };
  }

  function settingsTabs() {
    const tabs = [...document.querySelectorAll('[role=tab][data-settings-tab]')];
    const panels = [...document.querySelectorAll('[data-account-panel]')];
    if (!tabs.length || !panels.length) return;
    const valid = new Set(panels.map(panel => panel.dataset.accountPanel));
    const activate = (tab, updateUrl = false) => {
      if (!valid.has(tab)) tab = 'personal';
      tabs.forEach(button => {
        const selected = button.dataset.settingsTab === tab;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
      });
      panels.forEach(panel => {
        const hidden = panel.dataset.accountPanel !== tab;
        panel.hidden = hidden;
        panel.classList.toggle('hidden', hidden);
      });
      if (updateUrl) {
        const params = new URLSearchParams(location.search);
        params.set('tab', tab);
        history.pushState(null, '', location.pathname + '?' + params.toString());
      }
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab.dataset.settingsTab, true));
      tab.addEventListener('keydown', e => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1
          : (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].focus();
        activate(tabs[next].dataset.settingsTab, true);
      });
    });
    const cancel = $('[data-settings-cancel]');
    if (cancel) cancel.addEventListener('click', () => activate('personal', true));
    window.addEventListener('popstate', () => activate(new URLSearchParams(location.search).get('tab')));
    activate(new URLSearchParams(location.search).get('tab'));
  }

  // ---------- Init & penyambungan halaman ----------
  async function doSearch(inp) {
    if (!inp) return;
    const q = inp.value.trim(); if (!q) return;
    closeSearchPopup();
    const { data, error } = await sb.from('products').select('category').ilike('title', likeQ(q)).limit(300);
    if (error) {
      toast('Gagal mencari: ' + errTxt(error), 'err');
      return;
    }
    const score = { kos: 0, kuliah: 0, elektronik: 0, lainnya: 0 };
    (data || []).forEach(row => {
      const category = row.category === 'kos' || row.category === 'elektronik' || row.category === 'lainnya' ? row.category : 'kuliah';
      score[category]++;
    });
    const view = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
    const target = 'marketplace.html?view=' + view + '&q=' + encodeURIComponent(q);
    location.href = target; return target;
  }

  function init() {
    document.querySelectorAll('[data-toast]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); toast(el.dataset.toast); }));
    const inp = $('#navSearch');
    if (inp) {
      inp.placeholder = guestMode ? 'Masuk dulu untuk mencari barang atau pengguna...' : 'Cari barang atau pengguna (nama / NIM)...';
      inp.addEventListener('input', () => runLiveSearch(inp));
      inp.addEventListener('focus', () => {
        if (inp.value.trim() && !searchPopup) runLiveSearch(inp);
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(inp); });
    }
    document.querySelectorAll('.card').forEach(c => c.addEventListener('click', () => openProduct(c)));
    applyQuery();
    const q = new URLSearchParams(location.search).get('q');
    if (q && (here() === 'marketplace.html' || here() === 'dashboard.html')) renderUserSearchResults(q);
  }

  // ---------- Navigasi mobile (gaya Shopee + pencarian gaya Lazada) ----------
  const IC = {
    beranda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.8V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.8"/></svg>',
    jelajahi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    jual: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/></svg>',
    profil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
  };
  const TABS = [
    { id: 'beranda', label: 'Beranda', href: 'dashboard.html', icon: 'beranda' },
    { id: 'jelajahi', label: 'Jelajahi', href: 'marketplace.html', icon: 'jelajahi' },
    { id: 'jual', label: 'Jual', href: 'jual-barang.html', icon: 'jual' },
    { id: 'chat', label: 'Chat', href: 'chat.html', icon: 'chat' },
    { id: 'profil', label: 'Profil', href: 'profil.html', icon: 'profil' }
  ];
  const ACTIVE = {
    'dashboard.html': 'beranda', 'marketplace.html': 'jelajahi',
    'jual-barang.html': 'jual', 'chat.html': 'chat', 'profil.html': 'profil', 'akun.html': 'profil',
    'akun-settings.html': 'profil', 'tawaran.html': 'profil', 'logout.html': 'profil',
    'profil-penjual.html': 'profil'
  };

  function mobileUI() {
    if (new URLSearchParams(location.search).get('modal') === '1') return;
    const nav = document.querySelector('header.nav');
    if (!nav) return;

    // Tombol Cari tetap tersedia; pencarian lewat foto belum didukung.
    const cari = nav.querySelector('.nav__cari');
    if (cari && !cari.querySelector('.nav__cari-btn')) {
      const inp = cari.querySelector('input');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'nav__cari-btn'; btn.textContent = 'Cari';
      btn.addEventListener('click', () => doSearch(inp));
      cari.appendChild(btn);
    }

    const mi = cari && cari.querySelector('input');
    if (mi && here() !== 'marketplace.html') mi.addEventListener('focus', () => {
      if (window.matchMedia && window.matchMedia('(max-width: 900px)').matches) location.href = 'marketplace.html?view=kuliah&cari=1';
    });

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

  // Halaman publik: tampilkan versi tanpa login. Semua klik/fokus/Enter diarahkan ke login.html
  // agar pengunjung tahu bahwa fitur penuh butuh akun.
  function wireGuest() {
    document.documentElement.classList.add('braga-guest');
    const nameEl = $('#uName');
    if (nameEl) {
      const box = nameEl.closest('[data-purpose=user-profile],.nav__profil') || nameEl.parentElement.parentElement;
      box.removeAttribute('data-braga-loading');
      box.style.visibility = 'visible';
      box.style.cursor = 'pointer';
      box.setAttribute('title', 'Masuk atau daftar untuk melanjutkan');
      box.setAttribute('role', 'button');
      box.tabIndex = 0;
      box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goLogin('dashboard.html'); } });
      nameEl.textContent = 'Masuk';
      if (nameEl.nextElementSibling) nameEl.nextElementSibling.textContent = 'Daftar gratis';
      const av = box.querySelector('img');
      if (av) { av.src = avatar('Masuk'); av.alt = 'Masuk'; }
    }
    const dot = $('.nav__ikon .dot'); if (dot) dot.hidden = true;

    // Tujuan setelah login: ikuti tautan yang diklik bila masih di dalam aplikasi.
    const guestTarget = el => {
      const a = el.closest('a[href]');
      const href = a ? a.getAttribute('href') : '';
      const target = safeTarget(href);
      if (target && !/^login\.html/i.test(target) && !/^register\.html/i.test(target)) return target;
      if (el.dataset && el.dataset.id) return 'marketplace.html?view=detail&id=' + encodeURIComponent(el.dataset.id);
      const t = norm(el.textContent || '');
      if (t === 'Jual Barang' || t === 'Edit Tawaran') return 'jual-barang.html';
      return 'dashboard.html';
    };
    const interactive = 'a,button,label,input,select,textarea,[role=button],[onclick],.card,.hero,.kategori__item,.seksi__semua,.nav__profil,.nav__cari,#braga-user-search-results';
    document.addEventListener('click', e => {
      const el = e.target.closest(interactive);
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      goLogin(guestTarget(el));
    }, true);
    document.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); goLogin('dashboard.html'); }, true);
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const el = document.activeElement;
      if (el && el.matches('input,select,textarea')) { e.preventDefault(); e.stopPropagation(); goLogin('dashboard.html'); }
    }, true);
    document.addEventListener('focusin', e => {
      const el = e.target;
      if (el && el.matches && el.matches('input,select,textarea')) { el.blur(); goLogin('dashboard.html'); }
    }, true);
  }

  function wirePage() {
    const page = here(), u = guestMode ? null : me();
    mobileUI();
    if (u) initNotifications(u);
    sb.auth.getSession().then(({ data }) => {
      if (!data.session) { try { localStorage.removeItem('braga_user'); } catch (e) {} if (!guestMode) location.replace('login.html'); }
      else if (u && data.session.user.email !== u.email) wr('braga_user', Object.assign({}, u, { email: data.session.user.email }));
    });
    const si = $('header input[type=text]'); if (si && !si.id) si.id = 'navSearch';
    if (guestMode) wireGuest();
    const nameEl = $('#uName');
    if (nameEl && !guestMode) {
      const box = nameEl.closest('[data-purpose=user-profile],.nav__profil') || nameEl.parentElement.parentElement;
      if (u) {
        nameEl.textContent = u.name;
        if (nameEl.nextElementSibling) nameEl.nextElementSibling.textContent = u.sub || 'Mahasiswa';
        const av = box.querySelector('img');
        if (av) { av.src = u.avatar_url || avatar(u.name); av.alt = u.name; }
        box.removeAttribute('data-braga-loading');
        box.style.visibility = 'visible';
        box.style.cursor = 'pointer';
        box.addEventListener('click', () => { location.href = 'profil.html'; });
      } else {
        box.hidden = true;
      }
    }
    if (page !== 'jual-barang.html') window.addEventListener('message', onSellMsg);
    init();
    if (page === 'dashboard.html') dashboardNew();
    if (page === 'tawaran.html') renderPosts();
    if (page === 'profil.html') ownProfile();
    if (page === 'profil-penjual.html') sellerPage();
    if (page === 'jual-barang.html') sellForm();
    if (page === 'chat.html') chat();
    if (page === 'akun.html') akun();
    if (page === 'akun-settings.html') { akun(); renderPosts(); settingsTabs(); }
    const T = { 'Jual Barang': 'jual-barang.html', 'Personal Information': 'akun-settings.html?tab=personal', 'Tawaran Anda': 'akun-settings.html?tab=tawaran', 'Log Out': 'akun-settings.html?tab=logout', 'Edit Profil': 'akun-settings.html?tab=personal',
      'Edit Tawaran': 'jual-barang.html', 'Check Profile Anda': 'profil.html' };
    const go = (el, url, fn) => {
      const n = el.cloneNode(true); el.replaceWith(n); n.removeAttribute('onclick'); if (n.tagName === 'A') n.setAttribute('href', url || '#');
      n.style.cursor = 'pointer'; n.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (fn) fn(); else location.href = url; });
    };
    document.querySelectorAll('a,button').forEach(el => {
      if (el.hasAttribute('data-settings-tab') || el.hasAttribute('data-settings-cancel')) return;
      const t = norm(el.textContent), lbl = el.getAttribute('aria-label');
      if (/^BRAGA/i.test(t) && el.closest('header')) go(el, 'dashboard.html');
      else if (t === 'Check Profile Penjual') go(el, '', () => { location.href = ownProduct ? 'profil.html' : 'profil-penjual.html' + (sellerId ? '?id=' + sellerId : ''); });
      else if (t === 'Chat dengan Penjual') go(el, '', () => { if (!chatQ) return toast('Ini barang contoh dari desain, belum punya penjual terdaftar. Chat tersedia untuk barang yang diposting pengguna.'); location.href = 'chat.html?' + chatQ + '&greeting=1'; });
      else if (t === 'Jual Barang' || t === 'Edit Tawaran') { if (page !== 'jual-barang.html') go(el, '', () => openSell()); }
      else if (T[t]) { if (T[t] !== page) go(el, T[t]); }
      else if (t === 'Ya, Logout' || t === 'Ya, Keluar') go(el, '', logout);
      else if (t === 'Update Changes') go(el, '', () => saveFn && saveFn());
      else if (t.startsWith('Check Barang')) { const c = el.closest('article'); go(el, '', () => openProduct(c)); }
      else if (lbl === 'Pesan') go(el, 'chat.html');
      else if (lbl === 'Notifikasi') go(el, '', () => toggleNotifications(document.querySelector('.nav__ikon [aria-label="Notifikasi"]'), u));
    });
  }

  function mergedPage() {
    wirePage();
    if (new URLSearchParams(location.search).get('cari') === '1') {
      const search = $('#navSearch');
      if (search) search.focus();
    }
    const tabs = [...document.querySelectorAll('[data-view]')];
    const panels = [...document.querySelectorAll('[data-merged-panel]')];
    const params = new URLSearchParams(location.search);
    const validViews = new Set(panels.map(panel => panel.dataset.mergedPanel));
    const cleanParams = view => {
      const next = new URLSearchParams(location.search);
      next.set('view', view);
      if (view !== 'detail') {
        ['id', 't', 'p', 'o', 'l', 'i'].forEach(key => next.delete(key));
      }
      return next;
    };
    const activate = view => {
      if (!validViews.has(view)) view = 'kos';
      panels.forEach(panel => { panel.hidden = panel.dataset.mergedPanel !== view; });
      tabs.forEach(tab => {
        const selected = tab.dataset.view === view;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      const current = new URLSearchParams(location.search);
      if (view === 'detail') {
        const detail = $('#product-detail');
        const empty = $('#product-detail-empty');
        const hasProduct = current.has('id');
        if (detail) detail.hidden = true;
        if (empty) {
          empty.hidden = false;
          if (!hasProduct) empty.textContent = 'Pilih barang dari daftar untuk melihat detailnya. Informasi produk hanya ditampilkan dari Supabase.';
        }
        if (hasProduct) fillProduct();
      }
    };
    const setView = (view, changes = {}) => {
      const next = cleanParams(view);
      if (!changes.kat) next.delete('kat');
      Object.entries(changes).forEach(([key, value]) => {
        if (value === null) next.delete(key);
        else next.set(key, value);
      });
      history.pushState(null, '', location.pathname + '?' + next.toString());
      params.set('view', view);
      if (changes.kat) params.set('kat', changes.kat);
      else params.delete('kat');
      activateView(view);
    };
    tabs.forEach(tab => tab.addEventListener('click', () => setView(tab.dataset.view)));
    document.addEventListener('keydown', e => {
      const tab = e.target.closest('[role=tab][data-view]');
      if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const index = tabs.indexOf(tab);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1
        : (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      setView(tabs[next].dataset.view);
    });
    const SUBCATEGORIES = new Set(['buku', 'medis', 'studio']);
    const MAIN_CATEGORIES = new Set(['kos', 'kuliah', 'elektronik', 'lainnya']);
    const setPreference = (key, value) => {
      const next = new URLSearchParams(location.search);
      if (value) next.set(key, value);
      else next.delete(key);
      history.pushState(null, '', location.pathname + '?' + next.toString());
    };
    const applyFilters = (grid, view) => {
      if (!grid) return;
      const current = new URLSearchParams(location.search);
      const selectedCategory = current.get('kat') === 'semua' ? null : current.get('kat');
      const selectedCondition = current.get('condition') || 'all';
      const cards = [...grid.querySelectorAll('article')];
      cards.forEach(card => {
        const category = card.dataset.category;
        const isKuliahItem = category === 'kuliah' || SUBCATEGORIES.has(category);
        const categoryMatches = !selectedCategory
          || (selectedCategory === 'kuliah' && isKuliahItem)
          || (selectedCategory === category)
          || (SUBCATEGORIES.has(selectedCategory) && category === 'kuliah'
            && new RegExp(selectedCategory === 'buku' ? 'buku|binder|calculus|kalkulus'
              : selectedCategory === 'medis' ? 'bedah|stetoskop|jas lab|medis|kimia'
                : 'meja gambar|studio|arsitektur|rotring', 'i').test(card.textContent));
        const conditionMatches = selectedCondition === 'all' || card.dataset.condition === selectedCondition;
        card.style.display = categoryMatches && conditionMatches ? '' : 'none';
      });
      const status = grid.querySelector('[data-list-status]');
      if (status) {
        const visible = cards.some(card => card.style.display !== 'none');
        if (visible) status.hidden = true;
        else if (!status.textContent.startsWith('Gagal') && !status.textContent.startsWith('Memuat')) {
          status.hidden = false;
          status.textContent = 'Tidak ada barang yang sesuai dengan filter ini.';
        }
      }
      const sort = grid.closest('[data-merged-panel]')?.querySelector('[id^=filter-urutkan]');
      if (sort) sort.value = current.get('sort') || 'price-asc';
      const ordered = cards.slice().sort((a, b) => {
        if (sort?.value === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
        if (sort?.value === 'newest') return Date.parse(b.dataset.createdAt) - Date.parse(a.dataset.createdAt);
        return Number(a.dataset.price) - Number(b.dataset.price);
      });
      ordered.forEach(card => grid.appendChild(card));
    };
    const applyActiveFilters = () => {
      const current = new URLSearchParams(location.search);
      const kat = current.get('kat');
      const activeView = current.get('view') || 'kos';
      panels.filter(panel => panel.dataset.listingGrid || panel.querySelector('[data-listing-grid]')).forEach(panel => {
        const view = panel.dataset.mergedPanel;
        applyFilters(panel.querySelector('[data-listing-grid]'), view);
      });
      panels.forEach(panel => {
        const panelView = panel.dataset.mergedPanel;
        const category = panel.querySelector('[id^=filter-kategori]');
        const condition = panel.querySelector('[id^=filter-kelayakan]');
        const sort = panel.querySelector('[id^=filter-urutkan]');
        if (category) {
          // Tentukan value dropdown kategori berdasarkan panel ini
          let catVal;
          if (kat === 'semua') {
            catVal = 'semua';
          } else if (kat && SUBCATEGORIES.has(kat)) {
            catVal = kat; // sub-kategori (buku, medis, studio)
          } else if (panelView === activeView) {
            catVal = kat || panelView;
          } else {
            catVal = panelView;
          }
          // Hanya set jika opsi tersebut memang ada di dropdown
          if ([...category.options].some(o => o.value === catVal)) {
            category.value = catVal;
          }
        }
        if (condition) condition.value = current.get('condition') || 'all';
        if (sort) sort.value = current.get('sort') || 'price-asc';
      });
    };
    const activateView = view => {
      activate(view);
      applyActiveFilters();
    };
    panels.filter(panel => ['kos', 'kuliah', 'elektronik', 'lainnya'].includes(panel.dataset.mergedPanel)).forEach(panel => {
      const grid = panel.querySelector('[data-listing-grid]');
      const category = panel.querySelector('[id^=filter-kategori]');
      const condition = panel.querySelector('[id^=filter-kelayakan]');
      const sort = panel.querySelector('[id^=filter-urutkan]');
      const categoryKey = panel.dataset.mergedPanel;
      if (category) category.addEventListener('change', () => {
        const value = category.value;
        if (value === 'semua') {
          // Load semua produk ke grid panel ini
          setView(panel.dataset.mergedPanel, { kat: 'semua' });
          loadSemua(grid, categoryKey).then(applyActiveFilters);
          return;
        }
        // Kalau sebelumnya sudah load semua, hapus semua kartu dan reload kategori baru
        if (grid.dataset.loadedAll) {
          delete grid.dataset.loadedAll;
          [...grid.querySelectorAll('article')].forEach(c => c.remove());
          const st = grid.querySelector('[data-list-status]');
          if (st) { st.hidden = false; st.textContent = 'Memuat barang...'; }
        }
        if (SUBCATEGORIES.has(value)) return setView('kuliah', { kat: value });
        if (MAIN_CATEGORIES.has(value)) {
          // Jika balik ke kategori panel sendiri (setelah loadedAll), reload data kategori itu
          if (value === categoryKey) {
            setView(value, { kat: null });
            const initialView = validViews.has(params.get('view')) ? params.get('view') : 'kos';
      if (params.get('kat') === 'semua' && categoryKey === initialView) {
        loadSemua(grid, categoryKey).then(applyActiveFilters);
      } else {
        listDb(categoryKey, grid).then(applyActiveFilters);
      }
          } else {
            setView(value);
          }
        }
      });
      if (condition) condition.addEventListener('change', () => {
        setPreference('condition', condition.value === 'all' ? '' : condition.value);
        applyActiveFilters();
      });
      if (sort) sort.addEventListener('change', () => {
        setPreference('sort', sort.value === 'price-asc' ? '' : sort.value);
        applyActiveFilters();
      });
      grid.addEventListener('click', async e => {
        const card = e.target.closest('article');
        if (!card) return;
        const button = e.target.closest('button');
        if (!button) {
          if (card.dataset.id) {
            location.href = 'marketplace.html?view=detail&id=' + encodeURIComponent(card.dataset.id);
            return;
          }
          return;
        }
        const nego = button.textContent.trim().startsWith('Nego');
        if (!card.dataset.seller) {
          toast('Ini barang contoh dari desain, belum punya penjual terdaftar. Chat tersedia untuk barang yang diposting pengguna.');
          return;
        }
        if (card.dataset.seller === (me() || {}).id) return toast('Ini barang Anda sendiri');
        if (nego) {
          location.href = 'chat.html?to=' + encodeURIComponent(card.dataset.seller)
            + '&p=' + encodeURIComponent(card.dataset.id) + '&greeting=1&nego=1';
          return;
        }
        location.href = 'chat.html?to=' + card.dataset.seller + '&p=' + card.dataset.id;
      });
      const initialView = validViews.has(params.get('view')) ? params.get('view') : 'kos';
      if (params.get('kat') === 'semua' && categoryKey === initialView) {
        loadSemua(grid, categoryKey).then(applyActiveFilters);
      } else {
        listDb(categoryKey, grid).then(applyActiveFilters);
      }
    });
    window.addEventListener('popstate', () => {
      const view = new URLSearchParams(location.search).get('view') || 'kos';
      activateView(validViews.has(view) ? view : 'kos');
    });
    activateView(validViews.has(params.get('view')) ? params.get('view') : 'kos');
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
  const tile = p => {
    const c = document.createElement('article');
    c.className = 'bg-white rounded-lg border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group cursor-pointer';
    const imageBox = document.createElement('div');
    imageBox.className = 'w-full aspect-[4/3] bg-slate-100 overflow-hidden relative';
    const im = document.createElement('img');
    im.className = 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-200';
    im.src = p.image_url || BLANK;
    im.alt = p.title;
    im.loading = 'lazy';
    imageBox.appendChild(im);
    const details = document.createElement('div');
    details.className = 'p-2.5 flex flex-col flex-1 justify-between';
    const price = document.createElement('div');
    price.className = 'text-sm font-bold text-[#5842be] leading-tight';
    price.textContent = rp(p.price);
    const h = document.createElement('h3');
    h.className = 'text-xs font-semibold text-slate-800 mt-1 line-clamp-1 group-hover:text-[#5842be] transition-colors';
    h.textContent = p.title;
    h.title = p.title;
    const locationText = document.createElement('p');
    locationText.className = 'text-[10px] text-slate-400 mt-0.5 line-clamp-1';
    locationText.textContent = p.location || 'Area kampus';
    const actions = document.createElement('div');
    actions.className = 'mt-3 text-right';
    const link = document.createElement('a');
    link.className = 'text-[9px] text-slate-400 hover:text-[#5842be] font-medium transition-colors';
    link.href = 'marketplace.html?view=detail&id=' + encodeURIComponent(p.id);
    link.textContent = 'Check Barang >';
    actions.appendChild(link);
    details.append(price, h, locationText, actions);
    c.append(imageBox, details);
    c.style.cursor = 'pointer';
    c.addEventListener('click', e => { e.preventDefault(); location.href = 'marketplace.html?view=detail&id=' + encodeURIComponent(p.id); });
    return c;
  };
  async function ownProfile() {
    const u = me(); if (!u) return;
    const reviewsPane = $('#pane-ulasan');
    const profileAvatar = $('[data-purpose=profile-avatar]');
    const profileCover = $('[data-purpose=profile-cover]');
    if (reviewsPane) reviewsPane.replaceChildren();
    if (profileAvatar) profileAvatar.removeAttribute('src');
    if (profileCover) profileCover.removeAttribute('src');
    profilProducts();
    const { data: profile, error } = await sb.from('profiles').select('name,avatar_url,cover_url').eq('id', u.id).maybeSingle();
    if (error) return toast('Gagal memuat profil: ' + errTxt(error), 'err');
    const name = profile?.name || u.name;
    const avatarUrl = profile?.avatar_url || avatar(name);
    const coverUrl = profile?.cover_url;
    wr('braga_user', Object.assign({}, u, { name, avatar_url: profile?.avatar_url || null, cover_url: coverUrl || null }));
    const h = $('h1'); if (h) h.textContent = name;
    if (profileAvatar) { profileAvatar.src = avatarUrl; profileAvatar.alt = name + ' Avatar'; }
    if (profileCover && coverUrl) profileCover.src = coverUrl;
    const rv = await reviewsFor(u.id); if (reviewsPane) renderReviews(reviewsPane, rv.rows, rv.names);
    stat('Rating', rv.avg); stat('Followers', await followers(u.id));
  }
  async function sellerPage() {
    const productsPanel = $('#tab-content-products');
    const reviewsList = $('#reviews-list');
    const sellerAvatar = $('[data-purpose=seller-info] img');
    const sellerCover = $('[data-purpose=seller-hero-banner] img');
    const sellerHeading = $('h1');
    if (sellerHeading) sellerHeading.textContent = 'Profil Penjual';
    if (sellerAvatar) sellerAvatar.removeAttribute('src');
    if (sellerCover) sellerCover.removeAttribute('src');
    if (productsPanel) {
      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 sm:gap-4';
      productsPanel.replaceChildren(grid);
    }
    if (reviewsList) reviewsList.replaceChildren();
    const id = new URLSearchParams(location.search).get('id'), u = me(); if (!id || !u) return;
    if (id === u.id) { location.replace('profil.html'); return; }
    const fb = $('#follow-btn'), form = $('#review-form'), ta = $('#review-text');
    let on = false, fc = 0;
    const ratingLink = $('[data-purpose=seller-rating-link]');
    if (ratingLink) ratingLink.addEventListener('click', () => {
      $('#tab-btn-reviews')?.click();
      $('#tab-content-reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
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
    form.addEventListener('submit', async e => {
      e.preventDefault(); e.stopImmediatePropagation(); const body = ta.value.trim(); if (!body) return;
      const selectedRating = $('#rating-stars [aria-checked="true"]');
      const rating = Number(selectedRating?.dataset.rating);
      if (!rating) return toast('Pilih rating bintang terlebih dahulu', 'err');
      const { error } = await sb.from('reviews').insert({ seller_id: id, reviewer_id: u.id, rating, body });
      if (error) return toast(error.code === '23505' ? 'Anda sudah memberi ulasan untuk penjual ini' : 'Gagal: ' + errTxt(error), 'err');
      toast('Ulasan terkirim'); setTimeout(() => location.reload(), 600);
    }, true);
    const { data: p } = await sb.from('profiles').select('id,name,avatar_url,cover_url').eq('id', id).maybeSingle();
    if (!p) { toast('Penjual tidak ditemukan', 'err'); return; }
    $('h1').textContent = p.name; document.title = 'Profil Penjual - ' + p.name;
    if (sellerAvatar) { sellerAvatar.src = p.avatar_url || avatar(p.name); sellerAvatar.alt = p.name; }
    if (sellerCover && p.cover_url) sellerCover.src = p.cover_url;
    const { data: prods } = await sb.from('products').select('*').eq('seller_id', id).order('created_at', { ascending: false });
    const wrap = productsPanel && productsPanel.firstElementChild;
    if (!wrap) return;
    wrap.replaceChildren();
    (prods || []).forEach(x => wrap.appendChild(tile(x)));
    if (!(prods || []).length) wrap.innerHTML = '<p style="padding:12px;color:#6B7280">Belum ada barang dijual.</p>';
    const rv = await reviewsFor(id); renderReviews($('#reviews-list'), rv.rows, rv.names);
    const h2 = [...document.querySelectorAll('h2')].find(e => /Ulasan Pembeli/.test(e.textContent)); if (h2) h2.textContent = 'Ulasan Pembeli (' + rv.rows.length + ')';
    const ratingValue = $('[data-purpose=seller-rating-value]');
    const reviewCount = $('[data-purpose=seller-review-count]');
    if (ratingValue) ratingValue.textContent = rv.avg;
    if (reviewCount) reviewCount.textContent = rv.rows.length + ' ulasan';
    if (ratingLink) ratingLink.setAttribute('aria-label', 'Rating rata-rata ' + rv.avg + ' dari 5 berdasarkan ' + rv.rows.length + ' ulasan. Lihat ulasan.');
    fc = await followers(id); stat('Followers', fc);
    const { data: f0 } = await sb.from('follows').select('seller_id').eq('seller_id', id).eq('follower_id', u.id).maybeSingle(); on = !!f0; paint();
  }

  // Barang dari database di halaman kategori
  function productCard(p, seller, category) {
    const make = (tag, className, text) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    };
    const card = make('article', 'bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow duration-200 p-4 flex flex-col justify-between');
    card.dataset.id = p.id;
    card.dataset.seller = p.seller_id;
    card.dataset.title = p.title;
    card.dataset.createdAt = p.created_at || '';
    card.dataset.category = p.category || category;
    card.dataset.condition = p.condition || '';
    card.dataset.price = String(p.price || 0);

    const content = make('div');
    const imageBox = make('div', 'relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-3.5');
    const image = make('img', 'w-full h-full object-cover');
    image.src = p.image_url || BLANK;
    image.alt = p.title;
    image.loading = 'lazy';
    imageBox.appendChild(image);
    const categoryLabel = CATNAME[p.category] || p.category || CATNAME[category] || 'Lainnya';
    const badge = make('span', 'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-white/95 text-indigo-700 shadow-xs backdrop-blur-xs', categoryLabel);
    const badgeWrap = make('div', 'absolute top-2.5 left-2.5');
    badgeWrap.appendChild(badge);
    imageBox.appendChild(badgeWrap);
    content.appendChild(imageBox);

    content.appendChild(make('p', 'text-[11px] font-bold tracking-wider text-slate-400 uppercase', categoryLabel));
    const title = make('h2', 'mt-1 text-base font-bold text-slate-900 leading-snug line-clamp-2', p.title);
    title.title = p.title;
    content.appendChild(title);
    content.appendChild(make('p', 'mt-1.5 text-xs text-slate-600 font-medium line-clamp-2', [
      p.condition === 'baru' ? 'Baru' : 'Bekas',
      p.description && p.description.split('\n')[0]
    ].filter(Boolean).join(' · ')));

    const sellerInfo = make('div', 'mt-3 p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs');
    sellerInfo.appendChild(make('p', 'font-semibold text-slate-800 truncate', seller || 'Penjual'));
    const location = make('p', 'mt-1 text-slate-500 truncate', p.location || 'Lokasi belum diisi');
    sellerInfo.appendChild(location);
    content.appendChild(sellerInfo);
    card.appendChild(content);

    const footer = make('div', 'mt-4 pt-2');
    footer.appendChild(make('p', 'text-xl font-extrabold text-blue-600 mb-3', rp(p.price)));
    const actions = make('div', 'grid grid-cols-2 gap-2');
    actions.appendChild(make('button', 'w-full py-2.5 px-3 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition', 'Nego Tipis'));
    actions.appendChild(make('button', 'w-full py-2.5 px-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition shadow-xs', 'Chat & COD'));
    footer.appendChild(actions);
    card.appendChild(footer);
    return card;
  }

  async function loadSemua(grid, panelView) {
    if (!grid) return;
    const status = grid.querySelector('[data-list-status]');
    if (status) { status.hidden = false; status.textContent = 'Memuat semua barang...'; }
    // Hapus semua kartu lama kecuali status row
    [...grid.querySelectorAll('article')].forEach(c => c.remove());
    const q = new URLSearchParams(location.search).get('q');
    let qy = sb.from('products').select('*').order('created_at', { ascending: false }).limit(60);
    if (q) qy = qy.ilike('title', likeQ(q));
    const { data, error } = await qy;
    if (error) {
      if (status) status.textContent = 'Gagal memuat barang: ' + errTxt(error);
      toast('Gagal memuat barang: ' + errTxt(error), 'err');
      return;
    }
    if (!data || !data.length) {
      if (status) { status.hidden = false; status.textContent = 'Belum ada barang.'; }
      return;
    }
    const ids = [...new Set(data.map(p => p.seller_id))];
    const { data: ps } = ids.length ? await sb.from('profiles').select('id,name').in('id', ids) : { data: [] };
    const nm = {}; (ps || []).forEach(p => { nm[p.id] = p.name; });
    data.forEach(p => grid.appendChild(productCard(p, nm[p.seller_id], p.category || panelView)));
    if (status) status.hidden = true;
    applyQuery();
    // Tandai grid sudah dimuat semua supaya tidak di-reload lagi
    grid.dataset.loadedAll = '1';
  }

  async function listDb(cat, grid) {
    if (!CATNAME[cat] || !grid) return;
    const status = grid.querySelector('[data-list-status]');
    if (status) { status.hidden = false; status.textContent = 'Memuat barang dari Supabase...'; }
    const q = new URLSearchParams(location.search).get('q');
    const includedCategories = cat === 'kuliah' ? ['kuliah', 'buku', 'medis', 'studio'] : [cat];
    let qy = sb.from('products').select('*')
      .in('category', includedCategories)
      .order('created_at', { ascending: false }).limit(24);
    if (q) qy = qy.ilike('title', likeQ(q));
    const { data, error } = await qy;
    if (error) {
      if (status) status.textContent = 'Gagal memuat barang: ' + errTxt(error);
      toast('Gagal memuat barang: ' + errTxt(error), 'err');
      return;
    }
    if (!data || !data.length) {
      if (status) status.textContent = 'Belum ada barang di kategori ini.';
      return;
    }
    const ids = [...new Set(data.map(p => p.seller_id))], { data: ps, error: profileError } = await sb.from('profiles').select('id,name').in('id', ids);
    if (profileError) toast('Gagal memuat profil penjual: ' + errTxt(profileError), 'err');
    const nm = {}; (ps || []).forEach(p => { nm[p.id] = p.name; });
    [...grid.querySelectorAll('article')].forEach(c => c.remove());
    data.forEach(p => grid.appendChild(productCard(p, nm[p.seller_id], cat)));
    if (status) status.hidden = true;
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

  return { doSearch, toast, openSell, login, register, requestReset, updatePassword, logout, guard, init, wirePage, mergedPage, nextPage: authNext, loginUrl, isGuest: () => guestMode };
})();
