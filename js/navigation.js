/* ==========================================================================
   ArahKarya — navigation.js
   Membuat navbar (desktop + offcanvas mobile) dan footer yang konsisten
   di seluruh halaman, serta menandai menu aktif.
   ========================================================================== */
(function () {
  'use strict';
  const AK = (window.AK = window.AK || {});
  const esc = (s) => AK.ui.esc(s);

  const MENU = [
    { id: 'beranda', label: 'Beranda', href: 'index.html' },
    { id: 'tes', label: 'Tes Minat', href: 'tes-minat.html' },
    { id: 'jelajahi', label: 'Jelajahi Bidang', href: 'jelajahi.html' },
    { id: 'rencana', label: 'Rencana Saya', href: 'rencana-belajar.html' },
    { id: 'komunitas', label: 'Komunitas', href: 'komunitas.html' },
    { id: 'magang', label: 'Magang & Lowongan', href: 'magang.html' }
  ];
  // Halaman lanjutan dipetakan ke menu induknya
  const PARENT = { login: '', hasil: 'tes', simulasi: 'jelajahi', jalur: 'jelajahi' };

  const icons = {
    beranda: 'house-door', tes: 'clipboard-check', jelajahi: 'compass',
    rencana: 'calendar3', komunitas: 'people', magang: 'briefcase'
  };

  function menuItems(page, mobile) {
    const active = PARENT[page] ?? page;
    const visible = MENU.filter(item => !AK.access.memberLabel(item.href) || AK.ui.getProfile());
    return visible.map(m => {
      const current = m.id === active;
      const icon = mobile ? '<i class="bi bi-' + icons[m.id] + '" aria-hidden="true"></i>' : '';
      return '<li class="nav-item"><a class="nav-link' + (current ? ' active' : '') +
        '" href="' + m.href + '"' + (current ? ' aria-current="page"' : '') + '>' +
        icon + esc(m.label) + '</a></li>';
    }).join('');
  }

  function guestLoginLink(id) {
    const href = esc(AK.access.loginUrl(AK.access.returnTo));
    return '<a class="btn btn-primary" href="' + href + '" id="' + id + '"><i class="bi bi-box-arrow-in-right me-1" aria-hidden="true"></i>Masuk / Daftar</a>';
  }

  function mobileMenu(page) {
    const profile = AK.ui.getProfile();
    const account = profile
      ? '<span class="ak-drawer-user"><i class="bi bi-person-circle" aria-hidden="true"></i>' +
        esc(profile.name) + '</span><a href="hasil.html">Hasil saya</a>' +
        '<button id="logout-btn-m" type="button">Keluar</button>'
      : guestLoginLink('login-link-m');
    return '<aside class="offcanvas offcanvas-end ak-drawer" tabindex="-1" id="mainMenu" aria-labelledby="mainMenuLabel">' +
      '<div class="ak-drawer-head"><h2 class="h5 m-0" id="mainMenuLabel">Menu</h2>' +
      '<button type="button" class="ak-drawer-close" data-bs-dismiss="offcanvas" aria-label="Tutup menu"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>' +
      '<nav aria-label="Navigasi seluler"><ul class="ak-drawer-links">' + menuItems(page, true) + '</ul></nav>' +
      '<div class="ak-drawer-account">' + account + '</div></aside>';
  }

  function navHtml(page) {
    const profile = AK.ui.getProfile();
    const account = profile
      ? '<div class="dropdown"><button class="btn btn-outline-primary dropdown-toggle d-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false" id="account-btn"><i class="bi bi-person-circle" aria-hidden="true"></i><span class="text-truncate" style="max-width:110px">' + esc(profile.name) + '</span></button>'
        + '<ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" href="hasil.html"><i class="bi bi-stars me-2" aria-hidden="true"></i>Hasil saya</a></li><li><a class="dropdown-item" href="rencana-belajar.html"><i class="bi bi-calendar-check me-2" aria-hidden="true"></i>Rencana saya</a></li><li><hr class="dropdown-divider"></li><li><button class="dropdown-item" type="button" id="logout-btn"><i class="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Keluar</button></li></ul></div>'
      : guestLoginLink('login-link');
    return '<a class="skip-link" href="#main">Lewati ke konten utama</a>'
      + '<nav class="navbar navbar-expand-lg ak-navbar sticky-top" aria-label="Navigasi utama"><div class="container">'
      + '<a class="navbar-brand" href="index.html" aria-label="ArahKarya, ke beranda"><img class="ak-brand-logo logo-on-light" src="assets/logo/arahkarya-logo.png" alt="ArahKarya" width="160" height="44"><img class="ak-brand-logo logo-on-dark" src="assets/logo/arahkarya-logo-light.png" alt="" width="160" height="44" aria-hidden="true"></a>'
      + '<div class="d-flex align-items-center gap-2 order-lg-3">'
      + '<div class="d-none d-lg-block">' + account + '</div>'
      + '<button class="navbar-toggler d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mainMenu" aria-controls="mainMenu" aria-expanded="false" id="menu-trigger" aria-label="Buka menu"><i class="bi bi-list fs-4" aria-hidden="true"></i></button></div>'
      + '<ul class="navbar-nav d-none d-lg-flex mx-lg-auto gap-lg-1">' + menuItems(page, false) + '</ul>'
      + '</div></nav>';
  }

  function footerHtml() {
    const signedIn = Boolean(AK.ui.getProfile());
    const accountLinks = signedIn
      ? '<li><a href="hasil.html">Hasil saya</a></li><li><a href="rencana-belajar.html">Rencana Saya</a></li><li><a href="komunitas.html">Konsultasi & Forum</a></li><li><a href="magang.html">Magang & Lowongan</a></li>'
      : '<li><a href="' + esc(AK.access.loginUrl(AK.access.returnTo)) + '">Masuk</a></li><li><a href="' + esc(AK.access.loginUrl(AK.access.returnTo, true)) + '">Daftar</a></li>';
    return '<footer class="ak-footer"><div class="container py-5"><div class="row g-4">'
      + '<div class="col-lg-5"><img class="ak-footer-logo mb-3" src="assets/logo/arahkarya-logo-light.png" alt="ArahKarya" width="160" height="44"><p class="mb-2">Kenali Diri, Rancang Masa Depanmu.</p><p class="small mb-0">Platform eksplorasi pendidikan, minat, bakat, keterampilan, dan karier. Proyek mata kuliah Desain Web, PTIK UNS.</p></div>'
      + '<div class="col-6 col-lg-3"><h2>Jelajahi</h2><ul class="list-unstyled mb-0 d-grid gap-2"><li><a href="tes-minat.html">Tes Minat</a></li><li><a href="hasil.html">Hasil & Rekomendasi</a></li><li><a href="jelajahi.html">Jelajahi Bidang</a></li><li><a href="simulasi.html">Simulasi Tugas</a></li><li><a href="jalur-karier.html">Jalur Karier</a></li></ul></div>'
      + '<div class="col-6 col-lg-4"><h2>' + (signedIn ? 'Ruang saya' : 'Akun') + '</h2><ul class="list-unstyled mb-0 d-grid gap-2">' + accountLinks + '</ul></div>'
      + '</div><hr class="my-4"><div class="d-flex flex-column flex-md-row justify-content-between gap-3 small"><span>Tes bukan diagnosis psikologis.</span>'
      + '<div class="d-flex flex-wrap gap-2 align-items-center"><span class="me-1">Tampilan</span><button type="button" class="btn btn-sm btn-outline-light-ak" id="theme-toggle" aria-pressed="false"><i class="bi bi-moon-stars" aria-hidden="true"></i></button></div>'
      + '<button type="button" class="btn btn-sm btn-outline-light-ak align-self-start" id="reset-data"><i class="bi bi-arrow-counterclockwise me-1" aria-hidden="true"></i>Reset data</button></div></div></footer>';
  }

  AK.ui.onReady(function () {
    const page = document.body.dataset.page || '';
    const nav = document.getElementById('site-nav');
    const foot = document.getElementById('site-footer');
    if (nav) {
      nav.innerHTML = navHtml(page);
      // The fixed drawer and its Bootstrap backdrop must share the viewport.
      // Nesting either inside the blurred navbar would clip the panel to header height.
      document.body.insertAdjacentHTML('beforeend', mobileMenu(page));
      const trigger = document.getElementById('menu-trigger');
      const drawer = document.getElementById('mainMenu');
      drawer.addEventListener('show.bs.offcanvas', () => trigger.setAttribute('aria-expanded', 'true'));
      drawer.addEventListener('hidden.bs.offcanvas', () => trigger.setAttribute('aria-expanded', 'false'));
      const closeDrawer = () => bootstrap.Offcanvas.getInstance(drawer)?.hide();
      window.matchMedia('(min-width: 992px)').addEventListener('change', e => {
        if (e.matches) closeDrawer();
      });
      window.addEventListener('pageshow', e => { if (e.persisted) closeDrawer(); });
    }
    if (foot) foot.innerHTML = footerHtml();
    AK.ui.applyTheme(AK.ui.getTheme());

    const tt = document.getElementById('theme-toggle');
    if (tt) tt.addEventListener('click', AK.ui.toggleTheme);

    function logout() {
      AK.ui.confirm({ title: 'Keluar dari akun?', body: 'Kamu keluar dari akun demo ini. Progres akun tetap tersimpan di browser ini dan bisa dibuka lagi dengan email yang sama.', okText: 'Keluar', onOk: function () { AK.storage.remove(AK.KEYS.profile); window.location.replace('index.html'); } });
    }
    document.getElementById('logout-btn')?.addEventListener('click', logout);
    document.getElementById('logout-btn-m')?.addEventListener('click', () => {
      const drawer = document.getElementById('mainMenu');
      drawer.addEventListener('hidden.bs.offcanvas', logout, {once:true});
      bootstrap.Offcanvas.getOrCreateInstance(drawer).hide();
    });

    const reset = document.getElementById('reset-data');
    if (reset) reset.addEventListener('click', function () {
      AK.ui.confirm({ title: 'Reset semua data?', body: 'Jawaban tes, hasil, progres simulasi, rencana belajar, rekomendasi tersimpan, pelacakan lamaran, dan profil akan dihapus dari perangkat ini. Tindakan ini tidak bisa dibatalkan.', okText: 'Ya, hapus semua', danger: true, onOk: function () { AK.storage.resetAll(); AK.ui.toast('Data telah dihapus.'); setTimeout(() => (window.location.href = 'index.html'), 700); } });
    });
  });
})();
