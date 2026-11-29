(() => {
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const shuffle = a => [...a].sort(() => Math.random() - .5);
const dayStr = d => d.toISOString().slice(0, 10);
const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[?!.,]/g, '');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

let S = {};
try { S = JSON.parse(localStorage.getItem('kg') || '{}'); } catch (e) { S = {}; }
S.xp = S.xp || 0; S.streak = S.streak || 0; S.last = S.last || ''; S.done = S.done || {};
const save = () => { try { localStorage.setItem('kg', JSON.stringify(S)); } catch (e) {} };

const POOL = UNITS.flatMap(u => u.lessons.flatMap(l => l.words || []));
let L = null;

function bumpStreak() {
  const t = dayStr(new Date());
  if (S.last === t) return;
  const y = dayStr(new Date(Date.now() - 864e5));
  S.streak = S.last === y ? S.streak + 1 : 1;
  S.last = t;
}

function stats() {
  $('#streak').textContent = '🔥 ' + S.streak;
  $('#xp').textContent = '⭐ ' + S.xp + ' XP';
}

function home() {
  stats();
  let prevDone = true, h = '';
  UNITS.forEach((u, ui) => {
    h += `<div class="unit"><h2>${u.title}</h2><div class="lessons">`;
    u.lessons.forEach((l, li) => {
      const d = S.done[ui + '-' + li];
      h += `<button class="lesson ${d ? 'done' : ''}" ${prevDone ? '' : 'disabled'} data-u="${ui}" data-l="${li}">${d ? '✅ ' : ''}${l.name}</button>`;
      prevDone = !!d;
    });
    h += `</div></div>`;
  });
  h += `<button class="link reset" id="reset">Сбросить прогресс</button>`;
  $('#app').innerHTML = h;
  $$('.lesson').forEach(b => b.onclick = () => startLesson(+b.dataset.u, +b.dataset.l));
  $('#reset').onclick = () => { if (confirm('Сбросить весь прогресс?')) { try { localStorage.removeItem('kg'); } catch (e) {} location.reload(); } };
}

function distract(correct, idx) {
  const others = shuffle([...new Set(POOL.map(p => p[idx]))].filter(x => x !== correct)).slice(0, 3);
  return shuffle([correct, ...others]);
}

function makeExercises(l) {
  const ex = [];
  (l.words || []).forEach(([kg, ru]) => {
    ex.push({ t: 'choice', q: `Что значит «${kg}»?`, a: ru, o: distract(ru, 1) });
    ex.push({ t: 'choice', q: `Как по-кыргызски «${ru}»?`, a: kg, o: distract(kg, 0) });
    ex.push({ t: 'type', q: `Напишите по-кыргызски: «${ru}»`, a: kg });
  });
  (l.sentences || []).forEach(([kg, ru]) => {
    ex.push({ t: 'build', q: `Переведите: «${ru}»`, a: kg, words: shuffle(kg.split(' ')) });
    ex.push({ t: 'build', q: `Переведите: «${ru}»`, a: kg, words: shuffle(kg.split(' ')) });
  });
  (l.forms || []).forEach(([s, p]) => ex.push({ t: 'type', q: `Множественное число от «${s}»`, a: p }));
  return shuffle(ex).slice(0, 12);
}

function startLesson(ui, li) {
  const queue = makeExercises(UNITS[ui].lessons[li]);
  L = { id: ui + '-' + li, queue, total: queue.length, hearts: 5, correct: 0, mistakes: 0 };
  nextExercise();
}

function topBar() {
  const pct = Math.round(L.correct / L.total * 100);
  return `<div class="topbar"><button class="link" id="quit">✕</button><div class="bar"><div id="barfill" style="width:${pct}%"></div></div><b id="hearts">❤️ ${L.hearts}</b></div>`;
}

const KB_ROWS = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю', 'үөң'];
function kbHtml() {
  return KB_ROWS.map(r => '<div class="kbrow">' + [...r].map(c => `<button data-c="${c}">${c}</button>`).join('') + '</div>').join('')
    + '<div class="kbrow"><button data-c="SP" style="flex:1">пробел</button><button data-c="BS">⌫</button></div>';
}

function nextExercise() {
  if (L.hearts <= 0) return fail();
  if (!L.queue.length) return win();
  const e = L.queue[0];
  let h = topBar() + `<div class="q">${e.q}</div>`;
  if (e.t === 'choice') {
    h += e.o.map(o => `<button class="opt" data-v="${esc(o)}">${o}</button>`).join('');
  } else if (e.t === 'type') {
    h += `<input class="txt" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false">
          <div class="kb">${kbHtml()}</div>`;
  } else {
    h += `<div class="slot" id="slot"></div><div class="bank" id="bank"></div>`;
  }
  h += `<div id="fb"></div><button class="btn" id="go" ${e.t === 'type' ? '' : 'disabled'}>Проверить</button>`;
  $('#app').innerHTML = h;
  $('#quit').onclick = () => { if (confirm('Выйти из урока?')) home(); };
  bind(e);
}

function bind(e) {
  let value = '', answered = false;
  const go = $('#go');

  const check = () => {
    if (answered) return;
    answered = true;
    const ok = norm(value) === norm(e.a);
    const fb = $('#fb');
    fb.className = 'fb ' + (ok ? 'ok' : 'bad');
    fb.textContent = ok ? '✅ Правильно!' : '❌ Правильный ответ: ' + e.a;
    if (ok) { L.queue.shift(); L.correct++; }
    else { L.hearts--; L.mistakes++; L.queue.push(L.queue.shift()); }
    $('#hearts').textContent = '❤️ ' + L.hearts;
    $('#barfill').style.width = Math.round(L.correct / L.total * 100) + '%';
    $$('.opt,.chip,.kb button').forEach(b => b.disabled = true);
    const inp = $('#inp'); if (inp) inp.disabled = true;
    if (e.t === 'choice') $$('.opt').forEach(b => {
      if (b.dataset.v === e.a) b.classList.add('ok');
      else if (b.classList.contains('sel')) b.classList.add('bad');
    });
    go.textContent = 'Дальше';
    go.disabled = false;
    go.onclick = nextExercise;
  };
  go.onclick = check;

  if (e.t === 'choice') {
    $$('.opt').forEach(b => b.onclick = () => {
      $$('.opt').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel'); value = b.dataset.v; go.disabled = false;
    });
  } else if (e.t === 'type') {
    const inp = $('#inp'); inp.focus();
    inp.oninput = () => { value = inp.value; };
    inp.onkeydown = ev => { if (ev.key === 'Enter') check(); };
    $$('.kb button').forEach(b => b.onclick = () => { const c = b.dataset.c; if (c === 'BS') inp.value = inp.value.slice(0, -1); else if (c === 'SP') inp.value += ' '; else inp.value += c; value = inp.value; inp.focus(); });
  } else {
    const chosen = [];
    const draw = () => {
      $('#slot').innerHTML = chosen.map((wi, i) => `<button class="chip" data-i="${i}">${e.words[wi]}</button>`).join('');
      $('#bank').innerHTML = e.words.map((w, wi) => chosen.includes(wi) ? '' : `<button class="chip" data-w="${wi}">${w}</button>`).join('');
      $$('#slot .chip').forEach(c => c.onclick = () => { chosen.splice(+c.dataset.i, 1); draw(); });
      $$('#bank .chip').forEach(c => c.onclick = () => { chosen.push(+c.dataset.w); draw(); });
      value = chosen.map(wi => e.words[wi]).join(' ');
      go.disabled = chosen.length === 0;
    };
    draw();
  }
}

function win() {
  const gain = Math.max(5, 10 - L.mistakes);
  S.xp += gain; S.done[L.id] = true; bumpStreak(); save();
  $('#app').innerHTML = `<div class="center"><div class="big">🎉</div><h2>Урок пройден!</h2><p>+${gain} XP · ошибок: ${L.mistakes}</p><button class="btn" id="home">Продолжить</button></div>`;
  $('#home').onclick = home;
  stats();
}

function fail() {
  $('#app').innerHTML = `<div class="center"><div class="big">💔</div><h2>Жизни закончились</h2><p>Попробуйте ещё раз!</p><button class="btn" id="home">На главную</button></div>`;
  $('#home').onclick = home;
}

home();
})();
