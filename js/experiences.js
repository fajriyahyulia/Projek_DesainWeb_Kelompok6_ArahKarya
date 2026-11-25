(() => {
  'use strict';
  const root=document.getElementById('experience-compare');
  const progress=AK.storage.get(AK.KEYS.sim,{});
  const tried=AK.FIELDS.filter(f=>AK.ui.hasStudioWork(progress[f.id]?.studio));
  const esc=AK.ui.esc;
  const chosen=tried.slice(0,2).map(f=>f.id);
  function card(index) {
    const f=AK.ui.field(chosen[index]),s=progress[f.id].studio,run=s.run||{};
    const snapshot=run.final||run.first;
    const product=snapshot ? AK.deliverySummary(f.id,snapshot.art,snapshot.choice||{}) : 'Draf masih dikerjakan.';
    const phase=run.final?'Sudah serah terima':run.first?'Sedang merevisi':'Draf awal';
    const options=tried.map(t=>'<option value="'+t.id+'"'+(f.id===t.id?' selected':'')+(chosen[1-index]===t.id?' disabled':'')+'>'+esc(t.name)+'</option>').join('');
    return `<article class="experience-card"><label for="cmp-work-${index}">Bidang ${index+1}</label>
      <select id="cmp-work-${index}" data-side="${index}" class="form-select">${options}</select>
      <h3>${esc(AK.projects[f.id].title)}</h3><p class="session-state">${phase}</p>
      <dl><dt>Hasil kerja terakhir</dt><dd>${esc(product)}</dd>
      <dt>Ingin mencoba lagi?</dt><dd>${esc(s.interest||'Belum dicatat')}</dd>
      <dt>Bagian yang paling menantang</dt><dd>${esc(s.challenge||'Belum dicatat')}</dd>
      <dt>Yang ingin kulatih</dt><dd>${esc(s.reflection||'Belum dicatat')}</dd></dl>
      <div class="session-actions"><a class="btn btn-primary btn-sm" href="rencana-belajar.html?bidang=${f.id}">Pilih untuk rencana belajar</a>
      <a class="btn btn-outline-primary btn-sm" href="${AK.ui.studioUrl(f.id)}">Buka studio</a></div></article>`;
  }
  function render(){
    const cells=chosen.map((_,i)=>card(i));
    if(chosen.length<2){
      cells.push('<div class="compare-empty"><i class="bi bi-journals" aria-hidden="true"></i><h3>'+(chosen.length?'Coba bidang kedua':'Mulai dari satu pengalaman')+'</h3><p>'+(chosen.length?'Catat pengalaman di studio lain untuk melihat keduanya berdampingan.':'Kerjakan sebuah proyek atau isi refleksi studio. Hasilmu akan muncul di sini.')+'</p><a href="#career-studios" class="btn btn-outline-primary btn-sm">Pilih proyek</a></div>');
    }
    root.innerHTML=cells.join('');
  }
  render();
  root.onchange=e=>{
    if(!e.target.matches('[data-side]'))return;
    const i=Number(e.target.dataset.side),id=e.target.value;
    if(tried.some(f=>f.id===id) && id!==chosen[1-i])chosen[i]=id;
    render();document.getElementById('cmp-work-'+i).focus({preventScroll:true});
  };
})();
