/* ArahKarya — local language switch; no network request or API key. */
(() => {
  'use strict';
  const dictionary = window.AK_TRANSLATIONS || {};
  const originals = new WeakMap(), attributeOriginals = new WeakMap();
  const skip = 'script,style,[translate="no"],pre,code,[contenteditable],.ak-language,svg,.ak-drawer-user,.navbar #account-btn .text-truncate';
  const attributes = ['placeholder','title','aria-label','alt','data-label'];
  let language = 'id';
  try { if (localStorage.getItem('arahkarya_language') === 'en') language = 'en'; } catch (_) {}
  // Match complete interface phrases first, including the fixed parts of counters and captions.
  const phraseKeys = Object.keys(dictionary).sort((a, b) => b.length - a.length);
  const escapePattern = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const phrasePattern = new RegExp('(?<![\\p{L}])(?:' + phraseKeys.map(escapePattern).join('|') + ')(?![\\p{L}])', 'giu');
  function translate(text) {
    const trimmed = text.trim();
    if (!trimmed) return text;
    let result = Object.hasOwn(dictionary,trimmed.toLowerCase().replace(/\s+/g," ")) ? dictionary[trimmed.toLowerCase().replace(/\s+/g," ")] : undefined;
    if (result === undefined) {
      const clean = trimmed.replace(/\s*[→←↗]$/, '').trim();
      if (clean !== trimmed && Object.hasOwn(dictionary,clean.toLowerCase())) result = dictionary[clean.toLowerCase()] + trimmed.slice(clean.length);
    }
    if (result === undefined) {
      const prefixes = [['Tepat. ','Correct. '],['Coba pertimbangkan lagi. ','Consider it again. '],['Hasil kerja · ','Deliverable · '],['Jalur Karier: ','Career Path: '],['Buat rencana belajar ','Create a learning plan for ']];
      for (const [id,en] of prefixes) if (trimmed.startsWith(id)) {const rest=trimmed.slice(id.length); const translated=translate(rest); if(translated!==rest || !rest) result=en+translated;break;}
    }
    if (result === undefined) {
      if (/^Pertanyaan \d+ dari \d+$/i.test(trimmed)) result = trimmed.replace(/Pertanyaan/i,'Question').replace(' dari ',' of ');
      else if (/^\d+% terjawab$/i.test(trimmed)) result = trimmed.replace(/terjawab/i,'answered');
      else if (/^Pertanyaan \d+, (sudah|belum) dijawab$/i.test(trimmed)) result = trimmed.replace('Pertanyaan','Question').replace('sudah dijawab','answered').replace('belum dijawab','unanswered');
      else if (/^\d+ dari \d+$/.test(trimmed)) result = trimmed.replace(' dari ',' of ');
      else if (/^\d+ dari \d+ lowongan ditampilkan$/.test(trimmed)) result = trimmed.replace(' dari ',' of ').replace('lowongan ditampilkan','jobs shown');
      else if (/^\d+ diskusi ditampilkan$/.test(trimmed)) result = trimmed.replace('diskusi ditampilkan','discussions shown');
      else if (/^Lanjutkan tes \(\d+ dari \d+ terjawab\)$/.test(trimmed)) result=trimmed.replace('Lanjutkan tes','Continue test').replace(' dari ',' of ').replace('terjawab','answered');
      else if (/^\d+ menit$/i.test(trimmed)) result = trimmed.replace('menit','minutes');
      else if (/^\d+ (bidang|lowongan|diskusi)$/i.test(trimmed)) result = trimmed.replace('bidang','fields').replace('lowongan','jobs').replace('diskusi','discussions');
      else if (/^Pertanyaan \d+ belum dijawab\. Jawab semuanya agar hasil akurat\.$/.test(trimmed)) result = trimmed.replace('Pertanyaan','Question').replace('belum dijawab. Jawab semuanya agar hasil akurat.','has not been answered. Answer every question for an accurate result.');
    }
    if (result === undefined) {
      result = trimmed.replace(phrasePattern, match => dictionary[match.toLowerCase()] ?? match);
    }
    return text.replace(trimmed, () => result);
  }
  function textNode(node) {
    const parent = node.parentElement;
    if (!parent || parent.tagName === 'TEXTAREA' || parent.closest(skip)) return;
    const old = originals.get(node);
    if (old && old.output === node.data && old.language === language) return;
    const source = old && node.data === old.output ? old.source : node.data;
    const output = language === 'en' ? translate(source) : source;
    if (output !== node.data) {
      // Options without an explicit value derive it from text; keep the original value.
      if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.value = parent.value;
      node.data = output;
    }
    originals.set(node,{source,output,language});
  }
  function elementAttributes(el) {
    if (el.closest(skip)) return;
    const cache = attributeOriginals.get(el) || {};
    for (const key of attributes) {
      if (!el.hasAttribute(key)) continue;
      const value = el.getAttribute(key), old = cache[key];
      const source = old && old.output === value ? old.source : value;
      const output = language === 'en' ? translate(source) : source;
      if (output !== value) el.setAttribute(key,output);
      cache[key] = {source,output};
    }
    attributeOriginals.set(el,cache);
  }
  function scan(root) {
    if (!root || !root.isConnected) return;
    if (root.nodeType === Node.TEXT_NODE) { textNode(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return;
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,{acceptNode(node){return node.nodeType === 1 && node.matches(skip) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;}});
    elementAttributes(root);
    let node;
    while ((node=walker.nextNode())) node.nodeType === 3 ? textNode(node) : elementAttributes(node);
  }
  function start() {
    const host = document.querySelector('.ak-navbar .order-lg-3');
    if (!host) return;
    const wrapper = document.createElement('label');
    wrapper.className = 'ak-language';
    wrapper.innerHTML = '<i class="bi bi-globe2" aria-hidden="true"></i><select class="form-select form-select-sm" aria-label="Bahasa / Language" title="Bahasa / Language"><option value="id">ID</option><option value="en">EN</option></select>';
    const select = wrapper.querySelector('select');
    select.value = language;
    host.prepend(wrapper);
    const title = document.title;
    const observer = new MutationObserver(records => {
      if (language !== 'en') return;
      // Only translate newly rendered content, not the whole document on every interaction.
      const roots = new Set();
      for (const record of records) {
        if (record.type === 'characterData') roots.add(record.target);
        else if (record.type === 'attributes') elementAttributes(record.target);
        else for (const node of record.addedNodes) roots.add(node);
      }
      observer.disconnect();
      for (const root of roots) if (!Array.from(roots).some(other=>other!==root && other.nodeType===1 && other.contains(root))) scan(root);
      observe();
    });
    function observe() { if (language === 'en') observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attributes}); }
    function apply() {
      observer.disconnect();
      document.documentElement.lang = language;
      document.title = language === 'en' ? title.split(' | ').map(translate).join(' | ') : title;
      document.dispatchEvent(new Event("ak-language-change"));
      scan(document.body);
      observe();
    }
    select.addEventListener('change', () => {
      language = select.value;
      try { localStorage.setItem('arahkarya_language',language); } catch (_) {}
      apply();
    });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
