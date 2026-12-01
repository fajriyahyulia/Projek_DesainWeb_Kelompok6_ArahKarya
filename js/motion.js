/* ArahKarya — motion.js
   Efek gerak halus: konten muncul saat digeser (scroll reveal), bayangan
   navbar saat halaman digulir, dan parallax ringan pada hero.
   Bila pengguna memilih "kurangi gerakan", gerakannya dikecilkan (CSS). */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  root.classList.add('js-motion');

  var SKIP = '#quiz, #project-tools, #case-questions, #revision-bench, #handover, #review-project, #lab-preview, #plan-root, .modal, .offcanvas, form';
  var STATIC = ['.ak-page-head', '.section-heading', '.home-project-grid > *', '.home-project-links a', '.ak-section .ak-card', '.ak-section .ak-card-soft',
    '.ak-section h2', '.ak-section .ak-lead', '.featured-project', '.ak-card-gold', '.catalog-head', '.project-header', '.experience-wrap', '.project-tile',
    'body[data-page="login"] .ak-card', 'body[data-page="login"] .ak-card-soft'];
  var LISTS = ['#field-grid', '#career-studios', '#thread-list', '#job-list', '#consultant-list', '#home-project-links', '#apps-root', '#recruiter-apps'];

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; io.unobserve(el); el.classList.add('in');
      setTimeout(function () { el.classList.remove('rv', 'in', 'rv-bar', 'rv-zoom', 'rv-left'); el.style.removeProperty('--rd'); }, 1500);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });

  function tag(el, i, cls) {
    if (!el || el.classList.contains('rv') || el.closest(SKIP) || el.parentElement.closest('.rv')) return;
    el.classList.add('rv'); if (cls) el.classList.add(cls);
    el.style.setProperty('--rd', Math.min(i, 6) * 0.08 + 's');
    io.observe(el);
  }
  function mark() {
    var main = document.querySelector('main'); if (!main) return;
    STATIC.forEach(function (sel) { main.querySelectorAll(sel).forEach(function (el, i) { if (!el.dataset.rvSeen) { el.dataset.rvSeen = '1'; tag(el, i % 4); } }); });
    LISTS.forEach(function (sel) {
      var box = main.querySelector(sel);
      if (box && !box.dataset.rvDone && box.children.length) { box.dataset.rvDone = '1'; Array.prototype.forEach.call(box.children, function (c, i) { tag(c, i, 'rv-zoom'); }); }
    });
    main.querySelectorAll('.progress:not(#q-bar):not(.rv-bar)').forEach(function (p) { if (!p.closest('#quiz')) { p.classList.add('rv-bar'); if (!p.classList.contains('rv')) { p.classList.add('rv'); p.style.opacity = 1; p.style.transform = 'none'; io.observe(p); } } });
  }
  var timer;
  function later() { clearTimeout(timer); timer = setTimeout(mark, 60); }
  function start() {
    mark();
    var main = document.querySelector('main');
    if (main) new MutationObserver(later).observe(main, { childList: true, subtree: true });
    setTimeout(function () { root.classList.add('rv-all'); }, 6000);   // jaring pengaman
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      root.style.setProperty('--sy', Math.min(y, 800));
      var nav = document.querySelector('.ak-navbar'); if (nav) nav.classList.toggle('is-scrolled', y > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
