(() => {
  'use strict';
  const field = document.body.dataset.studio || AK.ui.param('bidang');
  const spec = AK.projects[field];
  if (!spec) return;
  const $ = id => document.getElementById(id);
  const esc = AK.ui.esc;
  const progress = () => AK.storage.get(AK.KEYS.sim, {})[field]?.studio || { answers:[], checked:false, reflection:'' };
  function update(change) {
    AK.storage.update(AK.KEYS.sim, all => {
      const prior = all[field] || {};
      all[field] = {...prior, studio:{...progress(), ...change}};
      return all;
    });
  }
  const studioField = AK.ui.field(field);
  document.title = spec.title + ' | ArahKarya';
  $('studio-h').textContent = spec.title;
  $('studio-field').textContent = studioField.name;
  $('studio-sub').textContent = 'Hasil kerja · ' + spec.product;
  $('project-meta').textContent = studioField.minutes + ' menit · ' + studioField.level;
  $('plan-link').href = 'rencana-belajar.html?bidang=' + field;
  $('plan-link').textContent = 'Buat rencana belajar ' + studioField.name;
  $('consult-link').href = 'komunitas.html?bidang=' + encodeURIComponent(field) + '#konsultasi';
  const quiz = $('case-questions');
  quiz.innerHTML = spec.questions.map(([question, options],i) => '<fieldset class="case-question"><legend>'+esc(question)+'</legend>'+
    options.map((option,j)=>'<label class="case-option"><input type="radio" name="case-'+i+'" value="'+j+'" data-question="'+i+'"><span>'+esc(option)+'</span></label>').join('')+'<p class="case-reply" id="reply-'+i+'" aria-live="polite"></p></fieldset>').join('');
  function showAnswers(){
    const {answers} = progress();
    spec.questions.forEach((q,i) => {
      const chosen=answers[i];
      if(!Number.isInteger(chosen)) return;
      const radio=quiz.querySelector('[name="case-'+i+'"][value="'+chosen+'"]');
      if(!radio)return;
      radio.checked=true;
      $('reply-'+i).textContent=(chosen===q[2]?'Tepat. ':'Coba pertimbangkan lagi. ')+q[3];
      $('reply-'+i).dataset.correct=String(chosen===q[2]);
    });
    const count=spec.questions.filter((q,i)=>answers[i]===q[2]).length;
    $('studio-status').textContent=(progress().run?.final?'Hasil proyek tersimpan':progress().run?.first?'Revisi klien sedang dikerjakan':'Draf awal')+' · '+count+' dari 2 keputusan tepat';
    $('quiz-total').textContent=count+' / 2';
  }
  quiz.onchange=e=>{
    const i=Number(e.target.dataset.question), answers=[...progress().answers];
    answers[i]=Number(e.target.value);update({answers});showAnswers();
  };
  function section(name,focus=false){
    const project=name==='proyek';
    $('work-pane').hidden=!project;$('quiz-pane').hidden=project;
    $('show-project').setAttribute('aria-pressed',String(project));
    $('show-quiz').setAttribute('aria-pressed',String(!project));
    if(focus){const heading=project?$('work-title'):$('quiz-title');heading.focus();heading.scrollIntoView({block:'start'});}
  }
  $('show-project').onclick=()=>section('proyek');
  $('show-quiz').onclick=()=>section('kasus');
  $('go-quiz').onclick=()=>section('kasus',true);
  $('revise-project').onclick=()=>section('proyek',true);
  AK.startClientWork(field, progress, update, showAnswers);
  const recordStart = () => {
    if (!progress().touchedAt) update({touchedAt:new Date().toISOString()});
  };
  $('project-tools').addEventListener('input',recordStart);
  $('project-tools').addEventListener('studio-edit',recordStart);
  for (const [id,key] of [['experience-interest','interest'],['experience-challenge','challenge']]) {
    $(id).value=progress()[key] || '';
    $(id).addEventListener('input',e=>update({[key]:e.target.value}));
  }
  $('reflection').value=progress().reflection || '';
  $('reflection').oninput=e=>{update({reflection:e.target.value});};
  showAnswers();section('proyek');
})();
