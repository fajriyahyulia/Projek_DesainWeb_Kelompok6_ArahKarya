/* Native scrolling, reading progress and a one-time entrance for content below the fold. */
(() => {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    // Content stays visible; no scroll-triggered DOM observation.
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
