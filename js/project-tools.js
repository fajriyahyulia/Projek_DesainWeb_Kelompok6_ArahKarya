(() => {
  'use strict';
  const id = AK.ui.param('bidang');
  const project = AK.projects[id];
  if (!project || !document.getElementById('project-tools')) return;
  const $ = id => document.getElementById(id);
  const esc = AK.ui.esc;
  const key = id === 'studi-kasus-kesehatan' ? 'arahkarya_studio_v5_' + id : 'arahkarya_pro_v6_' + id;
  let state = AK.storage.get(key, {}) || {};
  AK.readArtifact = () => JSON.parse(JSON.stringify(state));
  const save = () => { AK.storage.set(key, state); $('project-tools').dispatchEvent(new Event('studio-edit', { bubbles:true })); };
  const input = (name, label, area = false) => '<label class="work-label" for="p-' + name + '">' + label + '</label>' +
    (area ? '<textarea class="form-control" id="p-' + name + '" rows="3" maxlength="1200">' + esc(state[name]) + '</textarea>' :
      '<input class="form-control" maxlength="100" id="p-' + name + '" value="' + esc(state[name]) + '">');
  function select(name, label, options) {
    return '<label class="work-label" for="p-' + name + '">' + label + '</label><select class="form-select" id="p-' + name + '">' +
      options.map(value => '<option' + (state[name] === value ? ' selected' : '') + '>' + esc(value) + '</option>').join('') + '</select>';
  }
  function controls(html, previewTitle) {
    $('project-tools').innerHTML = '<div class="work-controls">' + html + '</div><section class="work-preview" id="view-output"><h2>' + previewTitle + '</h2><div id="project-preview"></div></section>';
  }
  function bind(names, render) {
    names.forEach(name => $('p-' + name).addEventListener('input', e => { state[name] = e.target.value; save(); render(); }));
  }
  function download(content, filename, type) {
    const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type }));
    const link = document.createElement('a'); link.href = url; link.download = filename; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function buttons(...items) {
    return '<div class="work-actions">' + items.map(([key, label]) => '<button class="btn btn-outline-primary btn-sm" type="button" id="p-' + key + '">' + label + '</button>').join('') + '</div>';
  }
  function poster() {
    const layers = ['title','subtitle','date','place'];
    const labels = ['Judul','Tagline','Tanggal','Lokasi'];
    const fonts = ['sans-serif','Georgia,serif','monospace'];
    const palettes = [['#142e4c','#ffd16c'],['#174d43','#f3db9a'],['#69345e','#ffd5e4'],['#28243f','#8dd9ed']];
    const base = { title:'Festival Kreatif', subtitle:'Ruang untuk ide baru', date:'12 Desember 2026', place:'Aula Kampus', theme:0, font:'sans-serif',
      positions:{title:[8,24],subtitle:[8,51],date:[8,78],place:[8,79]}, sizes:{title:78,subtitle:30,date:26,place:26} };
    state = { ...base, ...state, positions:{...base.positions,...state.positions}, sizes:{...base.sizes,...state.sizes} };
    const undo = [], redo = [];
    let active = 'title';
    function snapshot() { undo.push(JSON.stringify(state)); if (undo.length > 40) undo.shift(); redo.length = 0; }
    function historyStep(from, to) {
      if (!from.length) return;
      to.push(JSON.stringify(state)); state = JSON.parse(from.pop()); save(); editor();
    }
    function lines(text, size, x) {
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = 'bold ' + size + 'px ' + state.font;
      const max = Math.max(size, 690-x);
      const result = [''];
      for (const word of text.trim().split(/\s+/)) {
        let i=result.length-1, test = result[i] ? result[i]+' '+word : word;
        if (ctx.measureText(test).width <= max) {result[i]=test; continue;}
        if(result[i]) result.push('');
        for(const ch of word){i=result.length-1;if(result[i] && ctx.measureText(result[i]+ch).width>max) result.push(ch);else result[i]+=ch;}
      }
      return result;
    }
    function displayLayer(k) {
      const value = state[k];
      return document.documentElement.lang === 'en' && value === base[k]
        ? (window.AK_TRANSLATIONS?.[value.toLowerCase()] || value) : value;
    }
    function art() {
      const [bg, accent] = palettes[state.theme] || palettes[0];
      const text = layers.map((k,i) => {
        const x=state.positions[k][0]*7.2, y=state.positions[k][1]*9.6, size=state.sizes[k];
        return '<text data-layer="'+k+'" x="'+x+'" y="'+y+'" font-family="'+esc(state.font)+'" font-weight="bold" font-size="'+size+'" fill="'+(i===0?accent:'white')+'" dominant-baseline="hanging">'+
          lines(displayLayer(k),size,x).map((s,n)=>'<tspan x="'+x+'" dy="'+(n?size*1.12:0)+'">'+esc(s)+'</tspan>').join('')+'</text>';
      }).join('');
      const photo=typeof state.photo==='string' && state.photo.startsWith('data:image/jpeg;base64,') ? '<image href="'+esc(state.photo)+'" x="0" y="130" width="720" height="575" preserveAspectRatio="xMidYMid slice"/><rect x="0" y="130" width="720" height="575" fill="'+bg+'" opacity=".72"/>' : '';
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 960" width="720" height="960"><rect width="720" height="960" fill="'+bg+'"/><g stroke="'+accent+'" fill="none" opacity=".57" stroke-width="4">'+
        [115,142,169,196,223,250,277].map(r=>'<circle cx="620" cy="590" r="'+r+'"/>').join('')+'</g>'+photo+'<path d="M58 121H662 M58 714H662" stroke="'+accent+'"/><text x="58" y="95" font-family="sans-serif" font-size="19" fill="'+accent+'" letter-spacing="4">'+(document.documentElement.lang === 'en' ? 'CAMPUS EVENTS' : 'AGENDA KAMPUS')+'</text>'+text+'</svg>';
    }
    function draw() {
      $('poster').innerHTML = art();
      $('p-undo').disabled = !undo.length; $('p-redo').disabled = !redo.length;
    }
    function editor() {
      controls(select('layer','Elemen poster',labels)+'<div id="layer-edit"></div>'+select('font','Tipografi',fonts)+
        '<label class="work-label" for="p-theme">Palet</label><select class="form-select" id="p-theme">'+['Navy dan madu','Hijau pinus','Plum','Biru malam'].map((p,i)=>'<option value="'+i+'">'+p+'</option>').join('')+'</select>'+
        '<details class="poster-photo-tools"><summary>Foto pada poster</summary><label class="work-label" for="p-photo">Pilih foto dari perangkat</label><input class="form-control" type="file" id="p-photo" accept="image/jpeg,image/png,image/webp"><button class="btn btn-sm btn-link" id="p-clear-photo" type="button">Hapus foto</button><span class="work-tip" id="photo-status" role="status"></span></details>'+
        buttons(['undo','Urungkan'],['redo','Ulangi perubahan'],['svg','Unduh SVG'],['png','Unduh PNG']), 'Kanvas poster');
      $('project-preview').innerHTML='<div id="poster" tabindex="0" role="group" aria-label="Kanvas poster. Gunakan tombol panah untuk menggeser elemen terpilih."></div><p class="work-tip">Pisahkan tanggal dan lokasi supaya keduanya terbaca. Seret teks, atau pilih elemen dan gunakan tombol panah saat kanvas aktif.</p>';
      function layerControls(){
        $('p-layer').selectedIndex=layers.indexOf(active);
        $('layer-edit').innerHTML=input(active,'Teks '+labels[layers.indexOf(active)].toLowerCase())+
          '<label for="p-size" class="work-label">Ukuran huruf</label><input class="form-range" id="p-size" type="range" min="16" max="96" value="'+state.sizes[active]+'">';
        $('p-'+active).value = displayLayer(active);
        $('p-'+active).addEventListener('beforeinput', snapshot);
        $('p-'+active).oninput=e=>{state[active]=e.target.value; save(); draw();};
        $('p-size').oninput=e=>{snapshot();state.sizes[active]=Number(e.target.value);save();draw();};
      }
      layerControls(); $('p-theme').value=state.theme;
      $('p-layer').onchange=e=>{active=layers[e.target.selectedIndex];layerControls();};
      $('p-font').onchange=e=>{snapshot();state.font=e.target.value;save();draw();};
      $('p-theme').onchange=e=>{snapshot();state.theme=Number(e.target.value);save();draw();};
      $('p-undo').onclick=()=>historyStep(undo,redo);$('p-redo').onclick=()=>historyStep(redo,undo);
      $('p-svg').onclick=()=>download(art(),'Festival-Kreatif.svg','image/svg+xml');
      $('p-png').onclick=()=>{
        const img=new Image(), url=URL.createObjectURL(new Blob([art()],{type:'image/svg+xml'}));
        img.onload=()=>{const c=document.createElement('canvas');c.width=720;c.height=960;c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(url);c.toBlob(b=>{if(b)download(b,'Festival-Kreatif.png');});};img.src=url;
      };
      const photo=$('p-photo');
      photo.onchange=async()=>{
        const file=photo.files[0];if(!file)return;
        const status=$('photo-status');
        if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8000000){
          status.textContent='Pilih foto JPG, PNG, atau WebP hingga 8 MB.';photo.value='';return;
        }
        try{
          const bitmap=await createImageBitmap(file);
          const canvas=document.createElement('canvas'),scale=Math.min(1,600/Math.max(bitmap.width,bitmap.height));
          canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
          const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
          snapshot();state.photo=canvas.toDataURL('image/jpeg',.72);save();draw();status.textContent='Foto ditambahkan ke poster.';
        }catch(e){status.textContent='Foto belum bisa dibuka. Pilih gambar lain.';}
        photo.value='';
      };
      $('p-clear-photo').onclick=()=>{if(!state.photo)return;snapshot();state.photo='';save();draw();$('photo-status').textContent='Foto telah dihapus.';};

      const canvas=$('poster');let drag=null;
      function move(x,y){state.positions[active]=[Math.max(2,Math.min(76,x)),Math.max(3,Math.min(92,y))];draw();}
      canvas.onpointerdown=e=>{const node=e.target.closest('[data-layer]');if(!node)return;e.preventDefault();active=node.dataset.layer;layerControls();canvas.focus({preventScroll:true});snapshot();drag={x:e.clientX,y:e.clientY,origin:[...state.positions[active]]};canvas.setPointerCapture(e.pointerId);};
      canvas.onpointermove=e=>{if(!drag)return;const rect=canvas.getBoundingClientRect();move(drag.origin[0]+100*(e.clientX-drag.x)/rect.width,drag.origin[1]+100*(e.clientY-drag.y)/rect.height);};
      canvas.onlostpointercapture=()=>{if(drag){drag=null;save();}};
      canvas.onkeydown=e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();snapshot();const p=state.positions[active];move(p[0]+delta[0],p[1]+delta[1]);save();};
      draw();
    }
    document.addEventListener("ak-language-change", editor);
    editor();
    return () => {
      const boxes=Array.from($('poster').querySelectorAll('text[data-layer]'),n=>n.getBBox());
      const overlap=boxes.some((b,i)=>boxes.slice(i+1).some(c=>b.x<c.x+c.width && b.x+b.width>c.x && b.y<c.y+c.height && b.y+b.height>c.y));
      return [[layers.every(k=>state[k].trim()),'Isi judul, tagline, tanggal, dan lokasi.'],[state.sizes.title>Math.max(state.sizes.date,state.sizes.place),'Beri judul ukuran yang lebih besar daripada detail acara.'],[!overlap && boxes.every(b=>b.y+b.height<=960 && b.x+b.width<=720),'Pastikan setiap blok teks terpisah dan berada di dalam kanvas.']];
    };
  }

  function dataStudio() {
    state = {csv:'Senin,18\nSelasa,24\nRabu,15\nKamis,32\nJumat,26',insight:'',...state};
    controls(input('csv','Pesanan harian (hari,jumlah)',true) +
      '<fieldset class="desk-ticket"><legend>Keputusan untuk dapur</legend>' +
      '<label class="work-label" for="p-day">Hari dengan permintaan tertinggi</label><select id="p-day" class="form-select"></select>' +
      '<label class="work-label" for="p-quantity">Pesanan tercatat pada hari itu</label><input id="p-quantity" class="form-control" type="number" min="0" step="1" inputmode="numeric">' +
      '<label class="work-label" for="p-policy">Strategi stok pekan depan</label><select id="p-policy" class="form-select"><option value="">Pilih strategi</option><option value="match">Sesuaikan porsi tiap hari dengan catatan pesanannya</option><option value="cut">Kurangi lima porsi dari kebutuhan pada hari puncak</option><option value="flat">Siapkan rata-rata yang sama setiap hari</option></select>' +
      '</fieldset>' + buttons(['export','Unduh data CSV']), 'Pesanan per hari');
    $('p-quantity').value=state.quantity ?? '';
    $('p-policy').value=state.policy || '';
    AK.readArtifact = () => {
      const art=JSON.parse(JSON.stringify(state));
      if (art.day && art.policy) art.insight=art.day+' · '+art.quantity+' pesanan. '+$('p-policy').selectedOptions[0].textContent+'.';
      return art;
    };
    const csv=$('p-csv');
    const sheet=document.createElement('div');
    sheet.className='data-sheet';
    csv.before(sheet);
    const csvLabel=document.querySelector('label[for="p-csv"]');
    csvLabel.textContent='Catatan pesanan';
    const toggle=document.createElement('button');
    toggle.type='button';toggle.className='btn btn-sm btn-outline-primary mb-2';
    sheet.before(toggle);
    let raw=true;
    function cells(){
      const lines=state.csv.split(/\r?\n/);
      sheet.innerHTML='<table><thead><tr><th>Hari</th><th>Pesanan</th></tr></thead><tbody>'+lines.map((line,i)=>{
        const [day,n]=line.split(',');
        return '<tr><td><input aria-label="Hari baris '+(i+1)+'" data-row="'+i+'" data-col="0" value="'+esc(day)+'"></td><td><input inputmode="numeric" aria-label="Pesanan baris '+(i+1)+'" data-row="'+i+'" data-col="1" value="'+esc(n||'')+'"></td></tr>';
      }).join('')+'</tbody></table>';
    }
    function syncDecision() {
      const first=AK.storage.get(AK.KEYS.sim,{})[id]?.studio?.run?.first?.art;
      const locked=Boolean(first?.day && first?.policy);
      csv.readOnly=locked;
      sheet.querySelectorAll('input').forEach(el=>el.readOnly=locked);
      for(const key of ['day','quantity','policy']) $('p-'+key).disabled=locked;
      toggle.disabled=locked;
      if(locked) toggle.textContent='Catatan dari draf yang disetujui';
    }
    document.addEventListener('client-phase',syncDecision);
    function switchView(){raw=!raw;sheet.hidden=raw;csv.hidden=!raw;toggle.textContent=raw?'Buka tabel':'Buka editor CSV';if(!raw)cells();}
    toggle.onclick=switchView;
    if(state.csv.split(/\r?\n/).every(l=>l.split(',').length===2))switchView();
    else {sheet.hidden=true;toggle.textContent='Buka tabel';}
    sheet.oninput=e=>{
      const el=e.target;if(!el.matches('[data-row]'))return;
      const rows=Array.from(sheet.querySelectorAll('tbody tr'),r=>[...r.querySelectorAll('input')].map(n=>n.value).join(','));
      state.csv=rows.join('\n');csv.value=state.csv;save();draw();
    };

    function parsed(){
      const rows=[], errors=[], names=new Set();
      state.csv.split(/\r?\n/).forEach((line,i)=>{
        if(!line.trim())return;
        const cells=line.split(',').map(c=>c.trim()), name=cells[0].toLocaleLowerCase('id');
        if(cells.length!==2||!name||!/^\d+$/.test(cells[1])||!Number.isSafeInteger(+cells[1])||names.has(name)) {errors.push(i+1);return;}
        names.add(name);rows.push([cells[0],+cells[1]]);
      });
      const peak=Math.max(0,...rows.map(r=>r[1])), total=rows.reduce((n,r)=>n+r[1],0);
      return {rows,errors,peak,total,top:rows.filter(r=>r[1]===peak)};
    }
    function draw(){
      const {rows,errors,peak,total,top}=parsed();
      const daySelect=$('p-day');
      const labels=rows.map(([day])=>day);
      const dayList=JSON.stringify(labels);
      if(daySelect.dataset.list!==dayList){
        daySelect.dataset.list=dayList;
        daySelect.innerHTML='<option value="">Pilih hari</option>'+labels.map(day=>'<option>'+esc(day)+'</option>').join('');
      }
      daySelect.value=labels.includes(state.day)?state.day:'';
      $('project-preview').innerHTML=(errors.length?'<p class="text-danger" role="status">Periksa baris '+errors.join(', ')+'. Isi satu nama hari yang unik dan jumlah bulat positif atau nol.</p>':'')+
        '<div class="work-metrics"><div><strong>'+total+'</strong>Total pesanan</div><div><strong>'+(rows.length?(total/rows.length).toLocaleString('id',{maximumFractionDigits:1}):'—')+'</strong>Rata-rata harian</div></div>'+
        rows.map(([day,n])=>'<div class="data-bar"><span>'+esc(day)+'</span><div><i style="width:'+100*n/(peak||1)+'%"></i></div><b>'+n+'</b></div>').join('')+
        '<p class="work-tip">Panjang batang menunjukkan jumlah pesanan. Jika dua hari sama tinggi, pilih salah satunya.</p>';
      $('p-export').disabled=!!errors.length||!rows.length;

    }
    bind(['csv','day','quantity','policy'],draw);
    draw();
    $('p-export').onclick=()=>download(state.csv,'Pesanan-kantin.csv','text/csv');
    return ()=>{
      const {rows,errors,top,peak,total}=parsed();
      const chosen=rows.find(row=>row[0]===state.day);
      const valid=rows.length>=3 && !errors.length;
      const count=String(state.quantity??'').trim();
      const rightDay=!!chosen && top.some(row=>row[0]===chosen[0]);
      const rightNumber=!!chosen && /^\d+$/.test(count) && Number(count)===chosen[1];
      const prepared=state.policy==='flat' ? Math.ceil(total/(rows.length||1)) : state.policy==='cut' ? Math.max(0,peak-5) : peak;
      const rightPolicy=!!state.policy && (state.policy==='match' || (state.policy==='flat' && rows.every(row=>row[1]===peak)));
      return [
        [valid,'Gunakan sedikitnya tiga hari unik dengan jumlah bulat nol atau lebih.'],
        [rightDay,chosen ? 'Bandingkan '+chosen[0]+' ('+chosen[1]+' pesanan) dengan batang tertinggi ('+peak+').' : 'Pilih hari puncak dari tabel pesanan.'],
        [rightNumber,chosen?'Cocokkan jumlah pesanan dengan baris '+chosen[0]+'.':'Baca jumlah pesanan pada baris hari pilihanmu.'],
        [rightPolicy,state.policy?'Strategi ini menyiapkan '+prepared+' porsi pada hari puncak dengan permintaan '+peak+'. Cocokkan produksi dengan kebutuhan tiap hari agar pelanggan terlayani dan sisa minimum.':'Pilih cara membagi stok sesuai variasi permintaan harian.']
      ];
    };
  }
  function sprint(){
    const items=[['Pencarian materi',2,10],['Login dan profil',3,8],['Belajar offline',5,7],['Lencana belajar',4,4],['Pengingat tugas',2,6]];
    state={selected:[],reason:'',...state};
    state.selected=[...new Set(state.selected)].filter(i=>Number.isInteger(i)&&items[i]);
    const review=()=>Boolean(AK.storage.get(AK.KEYS.sim,{})[id]?.studio?.run?.first);
    const capacity=()=>review()?8:10;
    const sum=k=>state.selected.reduce((n,i)=>n+items[i][k],0);
    controls('<h2>Papan sprint</h2><p class="work-tip">Pindahkan kartu dengan menyeret atau menekan tombol pada kartu.</p><div id="sprint-board"></div><label class="work-label" for="p-deferred">Fitur yang kamu tunda</label><select class="form-select" id="p-deferred"></select>'+input('reason','Mengapa tim mendahulukan fitur lain?',true),'Beban tim');
    const board=$('sprint-board');
    function draw(){
      board.innerHTML=[false,true].map(included=>{
        const cards=items.map(([name,cost,impact],i)=>state.selected.includes(i)===included?
          '<button class="sprint-card" type="button" draggable="true" data-feature="'+i+'" aria-label="'+(included?'Keluarkan ':'Masukkan ')+name+'"><span>'+name+'<small>'+cost+' poin kerja · dampak '+impact+'</small></span><b aria-hidden="true">'+(included?'−':'+')+'</b></button>':'').join('');
        return '<section class="sprint-lane" data-included="'+included+'"><h3>'+(included?'Sprint ini':'Backlog')+'</h3>'+cards+'</section>';
      }).join('');
      const deferred=$('p-deferred');
      deferred.innerHTML='<option value="">Pilih fitur dari backlog</option>'+items.filter((_,i)=>!state.selected.includes(i)).map(([name])=>'<option>'+esc(name)+'</option>').join('');
      deferred.value=state.deferred || '';
      const cost=sum(1),max=capacity();
      $('project-preview').innerHTML='<div class="work-metrics"><div><strong>'+cost+' / '+max+'</strong>Kapasitas terpakai</div><div><strong>'+sum(2)+'</strong>Poin dampak</div></div><progress aria-label="Beban tim" max="'+max+'" value="'+Math.min(max,cost)+'"></progress><p>'+(cost>max?'Kelebihan '+(cost-max)+' poin. Kembalikan fitur ke backlog.':(max-cost)+' poin kapasitas tersisa.')+'</p>';
    }
    function place(i,include){
      if(!items[i]||state.selected.includes(i)===include)return;
      state.selected=include?[...state.selected,i]:state.selected.filter(v=>v!==i);
      save();draw();board.querySelector('[data-feature="'+i+'"]').focus({preventScroll:true});
    }
    board.onclick=e=>{const card=e.target.closest('[data-feature]');if(card){const i=Number(card.dataset.feature);place(i,!state.selected.includes(i));}};
    board.ondragstart=e=>{const card=e.target.closest('[data-feature]');if(card)e.dataTransfer.setData('text/plain',card.dataset.feature);};
    board.ondragover=e=>{if(e.target.closest('.sprint-lane'))e.preventDefault();};
    board.ondrop=e=>{const lane=e.target.closest('.sprint-lane'),data=e.dataTransfer.getData('text/plain');if(lane&&/^[0-4]$/.test(data)){e.preventDefault();place(+data,lane.dataset.included==='true');}};
    bind(['reason','deferred'],draw);draw();
    document.addEventListener('client-phase',draw);
    return ()=>[[sum(1)>0 && sum(1)<=capacity(),'Pertahankan sprint dalam kapasitas '+capacity()+' poin.'],[sum(2)>=(review()?17:24),'Pilih kombinasi dengan sedikitnya '+(review()?17:24)+' poin dampak.'],[items.some(([name],i)=>name===state.deferred && !state.selected.includes(i)),'Pilih satu fitur yang benar-benar masih ada di backlog.'],[state.reason.trim().split(/\s+/).length>=6,'Jelaskan konsekuensi menunda fitur pilihanmu dalam sedikitnya enam kata.']];
  }

  function campaign(){
    state={headline:'',caption:'',cta:'',audience:'Mahasiswa baru',channel:'Instagram',...state};
    controls(select('audience','Audiens',['Mahasiswa baru','Mahasiswa tingkat akhir','Masyarakat umum'])+select('channel','Kanal',['Instagram','LinkedIn','WhatsApp'])+input('headline','Judul ajakan')+input('caption','Isi pesan',true)+input('cta','Langkah pendaftaran')+buttons(['export','Unduh naskah']),'Pratinjau pesan');
    function draw(){const channel=state.channel;$('project-preview').innerHTML='<div class="campaign-card channel-'+['Instagram','LinkedIn','WhatsApp'].indexOf(channel)+'"><small>'+esc(channel)+' · Kelas Berbagi</small><h3>'+esc(state.headline||'Judul ajakanmu')+'</h3><p>'+esc(state.caption||'Isi pesan untuk calon relawan akan muncul di sini.')+'</p><strong>'+esc(state.cta||'Langkah berikutnya')+'</strong></div><p class="work-tip">Audiens · '+esc(state.audience)+'</p>';}
    bind(['headline','caption','cta','audience','channel'],draw);draw();$('p-export').onclick=()=>download([state.channel+' · '+state.audience,state.headline,state.caption,state.cta].join('\n\n'),'Ajakan-relawan.txt','text/plain');
    return ()=>[[state.headline.trim().length>=6,'Buat judul ajakan yang dapat berdiri sendiri.'],[/sabtu|saturday/i.test(state.caption) && /kelas|belajar|ajar|damping|berbagi|class|learn|teach|workshop/i.test(state.caption),'Ceritakan kegiatan kelas dan sebutkan hari Sabtu dalam pesan.'],[/daftar|isi|hubungi|kirim|klik|buka|sign up|register|fill|contact|send|click|open/i.test(state.cta),'Gunakan tindakan pendaftaran yang jelas, misalnya “Isi formulir di bio”.']];
  }
  function service(){
    const privateOffer='Ajak berbicara di tempat lebih privat',openOffer='Tanyakan detail sensitif di depan antrean';
    const prior=state;
    state={opening:'',privacy:'',followup:'',sentOpening:'',sentFollowup:'',sharedPrivacy:'',...prior};
    if(!Object.hasOwn(prior,'sentOpening')&&prior.opening){state.sentOpening=prior.opening;state.sentFollowup=prior.followup||'';state.sharedPrivacy=prior.privacy||'';}
    controls('<h2>Meja layanan</h2>'+input('opening','Balas pengunjung',true)+buttons(['open-send','Kirim jawaban pembuka'])+
      '<div id="privacy-turn">'+select('privacy','Tindakan setelah mendengar permintaan pengunjung',['Pilih tindakan',privateOffer,openOffer])+buttons(['privacy-send','Lakukan tindakan'])+'</div>'+
      '<div id="follow-turn">'+input('followup','Jelaskan langkah selanjutnya',true)+buttons(['next-send','Kirim petunjuk'])+'</div><p id="message-hint" role="status" class="work-tip"></p>','Percakapan di loket');
    const line=(speaker,text,agent=false)=>'<div class="'+(agent?'from-agent':'from-visitor')+'"><small>'+speaker+'</small>'+esc(text)+'</div>';
    function draw(){
      const first=!!state.sentOpening,privateNow=state.sharedPrivacy===privateOffer;
      $('privacy-turn').hidden=!first;$('follow-turn').hidden=!first||!privateNow;
      $('project-preview').innerHTML='<div class="dialogue" role="log" aria-label="Percakapan">'+
        line('Ibu Sari','Saya sudah menunggu dari tadi. Apa saya salah antre?')+
        (first?line('Kamu',state.sentOpening,true)+line('Ibu Sari','Ada yang ingin saya jelaskan, tapi saya kurang nyaman di sini.'):'')+
        (state.sharedPrivacy?line('Tindakanmu',state.sharedPrivacy,true)+line('Ibu Sari',privateNow?'Terima kasih. Setelah ini saya harus ke mana?':'Saya lebih nyaman membicarakannya tanpa didengar orang lain.'):'')+
        (privateNow&&state.sentFollowup?line('Kamu',state.sentFollowup,true)+line('Ibu Sari','Baik, terima kasih sudah menjelaskan langkahnya.'):'')+'</div>';
    }
    bind(['opening','privacy','followup'],()=>{});
    function post(id,fn){
      $(id).onclick=()=>{
        const hint=fn();$('message-hint').textContent=hint;
        if(!hint){save();draw();}
      };
    }
    post('p-open-send',()=>{if(!state.opening.trim())return 'Tulis jawaban pembuka dahulu.';state.sentOpening=state.opening.trim();return '';});
    post('p-privacy-send',()=>{if(![privateOffer,openOffer].includes(state.privacy))return 'Pilih satu tindakan.';state.sharedPrivacy=state.privacy;if(state.privacy===openOffer)state.sentFollowup='';return '';});
    post('p-next-send',()=>{if(!state.followup.trim())return 'Tulis petunjuk untuk pengunjung dahulu.';state.sentFollowup=state.followup.trim();return '';});
    draw();
    return ()=>[[state.sentOpening && state.sentOpening===state.opening.trim() && state.sentOpening.split(/\s+/).length>=5,'Kirim kalimat pembuka yang menanggapi pengunjung.'],[state.sharedPrivacy===privateOffer && state.privacy===privateOffer,'Lakukan tindakan yang menjaga privasi pengunjung.'],[state.sentFollowup && state.sentFollowup===state.followup.trim() && /loket|antar|damping|tunjuk|hubung|petugas|desk|accompany|show|contact|staff|guide/i.test(state.sentFollowup),'Kirim petunjuk tujuan atau tawaran pendampingan.']];
  }

  const studios={'desain-grafis':poster,'analisis-data':dataStudio,'analisis-bisnis':sprint,'konten-komunikasi':campaign,'studi-kasus-kesehatan':service};
  AK.checkProject=studios[id]();
})();
