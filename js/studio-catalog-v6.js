(() => {
  'use strict';
  const requested = AK.ui.param('bidang');
  if (AK.ui.field(requested)) { location.replace(AK.ui.studioUrl(requested)); return; }
  const root = document.getElementById('career-studios');
  const progress = AK.storage.get(AK.KEYS.sim, {});
  root.innerHTML = AK.FIELDS.map(field => {
    const p = AK.projects[field.id];
    const action = AK.ui.studioAction(progress[field.id]?.studio,'Mulai proyek');
    return '<a class="project-tile" href="'+AK.ui.studioUrl(field.id)+'"><span class="project-icon '+p.color+'"><i class="bi bi-'+p.icon+'" aria-hidden="true"></i></span><small>'+field.name+'</small><h2>'+p.title+'</h2><p>'+p.product+' · 2 pertanyaan kasus</p><span class="tile-foot">'+field.minutes+' menit <b>'+action+' ↗</b></span></a>';
  }).join('');
})();
