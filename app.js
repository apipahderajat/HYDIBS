const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const storage = {
  get(key, fallback) { try { const value = localStorage.getItem('hydibs_' + key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('hydibs_' + key, JSON.stringify(value)); } catch {} }
};
const state = {
  theme: storage.get('theme', 'modern'),
  goal: storage.get('goal', 20),
  learned: storage.get('learned', 0),
  total: storage.get('total', 0),
  experience: storage.get('experience', 'adult'),
  phrase: 0
};
const phrases = [
  ['Could you help me, please?', 'Bisakah kamu membantu saya?'],
  ['I am learning something new.', 'Saya sedang mempelajari sesuatu yang baru.'],
  ['Would you mind speaking slowly?', 'Bisakah kamu berbicara lebih pelan?'],
  ['It is nice to meet you.', 'Senang bertemu denganmu.']
];
function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2400);
}
function applyTheme(theme) {
  state.theme = theme; document.body.dataset.theme = theme; storage.set('theme', theme);
  $$('.theme-option').forEach(button => button.classList.toggle('selected', button.dataset.theme === theme));
}
function updateGoal() {
  $('#goalDone').textContent = state.learned;
  $('#goalTotal').textContent = state.goal;
  $('#goalProgress').style.width = Math.min(100, state.learned / state.goal * 100) + '%';
  $('#totalLearned').textContent = state.total;
}
function openModal(id) { const modal = $('#' + id); modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); }
function closeModal(id) { const modal = $('#' + id); modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); }
function speak(text) {
  if (!('speechSynthesis' in window)) return toast('Fitur suara belum tersedia di browser ini.');
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'en-US'; utterance.rate = .85;
  window.speechSynthesis.speak(utterance);
}
applyTheme(state.theme); updateGoal();
$('#studyTime').innerHTML = '0 <small>menit</small>';
$('#dateGreeting').textContent = new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long'}).format(new Date()).toUpperCase();
$('#themeQuick').addEventListener('click', () => openModal('themeModal'));
$('#themeGrid').addEventListener('click', event => {
  const button = event.target.closest('[data-theme]'); if (!button) return;
  applyTheme(button.dataset.theme); toast('Tema tampilan berhasil diterapkan.');
});
$('#editGoal').addEventListener('click', () => openModal('goalModal'));
$$('[data-goal]').forEach(button => button.addEventListener('click', () => {
  state.goal = Number(button.dataset.goal); storage.set('goal', state.goal); updateGoal(); closeModal('goalModal'); toast('Target harian diperbarui.');
}));
$$('[data-close]').forEach(button => button.addEventListener('click', () => closeModal(button.dataset.close)));
$$('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(backdrop.id); }));
$('#markLearned').addEventListener('click', () => {
  if (state.learned >= state.goal) return toast('Target harianmu sudah tercapai. Hebat!');
  state.learned++; state.total++; storage.set('learned',state.learned); storage.set('total',state.total); updateGoal();
  toast(state.learned >= state.goal ? 'Target harian tercapai! Luar biasa.' : 'Kata berhasil ditambahkan ke progres.');
});
$('#speakWord').addEventListener('click', () => speak($('#dailyWord').textContent));
$('#speakPhrase').addEventListener('click', () => speak($('#phraseText').textContent));
$('#nextPhrase').addEventListener('click', () => {
  state.phrase = (state.phrase + 1) % phrases.length;
  $('#phraseText').textContent = phrases[state.phrase][0]; $('#phraseTranslation').textContent = phrases[state.phrase][1];
});
$('#continueLearning').addEventListener('click', () => toast('Ruang belajar akan segera dibuka pada tahap pengembangan berikutnya.'));
$('#allLanguages').addEventListener('click', () => toast('Katalog bahasa sedang disiapkan.'));
$$('[data-method]').forEach(button => button.addEventListener('click', () => {
  const names = {vocabulary:'Kosakata',listening:'Mendengarkan',speaking:'Berbicara',quiz:'Kuis & permainan'};
  toast('Mode ' + names[button.dataset.method] + ' dipilih. Modul akan segera tersedia.');
}));
function setExperience(value) {
  state.experience = value; storage.set('experience',value);
  const kids = value === 'kids';
  $('#profileName').textContent = kids ? 'Kids Learner' : 'Adult Learner';
  $('#profileType').textContent = kids ? 'Fun learning space' : 'Personal learning';
  $('#profileAvatar').textContent = kids ? 'K' : 'A'; $('#accountButton').textContent = kids ? 'K' : 'A';
  if (kids && state.theme === 'modern') applyTheme('playful');
  toast(kids ? 'Pengalaman Kids dipilih.' : 'Pengalaman Adult dipilih.');
}
$('#profileSwitch').addEventListener('click', () => setExperience(state.experience === 'kids' ? 'adult' : 'kids'));
$('#accountButton').addEventListener('click', () => setExperience(state.experience === 'kids' ? 'adult' : 'kids'));
setExperience(state.experience);
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$$('.nav-link').forEach(link => link.addEventListener('click', () => {
  $$('.nav-link').forEach(item => item.classList.remove('active')); link.classList.add('active'); $('#sidebar').classList.remove('open');
}));
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
