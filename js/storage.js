/* ==========================================================================
   ArahKarya — storage.js
   Pembungkus localStorage yang aman: JSON.parse/stringify dengan try/catch,
   fallback memori bila localStorage diblokir, dan reset data.
   Catatan: localStorage BUKAN database dan BUKAN autentikasi. Jangan simpan
   password di sini.
   ========================================================================== */
(function () {
  'use strict';
  const AK = (window.AK = window.AK || {});

  AK.KEYS = {
    theme: 'arahkarya_theme',
    answers: 'arahkarya_test_answers',
    result: 'arahkarya_test_result',
    sim: 'arahkarya_simulation_progress',
    plan: 'arahkarya_learning_plan',
    saved: 'arahkarya_saved_recommendations',
    apps: 'arahkarya_applications',
    profile: 'arahkarya_profile',
    questions: 'arahkarya_my_questions',
    consult: 'arahkarya_consultations',
    prefs: 'arahkarya_preferences'
  };

  const memory = {};
  const preferenceKeys = new Set([AK.KEYS.theme]);
  function account() {
    try { return JSON.parse(localStorage.getItem(AK.KEYS.profile) || 'null'); } catch (_) { return null; }
  }
  function destination(key) {
    if (key === AK.KEYS.profile || preferenceKeys.has(key)) return { store: localStorage, key };
    const p = account();
    // Mode tamu: data hanya untuk tab saat ini. Akun demo: per profil di browser ini.
    if (!p || !p.email) return { store: sessionStorage, key: 'guest_' + key };
    return { store: localStorage, key: 'account_' + encodeURIComponent(p.email.toLowerCase()) + '_' + key };
  }
  // A guest copy keeps related answers/results and each studio's draft together.
  const studioDraftKeys = id => id === 'pengembangan-web' ? ['arahkarya_frontend_lab'] :
    ['arahkarya_pro_v6_' + id, 'arahkarya_studio_v5_' + id];
  function guestKeys() {
    return [...Object.values(AK.KEYS).filter(k=>k!==AK.KEYS.profile && !preferenceKeys.has(k)),
      ...(AK.FIELDS||[]).flatMap(f=>studioDraftKeys(f.id))];
  }
  AK.hasGuestWork = () => {
    try { return !account() && guestKeys().some(k=>sessionStorage.getItem('guest_'+k)!==null); }
    catch (_) { return false; }
  };
  AK.copyGuestWork = email => {
    const prefix='account_'+encodeURIComponent(email.toLowerCase())+'_';
    const before=new Map(), pending=new Map(), written=[];
    const guest=k=>sessionStorage.getItem('guest_'+k);
    const existing=k=>localStorage.getItem(prefix+k);
    function stage(key,raw) {
      if(raw===null)return;
      before.set(key,existing(key));pending.set(key,raw);
    }
    try {
      const skip=new Set([AK.KEYS.answers,AK.KEYS.result,AK.KEYS.sim]);
      if(!existing(AK.KEYS.answers) && !existing(AK.KEYS.result)){
        stage(AK.KEYS.answers,guest(AK.KEYS.answers));stage(AK.KEYS.result,guest(AK.KEYS.result));
      }
      const from=JSON.parse(guest(AK.KEYS.sim)||'{}')||{},into=JSON.parse(existing(AK.KEYS.sim)||'{}')||{};
      let merged=false;
      for(const f of AK.FIELDS){
        const keys=studioDraftKeys(f.id);
        keys.forEach(k=>skip.add(k));
        if(into[f.id] || keys.some(k=>existing(k)!==null))continue;
        for(const key of keys)stage(key,guest(key));
        if(from[f.id]){into[f.id]=from[f.id];merged=true;}
      }
      if(merged)stage(AK.KEYS.sim,JSON.stringify(into));
      for(const key of guestKeys()){
        if(!skip.has(key) && existing(key)===null)stage(key,guest(key));
      }
      for(const [key,value] of pending){localStorage.setItem(prefix+key,value);written.push(key);}
      return true;
    } catch (_) {
      for(const key of written.reverse()){
        const old=before.get(key);
        if(old===null)localStorage.removeItem(prefix+key);else localStorage.setItem(prefix+key,old);
      }
      return false;
    }
  };
  AK.storage = {
    available: true,
    get(key, fallback = null) {
      try { const d = destination(key); const raw = d.store.getItem(d.key); return raw == null ? fallback : JSON.parse(raw); }
      catch (_) { return Object.prototype.hasOwnProperty.call(memory,key) ? memory[key] : fallback; }
    },
    set(key, value) {
      try { const d = destination(key); d.store.setItem(d.key, JSON.stringify(value)); return true; }
      catch (_) { memory[key] = value; return false; }
    },
    remove(key) {
      try { const d = destination(key); d.store.removeItem(d.key); } catch (_) { delete memory[key]; }
    },
    update(key, fn, fallback = {}) { const cur = this.get(key, fallback); const next = fn(cur) ?? cur; this.set(key, next); return next; },
    resetAll() {
      const draftKeys = ['arahkarya_frontend_lab', ...(AK.FIELDS || []).flatMap(f => ['arahkarya_pro_v6_' + f.id, 'arahkarya_studio_v5_' + f.id])];
      draftKeys.forEach(k => this.remove(k));
      Object.values(AK.KEYS).filter(k => k !== AK.KEYS.profile).forEach(k => this.remove(k));
      this.remove(AK.KEYS.profile);
      // Reset data untuk akun yang sedang aktif saja; akun lain tidak terhapus.
    }
  };

})();
