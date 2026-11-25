/* Akses halaman untuk profil demo ArahKarya yang tersimpan di browser. */
(function () {
  'use strict';
  const AK = window.AK;
  const memberPages = new Map([
    ['rencana-belajar.html', 'Rencana Saya'],
    ['komunitas.html', 'Komunitas'],
    ['magang.html', 'Magang & Lowongan'],
    ['rekruter-demo.html', 'Demo Rekruter']
  ]);
  const publicPages = [
    'index.html', 'tes-minat.html', 'hasil.html', 'jelajahi.html', 'jalur-karier.html',
    'simulasi.html', 'studio-bidang.html', 'studio-praktik.html'
  ];
  const destinations = new Set([...publicPages, ...memberPages.keys()]);
  const page = location.pathname.split('/').pop() || 'index.html';
  const current = page + location.search + location.hash;
  const profile = () => {
    const saved = AK.storage.get(AK.KEYS.profile);
    return saved && typeof saved.email === 'string' && saved.email.trim() ? saved : null;
  };

  // Izinkan hanya nama halaman proyek. Bidang pilihan dan tab tujuan ikut dibawa.
  function destination(value) {
    if (!value || /[\\\s]/.test(value)) return '';
    return destinations.has(value.split(/[?#]/, 1)[0]) ? value : '';
  }
  function loginUrl(target, register = false) {
    const next = destination(target);
    return 'login.html' + (next ? '?next=' + encodeURIComponent(next) : '') + (register ? '#daftar' : '');
  }
  function memberLabel(target) {
    const name = (target || '').split(/[?#]/, 1)[0];
    if (name === 'komunitas.html' && target.endsWith('#konsultasi')) return 'Konsultasi';
    return memberPages.get(name) || '';
  }
  const next = destination(new URLSearchParams(location.search).get('next'));
  const returnTo = page === 'login.html' ? next : current;
  const initialEmail = profile()?.email || '';
  const needsLogin = memberPages.has(page) && !initialEmail;
  const alreadySignedIn = page === 'login.html' && Boolean(initialEmail);
  AK.access = {profile, next, returnTo, loginUrl, memberLabel, redirecting: needsLogin || alreadySignedIn};

  if (AK.access.redirecting) {
    document.documentElement.hidden = true;
    location.replace(needsLogin ? loginUrl(current) : next || 'index.html');
    return;
  }

  // Perbarui juga halaman yang dikembalikan dari cache atau masih terbuka di tab lain.
  function syncProfile() {
    if ((profile()?.email || '') !== initialEmail) location.reload();
  }
  window.addEventListener('pageshow', event => { if (event.persisted) syncProfile(); });
  window.addEventListener('storage', event => {
    if (event.key === AK.KEYS.profile || event.key === null) syncProfile();
  });
})();
