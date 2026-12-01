(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = AK.ui.esc;
  const sessions = () => AK.storage.get(AK.KEYS.consult, []);
  const mentors = AK.CONSULTANTS;
  const fields = AK.FIELDS;
  const scripts = {
    c1: {
      icon: 'signpost-split', topic: 'Menentukan arah kuliah',
      question: 'Apa yang paling membuatmu ragu saat memilih jurusan?',
      branches: [
        ['Belum tahu kegiatan yang kusukai', 'Mulai dari pengalaman kecil. Coba satu proyek dan catat bagian yang membuatmu ingin terus mencoba.'],
        ['Dua bidang terasa sama menarik', 'Kerjakan satu proyek di masing-masing bidang. Bandingkan proses yang kamu nikmati dan bagian yang terasa berat.'],
        ['Belum paham isi perkuliahan', 'Pilih satu topik yang ingin kamu pelajari, lalu cocokkan dengan mata kuliah pada laman resmi program studi.']
      ]
    },
    c2: {
      icon: 'layers', topic: 'Menyusun portofolio desain',
      question: 'Bagian mana yang ingin kamu perbaiki pada portofoliomu?',
      branches: [
        ['Belum punya contoh karya', 'Ambil brief poster festival. Simpan draf pertama dan versi akhir sebagai satu studi kasus.'],
        ['Karya ada, prosesnya belum terlihat', 'Pilih satu perubahan yang kamu buat. Tampilkan dua versi dan jelaskan masalah pembaca yang kamu selesaikan.'],
        ['Sulit menilai hierarki visual', 'Lihat poster dari ukuran kecil. Mintalah seseorang menyebutkan judul, waktu, dan lokasi sesuai urutan yang terbaca.']
      ]
    },
    c3: {
      icon: 'code-slash', topic: 'Belajar pengembangan web',
      question: 'Apa hambatan terbesarmu saat membuat halaman web?',
      branches: [
        ['Bingung menyusun isi', 'Mulai dengan nama, deskripsi singkat, dan contoh karya. Susun judul serta paragraf sebelum mengatur warna.'],
        ['Tampilan di HP terpotong', 'Buka kartu profil pada pratinjau HP. Periksa lebar tetap dan coba batas lebar yang dapat menyusut.'],
        ['Tautan belum bekerja', 'Klik tautan karya dan kontak satu per satu. Periksa apakah setiap alamat mengarah ke bagian yang dijanjikan.']
      ]
    },
    c4: {
      icon: 'bar-chart', topic: 'Membaca data untuk keputusan',
      question: 'Di bagian mana kamu membutuhkan arahan?',
      branches: [
        ['Merapikan tabel', 'Periksa setiap baris pesanan kantin. Bedakan angka nol dari sel kosong dan cari nama hari yang tercatat dua kali.'],
        ['Membaca grafik', 'Urutkan jumlah pesanan. Bandingkan dua hari tertinggi dan periksa apakah ada nilai yang sama.'],
        ['Memberi rekomendasi', 'Pilih satu hari dan sebutkan angka yang mendukungnya. Uji berapa pelanggan terlayani jika kamu mengubah jumlah porsi.']
      ]
    }
  };
  const defaults = {c2:'desain-grafis',c3:'pengembangan-web',c4:'analisis-data'};
  const find = id => sessions().find(s => s.id === id);
  const person = id => mentors.find(m => m.id === id);
  const label = (m) => m.name.replace(/^Dra\. /,'').split(' ').map(n=>n[0]).slice(0,2).join('');
  const fieldOptions = id => fields.map(f=>'<option value="'+f.id+'"'+(f.id===id?' selected':'')+'>'+esc(f.name)+'</option>').join('');
  const status = s => s.stage==='complete'?'Selesai':s.stage==='active'?'Sedang berjalan':'Terjadwal';
  let openId = null;

  function update(id, values) {
    AK.storage.update(AK.KEYS.consult, list => list.map(s=>s.id===id ? {...s,...values} : s), []);
  }
  function focusRoom() {
    const heading=$('session-title');
    heading.focus({preventScroll:true});
    heading.scrollIntoView({block:'center',behavior:'instant'});
  }
  function catalog() {
    $('consultant-list').innerHTML=mentors.map(m=>`<article class="mentor-card">
      <div class="mentor-id"><span class="mentor-avatar" aria-hidden="true">${esc(label(m))}</span>
      <div><h3>${esc(m.name)}</h3><span>${esc(m.role)}</span></div></div>
      <p><i class="bi bi-${scripts[m.id].icon}" aria-hidden="true"></i> ${esc(scripts[m.id].topic)}</p>
      <button type="button" class="btn btn-outline-primary" aria-label="Pilih mentor ${esc(m.name)}" data-prepare="${m.id}">Pilih mentor</button></article>`).join('');
  }
  function schedule() {
    const list=sessions().filter(s=>person(s.cid)).slice().reverse();
    $('my-schedule').innerHTML=list.length ? list.map(s=>`<article class="session-item"><div><span class="session-state">${status(s)}</span>
      <h3>${esc(s.name)}</h3><p>${esc(s.slot)}${s.field ? ' · '+esc(AK.ui.field(s.field)?.name || ''):''}</p></div>
      <div class="session-actions"><button class="btn btn-primary btn-sm" data-open-session="${esc(s.id)}">${s.stage==='complete'?'Lihat rangkuman':s.stage==='active'?'Lanjutkan sesi':'Mulai sesi'}</button>
      ${!s.stage||s.stage==='booked'?'<button class="btn btn-outline-primary btn-sm" data-edit-session="'+esc(s.id)+'">Ubah jadwal</button>':''}
      <button class="btn btn-link btn-sm" data-remove-session="${esc(s.id)}">${s.stage==='complete'?'Hapus catatan':'Batalkan sesi'}</button></div></article>`).join('') :
      '<p class="mb-0 text-muted">Sesi pertamamu akan muncul di sini setelah kamu memilih mentor dan jadwal.</p>';
  }
  function panel(title, html) {
    const el=$('consult-room');el.hidden=false;
    el.innerHTML='<header class="room-head"><div><p class="ak-eyebrow">Ruang konsultasi simulasi</p><h3 tabindex="-1" id="session-title">'+esc(title)+'</h3></div><button type="button" class="btn btn-outline-secondary btn-sm" data-close-room>Tutup</button></header>'+html;
  }
  function closeRoom(){openId=null;$('consult-room').hidden=true;$('consult-room').replaceChildren();$('mysched-h').focus({preventScroll:true});}
  function setup(cid, old) {
    const m=person(cid);openId=old?.id || null;
    const fallback=AK.ui.getResult()?.topDims?.[0];
    const defaultField=old?.field || AK.ui.field(AK.ui.param('bidang'))?.id || defaults[cid] || AK.DIMS[fallback]?.field || fields[0].id;
    panel(old?'Ubah jadwal dengan '+m.name:'Siapkan sesi dengan '+m.name,`<form id="consult-setup">
      <div class="room-fields"><label>Bidang yang ingin dibahas<select class="form-select" name="field">${fieldOptions(defaultField)}</select></label>
      <label>Jadwal latihan<select class="form-select" name="slot">${m.slots.map(t=>'<option'+(t===old?.slot?' selected':'')+'>'+esc(t)+'</option>').join('')}</select></label></div>
      <label class="room-label">Catatan untuk sesi <span>(opsional)</span><textarea class="form-control" name="note" maxlength="350" rows="2" placeholder="Apa yang ingin kamu cari tahu?">${esc(old?.note||'')}</textarea></label>
      <p id="booking-error" role="status" class="text-danger"></p><button class="btn btn-primary">${old?'Simpan perubahan':'Simpan jadwal latihan'}</button></form>`);
    $('consult-setup').onsubmit=e=>{
      e.preventDefault();const f=new FormData(e.target),slot=f.get('slot'),list=sessions();
      if(list.some(s=>s.id!==old?.id && s.cid===cid && s.slot===slot && s.stage!=='complete')){
        $('booking-error').textContent='Kamu sudah punya sesi pada jadwal ini. Pilih waktu lain atau buka sesi yang sudah tersimpan.';return;
      }
      const id=old?.id||('sc'+Date.now()+'-'+Math.random().toString(36).slice(2,7));
      const values={cid,name:m.name,slot,field:f.get('field'),note:f.get('note').trim(),stage:'booked'};
      if(old){update(id,values);} else {AK.storage.set(AK.KEYS.consult,[...list,{id,...values,savedAt:new Date().toISOString()}]);}
      openId=id;schedule();
      panel('Jadwal latihan tersimpan',`<p><strong>${esc(m.name)}</strong> · ${esc(slot)}</p><p>Kamu bisa memulai simulasi sekarang atau membukanya kembali dari Sesi saya.</p><button class="btn btn-primary" data-open-session="${esc(id)}">Mulai sesi sekarang</button>`);focusRoom();
    };
    focusRoom();
  }
  function display(id, move=true) {
    let s=find(id);if(!s)return;
    const m=person(s.cid), script=scripts[s.cid];openId=id;
    if(!s.stage||s.stage==='booked'){
      update(id,{stage:'active',field:s.field||defaults[s.cid]||fields[0].id});s=find(id);schedule();
    }
    const f=AK.ui.field(s.field)||fields[0],branch=script.branches[s.answer];
    const transcript=`<div class="consult-chat"><div><small>${esc(m.name)}</small><p>${esc(script.question)}</p></div>
      ${branch?'<div class="my-turn"><small>Kamu</small><p>'+esc(branch[0])+'</p></div><div><small>'+esc(m.name)+'</small><p>'+esc(branch[1])+'</p></div>':''}</div>`;
    if(s.stage==='complete'){
      panel('Rangkuman sesi dengan '+m.name,`<dl class="consult-summary"><dt>Bidang pilihan</dt><dd>${esc(f.name)}</dd>${s.note?'<dt>Catatan awalmu</dt><dd translate="no">'+esc(s.note)+'</dd>':''}
      <dt>Hal yang dibahas</dt><dd>${esc(branch?.[0]||'')}</dd><dt>Saran mentor</dt><dd>${esc(branch?.[1]||'')}</dd>
      <dt>Langkah yang kamu pilih</dt><dd>${esc(s.next)}</dd></dl><div class="session-actions"><a class="btn btn-primary" href="${AK.ui.studioUrl(f.id)}">Coba studio ${esc(f.name)}</a><a class="btn btn-outline-primary" href="rencana-belajar.html?bidang=${f.id}&amp;sesi=${encodeURIComponent(s.id)}">Susun rencana belajar</a></div>`);
    }else if(!branch){
      panel('Diskusi dengan '+m.name,transcript+'<fieldset class="consult-picks"><legend>Pilih yang paling dekat dengan situasimu</legend>'+
        script.branches.map(([text],i)=>'<button class="btn btn-outline-primary" data-answer="'+i+'">'+esc(text)+'</button>').join('')+'</fieldset>');
    }else{
      panel('Langkah berikutnya',transcript+`<form id="consult-action"><label class="room-label" for="consult-next">Sesudah sesi ini, apa satu hal yang ingin kamu coba?</label>
      <textarea class="form-control" id="consult-next" rows="2" required minlength="8" maxlength="240" placeholder="Tulis satu tindakan yang bisa kamu lakukan minggu ini.">${esc(s.next||'')}</textarea>
      <div class="session-actions mt-3"><button class="btn btn-primary">Selesaikan dan lihat rangkuman</button><button type="button" class="btn btn-link" data-back-answer>Ubah jawaban</button></div></form>`);
      $('consult-next').oninput=e=>update(id,{next:e.target.value});
      $('consult-action').onsubmit=e=>{e.preventDefault();const value=$('consult-next').value.trim();
        if(value.length<8){$('consult-next').setCustomValidity('Tulis sedikitnya delapan karakter.');$('consult-next').reportValidity();$('consult-next').setCustomValidity('');return;}
        update(id,{next:value,stage:'complete'});schedule();display(id);};
    }
    if(move)focusRoom();
  }
  AK.ui.onReady(()=>{
    catalog();schedule();
    $('pane-konsultasi').addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const d=b.dataset;
      if(d.prepare)setup(d.prepare);
      if(d.editSession){const s=find(d.editSession);if(s)setup(s.cid,s);}
      if(d.openSession)display(d.openSession);
      if(d.answer!==undefined&&openId){update(openId,{answer:Number(d.answer)});display(openId);}
      if(b.hasAttribute('data-back-answer')&&openId){update(openId,{answer:null});display(openId);}
      if(b.hasAttribute('data-close-room'))closeRoom();
      if(d.removeSession){const s=find(d.removeSession);if(!s)return;AK.ui.confirm({title:s.stage==='complete'?'Hapus rangkuman ini?':'Batalkan sesi latihan?',body:'Catatan sesi dengan '+esc(s.name)+' akan dihapus dari perangkat ini.',okText:'Ya, hapus catatan',danger:true,onOk:()=>{
        AK.storage.set(AK.KEYS.consult,sessions().filter(x=>x.id!==s.id));if(openId===s.id)closeRoom();schedule();}});}
    });
  });
})();
