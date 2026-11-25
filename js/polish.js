/* Native scrolling, reading progress and a one-time entrance for content below the fold. */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealTargets = [
    '#proyek-pilihan', '.ak-section', '.project-tile', '.ak-field-card',
    '.experience-card', '.mentor-card', '.studio-next', '.review-area',
    '#job-list article', '#recruiter-apps article', '#result-root > section',
    '#career-root > section', '#plan-root section', '#main [aria-labelledby="tpl-h"]',
    '#main [aria-labelledby="apps-h"]', '#main [aria-labelledby="mysched-h"]'
  ].join(',');

  function addEntrances(main) {
    if (!main || !('IntersectionObserver' in window)) return;
    const belowFold = new WeakSet();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const element = entry.target;
        if (!entry.isIntersecting) {
          if (entry.boundingClientRect.top >= 0) belowFold.add(element);
          continue;
        }
        observer.unobserve(element);
        if (!belowFold.has(element) || reduced.matches || element.contains(document.activeElement)) continue;
        element.classList.add('ak-scroll-enter');
        element.addEventListener('animationend', () => element.classList.remove('ak-scroll-enter'), {once:true});
      }
    });
    function observe(element) {
      // Animate just the outer panel when multiple target types are nested.
      if (!element.parentElement?.closest(revealTargets)) observer.observe(element);
    }
    main.querySelectorAll(revealTargets).forEach(observe);
    new MutationObserver(changes => {
      for (const change of changes) {
        for (const node of change.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          if (node.matches(revealTargets)) observe(node);
          else node.querySelectorAll(revealTargets).forEach(observe);
        }
        for (const node of change.removedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE || node.isConnected) continue;
          if (node.matches(revealTargets)) observer.unobserve(node);
          node.querySelectorAll(revealTargets).forEach(element => observer.unobserve(element));
        }
      }
    }).observe(main, {childList:true, subtree:true});
  }

  document.addEventListener('DOMContentLoaded', () => {
    addEntrances(document.querySelector('main'));
    const progress = document.createElement('div');
    progress.className = 'ak-reading-progress';
    progress.setAttribute('aria-hidden','true');
    const top = document.createElement('button');
    top.type = 'button';
    top.className = 'ak-back-top';
    top.setAttribute('aria-label','Kembali ke bagian atas halaman');
    top.innerHTML = '<i class="bi bi-arrow-up" aria-hidden="true"></i>';
    document.body.append(progress, top);
    top.addEventListener('click', () => {
      document.querySelector('main')?.focus({preventScroll:true});
      window.scrollTo({top:0, behavior:'auto'});
    });

    let scheduled = false;
    function update() {
      scheduled = false;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = range > 0 ? Math.max(0,Math.min(1,window.scrollY / range)) : 0;
      progress.style.transform = 'scaleX(' + fraction + ')';
      const visible = window.scrollY > 480;
      top.classList.toggle('is-visible', visible);
      top.inert = !visible;
    }
    function scheduleUpdate() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll',scheduleUpdate,{passive:true});
    window.addEventListener('resize',scheduleUpdate);
    if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(document.body);
  });
})();
