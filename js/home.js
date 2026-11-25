/* ArahKarya — home.js: menampilkan tombol lanjutan di landing bila pengguna sudah punya hasil/jawaban. */
(function () {
  'use strict';
  const AK = window.AK;
  AK.ui.onReady(function () {
    document.getElementById('home-project-links').innerHTML = AK.FIELDS.filter(f => f.id !== 'desain-grafis').map(f => {
      const p = AK.projects[f.id];
      return '<a href="' + AK.ui.studioUrl(f.id) + '"><span class="project-icon ' + p.color + '"><i class="bi bi-' + p.icon + '" aria-hidden="true"></i></span><span><small>' + f.name + '</small><strong>' + p.title + '</strong></span><span aria-hidden="true">↗</span></a>';
    }).join('');
    if (!AK.ui.getProfile()) {
      document.querySelectorAll('[data-guest-action]').forEach(link => {
        link.href = AK.access.loginUrl(link.getAttribute('href'));
        link.querySelector('.fw-semibold').textContent = link.dataset.guestAction;
      });
    }
    const box = document.getElementById('home-resume');
    if (!box) return;
    const result = AK.ui.getResult();
    const answers = AK.storage.get(AK.KEYS.answers, null);
    const n = answers && answers.values ? Object.keys(answers.values).length : 0;
    if (result) {
      box.hidden = false;
      box.innerHTML = '<a class="btn btn-sm btn-light fw-semibold" href="hasil.html"><i class="bi bi-stars me-1" aria-hidden="true"></i>Lihat hasil tesmu</a>';
    } else if (n > 0) {
      box.hidden = false;
      box.innerHTML = '<a class="btn btn-sm btn-light fw-semibold" href="tes-minat.html"><i class="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Lanjutkan tes (' + n + ' dari ' + (AK.QUESTIONS || []).length + ' terjawab)</a>';
    }
    const studios=AK.storage.get(AK.KEYS.sim,{});
    if(Object.values(studios).some(entry=>AK.ui.hasStudioWork(entry.studio))){
      box.hidden=false;
      box.insertAdjacentHTML('beforeend','<a class="btn btn-sm btn-light fw-semibold" href="simulasi.html#pengalaman">Lihat pengalaman studio</a>');
    }
  });
})();
