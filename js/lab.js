(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const starterHTML = '<article class="profile">\n  <h1>Naya Putri</h1>\n  <p>Saya suka merancang antarmuka.</p>\n  <a href="#karya">Lihat karya saya</a>\n</article>';
  const starterEnglish = starterHTML.replace('Saya suka merancang antarmuka.', 'I enjoy designing interfaces.').replace('Lihat karya saya', 'View my work');
  const localizedStarter = () => document.documentElement.lang === 'en' ? starterEnglish : starterHTML;
  document.addEventListener('ak-language-change', () => {
    if ([starterHTML, starterEnglish].includes($('lab-html').value)) {
      $('lab-html').value = localizedStarter();
      render();
    }
  });
  const starterCSS = 'body { margin: 0; padding: 16px; font-family: system-ui; background: #f1eee8; color: #192e46; }\n.profile { box-sizing: border-box; width: 480px; margin: auto; padding: 28px; background: white; border-top: 5px solid #bd8839; }\na { color: #164978; }';
  const key='arahkarya_frontend_lab', saved=AK.storage.get(key,{}) || {};
  $('lab-html').value=saved.html ?? starterHTML;$('lab-css').value=saved.css ?? starterCSS;
  function makeDocument(html,css){
    const source=new DOMParser().parseFromString(html,'text/html');
    source.querySelectorAll('script,iframe,frame,object,embed,base,link,meta').forEach(n=>n.remove());
    return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;; img-src data:; form-action &apos;none&apos;; base-uri &apos;none&apos;"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css.replace(/<\/style/gi,'')+'</style></head><body>'+source.body.innerHTML+'</body></html>';
  }
  function render(){
    const art=AK.readArtifact();$('lab-preview').srcdoc=makeDocument(art.html,art.css);
    AK.storage.set(key,{...art,updatedAt:new Date().toISOString()});
  }
  const update=AK.ui.debounce(render,180);
  ['lab-html','lab-css'].forEach(id=>$(id).oninput=()=>{AK.storage.set(key,AK.readArtifact());update();});
  $('lab-width').onchange=e=>{$('lab-preview').style.width=e.target.value;};
  $('lab-reset').onclick=()=>AK.ui.confirm({title:'Kembalikan kode awal?',body:'Perubahan kode di studio ini akan diganti dengan contoh awal.',okText:'Kembalikan',onOk:()=>{$('lab-html').value=localizedStarter();$('lab-css').value=starterCSS;render();$('work-pane').dispatchEvent(new Event('studio-edit'));}});
  AK.readArtifact=()=>({html:$('lab-html').value,css:$('lab-css').value});
  function measure(doc,width){
    return new Promise(resolve=>{
      const frame=document.createElement('iframe');
      frame.className='render-probe';frame.width=width;frame.height=800;frame.tabIndex=-1;
      frame.setAttribute('sandbox','allow-same-origin');frame.setAttribute('aria-hidden','true');
      let timer;
      function finish(value){clearTimeout(timer);frame.onload=null;frame.remove();resolve(value);}
      frame.onload=()=>{
        try{
          const root=frame.contentDocument.documentElement;
          const fits=root.clientWidth>0 && root.scrollWidth<=root.clientWidth+1;
          finish(fits);
        }catch(e){finish(false);}
      };
      timer=setTimeout(()=>finish(false),3500);
      frame.srcdoc=doc;document.body.append(frame);
    });
  }
  AK.checkProject=async()=>{
    const a=AK.readArtifact(),doc=new DOMParser().parseFromString(a.html,'text/html'),source=makeDocument(a.html,a.css);
    const link=[...doc.querySelectorAll('a[href]')].some(el=>{const h=el.getAttribute('href').trim();return h!=='#kontak' && el.textContent.trim() && (h.startsWith('#')?!!doc.getElementById(h.slice(1)):/^https?:\/\/.+/i.test(h));});
    const [fits375,fits320]=await Promise.all([measure(source,375),measure(source,320)]);
    AK.renderReport={fits375,fits320};
    $('lab-diagnostics').textContent='Hasil uji lebar · 375 px: '+(fits375?'muat':'terpotong')+' · 320 px: '+(fits320?'muat':'terpotong');
    return [[!!doc.querySelector('h1')?.textContent.trim(),'Tampilkan nama dengan heading utama.'],[!!doc.querySelector('p')?.textContent.trim(),'Jelaskan minat atau keahlian dalam paragraf.'],[link,'Hubungkan tautan karya dengan bagian yang tersedia di profil atau alamat karya.'],[fits375,'Perbaiki elemen yang melebar melebihi layar 375 px.']];
  };
  render();
})();
