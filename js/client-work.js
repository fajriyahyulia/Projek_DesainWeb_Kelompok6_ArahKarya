(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = AK.ui.esc;
  const lower = s => String(s || '').trim().toLocaleLowerCase('id-ID');
  const features = ['Pencarian materi','Login dan profil','Belajar offline','Lencana belajar','Pengingat tugas'];
  const integer = x => Number.isSafeInteger(Number(x)) && String(x).trim() !== '';
  function peakDay(csv, selected){
    return csv.split(/\r?\n/).map(line=>line.split(',')).filter(row=>row.length===2)
      .map(([day,n])=>({day:day.trim(),n:Number(n)})).reduce((a,b)=>b.n>a.n || (b.n===a.n && b.day===selected)?b:a,{day:'',n:-1});
  }
  function message(text){return '<p>'+esc(text)+'</p>';}
  function metrics(pairs){return '<dl class="result-metrics">'+pairs.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';}
  function stamp(date){return new Date(date).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}
  function posterPhoto(){const svg=document.querySelector('#poster svg');return svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML):'';}
  function revisedPlace(a){return /gedung serbaguna|multipurpose hall/.test(lower(a.place))?'Aula Timur':'Gedung Serbaguna';}
  function stockSim(first,choice){
    const peak=peakDay(first.csv,first.day), total=peak.n+8, stock=Number(choice.portions);
    return {day:peak.day,base:peak.n,total,stock,missing:Math.max(0,total-stock),left:Math.max(0,stock-total)};
  }
  function mediaSim(choice){
    const ig=Number(choice.blocks ?? 3), groups=5-ig;
    return {ig,groups,signups:2*ig+4*groups,reach:400*ig+100*groups};
  }
  const campaigns = {
    'desain-grafis': {
      client:'Rani · Panitia Festival',initials:'RF', intro:'“Orang biasanya cuma melihat poster sambil lewat. Tolong pastikan judul terbaca dulu, lalu tanggal dan lokasi. Di draf awal, dua detail itu masih bertumpuk.”',
      revision:a=>'“Ruang acara pindah ke '+revisedPlace(a)+'. Tolong ganti lokasi, lalu cek lagi di pratinjau kecil. Pakai ukuran minimal 32 untuk lokasi supaya tetap terbaca saat posternya dibagikan.”',
      bench:() => '<div class="proof-grid"><figure><figcaption>Draf yang diterima panitia</figcaption><img id="first-proof" alt="Poster pengiriman pertama"></figure><figure><figcaption>Pratinjau revisi di ponsel</figcaption><img id="small-proof" alt="Poster revisi ukuran kecil"></figure></div>',
      refresh:(a,f,c,run)=>{if($('first-proof')){$('first-proof').src=run.first.proof;$('small-proof').src=posterPhoto();}},
      checks:(a,f)=>[[[revisedPlace(f), window.AK_TRANSLATIONS[lower(revisedPlace(f))]].filter(Boolean).some(place => lower(a.place).includes(lower(place))),'Perbarui lokasi menjadi '+revisedPlace(f)+'.'],[a.sizes.place>=32,'Gunakan ukuran huruf lokasi minimal 32.']],
      summary:a=>a.title+' · '+a.date+' · '+a.place+' · ukuran lokasi '+a.sizes.place,
      receipt:a=>'Panitia menerima poster untuk '+a.place+'. Berkas siap diunduh dari kanvas.'
    },
    'pengembangan-web': {
      client:'Naya · Pemilik portofolio',initials:'NP',intro:'“Saat profilku dibuka di HP, kartunya terpotong. Tombol karya juga belum menuju contoh proyek. Bisa bantu supaya calon rekan proyek bisa melihat karyaku?”',
      revision:()=>'“Aku mau mengajak orang berdiskusi setelah melihat portofolio. Tambahkan tautan ‘Hubungi saya’ ke bagian #kontak pada halaman ini. Isi bagian itu dengan cara menghubungiku. Tolong uji juga di layar 320 piksel.”',
      bench:()=>'<div class="qa-ticket"><i class="bi bi-phone" aria-hidden="true"></i><div><strong>Uji penerimaan · HP kecil</strong><p>Ubah HTML/CSS di editor, pilih HP 320 px, lalu periksa ulang halamanmu. Kamu dapat menggunakan kontak contoh.</p></div></div>',
      checks:(a,f,c,detail)=>{const doc=new DOMParser().parseFromString(a.html,'text/html'),target=doc.getElementById('kontak');
        return [[[...doc.querySelectorAll('a[href="#kontak"]')].some(n=>lower(n.textContent).match(/hubungi saya|contact me/i)) && !!target && target.textContent.trim().length>=8,'Hubungkan “Hubungi saya” ke bagian kontak yang berisi petunjuk.'],[detail?.fits320===true,'Pastikan isi halaman muat dalam uji render 320 piksel.']];},
      summary:a=>{const doc=new DOMParser().parseFromString(a.html,'text/html');return (doc.querySelector('h1')?.textContent||'Profil')+' · '+doc.querySelectorAll('a[href]').length+' tautan · '+(doc.getElementById('kontak')?'bagian kontak tersedia':'belum ada bagian kontak');},
      receipt:()=>'Naya dapat membuka karya dan menemukan bagian kontak di halaman profil.'
    },
    'analisis-data': {
      client:'Bu Tari · Pengelola Kantin',initials:'BT',intro:'“Stok sering habis saat ramai. Tolong periksa catatan pesanan, pilih hari tersibuk beserta jumlah pesanannya, lalu tentukan strategi stok. Kami ingin melayani semua pelanggan dengan sisa sesedikit mungkin.”',
      revision:a=>{const pk=peakDay(a.csv,a.day);return '“Di drafmu, '+pk.day+' tercatat '+pk.n+' porsi. Sekarang ada 8 prapesanan tambahan untuk hari itu. Dengan asumsi pesanan biasa sama, berapa porsi harus disiapkan? Semua pesanan harus terlayani, dengan sisa paling banyak 2 porsi.”';},
      bench:()=>'<label class="work-label mt-0" for="shift-portions">Pesanan produksi dapur (porsi)</label><input id="shift-portions" data-choice="portions" class="form-control quantity" type="number" min="0" step="1" placeholder="Jumlah porsi"><div id="shift-metrics"></div>',
      refresh:(a,f,c)=>{const m=stockSim(f,c);$('shift-metrics').innerHTML=integer(c.portions)&&m.stock>=0?metrics([['Permintaan',m.total],['Tidak terlayani',m.missing],['Sisa',m.left]]):message('Masukkan jumlah produksi untuk melihat dampaknya pada layanan dan sisa makanan.');},
      checks:(a,f,c)=>{const m=stockSim(f,c);return [[integer(c.portions)&&m.stock>=0,'Isi jumlah produksi dengan bilangan bulat positif atau nol.'],[m.missing===0&&m.left<=2,'Layani '+m.total+' pesanan dengan paling banyak 2 porsi tersisa.']];},
      summary:(a,c)=>{
        const peak=peakDay(a.csv,a.day);
        const decision=a.policy==='match'?'Stok mengikuti permintaan tiap hari.':a.policy==='flat'?'Jumlah porsi sama setiap hari.':(a.insight || '');
        return 'Permintaan tertinggi pada '+peak.day+', '+peak.n+' pesanan. '+decision+(integer(c.portions)?' Produksi akhir '+c.portions+' porsi.':'');
      },
      receipt:(a,f,c)=>{const m=stockSim(f,c);return 'Dapur menyiapkan '+m.stock+' porsi. Dalam skenario ini, seluruh '+m.total+' pesanan terlayani dan ada '+m.left+' porsi tersisa.';}
    },
    'analisis-bisnis': {
      client:'Dimas · Ketua Tim Produk',initials:'DP',intro:'“Ada lima usulan fitur, tapi tim hanya punya 10 poin kerja. Susun sprint dengan sedikitnya 24 poin dampak, lalu beri tahu fitur mana yang bisa menunggu.”',
      revision:()=>'“Hasil kunjungan sekolah sudah masuk. Siswa perlu bisa belajar tanpa sinyal. Kapasitas sprint turun menjadi 8 poin. Masukkan Belajar offline, pertahankan minimal 17 poin dampak, dan jelaskan apa yang ditunda.”',
      bench:(f)=>'<div class="qa-ticket"><i class="bi bi-kanban" aria-hidden="true"></i><div><strong>Kesepakatan sprint pertama</strong><p>'+esc(f.selected.map(i=>features[i]).join(' · '))+'</p></div></div>',
      checks:a=>[[a.selected.includes(2),'Masukkan Belajar offline ke dalam sprint.'],[/offline|sinyal|internet|jaringan/i.test(a.reason),'Jelaskan bagaimana keterbatasan koneksi memengaruhi keputusanmu.']],
      summary:a=>a.selected.map(i=>features[i]).join(', ')+'. '+(a.deferred?'Ditunda: '+a.deferred+'. ':'')+a.reason,
      receipt:a=>'Tim menyepakati '+a.selected.map(i=>features[i]).join(' dan ')+' untuk sprint sekolah.'
    },
    'konten-komunikasi': {
      client:'Tika · Koordinator Relawan',initials:'TR',intro:'“Sabtu ini kami butuh relawan kelas berbagi. Buat ajakan yang menjelaskan kegiatan dan satu cara mendaftar. Aku ingin melihatnya di kanal yang kamu pilih.”',
      revision:()=>'“Naskahnya siap. Sekarang bagikan anggaran Rp100.000 untuk Instagram dan grup kampus. Dari uji kecil kita, setiap Rp20.000 di Instagram menjangkau 400 orang dan menghasilkan 2 pendaftar. Di grup kampus, angkanya 100 orang dan 4 pendaftar. Target kita minimal 18 pendaftar.”',
      bench:()=>'<label class="work-label mt-0" for="shift-blocks">Alokasi untuk Instagram</label><input class="form-range" type="range" min="0" max="5" value="3" id="shift-blocks" data-choice="blocks"><div id="budget-split"></div><div id="shift-metrics"></div><small class="work-tip">Proyeksi memakai hasil uji dalam skenario ini.</small>',
      refresh:(a,f,c)=>{const m=mediaSim(c),rupiah=n=>'Rp'+(n*20000).toLocaleString('id-ID');$('budget-split').textContent='Instagram '+rupiah(m.ig)+' · Grup kampus '+rupiah(m.groups);$('shift-metrics').innerHTML=metrics([['Proyeksi jangkauan',m.reach],['Proyeksi pendaftar',m.signups],['Target pendaftar',18]]);},
      checks:(a,f,c)=>[[mediaSim(c).signups>=18,'Alokasikan anggaran agar proyeksi mencapai 18 pendaftar.']],
      summary:(a,c)=>a.channel+' · '+a.headline+'\n'+a.caption+'\n'+a.cta+(c.blocks!=null?'\nProyeksi '+mediaSim(c).signups+' pendaftar.':''),
      receipt:(a,f,c)=>'Anggaran tersusun untuk dua kanal. Dari angka uji skenario, proyeksinya '+mediaSim(c).signups+' pendaftar.'
    },
    'studi-kasus-kesehatan': {
      client:'Ibu Sari · Pengunjung',initials:'IS',intro:'“Saya sudah lama menunggu dan bingung harus mengantre di mana. Boleh saya jelaskan situasinya tanpa didengar semua orang?”',
      revision:()=>'“Terima kasih sudah menjaga privasi saya. Tulisan di papan terlalu kecil untuk saya baca. Saya ingin ke loket B dan lebih nyaman jika nama saya tidak diumumkan. Bisa bantu saya sampai ke sana?”',
      bench:()=>'<fieldset class="scene-actions"><legend>Tindakanmu di ruang tunggu</legend>'+[
        ['point','Tunjuk papan petunjuk dari meja.'],['call','Panggil nama pengunjung melalui pengeras suara.'],['escort','Minta izin untuk mendampingi ke loket B secara pribadi.']
      ].map(([v,s])=>'<label class="case-option"><input type="radio" name="escort" data-choice="action" value="'+v+'">'+s+'</label>').join('')+'</fieldset><div id="visitor-response" class="visitor-response" aria-live="polite"></div><label class="work-label" for="shift-note">Pesan serah terima untuk petugas loket B</label><textarea class="form-control" id="shift-note" rows="2" maxlength="300" data-choice="note" placeholder="Tuliskan bantuan yang dibutuhkan tanpa mencantumkan identitas pribadi."></textarea>',
      refresh:(a,f,c)=>{$('visitor-response').textContent=({point:'Ibu Sari: “Saya masih belum bisa membaca papannya. Bisa temani saya?”',call:'Ibu Sari: “Mohon jangan umumkan nama saya. Kita bisa bicara di sini saja?”',escort:'Ibu Sari: “Ya, saya bersedia. Tolong beri tahu petugas bahwa saya perlu bantuan membaca petunjuk.”'})[c.action]||'Pilih tindakan untuk melanjutkan percakapan.';},
      checks:(a,f,c)=>[[c.action==='escort','Minta persetujuan untuk mendampingi pengunjung secara pribadi.'],[/baca|tulis|petunjuk|papan|read|sign|directions/i.test(c.note||'')&&!/sari|\d{5}/i.test(c.note||''),'Catat kebutuhan membaca petunjuk tanpa menyebut nama atau nomor identitas.']],
      summary:(a,c)=>a.opening+' '+a.followup+(c.note?' Serah terima: '+c.note:''),
      receipt:()=>'Pengunjung menyetujui pendampingan. Petugas loket menerima catatan bantuan membaca petunjuk.'
    }
  };
  AK.deliverySummary=(field,art,choice)=>campaigns[field].summary(art,choice);
  AK.startClientWork=function(field,progress,update,showAnswers){
    const spec=campaigns[field];
    const run=()=>progress().run || {choice:{}};
    const phase=()=>run().final?2:run().first?1:0;
    const bench=$('revision-bench'), send=$('review-project'), feedback=$('work-feedback');
    const read=()=>AK.readArtifact();
    $('client-avatar').textContent=spec.initials;$('client-name').textContent=spec.client;
    function worklog(){
      const r=run();if(!r.final)return;
      const first=spec.summary(r.first.art,{}), last=spec.summary(r.final.art,r.final.choice);
      $('handover').innerHTML='<div class="handover-title"><i class="bi bi-check2-circle" aria-hidden="true"></i><h3>Hasil diterima</h3></div><p>'+esc(spec.receipt(r.final.art,r.first.art,r.final.choice))+'</p><dl class="delivery-log"><div><dt>Draf pertama · '+esc(stamp(r.first.at))+'</dt><dd>'+esc(first)+'</dd></div><div><dt>Versi akhir · '+esc(stamp(r.final.at))+'</dt><dd>'+esc(last)+'</dd></div></dl><button class="btn btn-outline-primary btn-sm" id="export-work">Unduh ringkasan proyek</button>';
      $('export-work').onclick=()=>{
        const content=[AK.projects[field].title,spec.client,'Draf pertama',first,'Permintaan revisi',spec.revision(r.first.art),'Hasil akhir',last,spec.receipt(r.final.art,r.first.art,r.final.choice),'Refleksi',progress().reflection||'—'].join('\n\n');
        const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');
        a.href=url;a.download='Proyek-ArahKarya-'+field+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);
      };
    }
    function refresh(){
      const r=run();
      if(r.first && spec.refresh)spec.refresh(read(),r.first.art,r.choice||{},r);
    }
    function render(){
      const r=run(),p=phase();
      $('assignment-title').textContent=['Permintaan pertama','Permintaan revisi','Proyek selesai'][p];
      $('assignment-message').textContent=p===0?spec.intro:p===1?spec.revision(r.first.art):spec.receipt(r.final.art,r.first.art,r.final.choice);
      document.querySelectorAll('.phase-list li').forEach((el,i)=>{el.classList.toggle('done',i<p);if(i===p)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');});
      bench.hidden=!r.first;
      if(r.first){
        bench.innerHTML='<h3>'+({'desain-grafis':'Meja pemeriksaan cetak','analisis-data':'Simulasi produksi','pengembangan-web':'Tiket pengujian','analisis-bisnis':'Perubahan kapasitas','konten-komunikasi':'Simulasi anggaran','studi-kasus-kesehatan':'Lanjutan percakapan'})[field]+'</h3>'+spec.bench(r.first.art);
        bench.querySelectorAll('[data-choice]').forEach(el=>{const v=r.choice?.[el.dataset.choice];if(v!=null){if(el.type==='radio')el.checked=v===el.value;else el.value=v;}});
        refresh();
      }
      $('review-title').textContent=['Pengiriman draf','Pengiriman revisi','Serah terima'][p];
      send.textContent=['Kirim draf ke klien','Kirim revisi ke klien','Buka kembali revisi'][p];$('handover').hidden=p!==2;
      if(p===2)worklog();
      document.dispatchEvent(new Event('client-phase'));showAnswers();
    }
    function edited(){
      feedback.replaceChildren();
      if(phase()===2){const r=run();update({run:{...r,final:null},checked:false});render();}
      else refresh();
    }
    bench.addEventListener('input',e=>{
      const el=e.target;if(!el.dataset.choice)return;
      const r=run(),c={...r.choice,[el.dataset.choice]:el.value};
      update({run:{...r,choice:c,final:null},checked:false});
      if(r.final)render();else refresh();
      feedback.replaceChildren();
    });
    $('project-tools').addEventListener('studio-edit',()=>queueMicrotask(edited));
    if(field==='pengembangan-web'){
      ['lab-html','lab-css'].forEach(id=>$(id).addEventListener('input',edited));
      $('work-pane').addEventListener('studio-edit',edited);
    }
    send.onclick=async()=>{
      if(phase()===2){const r=run();update({run:{...r,final:null},checked:false});render();$('assignment-title').scrollIntoView({block:'center'});return;}
      send.disabled=true;
      try {
        const r=run(),art=read(),choice={...r.choice},checks=await AK.checkProject(),first=r.first;
        if(JSON.stringify(art)!==JSON.stringify(read()) || JSON.stringify(r.choice)!==JSON.stringify(run().choice)){
          feedback.textContent='Draf berubah saat diperiksa. Kirim kembali versi terbarumu.';return;
        }
        if(first)checks.push(...spec.checks(art,first.art,choice,AK.renderReport));
        if(!checks.every(([ok])=>ok)){
          const passed=checks.filter(([ok])=>ok).length;
          feedback.innerHTML='<strong>Klien meminta perbaikan</strong><p>'+passed+' dari '+checks.length+' kriteria sudah terpenuhi.</p><ul>'+checks.filter(([ok])=>!ok).map(([,hint])=>'<li>'+esc(hint)+'</li>').join('')+'</ul>';
          update({checked:false,reviewed:true});showAnswers();return;
        }
        const version={at:new Date().toISOString(),art,choice};
        if(!first&&field==='desain-grafis')version.proof=posterPhoto();
        update({reviewed:true,checked:!!first,run:first?{...r,final:version}:{first:version,choice:{},final:null}});
        render();feedback.textContent=first?'Serah terima berhasil.':'Draf diterima. Pesan revisi dari klien sudah tersedia.';
        const target=first?$('handover'):$('assignment-title');target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
      } catch(e){feedback.textContent='Pemeriksaan belum selesai. Coba kirim kembali setelah pratinjau dimuat.';console.error(e);}
      finally {send.disabled=false;}
    };
    render();
  };
})();
