(() => {
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const dayStr = d => d.toISOString().slice(0, 10);
const norm = s => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[?!.,]/g, '');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const PRAISE = ['✅ Правильно!', '🎉 Отлично!', '👍 Супер!', '🔥 Так держать!', '💪 Молодец!'];
const OFFSETS = [0, 38, 58, 38, 0, -38, -58, -38];
const SUF = ['лар', 'лер', 'лор', 'лөр', 'тар', 'тер', 'тор', 'төр'];
const KB_ROWS = ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбю', 'үөң'];

// Маскот Илбирс (снежный барс в калпаке). mood: happy | cheer | sad
const mascot = (mood = 'happy', size = 96) => {
  const ink = '#2b3340';
  const eyes = mood === 'cheer'
    ? `<path d="M33 64q8-11 16 0M71 64q8-11 16 0" stroke="${ink}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="42" cy="64" rx="6" ry="8" fill="${ink}"/><ellipse cx="78" cy="64" rx="6" ry="8" fill="${ink}"/><circle cx="44" cy="61" r="2.5" fill="#fff"/><circle cx="80" cy="61" r="2.5" fill="#fff"/>`;
  const extra = mood === 'sad'
    ? `<path d="M32 50l16 6M88 50l-16 6" stroke="#5b6778" stroke-width="3.5" stroke-linecap="round"/><path d="M42 74q-4 9 0 13q4-4 0-13z" fill="#7cc4ff"/>` : '';
  const mouth = mood === 'cheer'
    ? `<path d="M47 86q13 20 26 0z" fill="#c2415d"/>`
    : mood === 'sad'
      ? `<path d="M50 96q10-9 20 0" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
      : `<path d="M48 88q12 11 24 0" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <circle cx="26" cy="40" r="16" fill="#cfd8e3" stroke="#9aa7b8" stroke-width="3"/><circle cx="26" cy="40" r="7" fill="#f4a6b8"/>
  <circle cx="94" cy="40" r="16" fill="#cfd8e3" stroke="#9aa7b8" stroke-width="3"/><circle cx="94" cy="40" r="7" fill="#f4a6b8"/>
  <ellipse cx="60" cy="70" rx="44" ry="40" fill="#eef2f7" stroke="#9aa7b8" stroke-width="3"/>
  <circle cx="26" cy="72" r="3.2" fill="#6b778a"/><circle cx="20" cy="84" r="2.6" fill="#6b778a"/><circle cx="34" cy="86" r="2.2" fill="#6b778a"/>
  <circle cx="94" cy="72" r="3.2" fill="#6b778a"/><circle cx="100" cy="84" r="2.6" fill="#6b778a"/><circle cx="86" cy="86" r="2.2" fill="#6b778a"/>
  <circle cx="30" cy="78" r="6" fill="#ffb3c6" opacity=".55"/><circle cx="90" cy="78" r="6" fill="#ffb3c6" opacity=".55"/>
  <path d="M36 38Q60 -2 84 38Z" fill="#fff" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M34 40Q60 28 86 40L84 49Q60 38 36 49Z" fill="${ink}"/>
  ${eyes}${extra}
  <path d="M54 76h12l-6 7z" fill="#f08ca4"/>
  ${mouth}
</svg>`;
};

let S = {};
try { S = JSON.parse(localStorage.getItem('kg') || '{}'); } catch (e) { S = {}; }
S.xp = S.xp || 0; S.streak = S.streak || 0; S.last = S.last || ''; S.done = S.done || {};
const save = () => { try { localStorage.setItem('kg', JSON.stringify(S)); } catch (e) {} };

const POOL = UNITS.flatMap(u => u.lessons.flatMap(l => l.words || []));
const SENT = UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences || []));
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
  $('#xp').textContent = '⭐ ' + S.xp;
  $('#logo').innerHTML = mascot('happy', 38);
}

function greeting(doneN, total) {
  if (doneN >= total) return 'Ты прошёл всё! Ты настоящий манасчи! 🏆';
  if (doneN === 0) return 'Салам! Я Илбирс. Давай вместе выучим кыргызский!';
  if (S.streak >= 3) return `🔥 Серия ${S.streak} дн.! Так держать, продолжаем!`;
  if (S.last === dayStr(new Date())) return 'Сегодня ты уже молодец! Ещё один урок?';
  return 'Рад тебя видеть! Следующий урок уже ждёт.';
}

function home() {
  stats();
  window.scrollTo(0, 0);
  const total = UNITS.reduce((n, u) => n + u.lessons.length, 0);
  const doneN = Object.keys(S.done).length;
  let prev = true;
  let h = `<div class="hero"><div class="mrow"><div class="mm">${mascot('happy', 84)}</div><div class="bubble">${greeting(doneN, total)}</div></div><b>Пройдено уроков: ${doneN} из ${total}</b><div class="bar"><div style="width:${Math.min(100, doneN / total * 100)}%"></div></div></div>`;
  UNITS.forEach((u, ui) => {
    h += `<section class="unit" style="--c:${u.color};--cd:${u.dark}"><div class="banner"><div><small>Юнит ${ui + 1}</small><h2>${u.title}</h2></div><span class="uicon">${u.icon}</span></div><div class="path">`;
    u.lessons.forEach((l, li) => {
      const d = !!S.done[ui + '-' + li];
      const open = prev, current = open && !d;
      h += `<div class="node-wrap" style="transform:translateX(${OFFSETS[li % OFFSETS.length]}px)">${current ? '<div class="start">НАЧАТЬ</div>' : ''}${current ? `<div class="guide">${mascot('happy', 64)}</div>` : ''}<button class="node ${current ? 'current' : ''}" ${open ? '' : 'disabled'} data-u="${ui}" data-l="${li}">${d ? '✓' : open ? '★' : '🔒'}</button><span class="nlabel">${l.name}</span></div>`;
      prev = d;
    });
    h += `</div></section>`;
  });
  h += `<button class="link reset" id="reset">Сбросить прогресс</button>`;
  $('#app').innerHTML = h;
  $$('.node').forEach(b => b.onclick = () => startLesson(+b.dataset.u, +b.dataset.l));
  $('#reset').onclick = () => { if (confirm('Сбросить весь прогресс?')) { try { localStorage.removeItem('kg'); } catch (e) {} location.reload(); } };
  const cur = $('.node.current');
  if (cur) cur.scrollIntoView({ block: 'center' });
}

function distract(correct, idx, unitPool) {
  const uniq = pool => [...new Set(pool.map(p => p[idx]))].filter(x => x !== correct);
  const loc = shuffle(uniq(unitPool));
  const glob = shuffle(uniq(POOL).filter(x => !loc.includes(x)));
  return shuffle([correct, ...[...loc, ...glob].slice(0, 3)]);
}

function makeExercises(l, ui) {
  const unitPool = UNITS[ui].lessons.flatMap(x => x.words || []);
  const ex = [];
  (l.words || []).forEach(([kg, ru]) => {
    ex.push({ t: 'choice', q: `Что значит «${kg}»?`, a: ru, o: distract(ru, 1, unitPool) });
    ex.push({ t: 'choice', q: `Как по-кыргызски «${ru}»?`, a: kg, o: distract(kg, 0, unitPool) });
    ex.push({ t: 'type', q: `Напишите по-кыргызски: «${ru}»`, a: kg });
  });
  (l.sentences || []).forEach(([kg, ru]) => {
    ex.push({ t: 'build', q: `Переведите: «${ru}»`, a: kg, words: shuffle(kg.split(' ')) });
    const others = shuffle(SENT.map(s => s[1]).filter(x => x !== ru)).slice(0, 3);
    ex.push({ t: 'choice', q: `Что значит «${kg}»?`, a: ru, o: shuffle([ru, ...others]) });
  });
  (l.forms || []).forEach(([s, p]) => {
    const wrong = shuffle(SUF.map(x => s + x).filter(x => x !== p)).slice(0, 3);
    ex.push({ t: 'choice', q: `Выберите множественное число: «${s}»`, a: p, o: shuffle([p, ...wrong]) });
    ex.push({ t: 'type', q: `Напишите множественное число: «${s}»`, a: p });
  });
  let list = shuffle(ex);
  const w = l.words || [];
  if (w.length >= 4) {
    list = list.slice(0, 11);
    list.splice(Math.floor(Math.random() * (list.length + 1)), 0, { t: 'match', q: 'Найдите пары', pairs: shuffle(w).slice(0, 4) });
  } else {
    list = list.slice(0, 12);
  }
  return list;
}

function startLesson(ui, li) {
  const queue = makeExercises(UNITS[ui].lessons[li], ui);
  L = { id: ui + '-' + li, queue, total: queue.length, hearts: 5, correct: 0, mistakes: 0 };
  window.scrollTo(0, 0);
  nextExercise();
}

function topBar() {
  const pct = Math.round(L.correct / L.total * 100);
  return `<div class="topbar"><button class="link" id="quit">✕</button><div class="bar"><div id="barfill" style="width:${pct}%"></div></div><b id="hearts">❤️ ${L.hearts}</b></div>`;
}

function kbHtml() {
  return KB_ROWS.map(r => '<div class="kbrow">' + [...r].map(c => `<button data-c="${c}">${c}</button>`).join('') + '</div>').join('')
    + '<div class="kbrow"><button data-c="SP">пробел</button><button data-c="BS">⌫</button></div>';
}

function nextExercise() {
  if (L.hearts <= 0) return fail();
  if (!L.queue.length) return win();
  const e = L.queue[0];
  let h = `<div class="screen">${topBar()}<div class="exwrap"><div class="qrow"><div class="mm">${mascot('happy', 70)}</div><div class="bubble">${e.q}</div></div>`;
  if (e.t === 'choice') {
    h += e.o.map(o => `<button class="opt" data-v="${esc(o)}">${o}</button>`).join('');
  } else if (e.t === 'type') {
    h += `<input class="txt" id="inp" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="kb">${kbHtml()}</div>`;
  } else if (e.t === 'build') {
    h += `<div class="slot" id="slot"></div><div class="bank" id="bank"></div>`;
  } else {
    const right = shuffle(e.pairs.map(p => p[1]));
    h += `<div class="match"><div class="col">${e.pairs.map(p => `<button class="mbtn" data-k="${esc(p[0])}">${p[0]}</button>`).join('')}</div><div class="col">${right.map(r => `<button class="mbtn" data-r="${esc(r)}">${r}</button>`).join('')}</div></div>`;
  }
  h += `</div></div><div class="sheet" id="sheet"><div class="sheet-in"><div class="msg" id="msg"></div><button class="btn" id="go" ${e.t === 'type' ? '' : 'disabled'}>Проверить</button></div></div>`;
  $('#app').innerHTML = h;
  $('#quit').onclick = () => { if (confirm('Выйти из урока?')) home(); };
  bind(e);
}

function bind(e) {
  let value = '', answered = false;
  const go = $('#go'), sheet = $('#sheet'), msg = $('#msg');
  const upd = () => { $('#hearts').textContent = '❤️ ' + L.hearts; $('#barfill').style.width = Math.round(L.correct / L.total * 100) + '%'; };
  const lock = () => { $$('.opt,.chip,.kb button').forEach(b => b.disabled = true); const i = $('#inp'); if (i) i.disabled = true; };
  const finish = (ok, text) => {
    sheet.classList.add(ok ? 'ok' : 'bad');
    msg.innerHTML = `<span class="mm">${mascot(ok ? 'cheer' : 'sad', 46)}</span><span>${esc(text)}</span>`;
    go.textContent = 'Дальше'; go.disabled = false; go.onclick = nextExercise;
  };

  const check = () => {
    if (answered) return;
    answered = true;
    const ok = norm(value) === norm(e.a);
    if (ok) { L.queue.shift(); L.correct++; }
    else { L.hearts--; L.mistakes++; L.queue.push(L.queue.shift()); }
    upd(); lock();
    if (e.t === 'choice') $$('.opt').forEach(b => {
      if (b.dataset.v === e.a) b.classList.add('ok');
      else if (b.classList.contains('sel')) b.classList.add('bad');
    });
    const inp = $('#inp'); if (inp) inp.classList.add(ok ? 'ok' : 'bad');
    finish(ok, ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : '❌ Правильно: ' + e.a);
  };
  go.onclick = check;

  if (e.t === 'choice') {
    $$('.opt').forEach(b => b.onclick = () => {
      $$('.opt').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel'); b.blur(); value = b.dataset.v; go.disabled = false;
    });
  } else if (e.t === 'type') {
    const inp = $('#inp'); inp.focus();
    inp.oninput = () => { value = inp.value; };
    $$('.kb button').forEach(b => b.onclick = () => {
      const c = b.dataset.c;
      if (c === 'BS') inp.value = inp.value.slice(0, -1);
      else if (c === 'SP') inp.value += ' ';
      else inp.value += c;
      value = inp.value; b.blur(); inp.focus();
    });
  } else if (e.t === 'build') {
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
  } else {
    let sel = null, matched = 0;
    $$('.mbtn[data-k]').forEach(b => b.onclick = () => {
      if (answered || b.classList.contains('ok')) return;
      $$('.mbtn[data-k]').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel'); b.blur(); sel = b;
    });
    $$('.mbtn[data-r]').forEach(b => b.onclick = () => {
      if (answered || !sel || b.classList.contains('ok')) return;
      b.blur();
      const right = e.pairs.find(p => p[0] === sel.dataset.k)[1];
      if (right === b.dataset.r) {
        sel.classList.remove('sel'); sel.classList.add('ok'); b.classList.add('ok');
        sel = null; matched++;
        if (matched === e.pairs.length) {
          answered = true; L.queue.shift(); L.correct++; upd();
          finish(true, PRAISE[Math.floor(Math.random() * PRAISE.length)]);
        }
      } else {
        const s = sel; sel = null; s.classList.remove('sel');
        s.classList.add('bad'); b.classList.add('bad');
        setTimeout(() => { s.classList.remove('bad'); b.classList.remove('bad'); }, 400);
        L.hearts--; L.mistakes++; upd();
        if (L.hearts <= 0) { answered = true; setTimeout(fail, 700); }
      }
    });
  }
}

function win() {
  const gain = Math.max(5, 10 - L.mistakes);
  const acc = Math.round(L.total / (L.total + L.mistakes) * 100);
  S.xp += gain; S.done[L.id] = true; bumpStreak(); save(); stats();
  $('#app').innerHTML = `<div class="center"><div class="big">${mascot('cheer', 150)}</div><h2>Урок пройден!</h2><div class="cards"><div><small>Опыт</small>+${gain} XP</div><div><small>Точность</small>${acc}%</div><div><small>Серия</small>🔥 ${S.streak}</div></div><button class="btn" id="home">Продолжить</button></div>`;
  $('#home').onclick = home;
}

function fail() {
  $('#app').innerHTML = `<div class="center"><div class="big">${mascot('sad', 150)}</div><h2>Жизни закончились</h2><p>Не страшно, Илбирс в тебя верит. Попробуй ещё раз!</p><button class="btn" id="home">На главную</button></div>`;
  $('#home').onclick = home;
}

document.addEventListener('keydown', ev => {
  if (ev.key !== 'Enter') return;
  const a = document.activeElement;
  if (a && a.tagName === 'BUTTON') return;
  const b = $('#go') || $('#home');
  if (b && !b.disabled) b.click();
});

home();
})();
