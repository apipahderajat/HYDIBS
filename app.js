const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const store = {
  get(k,d){try{const v=localStorage.getItem('hydibs_'+k);return v===null?d:JSON.parse(v)}catch{return d}},
  set(k,v){try{localStorage.setItem('hydibs_'+k,JSON.stringify(v))}catch{}}
};
const dictionaries={
 English:{code:'EN',label:'ENGLISH',words:[['Curious','Ingin tahu · Penasaran','Stay curious and keep learning.','Teruslah ingin tahu dan terus belajar.'],['Journey','Perjalanan','Every journey starts with one step.','Setiap perjalanan dimulai dengan satu langkah.'],['Grateful','Bersyukur','I am grateful for your help.','Saya bersyukur atas bantuanmu.'],['Improve','Meningkatkan','Practice every day to improve.','Berlatihlah setiap hari untuk berkembang.'],['Confident','Percaya diri','Speak with a confident voice.','Berbicaralah dengan percaya diri.']],phrases:[['Could you help me, please?','Bisakah kamu membantu saya?'],['I am learning something new.','Saya sedang mempelajari sesuatu yang baru.'],['Would you mind speaking slowly?','Bisakah kamu berbicara lebih pelan?'],['It is nice to meet you.','Senang bertemu denganmu.']]},
 Sunda:{code:'SU',label:'BASA SUNDA',words:[['Wilujeng','Selamat','Wilujeng enjing, kumaha damang?','Selamat pagi, apa kabar?'],['Hatur nuhun','Terima kasih','Hatur nuhun kana bantosanana.','Terima kasih atas bantuannya.'],['Diajar','Belajar','Hayu urang diajar basa Sunda.','Mari kita belajar bahasa Sunda.'],['Bagja','Bahagia','Abdi ngarasa bagja dinten ieu.','Saya merasa bahagia hari ini.']],phrases:[['Kumaha damang?','Apa kabar?'],['Hatur nuhun pisan.','Terima kasih banyak.'],['Wilujeng sumping.','Selamat datang.']]},
 Japanese:{code:'JA',label:'日本語',words:[['こんにちは','Halo','こんにちは。お元気ですか。','Halo, apa kabar?'],['ありがとう','Terima kasih','手伝ってくれてありがとう。','Terima kasih sudah membantu.'],['学ぶ','Belajar','毎日新しいことを学びます。','Saya belajar hal baru setiap hari.']],phrases:[['お元気ですか。','Apa kabar?'],['ありがとうございます。','Terima kasih banyak.']]},
 Indonesian:{code:'ID',label:'INDONESIA',words:[['Semangat','Enthusiasm · Spirit','Tetap semangat untuk belajar.','Keep your spirit up while learning.'],['Berlatih','To practice','Saya berlatih setiap hari.','I practice every day.']],phrases:[['Apa kabar hari ini?','How are you today?'],['Senang bertemu denganmu.','Nice to meet you.']]},
 French:{code:'FR',label:'FRANÇAIS',words:[['Bonjour','Halo · Selamat pagi','Bonjour, comment allez-vous?','Halo, apa kabar?'],['Merci','Terima kasih','Merci beaucoup pour votre aide.','Terima kasih banyak atas bantuan Anda.']],phrases:[['Comment allez-vous?','Apa kabar?'],['Enchanté de vous rencontrer.','Senang bertemu dengan Anda.']]}
};
const state={
 theme:store.get('theme','modern'),goal:store.get('goal',20),learned:store.get('learned',0),total:store.get('total',0),
 experience:store.get('experience','adult'),kidsAge:store.get('kidsAge','9-12'),language:store.get('language','English'),wordIndex:store.get('wordIndex',0),lessonsDone:store.get('lessonsDone',0),
 phraseIndex:0,studySeconds:store.get('studySeconds',0),startedAt:Date.now(),quizScore:store.get('quizScore',0)
};
const todayKey=new Date().toISOString().slice(0,10);
if(store.get('learnedDate','')!==todayKey){state.learned=0;store.set('learned',0);store.set('learnedDate',todayKey)}
let modalLayer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2600)}
function applyTheme(theme){state.theme=theme;document.body.dataset.theme=theme;store.set('theme',theme);$$('.theme-option').forEach(b=>b.classList.toggle('selected',b.dataset.theme===theme))}
function updateProgress(){ const percent=Math.min(100,Math.round(state.learned/state.goal*100));$('#goalDone').textContent=state.learned;$('#goalTotal').textContent=state.goal;$('#goalProgress').style.width=percent+'%';$('.progress-track').setAttribute('aria-valuenow',String(percent));$('#totalLearned').textContent=state.total;const coursePct=Math.min(100,Math.round(state.lessonsDone/8*100));const bar=$('.course-progress span');if(bar)bar.style.width=coursePct+'%';const label=$('.continue-info small');if(label)label.textContent=state.lessonsDone+' dari 8 pelajaran selesai';}
function openModal(id){const m=$('#'+id);m.classList.add('open');m.setAttribute('aria-hidden','false')}
function closeModal(id){const m=$('#'+id);if(m){m.classList.remove('open');m.setAttribute('aria-hidden','true')}}
function speak(text,lang){if(!('speechSynthesis'in window)){toast('Text-to-speech belum didukung browser ini.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang||({English:'en-US',Sunda:'id-ID',Japanese:'ja-JP',Indonesian:'id-ID',French:'fr-FR'}[state.language]||'en-US');u.rate=.85;speechSynthesis.speak(u)}
function currentData(){return dictionaries[state.language]||dictionaries.English}
function renderWord(){const d=currentData(),w=d.words[state.wordIndex%d.words.length];$('#dailyWord').textContent=w[0];$('#dailyMeaning').textContent=w[1];$('#dailyExample').textContent='“'+w[2]+'”';$('.word-language').textContent=d.label;$('.day-tag').textContent=String(state.wordIndex+1).padStart(2,'0')+' / '+String(d.words.length).padStart(2,'0')}
function renderPhrase(){const p=currentData().phrases[state.phraseIndex%currentData().phrases.length];$('.phrase-language').textContent=currentData().label+' · DAILY CONVERSATION';$('#phraseText').textContent=p[0];$('#phraseTranslation').textContent=p[1]}
function saveLearning(){const current=currentData().words[state.wordIndex%currentData().words.length];addToReview(current[0],current[1]);state.learned++;state.total++;state.wordIndex++;store.set('learnedDate',todayKey);store.set('learned',state.learned);store.set('total',state.total);store.set('wordIndex',state.wordIndex);updateProgress();renderWord();toast(state.learned>=state.goal?'Target harian tercapai! Hebat!':'Progres tersimpan. Lanjut ke kata berikutnya!')}
function setExperience(value){state.experience=value;store.set('experience',value);const kids=value==='kids';document.body.dataset.experience=value;$('#profileName').textContent=kids?'Kids Learner':'Adult Learner';$('#profileType').textContent=kids?'Fun learning space':'Personal learning';$('#profileAvatar').textContent=kids?'K':'A';$('#accountButton').textContent=kids?'K':'A';$('#welcomeTitle').innerHTML=kids?'Yuk, belajar sambil<br><em>menjelajah dunia!</em>':'Terus bertumbuh,<br><em>satu kata setiap hari.</em>';$('.welcome-copy').textContent=kids?'Temukan kata baru, dengarkan bunyinya, dan kumpulkan bintang dari setiap pelajaran.':'Belajar bahasa baru dimulai dari langkah kecil. Mari lanjutkan perjalananmu.';toast(kids?'Mode Kids aktif.':'Mode Adult aktif.')}
function featureModal(title,html){if(!modalLayer){modalLayer=document.createElement('div');modalLayer.id='featureModal';modalLayer.className='modal-backdrop';modalLayer.innerHTML='<section class="modal small-modal" role="dialog" aria-modal="true"><div class="modal-heading"><div><p class="eyebrow">HYDIBS LEARNING SPACE</p><h2 id="featureTitle"></h2></div><button class="icon-button" id="featureClose" aria-label="Tutup">×</button></div><div id="featureBody"></div></section>';document.body.appendChild(modalLayer);modalLayer.addEventListener('click',e=>{if(e.target===modalLayer)modalLayer.classList.remove('open')});$('#featureClose').addEventListener('click',()=>modalLayer.classList.remove('open'))}$('#featureTitle').textContent=title;$('#featureBody').innerHTML=html;modalLayer.classList.add('open');return $('#featureBody')}
function chooseLanguage(){const body=featureModal('Pilih bahasa yang ingin dipelajari','<p class="muted">Pilih bahasa untuk memperbarui kosakata dan kalimat latihan.</p><div class="feature-list">'+Object.entries(dictionaries).map(([name,d])=>'<button class="feature-row" data-language="'+name+'"><span class="feature-code">'+d.code+'</span><span><b>'+name+'</b><small>'+d.label+'</small></span><span>→</span></button>').join('')+'</div>');body.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{state.language=b.dataset.language;state.wordIndex=0;state.phraseIndex=0;store.set('language',state.language);renderWord();renderPhrase();modalLayer.classList.remove('open');toast('Bahasa '+state.language+' dipilih.')}))}
function openCoursePath(){
 const d=currentData(),kids=state.experience==='kids';
 const modules=[
  {title:kids?'Halo dan perkenalan':'Sapaan dan perkenalan',desc:'Kosakata dasar dan ungkapan pertama',items:['Sapaan sederhana','Memperkenalkan diri','Menanyakan kabar']},
  {title:kids?'Keluarga dan teman':'Aktivitas sehari-hari',desc:'Kata dan kalimat dalam kehidupan sehari-hari',items:['Orang-orang di sekitar','Rutinitas harian','Menyusun kalimat']},
  {title:kids?'Dunia di sekitarku':'Percakapan praktis',desc:'Gunakan bahasa dalam situasi nyata',items:['Tempat dan benda','Meminta bantuan','Percakapan singkat']}
 ];
 const body=featureModal(kids?'Petualangan belajarmu':'Jalur pembelajaran','<p class="muted">'+d.label+' · '+(kids?'Belajar sambil bermain':'Level pemula · A1')+'</p><div class="path-summary"><span class="path-badge">'+d.code+'</span><div><strong>'+state.lessonsDone+' pelajaran selesai</strong><small>Teruskan langkah kecilmu hari ini.</small></div><span class="path-count">3 UNIT</span></div><div class="course-units">'+modules.map((m,i)=>'<article class="course-unit"><div class="unit-number">'+(i+1).toString().padStart(2,'0')+'</div><div class="unit-copy"><strong>'+m.title+'</strong><small>'+m.desc+'</small><span>'+m.items.length+' pelajaran · '+(i===0?'Dasar':i===1?'Menengah dasar':'Praktik')+'</span></div><button class="unit-start" data-unit="'+i+'" aria-label="Buka unit '+(i+1)+'">→</button></article>').join('')+'</div><p class="path-note">Materi contoh saat ini tersedia secara lokal. Kurikulum lengkap akan ditambahkan bertahap.</p>');
 body.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>openLesson(Number(b.dataset.unit)));
}
function openLesson(unitIndex=0){
 const d=currentData(),w=d.words[state.wordIndex%d.words.length],kids=state.experience==='kids';
 const unitTitles=kids?['Halo dan perkenalan','Keluarga dan teman','Dunia di sekitarku']:['Sapaan dan perkenalan','Aktivitas sehari-hari','Percakapan praktis'];
 const unitTitle=unitTitles[unitIndex]||unitTitles[0];
 let step=0,answered=false,finished=false;
 const steps=[kids?'Kenali kata baru':'Pelajari kosakata',kids?'Dengarkan bunyinya':'Dengarkan pelafalan',kids?'Coba jawab!':'Uji pemahaman'];
 const body=featureModal(kids?'Ayo belajar!':unitTitle, '');
 function render(){
  const pct=Math.round((step+1)/steps.length*100);
  const header='<div class="lesson-step-head"><span class="level-tag">'+d.label+' · '+unitTitle.toUpperCase()+'</span><span class="lesson-step-count">LANGKAH '+(step+1)+' / 3</span></div><div class="lesson-step-track"><span style="width:'+pct+'%"></span></div><h3 class="lesson-step-title">'+steps[step]+'</h3>';
  let content='';
  if(step===0){
   content='<div class="lesson-focus"><span class="lesson-spark">'+(kids?'✦':'Aa')+'</span><h3 class="lesson-word">'+w[0]+'</h3><p>'+w[1]+'</p></div><div class="lesson-example"><span>CONTOH PENGGUNAAN</span><p>'+w[2]+'</p><small>'+w[3]+'</small></div><p class="lesson-hint">'+(kids?'Baca kata dan artinya pelan-pelan, ya!':'Pahami makna kata dan perhatikan penggunaannya dalam kalimat.')+'</p>';
  }else if(step===1){
   content='<div class="listen-panel"><div class="listen-orb">♫</div><h4>Dengarkan, lalu tirukan</h4><p>Putar contoh pelafalan beberapa kali sampai kamu nyaman mengucapkannya.</p><button class="primary-button" id="lessonListen">♫ Putar audio</button></div><div class="lesson-example"><span>KATA YANG DIDENGARKAN</span><p>'+w[0]+'</p><small>'+w[1]+'</small></div>';
  }else{
   const options=[w[1],d.words[(state.wordIndex+1)%d.words.length][1],d.words[(state.wordIndex+2)%d.words.length][1]].filter((v,i,arr)=>arr.indexOf(v)===i).sort(()=>Math.random()-.5);
   content='<p class="lesson-question">'+(kids?'Apa arti kata ini?':'Pilih arti yang paling tepat untuk kata berikut:')+'</p><div class="lesson-quiz-word">'+w[0]+'</div><div class="quiz-options">'+options.map(v=>'<button class="quiz-option" data-lesson-answer="'+v.replace(/"/g,'&quot;')+'">'+v+'</button>').join('')+'</div><p id="lessonFeedback" class="lesson-feedback" aria-live="polite"></p>';
  }
  const footer='<div class="lesson-footer"><button class="outline-button" id="lessonBack" '+(step===0?'disabled':'')+'>Kembali</button><button class="primary-button" id="lessonNext" '+(step===2&&!answered?'disabled':'')+'>'+(step===2?(kids?'Selesaikan!':'Selesaikan pelajaran'):'Lanjut →')+'</button></div>';
  body.innerHTML=header+content+footer;
  if(step===1)body.querySelector('#lessonListen').onclick=()=>speak(w[0]);
  if(step===2)body.querySelectorAll('[data-lesson-answer]').forEach(b=>b.onclick=()=>{
   if(answered)return;answered=true;
   const ok=b.dataset.lessonAnswer===w[1];
   if(ok)state.quizScore++;
   body.querySelectorAll('[data-lesson-answer]').forEach(x=>{x.disabled=true;if(x.dataset.lessonAnswer===w[1])x.classList.add('correct-answer')});
   if(!ok)b.classList.add('wrong-answer');
   $('#lessonFeedback').textContent=ok?(kids?'Hebat! Jawabanmu benar!':'Benar. Kamu memahami arti kata ini.'):(kids?'Tidak apa-apa, yuk ingat lagi artinya!':'Belum tepat. Perhatikan jawaban yang ditandai, lalu lanjutkan.');
   $('#lessonNext').disabled=false;
  });
  body.querySelector('#lessonBack').onclick=()=>{if(step>0){step--;answered=false;render()}};
  body.querySelector('#lessonNext').onclick=()=>{
   if(step<2){step++;answered=false;render();return}
   if(finished)return;finished=true;
   state.lessonsDone++;store.set('lessonsDone',state.lessonsDone);
   saveLearning();
   body.innerHTML='<div class="lesson-complete"><div class="complete-medal">✓</div><p class="eyebrow">PELAJARAN SELESAI</p><h3>'+(kids?'Keren sekali!':'Satu langkah lebih maju.')+'</h3><p>'+(kids?'Kamu berhasil menyelesaikan satu pelajaran. Terus semangat!':'Kamu telah menyelesaikan satu sesi kosakata dan latihan pemahaman.')+'</p><div class="completion-stats"><span><strong>+1</strong><small>kosakata</small></span><span><strong>'+state.lessonsDone+'</strong><small>pelajaran selesai</small></span></div><button class="primary-button" id="lessonFinish">Kembali ke jalur belajar →</button></div>';
   body.querySelector('#lessonFinish').onclick=()=>{modalLayer.classList.remove('open');openCoursePath()};
  };
 }
 render();
}
function openListening(){const d=currentData(),w=d.words[state.wordIndex%d.words.length];const body=featureModal('Latihan mendengarkan','<p class="muted">Dengarkan kata, lalu pilih arti yang tepat.</p><button class="sound-button" id="listenPlay" aria-label="Putar audio">♫</button><div class="quiz-options">'+[w[1],d.words[(state.wordIndex+1)%d.words.length][1],'Tidak tahu'].sort(()=>Math.random()-.5).map((v)=>'<button class="quiz-option" data-answer="'+v.replace(/"/g,'&quot;')+'">'+v+'</button>').join('')+'</div><p class="muted" id="listenFeedback" aria-live="polite"></p>');body.querySelector('#listenPlay').onclick=()=>speak(w[0]);body.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{const ok=b.dataset.answer===w[1];$('#listenFeedback').textContent=ok?'Benar! Bagus sekali.':'Belum tepat. Arti yang benar: '+w[1];if(ok)state.quizScore++})}
function openSpeaking(){const d=currentData(),w=d.words[state.wordIndex%d.words.length];const body=featureModal('Latihan berbicara','<p class="muted">Ucapkan kata berikut dengan jelas. Kamu juga bisa mendengarkan contoh pengucapannya.</p><h3 class="lesson-word">'+w[0]+'</h3><div class="lesson-actions"><button class="outline-button" id="speakExample">♫ Dengarkan contoh</button><button class="primary-button" id="recordSpeech">● Mulai bicara</button></div><p class="muted" id="speechResult" aria-live="polite">Izin mikrofon hanya diminta saat kamu menekan tombol mulai bicara.</p>');body.querySelector('#speakExample').onclick=()=>speak(w[0]);body.querySelector('#recordSpeech').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('#speechResult').textContent='Pengenalan suara tidak didukung browser ini. Gunakan tombol dengarkan untuk latihan mandiri.';return}const rec=new SR();rec.lang=({English:'en-US',Sunda:'id-ID',Japanese:'ja-JP',Indonesian:'id-ID',French:'fr-FR'})[state.language];rec.onresult=e=>{$('#speechResult').textContent='Terdengar: '+e.results[0][0].transcript};rec.onerror=()=>$('#speechResult').textContent='Mikrofon tidak tersedia atau izin belum diberikan.';rec.start();$('#speechResult').textContent='Mendengarkan... ucapkan sekarang.'}}
function openQuiz(){const d=currentData(),w=d.words[state.wordIndex%d.words.length],choices=[w[1],d.words[(state.wordIndex+1)%d.words.length][1],d.words[(state.wordIndex+2)%d.words.length][1]];const body=featureModal('Kuis kosakata','<p class="muted">Apa arti kata berikut?</p><h3 class="lesson-word">'+w[0]+'</h3><div class="quiz-options">'+choices.map(v=>'<button class="quiz-option" data-answer="'+v.replace(/"/g,'&quot;')+'">'+v+'</button>').join('')+'</div><p id="quizFeedback" class="muted" aria-live="polite"></p><button class="primary-button" id="quizNext" disabled>Lanjutkan →</button>');let answered=false;body.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(answered)return;answered=true;const ok=b.dataset.answer===w[1];$('#quizFeedback').textContent=ok?'Jawaban benar!':'Jawaban benar: '+w[1];if(ok)state.quizScore++;body.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true);$('#quizNext').disabled=false});body.querySelector('#quizNext').onclick=()=>{modalLayer.classList.remove('open');if(answered)saveLearning()}}
function openSettings(){const body=featureModal('Pengaturan HYDIBS','<div class="settings-list"><label>Bahasa belajar<select id="settingLanguage">'+Object.keys(dictionaries).map(n=>'<option '+(n===state.language?'selected':'')+'>'+n+'</option>').join('')+'</select></label><label>Pengalaman pengguna<select id="settingExperience"><option value="adult" '+(state.experience==='adult'?'selected':'')+'>Adult</option><option value="kids" '+(state.experience==='kids'?'selected':'')+'>Kids</option></select></label><label>Kelompok usia Kids<select id="settingKidsAge">'+kidsAgeBands.map(x=>'<option value="'+x.id+'" '+(state.kidsAge===x.id?'selected':'')+'>'+x.name+'</option>').join('')+'</select></label><button class="outline-button" id="settingTheme">Ubah tema tampilan</button><button class="outline-button" id="resetProgress">Reset progres di perangkat ini</button></div>');body.querySelector('#settingLanguage').onchange=e=>{state.language=e.target.value;store.set('language',state.language);state.wordIndex=0;renderWord();renderPhrase();toast('Bahasa diperbarui.')};body.querySelector('#settingExperience').onchange=e=>setExperience(e.target.value);body.querySelector('#settingKidsAge').onchange=e=>{state.kidsAge=e.target.value;store.set('kidsAge',state.kidsAge);toast('Kelompok usia Kids diperbarui.')};body.querySelector('#settingTheme').onclick=()=>{modalLayer.classList.remove('open');openModal('themeModal')};body.querySelector('#resetProgress').onclick=()=>{if(confirm('Hapus progres belajar lokal pada perangkat ini?')){state.learned=0;state.total=0;state.wordIndex=0;state.studySeconds=0;['learned','total','wordIndex','studySeconds'].forEach(k=>store.set(k,0));updateProgress();renderWord();toast('Progres lokal direset.')}}}

const CEFR_LEVELS=[
 {id:'A1',name:'Pemula',description:'Ungkapan dasar dan kebutuhan sehari-hari'},
 {id:'A2',name:'Dasar',description:'Rutinitas, keluarga, belanja, dan informasi sederhana'},
 {id:'B1',name:'Menengah',description:'Pengalaman, rencana, opini, dan perjalanan'},
 {id:'B2',name:'Menengah atas',description:'Diskusi, argumen, dan teks yang lebih kompleks'},
 {id:'C1',name:'Mahir',description:'Bahasa fleksibel untuk konteks akademik dan profesional'},
 {id:'C2',name:'Sangat mahir',description:'Nuansa, ketepatan, dan pemahaman tingkat lanjut'}
];
const TOPIC_LABELS=['Semua topik','Sapaan','Aktivitas','Perasaan','Belajar'];
const reviewItems=store.get('reviewItems',[]);
function addToReview(word,meaning){
 const key=state.language+'|'+word;
 const existing=reviewItems.find(x=>x.key===key);
 if(existing){existing.dueAt=Math.min(existing.dueAt||Date.now(),Date.now()+86400000);}
 else reviewItems.push({key,language:state.language,word,meaning,dueAt:Date.now()+86400000,step:0,repetitions:0});
 store.set('reviewItems',reviewItems);
}

const assessmentHistory=store.get('assessmentHistory',[]);
const kidsAgeBands=[{id:'6-8',name:'6–8 tahun',focus:'Kata konkret, gambar, pengulangan singkat, dan permainan sederhana.'},{id:'9-12',name:'9–12 tahun',focus:'Dialog pendek, kosakata sekolah, cerita, dan tantangan bertahap.'},{id:'13-17',name:'13–17 tahun',focus:'Percakapan sehari-hari, minat remaja, ekspresi, dan proyek mini.'}];
function buildAssessmentQuestions(){
 const d=currentData(),pool=[];
 d.words.forEach(w=>pool.push({prompt:'Apa arti kata “'+w[0]+'”?',answer:w[1],source:w[0]}));
 d.phrases.forEach(p=>pool.push({prompt:'Apa makna ungkapan “'+p[0]+'”?',answer:p[1],source:p[0]}));
 const seen=new Set();return pool.filter(q=>{if(seen.has(q.prompt))return false;seen.add(q.prompt);return true}).slice(0,8).map(q=>{
  const candidates=[...d.words.map(w=>w[1]),...d.phrases.map(p=>p[1])].filter(x=>x!==q.answer);
  const options=[q.answer,...[...new Set(candidates)].slice(0,2)];
  while(options.length<3)options.push(['Coba lagi','Belum tahu','Pilihan lainnya'][options.length-1]);
  return {...q,options:options.sort(()=>Math.random()-.5)};
 });
}
function openPlacementAssessment(){
 const questions=buildAssessmentQuestions();let index=0,score=0,answers=[];
 const body=featureModal('Tes penempatan awal','');
 function render(){
  if(index>=questions.length){finish();return;}
  const q=questions[index],pct=Math.round(index/questions.length*100);
  body.dataset.answered='0';
  body.innerHTML='<div class="assessment-meta"><span>'+currentData().label+' · DIAGNOSTIK AWAL</span><span>SOAL '+(index+1)+' / '+questions.length+'</span></div><div class="assessment-track"><span style="width:'+pct+'%"></span></div><h3 class="assessment-question">'+q.prompt+'</h3><p class="muted">Pilih satu jawaban yang paling tepat.</p><div class="assessment-options">'+q.options.map((o,i)=>'<button class="quiz-option" data-choice="'+i+'">'+o+'</button>').join('')+'</div><p class="lesson-feedback" id="assessmentFeedback" aria-live="polite"></p><button class="primary-button" id="assessmentNext" disabled>' +(index===questions.length-1?'Lihat hasil':'Soal berikutnya →')+'</button>';
  body.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{
   if(body.dataset.answered==='1')return;body.dataset.answered='1';
   const selected=q.options[Number(button.dataset.choice)],correct=selected===q.answer;
   if(correct)score++;else addToReview(q.source,q.answer);
   answers.push({prompt:q.prompt,selected,correctAnswer:q.answer,correct,source:q.source});
   body.querySelectorAll('[data-choice]').forEach(b=>{b.disabled=true;if(b.textContent===q.answer)b.classList.add('correct-answer');});
   body.querySelector('#assessmentFeedback').textContent=correct?'Tepat! Jawabanmu benar.':'Belum tepat. Jawaban yang benar: '+q.answer;
   body.querySelector('#assessmentNext').disabled=false;
  });
  body.querySelector('#assessmentNext').onclick=()=>{index++;render()};
 }
 function finish(){
  const percent=Math.round(score/questions.length*100),level=percent>=80?'A1 · fondasi cukup kuat':percent>=40?'A1 · perlu penguatan':'A1 · mulai dari dasar';
  const result={date:new Date().toISOString(),language:state.language,experience:state.experience,ageBand:state.experience==='kids'?state.kidsAge:null,score,total:questions.length,percent,level,answers};
  assessmentHistory.unshift(result);assessmentHistory.splice(20);store.set('assessmentHistory',assessmentHistory);
  body.innerHTML='<div class="assessment-result"><div class="assessment-score">'+percent+'<small>%</small></div><p class="level-tag">HASIL DIAGNOSTIK · '+currentData().label+'</p><h3>'+level+'</h3><p>'+score+' dari '+questions.length+' jawaban benar.</p><div class="assessment-advice"><strong>Rekomendasi belajar</strong><p>'+(percent>=80?'Fondasi contoh A1 tampak cukup kuat. Lanjutkan dengan materi A1 yang lebih beragam dan tetap tinjau kosakata yang salah.':percent>=40?'Perkuat kosakata dasar, dengarkan contoh audio, lalu ulangi latihan.':'Mulai dari kosakata dan kalimat paling dasar. Belajar sedikit demi sedikit setiap hari.')+'</p><p>'+(answers.some(a=>!a.correct)?'Jawaban yang keliru sudah dimasukkan ke daftar pengulangan.':'Pertahankan hasilmu dengan review berkala.')+'</p></div><p class="assessment-disclaimer">Hasil ini hanya estimasi latihan dari contoh materi yang tersedia, bukan sertifikasi atau penentuan CEFR resmi.</p><div class="lesson-actions"><button class="outline-button" id="assessmentHistory">Lihat riwayat</button><button class="primary-button" id="assessmentClose">Selesai</button></div></div>';
  body.querySelector('#assessmentHistory').onclick=openLearningReport;body.querySelector('#assessmentClose').onclick=()=>modalLayer.classList.remove('open');
 }
 render();
}
function openLearningReport(){
 const latest=assessmentHistory[0],age=kidsAgeBands.find(x=>x.id===state.kidsAge)||kidsAgeBands[1],history=assessmentHistory.slice(0,8);
 const body=featureModal('Laporan perkembangan','');
 body.innerHTML='<div class="report-summary"><div><strong>'+state.total+'</strong><small>Kosakata dipelajari</small></div><div><strong>'+state.lessonsDone+'</strong><small>Pelajaran selesai</small></div><div><strong>'+reviewItems.length+'</strong><small>Item review</small></div></div>'+(latest?'<section class="report-latest"><span class="level-tag">TES TERAKHIR · '+latest.language+'</span><h3>'+latest.percent+'% · '+latest.level+'</h3><p>'+latest.score+'/'+latest.total+' jawaban benar · '+new Date(latest.date).toLocaleDateString('id-ID')+'</p></section>':'<div class="catalog-empty"><strong>Belum ada hasil tes.</strong><p>Ikuti tes penempatan awal untuk mendapatkan rekomendasi belajar.</p></div>')+(state.experience==='kids'?'<div class="assessment-advice"><strong>Mode Kids · '+age.name+'</strong><p>'+age.focus+'</p></div>':'')+'<h3 class="report-heading">Riwayat tes</h3>'+(history.length?history.map(x=>'<div class="history-row"><div><strong>'+x.language+' · '+x.percent+'%</strong><small>'+new Date(x.date).toLocaleDateString('id-ID')+' · '+x.score+'/'+x.total+' benar</small></div><span>'+x.level+'</span></div>').join(''):'<p class="muted">Riwayat tes akan tampil setelah tes pertama.</p>')+'<button class="primary-button report-action" id="reportStart">Mulai tes penempatan</button>';
 body.querySelector('#reportStart').onclick=openPlacementAssessment;
}
function openContentLibrary(){
 const language=state.language,dict=currentData();
 const body=featureModal('Perpustakaan materi','<p class="muted">Pilih level CEFR dan topik untuk melihat materi yang tersedia pada bahasa '+dict.label+'.</p><div class="content-filters"><label>Level CEFR<select id="catalogLevel">'+CEFR_LEVELS.map(x=>'<option value="'+x.id+'">'+x.id+' · '+x.name+'</option>').join('')+'</select></label><label>Topik<select id="catalogTopic">'+TOPIC_LABELS.map(x=>'<option>'+x+'</option>').join('')+'</select></label></div><div id="catalogResults" class="catalog-results"></div>');
 const level=body.querySelector('#catalogLevel'),topic=body.querySelector('#catalogTopic'),results=body.querySelector('#catalogResults');
 function render(){
  const selected=CEFR_LEVELS.find(x=>x.id===level.value);
  if(level.value!=='A1'){
   results.innerHTML='<div class="catalog-empty"><strong>Level '+selected.id+' · '+selected.name+'</strong><p>'+selected.description+'. Struktur level ini sudah disiapkan, tetapi materi terkurasi belum dipublikasikan.</p><small>Konten akan ditambahkan setelah peninjauan bahasa dan tingkat kesulitan.</small></div>';return;
  }
  const words=dict.words.map((w,i)=>({word:w[0],meaning:w[1],example:w[2],translation:w[3],topic:['Sapaan','Belajar','Perasaan','Aktivitas','Belajar'][i%5]})).filter(x=>topic.value==='Semua topik'||x.topic===topic.value);
  results.innerHTML='<div class="catalog-summary"><strong>'+words.length+' kosakata contoh</strong><span>Level A1 · '+dict.label+'</span></div>'+words.map(x=>'<article class="catalog-item"><div><strong>'+x.word+'</strong><p>'+x.meaning+'</p><small>'+x.example+'</small></div><button class="outline-button" data-add-review="'+encodeURIComponent(x.word)+'">Ulangi nanti</button></article>').join('')+'<div class="catalog-empty compact-empty"><strong>Kalimat sehari-hari</strong><p>'+dict.phrases.length+' ungkapan contoh tersedia pada koleksi dasar.</p>'+dict.phrases.map(p=>'<div class="catalog-phrase"><b>'+p[0]+'</b><small>'+p[1]+'</small></div>').join('')+'</div>';
  results.querySelectorAll('[data-add-review]').forEach(button=>button.onclick=()=>{const word=decodeURIComponent(button.dataset.addReview),item=dict.words.find(x=>x[0]===word);addToReview(item[0],item[1]);button.textContent='Ditambahkan ✓';button.disabled=true;});
 }
 level.onchange=render;topic.onchange=render;render();
}
function openReviewQueue(){
 const due=reviewItems.filter(x=>x.dueAt<=Date.now());
 const body=featureModal('Pengulangan terjadwal','');
 if(!due.length){body.innerHTML='<div class="catalog-empty"><strong>Belum ada materi yang jatuh tempo.</strong><p>'+reviewItems.length+' item tersimpan untuk pengulangan. Materi yang ditambahkan hari ini akan muncul sesuai jadwal, mulai besok.</p><button class="primary-button" id="reviewBrowse">Jelajahi materi</button></div>';body.querySelector('#reviewBrowse').onclick=openContentLibrary;return;}
 let index=0;
 function render(){
  const item=due[index];
  if(!item){body.innerHTML='<div class="lesson-complete"><div class="complete-medal">✓</div><h3>Review selesai!</h3><p>Semua materi yang jatuh tempo hari ini sudah ditinjau.</p><button class="primary-button" id="reviewDone">Selesai</button></div>';body.querySelector('#reviewDone').onclick=()=>modalLayer.classList.remove('open');return;}
  body.innerHTML='<p class="muted">Item '+(index+1)+' dari '+due.length+' · '+item.language+'</p><div class="review-card"><h3>'+item.word+'</h3><p>'+item.meaning+'</p><button class="outline-button" id="revealMeaning">Tampilkan arti</button><p id="reviewMeaning" class="review-meaning" hidden>'+item.meaning+'</p></div><p class="muted">Seberapa mudah kamu mengingatnya?</p><div class="review-grades"><button class="outline-button" data-grade="hard">Sulit</button><button class="outline-button" data-grade="good">Baik</button><button class="primary-button" data-grade="easy">Mudah</button></div>';
  body.querySelector('#revealMeaning').onclick=()=>{body.querySelector('#reviewMeaning').hidden=false;};
  body.querySelectorAll('[data-grade]').forEach(button=>button.onclick=()=>{
   const grade=button.dataset.grade,live=reviewItems.find(x=>x.key===item.key);
   if(live){const days=grade==='hard'?1:grade==='good'?[1,3,7,14][Math.min(live.step,3)]:[3,7,14,30][Math.min(live.step,3)];live.dueAt=Date.now()+days*86400000;live.step=grade==='hard'?0:Math.min(3,live.step+1);live.repetitions=(live.repetitions||0)+1;store.set('reviewItems',reviewItems);}
   index++;render();
  });
 }
 render();
}
function openGrammarLab(){
 const examples={
 English:{title:'Pola kalimat dasar',rule:'Subject + Verb + Object',example:'I learn English.',translation:'Saya belajar bahasa Inggris.',note:'Subjek melakukan tindakan terhadap objek. Dalam kalimat sederhana bahasa Inggris, urutan ini umum digunakan.'},
 Japanese:{title:'Partikel は (wa)',rule:'Topik + は + informasi',example:'私は学生です。',translation:'Saya adalah pelajar.',note:'は menandai topik kalimat dan dibaca “wa” dalam fungsi partikel.'},
 Sunda:{title:'Conto kalimah basajan',rule:'Subjek + predikat',example:'Abdi diajar.',translation:'Saya belajar.',note:'Contoh sederhana untuk mengenali subjek dan predikat; variasi susunan dapat bergantung pada konteks.'},
 Indonesian:{title:'Subjek dan predikat',rule:'Subjek + Predikat',example:'Saya belajar.',translation:'Saya belajar.',note:'Subjek menyatakan pelaku atau pokok pembicaraan; predikat menjelaskan tindakan atau keadaan.'},
 French:{title:'Kalimat afirmatif sederhana',rule:'Sujet + Verbe + Complément',example:'J’apprends le français.',translation:'Saya belajar bahasa Prancis.',note:'Kalimat afirmatif sederhana umumnya menempatkan subjek sebelum kata kerja.'}
 };
 const item=examples[state.language]||examples.English;
 featureModal('Tata bahasa dasar','<p class="muted">Contoh pengantar · Level A1 · '+currentData().label+'</p><div class="grammar-card"><span class="level-tag">KONSEP</span><h3>'+item.title+'</h3><div class="grammar-rule">'+item.rule+'</div><p>'+item.note+'</p><div class="lesson-example"><span>CONTOH</span><p>'+item.example+'</p><small>'+item.translation+'</small></div></div><p class="path-note">Ini materi pengantar, bukan pengganti penjelasan tata bahasa lengkap dari pengajar atau editor bahasa.</p>');
}
function openSentenceBuilder(){
 const exercises={
 English:{parts:['English','learn','I'],answer:'I learn English.',translation:'Saya belajar bahasa Inggris.'},
 Sunda:{parts:['basa Sunda','diajar','Abdi'],answer:'Abdi diajar basa Sunda.',translation:'Saya belajar bahasa Sunda.'},
 Japanese:{parts:['日本語を','私は','学びます'],answer:'私は日本語を学びます。',translation:'Saya belajar bahasa Jepang.'},
 Indonesian:{parts:['bahasa','Saya','belajar'],answer:'Saya belajar bahasa.',translation:'Saya belajar bahasa.'},
 French:{parts:['le français.','J’apprends'],answer:'J’apprends le français.',translation:'Saya belajar bahasa Prancis.'}
 };
 const exercise=exercises[state.language]||exercises.English;
 let chosen=[];
 const body=featureModal('Susun kalimat','<p class="muted">Pilih potongan kata sesuai urutan yang tepat. Latihan contoh · '+currentData().label+'</p><div class="sentence-answer" id="sentenceAnswer">Pilih potongan kata di bawah ini…</div><div class="sentence-parts" id="sentenceParts">'+exercise.parts.map((part,i)=>'<button class="outline-button" data-part="'+i+'">'+part+'</button>').join('')+'</div><div class="lesson-actions"><button class="outline-button" id="sentenceReset">Ulangi</button><button class="primary-button" id="sentenceCheck">Periksa jawaban</button></div><p class="lesson-feedback" id="sentenceFeedback" aria-live="polite"></p>');
 const answer=body.querySelector('#sentenceAnswer'),parts=body.querySelector('#sentenceParts');
 function refresh(){answer.textContent=chosen.length?chosen.map(x=>x.part).join(' '):'Pilih potongan kata di bawah ini…';parts.querySelectorAll('[data-part]').forEach(b=>b.disabled=chosen.some(x=>x.id===Number(b.dataset.part)));}
 parts.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{chosen.push({id:Number(b.dataset.part),part:exercise.parts[Number(b.dataset.part)]});refresh()});
 body.querySelector('#sentenceReset').onclick=()=>{chosen=[];refresh();body.querySelector('#sentenceFeedback').textContent=''};
 body.querySelector('#sentenceCheck').onclick=()=>{const value=chosen.map(x=>x.part).join(state.language==='Japanese'?'':' ');body.querySelector('#sentenceFeedback').textContent=value===exercise.answer?'Tepat! '+exercise.translation:'Belum tepat. Coba susun kembali potongan katanya.';};
}

applyTheme(state.theme);setExperience(state.experience);renderWord();renderPhrase();updateProgress();
$('#dateGreeting').textContent=new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long'}).format(new Date()).toUpperCase();
$('#studyTime').innerHTML=Math.floor(state.studySeconds/60)+' <small>menit</small>';
const today=new Date().toISOString().slice(0,10),last=store.get('lastStudyDate','');let streak=store.get('streak',0);if(last!==today){streak=last&&((Date.now()-new Date(last).getTime())/86400000)<2?streak+1:1;store.set('streak',streak);store.set('lastStudyDate',today)}$('#streakCount').textContent=streak+' hari';
$('#themeQuick').onclick=()=>openModal('themeModal');$('#themeGrid').onclick=e=>{const b=e.target.closest('[data-theme]');if(b){applyTheme(b.dataset.theme);toast('Tema tampilan diterapkan dan tersimpan.')}};
$('#editGoal').onclick=()=>openModal('goalModal');$$('[data-goal]').forEach(b=>b.onclick=()=>{state.goal=Number(b.dataset.goal);store.set('goal',state.goal);updateProgress();closeModal('goalModal');toast('Target harian diperbarui.')});
$$('[data-close]').forEach(b=>b.onclick=()=>closeModal(b.dataset.close));$$('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal(m.id)}));
$('#markLearned').onclick=saveLearning;$('#speakWord').onclick=()=>speak(currentData().words[state.wordIndex%currentData().words.length][0]);$('#speakPhrase').onclick=()=>speak(currentData().phrases[state.phraseIndex%currentData().phrases.length][0]);
$('#nextPhrase').onclick=()=>{state.phraseIndex=(state.phraseIndex+1)%currentData().phrases.length;renderPhrase()};
$('#continueLearning').onclick=openCoursePath;$('#allLanguages').onclick=chooseLanguage;
$('[data-method]').forEach(b=>b.onclick=()=>({vocabulary:openLesson,listening:openListening,speaking:openSpeaking,quiz:openQuiz,library:openContentLibrary,review:openReviewQueue,grammar:openGrammarLab,sentence:openSentenceBuilder,assessment:openPlacementAssessment,report:openLearningReport}[b.dataset.method])());
$('#profileSwitch').onclick=()=>setExperience(state.experience==='kids'?'adult':'kids');$('#accountButton').onclick=openSettings;
$('#mobileMenu').onclick=()=>{const opened=$('#sidebar').classList.toggle('open');$('#mobileMenu').setAttribute('aria-expanded',String(opened));};
$$('.nav-link').forEach(a=>a.addEventListener('click',e=>{const href=a.getAttribute('href');if(href==='#settings'){e.preventDefault();openSettings()}else if(href==='#saved'){e.preventDefault();featureModal('Kosakata tersimpan','<p class="muted">Kata yang kamu tandai akan muncul di sini. Materi latihan tersimpan di perangkat ini.</p><button class="primary-button" id="savedPractice">Pelajari kata berikutnya →</button>');$('#savedPractice').onclick=openLesson}else{$$('.nav-link').forEach(x=>x.classList.remove('active'));a.classList.add('active')}$('#sidebar').classList.remove('open');$('#mobileMenu').setAttribute('aria-expanded','false')}));
$$('.streak-pill').forEach(b=>b.onclick=()=>toast('Kamu sudah belajar '+streak+' hari beruntun. Pertahankan kebiasaan baikmu!'));
setInterval(()=>{state.studySeconds++;if(state.studySeconds%60===0){store.set('studySeconds',state.studySeconds);$('#studyTime').innerHTML=Math.floor(state.studySeconds/60)+' <small>menit</small>'}},1000);
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
