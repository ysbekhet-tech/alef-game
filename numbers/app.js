/* ============================================================
   لعبة الأرقام والجمع — للأطفال
   الأرقام ١–٢٠ في ٥ مجموعات + جمع رقم أحادي مع رقم أحادي
   كل التمرينات بصرية — مفيش أي صوت أو نطق
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const NAMES = [
    '', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة',
    'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر',
    'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر', 'عشرون'
  ];
  const EMOJIS = ['🍎', '⭐', '🎈', '🐟', '🍓', '🐣', '🌸', '🍋', '🐝', '🎁', '🥕', '🐳', '🍇', '🦋', '🌈', '🍪', '🐱', '🍉', '🚗', '🧁'];
  const GROUPS = [
    { id: 'g1', lo: 1,  hi: 5,  label: '١ – ٥',   sub: 'الأرقام الصغيرة', t: 0 },
    { id: 'g2', lo: 6,  hi: 10, label: '٦ – ١٠',  sub: 'من ستة لعشرة', t: 1 },
    { id: 'g3', lo: 11, hi: 15, label: '١١ – ١٥', sub: 'من أحد عشر لخمسة عشر', t: 2 },
    { id: 'g4', lo: 16, hi: 20, label: '١٦ – ٢٠', sub: 'من ستة عشر لعشرين', t: 3 },
    { id: 'g5', lo: 1,  hi: 20, label: '١ – ٢٠',  sub: 'التحدي الشامل', t: 4 }
  ];
  const ROUNDS = 3;
  const DONE_KEY = 'haruf-numbers-groups-done';

  const state = {
    mode: null, group: null, target: 1, stage: 0, round: 0, score: 0,
    locked: false, gen: 0, typed: ''
  };

  /* ---------- أدوات ---------- */
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = arr => arr.map(v => ({ v, k: Math.random() })).sort((a, b) => a.k - b.k).map(o => o.v);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const arDigits = s => s.replace(/\d/g, d => ar(Number(d)));
  const inGroup = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1700);
  }

  function addScore(n) {
    state.score += n;
    $('#score').textContent = ar(state.score);
  }

  function show(id) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function getDone() {
    try { return new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]')); }
    catch (_) { return new Set(); }
  }
  function markDone(id) {
    const done = getDone();
    done.add(id);
    try { localStorage.setItem(DONE_KEY, JSON.stringify([...done])); } catch (_) {}
  }

  /* ---------- هيكل الأسئلة ---------- */
  function answer(el, ok, msg) {
    if (ok) award(el, msg || 'أحسنت! 🎉');
    else wrong(el);
  }

  function wrong(el, msg = 'جرّب كمان 😊') {
    if (!el) return;
    el.classList.add('is-wrong');
    toast(msg);
    setTimeout(() => el.classList.remove('is-wrong'), 480);
  }

  function award(el, msg) {
    if (state.locked) return;
    const gen = state.gen;
    state.locked = true;
    addScore(1);
    if (el) el.classList.add('is-correct');
    toast(msg);
    sleep(880).then(() => {
      if (gen !== state.gen) return;
      state.locked = false;
      nextRound();
    });
  }

  function numeralOptions(target, from = 1, to = 20) {
    const pool = [];
    for (let i = from; i <= to; i++) if (i !== target) pool.push(i);
    return shuffle([target, ...pickN(pool, 3)]);
  }

  function groupNumeralOptions(target) {
    const g = state.group;
    return numeralOptions(target, g.lo, g.hi);
  }

  function objectsHTML(n, emoji, small = false) {
    return `<div class="object-cloud${n > 12 || small ? ' small' : ''}">${
      Array.from({ length: n }, () => `<span>${emoji}</span>`).join('')
    }</div>`;
  }

  function choiceGrid(values, onPick, extraClass = '') {
    const html = values.map(v =>
      `<button class="choice" type="button" data-v="${v}">${ar(v)}</button>`).join('');
    $('#stageArea').insertAdjacentHTML('beforeend', `<div class="choices ${extraClass}">${html}</div>`);
    $$('.choice', $('#stageArea')).forEach(btn =>
      btn.addEventListener('click', () => onPick(Number(btn.dataset.v), btn)));
  }

  function wordChoices(defs, onPick, extraClass = '') {
    const html = defs.map((d, i) =>
      `<button class="choice word" type="button" data-i="${i}">${d.html}</button>`).join('');
    $('#stageArea').insertAdjacentHTML('beforeend', `<div class="choices ${extraClass}">${html}</div>`);
    $$('.choice', $('#stageArea')).forEach(btn =>
      btn.addEventListener('click', () => onPick(defs[Number(btn.dataset.i)].value, btn)));
  }

  /* لوحة كتابة رقم — بتستخدم في الأرقام والجمع */
  function renderTypeQuestion(target, promptHTML) {
    state.typed = '';
    const need = String(target).length;
    $('#stageArea').innerHTML = promptHTML + `
      <div class="keypad-wrap">
        <div id="typedBox" class="typed-box empty">؟</div>
        <div class="keypad">
          ${Array.from({ length: 9 }, (_, i) => `<button class="key" type="button" data-d="${i + 1}">${ar(i + 1)}</button>`).join('')}
          <button class="key" type="button" data-d="0">٠</button>
          <button class="key action" type="button" data-a="back">⌫</button>
          <button class="key ok" type="button" data-a="ok">✓</button>
        </div>
      </div>`;
    const box = $('#typedBox');
    const refresh = () => {
      box.textContent = state.typed ? ar(Number(state.typed)) : '؟';
      box.classList.toggle('empty', !state.typed);
    };
    const check = btn => {
      if (state.typed.length < need) { toast('اكتب كل الأرقام الأول'); return; }
      if (Number(state.typed) === target) award(btn, `أحسنت! ${ar(target)} 🎉`);
      else { wrong(btn, 'جرّب كمان'); state.typed = ''; refresh(); }
    };
    $$('.key', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (btn.dataset.a === 'back') { state.typed = state.typed.slice(0, -1); refresh(); return; }
      if (btn.dataset.a === 'ok') { check(btn); return; }
      if (state.typed.length < need) {
        state.typed += btn.dataset.d;
        refresh();
        if (state.typed.length === need) check(btn);
      }
    }));
  }

  /* ===== مراحل الأرقام (داخل المجموعة) ===== */
  function pickNumeralRound() {
    const t = state.target;
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <span class="eyebrow">شكل الرقم</span>
        <div class="big-symbol">${NAMES[t]}</div>
        <h3>دوّر على شكل الرقم <b>${NAMES[t]}</b></h3>
      </div>`;
    choiceGrid(groupNumeralOptions(t), (v, btn) => answer(btn, v === t, `صح! ${ar(t)} هو ${NAMES[t]}`));
  }

  function countObjectsRound() {
    const t = state.target;
    const emoji = pick(EMOJIS);
    $('#stageArea').innerHTML = `
      <div class="q-card"><h3>عُدّ الصور واختار العدد</h3></div>
      ${objectsHTML(t, emoji)}`;
    choiceGrid(groupNumeralOptions(t), (v, btn) => answer(btn, v === t, `أحسنت! عندك ${ar(t)} ${emoji}`));
  }

  function typeNumberRound() {
    const t = state.target;
    const emoji = pick(EMOJIS);
    renderTypeQuestion(t, `
      <div class="q-card">
        <h3>اكتب الرقم <b>${NAMES[t]}</b></h3>
        ${objectsHTML(t, emoji)}
      </div>`);
  }

  function findNumberRound() {
    const t = state.target;
    const size = Math.min(9, state.group.hi - state.group.lo + 1);
    const nums = new Set([t]);
    while (nums.size < size) nums.add(rand(state.group.lo, state.group.hi));
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <div class="big-symbol teal">${ar(t)}</div>
        <h3>اضغط على الرقم <b>${ar(t)}</b> بين الأرقام</h3>
      </div>`;
    choiceGrid(shuffle([...nums]), (v, btn) => answer(btn, v === t, `شاطر! لقيت ${ar(t)}`));
    $('.choices').classList.add('three');
  }

  function beforeAfterRound() {
    const t = state.target;
    let after = Math.random() < .5;
    if (after && t === 20) after = false;
    if (!after && t === 1) after = true;
    const ans = after ? t + 1 : t - 1;
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <h3>إيه اللي ${after ? 'بعد' : 'قبل'} <b>${ar(t)}</b>؟</h3>
        <div class="numline">
          <span class="${after ? '' : 'mark'}">؟</span>
          <span class="start">${ar(t)}</span>
          <span class="${after ? 'mark' : ''}">؟</span>
        </div>
      </div>`;
    choiceGrid(numeralOptions(ans, 1, 20), (v, btn) => answer(btn, v === ans, `صح! ${ar(ans)} ${after ? 'بعد' : 'قبل'} ${ar(t)}`));
  }

  function compareRound() {
    const t = state.target;
    const g = state.group;
    let other = rand(g.lo, g.hi);
    while (other === t) other = rand(g.lo, g.hi);
    const defs = [
      { value: 'big', html: `<span class="sym">&gt;</span><small>أكبر من</small>` },
      { value: 'small', html: `<span class="sym">&lt;</span><small>أصغر من</small>` },
      { value: 'eq', html: `<span class="sym">=</span><small>نفس العدد</small>` }
    ];
    const right = t > other ? 'big' : 'small';
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <h3>قارن بين الرقمين</h3>
        <div class="prompt-line"><span>${ar(t)}</span><span class="ops">و</span><span>${ar(other)}</span></div>
      </div>`;
    wordChoices(defs, (v, btn) => answer(btn, v === right, v === 'big'
      ? `صح! ${ar(t)} أكبر من ${ar(other)}` : `صح! ${ar(t)} أصغر من ${ar(other)}`), 'three');
  }

  /* تمرين جديد: ترتيب الأرقام بالضغط بالتسلسل */
  function orderRound() {
    const g = state.group;
    const size = Math.min(4, g.hi - g.lo + 1);
    const nums = pickN(inGroup(g.lo, g.hi), size);
    const asc = Math.random() < .5;
    const wanted = [...nums].sort((a, b) => asc ? a - b : b - a);
    const gen = state.gen;
    let step = 0;
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <span class="eyebrow">ترتيب</span>
        <h3>رتّب الأرقام ${asc ? 'من الأصغر للأكبر' : 'من الأكبر للأصغر'}</h3>
        <p class="order-note">اضغط على الأزرار بالترتيب، واحد بعد واحد</p>
      </div>
      <div class="choices order-choices">${shuffle(nums).map(v =>
        `<button class="choice" type="button" data-v="${v}">${ar(v)}</button>`).join('')}</div>`;
    $$('.order-choices .choice').forEach(btn => btn.addEventListener('click', () => {
      if (state.locked || gen !== state.gen) return;
      const v = Number(btn.dataset.v);
      if (v === wanted[step]) {
        btn.classList.add('is-correct');
        step++;
        if (step === wanted.length) award(null, 'ممتاز! رتّبتهم صح 🎉');
      } else {
        btn.classList.add('is-wrong');
        toast('ده مش الترتيب الصح، جرّب كمان 😊');
        setTimeout(() => btn.classList.remove('is-wrong'), 450);
      }
    }));
  }

  /* تمرين جديد: العدّ بالقفزات */
  function skipRound() {
    const g = state.group;
    const top = Math.min(g.hi, 20);
    const steps = [5, 2, 1].filter(s => top - 3 * s >= g.lo);
    const step = steps.length ? pick(steps) : 1;
    const start = rand(g.lo, Math.max(g.lo, top - 3 * step));
    const shown = [start, start + step, start + 2 * step];
    const ans = start + 3 * step;
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <span class="eyebrow">عدّ بالقفزات</span>
        <h3>العدد الجاي في السلسلة؟</h3>
        <div class="prompt-line">${shown.map(v => `<span>${ar(v)}</span>`).join('<span class="ops">،</span>')}<span class="ops">،</span>؟</div>
      </div>`;
    choiceGrid(numeralOptions(ans, 1, 20), (v, btn) =>
      answer(btn, v === ans, `أحسنت! قفزت ${ar(step)} خطوات وطلعت ${ar(ans)}`));
  }

  function composeRound() {
    const t = state.target;
    let a, b;
    if (t <= 9) { a = t === 1 ? 1 : rand(1, t - 1); b = t - a; }
    else { a = 10; b = t - 10; }
    const emoji = pick(EMOJIS);
    const opts = new Set([`${a}+${b}=${t}`]);
    while (opts.size < 4) {
      const x = rand(1, t <= 9 ? 9 : 10), y = rand(0, 9);
      opts.add(`${x}+${y}=${x + y}`);
    }
    const defs = shuffle([...opts]).map(s => {
      const [left, right] = s.split('=');
      return { value: s, html: arDigits(left) + ' = ' + arDigits(right) };
    });
    $('#stageArea').innerHTML = `
      <div class="q-card"><h3>كوّن الرقم <b>${ar(t)}</b></h3></div>
      <div class="match-row">
        <div class="group">${Array.from({ length: a }, () => `<span>${emoji}</span>`).join('')}</div>
        <span class="ops" style="font-size:30px;font-weight:900;color:var(--pink)">+</span>
        <div class="group">${Array.from({ length: b }, () => `<span>${emoji}</span>`).join('')}</div>
      </div>`;
    const rightKey = `${a}+${b}=${t}`;
    wordChoices(defs, (v, btn) => answer(btn, v === rightKey, `ممتاز! ${ar(a)} + ${ar(b)} = ${ar(t)}`));
  }

  function matchQuantityRound() {
    const t = state.target;
    const g = state.group;
    const counts = new Set([t]);
    while (counts.size < 3) {
      const c = clamp(t + rand(-3, 3), g.lo, g.hi);
      if (c !== t) counts.add(c);
    }
    const emoji = pick(EMOJIS);
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <div class="big-symbol pink">${ar(t)}</div>
        <h3>اختار المجموعة اللي فيها <b>${ar(t)}</b></h3>
      </div>
      <div class="match-groups">${shuffle([...counts]).map(c => `
        <button class="match-group" type="button" data-c="${c}">
          ${objectsHTML(c, emoji, c > 8)}
        </button>`).join('')}</div>`;
    $$('.match-group', $('#stageArea')).forEach(btn =>
      btn.addEventListener('click', () => answer(btn, Number(btn.dataset.c) === t, `برافو! دي ${ar(t)}`)));
  }

  const NUMBER_STAGES = [
    { title: 'شكل الرقم', hint: 'اقرأ اسم الرقم واختر شكله', round: pickNumeralRound },
    { title: 'عُدّ معايا', hint: 'عُدّ الصور واختار العدد الصح', round: countObjectsRound },
    { title: 'اكتب الرقم', hint: 'اكتب الرقم باستخدام الأزرار', round: typeNumberRound },
    { title: 'وين الرقم؟', hint: 'دوّر على الرقم بين الأرقام', round: findNumberRound },
    { title: 'قبل ولا بعد؟', hint: 'اختار اللي قبل أو بعد الرقم', round: beforeAfterRound },
    { title: 'قارن', hint: 'أكبر ولا أصغر؟', round: compareRound },
    { title: 'رتّب الأرقام', hint: 'اضغط بالترتيب من الأصغر أو الأكبر', round: orderRound },
    { title: 'عدّ بالقفزات', hint: 'لاقي العدد الجاي في السلسلة', round: skipRound },
    { title: 'كوّن الرقم', hint: 'اختار التركيب الصح', round: composeRound },
    { title: 'طابق الكمية', hint: 'المجموعة اللي فيها نفس العدد', round: matchQuantityRound }
  ];

  /* ===== مراحل الجمع ===== */
  function sumCap() { return state.stage < 3 ? 10 : state.stage < 6 ? 14 : 18; }
  function fact(cap = sumCap()) {
    let a, b;
    do { a = rand(1, 9); b = rand(1, 9); } while (a + b > cap);
    return { a, b, sum: a + b };
  }

  function sumOptions(sum, cap) {
    const pool = [];
    for (let i = 2; i <= cap; i++) if (i !== sum) pool.push(i);
    return shuffle([sum, ...pickN(pool, 3)]);
  }

  function addChooseRound() {
    const f = fact();
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <span class="eyebrow">جمع سريع</span>
        <div class="prompt-line">${ar(f.a)} <span class="ops">+</span> ${ar(f.b)} <span class="ops">=</span> ؟</div>
      </div>`;
    choiceGrid(sumOptions(f.sum, sumCap()), (v, btn) =>
      answer(btn, v === f.sum, `أحسنت! ${ar(f.a)} + ${ar(f.b)} = ${ar(f.sum)}`));
  }

  function addPicturesRound() {
    const f = fact();
    const emoji = pick(EMOJIS);
    $('#stageArea').innerHTML = `
      <div class="q-card"><h3>عُدّ المجموعتين واجمعهم</h3></div>
      <div class="match-row">
        <div class="group">${Array.from({ length: f.a }, () => `<span>${emoji}</span>`).join('')}</div>
        <span class="ops" style="font-size:30px;font-weight:900;color:var(--pink)">+</span>
        <div class="group">${Array.from({ length: f.b }, () => `<span>${emoji}</span>`).join('')}</div>
      </div>`;
    choiceGrid(sumOptions(f.sum, sumCap()), (v, btn) =>
      answer(btn, v === f.sum, `صح! المجموع ${ar(f.sum)}`));
  }

  function addTypeRound() {
    const f = fact();
    renderTypeQuestion(f.sum, `
      <div class="q-card">
        <h3>اكتب ناتج الجمع</h3>
        <div class="prompt-line">${ar(f.a)} <span class="ops">+</span> ${ar(f.b)} <span class="ops">=</span> ؟</div>
      </div>`);
  }

  function addMissingRound() {
    const f = fact();
    const hideFirst = Math.random() < .5;
    const ans = hideFirst ? f.a : f.b;
    const pool = [];
    for (let i = 1; i <= 9; i++) if (i !== ans) pool.push(i);
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <span class="eyebrow">كمل المعادلة</span>
        <div class="prompt-line">${hideFirst ? '؟' : ar(f.a)} <span class="ops">+</span> ${hideFirst ? ar(f.b) : '؟'} <span class="ops">=</span> ${ar(f.sum)}</div>
      </div>`;
    choiceGrid(shuffle([ans, ...pickN(pool, 3)]), (v, btn) =>
      answer(btn, v === ans, `شاطر! الناقص ${ar(ans)}`));
  }

  function addTrueFalseRound() {
    const f = fact();
    const truth = Math.random() < .6;
    let shown = f.sum;
    if (!truth) {
      do { shown = f.sum + rand(-3, 3); } while (shown === f.sum || shown < 1 || shown > 20);
    }
    const defs = [
      { value: true, html: `✅<small>صح</small>` },
      { value: false, html: `❌<small>غلط</small>` }
    ];
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <h3>صح ولا غلط؟</h3>
        <div class="prompt-line">${ar(f.a)} <span class="ops">+</span> ${ar(f.b)} <span class="ops">=</span> ${ar(shown)}</div>
      </div>`;
    wordChoices(defs, (v, btn) => answer(btn, v === truth, truth ? 'صح! أحسنت' : `صح! الناتج ${ar(f.sum)}`), 'two');
  }

  function addNumberLineRound() {
    const f = fact();
    const line = Array.from({ length: 21 }, (_, i) =>
      `<span class="${i === f.a ? 'start' : ''}">${ar(i)}</span>`).join('');
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <h3>ابدأ من <b>${ar(f.a)}</b> واقفز <b>${ar(f.b)}</b> خطوات</h3>
        <div class="numline">${line}</div>
        <h3>فين هتطلع؟</h3>
      </div>`;
    choiceGrid(sumOptions(f.sum, 18), (v, btn) =>
      answer(btn, v === f.sum, `قفزت ${ar(f.b)} وطلعت ${ar(f.sum)} 🎯`));
  }

  function addMatchRound() {
    const f = fact();
    const counts = new Set([f.sum]);
    while (counts.size < 3) {
      const c = clamp(f.sum + rand(-3, 3), 1, 18);
      if (c !== f.sum) counts.add(c);
    }
    const emoji = pick(EMOJIS);
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <div class="prompt-line">${ar(f.a)} <span class="ops">+</span> ${ar(f.b)} = ؟</div>
        <h3>اختار المجموعة اللي تساوي الناتج</h3>
      </div>
      <div class="match-groups">${shuffle([...counts]).map(c => `
        <button class="match-group" type="button" data-c="${c}">${objectsHTML(c, emoji, c > 8)}</button>`).join('')}</div>`;
    $$('.match-group', $('#stageArea')).forEach(btn =>
      btn.addEventListener('click', () => answer(btn, Number(btn.dataset.c) === f.sum, `برافو! الناتج ${ar(f.sum)}`)));
  }

  function compareSumsRound() {
    const f1 = fact(14), f2 = fact(14);
    const right = f1.sum > f2.sum ? 'big' : f1.sum < f2.sum ? 'small' : 'eq';
    const defs = [
      { value: 'big', html: `<span class="sym">&gt;</span><small>أكبر</small>` },
      { value: 'small', html: `<span class="sym">&lt;</span><small>أصغر</small>` },
      { value: 'eq', html: `<span class="sym">=</span><small>متساويان</small>` }
    ];
    $('#stageArea').innerHTML = `
      <div class="q-card">
        <h3>قارن بين الجمعين</h3>
        <div class="prompt-line">${ar(f1.a)}+${ar(f1.b)} <span class="ops">و</span> ${ar(f2.a)}+${ar(f2.b)}</div>
      </div>`;
    wordChoices(defs, (v, btn) => answer(btn, v === right,
      right === 'eq' ? 'متساويان! أحسنت' : `صح! ${ar(right === 'big' ? f1.sum : f2.sum)} أكبر`), 'three');
  }

  function addChallengeRound() {
    const kinds = [addChooseRound, addMissingRound, addTrueFalseRound, compareSumsRound];
    pick(kinds)();
  }

  const ADD_STAGES = [
    { title: 'اختار الناتج', hint: 'اجمع واختار الإجابة الصح', round: addChooseRound },
    { title: 'اجمع بالصور', hint: 'عُدّ المجموعتين مع بعض', round: addPicturesRound },
    { title: 'اكتب الناتج', hint: 'اكتب إجابة الجمع', round: addTypeRound },
    { title: 'العدد الناقص', hint: 'كمل المعادلة', round: addMissingRound },
    { title: 'صح ولا غلط؟', hint: 'احكم على المعادلة', round: addTrueFalseRound },
    { title: 'قفز على خط الأعداد', hint: 'اقفز ووصل للناتج', round: addNumberLineRound },
    { title: 'طابق المجموعة', hint: 'اختار الكمية اللي تساوي الناتج', round: addMatchRound },
    { title: 'تحدي مختلط', hint: 'خلطة من كل المراحل', round: addChallengeRound }
  ];

  /* ---------- تشغيل المراحل ---------- */
  const stages = () => (state.mode === 'numbers' ? NUMBER_STAGES : ADD_STAGES);

  function renderDots() {
    $('#progressDots').innerHTML = stages().map((_, i) =>
      `<span class="dot ${i < state.stage ? 'done' : i === state.stage ? 'now' : ''}"></span>`).join('');
  }

  function startStage() {
    state.round = 0;
    state.locked = false;
    state.typed = '';
    state.gen++;
    const def = stages()[state.stage];
    $('#quizEyebrow').textContent = state.mode === 'numbers'
      ? `المجموعة ${state.group.label} — ${state.group.sub}` : 'جمع الأعداد';
    $('#stageTitle').textContent = `المرحلة ${ar(state.stage + 1)}: ${def.title}`;
    $('#stageHint').textContent = def.hint;
    renderDots();
    $('#stageArea').innerHTML = '';
    nextRound();
  }

  function nextRound() {
    if (state.round >= ROUNDS) return completeStage();
    state.round++;
    if (state.mode === 'numbers') state.target = rand(state.group.lo, state.group.hi);
    $('#roundLabel').textContent = `السؤال ${ar(state.round)} من ${ar(ROUNDS)}`;
    stages()[state.stage].round();
  }

  function completeStage() {
    state.locked = true;
    state.gen++;
    addScore(2);
    toast('خلصت المرحلة! أحسنت 🎉');
    sleep(900).then(() => {
      if (state.stage < stages().length - 1) {
        state.stage++;
        startStage();
      } else finish();
    });
  }

  function startGroup(g) {
    state.mode = 'numbers'; state.group = g; state.stage = 0; state.score = 0;
    $('#score').textContent = '0';
    show('quiz');
    startStage();
  }

  function startAdd() {
    state.mode = 'add'; state.stage = 0; state.score = 0;
    $('#score').textContent = '0';
    show('quiz');
    startStage();
  }

  function finish() {
    state.locked = false;
    state.gen++;
    const total = stages().length * ROUNDS;
    if (state.mode === 'numbers') markDone(state.group.id);
    $('#finishIcon').textContent = '🏆';
    $('#finishTitle').textContent = state.mode === 'numbers'
      ? `بطل مجموعة ${state.group.label}!` : 'بطل الجمع!';
    $('#finishText').textContent = state.mode === 'numbers'
      ? `خلصت ${ar(stages().length)} مرحلة و${ar(total)} تمرين في الأرقام من ${state.group.label}، وجمعت ${ar(state.score)} نجوم. أحسنت!`
      : `خلصت ${ar(stages().length)} مرحلة و${ar(total)} تمرين في الجمع، وجمعت ${ar(state.score)} نجوم. أحسنت!`;
    show('finish');
  }

  /* ---------- واجهة الاختيار ---------- */
  function renderPicker() {
    const done = getDone();
    $('#numberGrid').innerHTML = GROUPS.map(g => `
      <button class="number-tile t${g.t} done-group" type="button" data-g="${g.id}">
        <span class="arabic">مجموعة</span>
        <b>${g.label}</b>
        <small>${g.sub}</small>
        ${done.has(g.id) ? '<i class="done-mark">✓</i>' : ''}
      </button>`).join('');
    $$('.number-tile').forEach(btn => btn.addEventListener('click', () =>
      startGroup(GROUPS.find(g => g.id === btn.dataset.g))));
  }

  $$('.mode-card').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.mode === 'numbers') { renderPicker(); show('numbers'); }
    else startAdd();
  }));

  $('#numbersBack').addEventListener('click', () => show('home'));
  $('#quizBack').addEventListener('click', () => {
    state.gen++;
    show(state.mode === 'numbers' ? 'numbers' : 'home');
  });
  $('#homeBtn').addEventListener('click', () => { state.gen++; show('home'); });
  $('#homeIcon').addEventListener('click', () => {
    state.gen++;
    state.locked = false;
    show('home');
  });
  $('#retryBtn').addEventListener('click', () => {
    if (state.mode === 'numbers') startGroup(state.group); else startAdd();
  });
  $('#prevStage').addEventListener('click', () => {
    if (state.locked || state.stage === 0) return;
    state.stage--;
    startStage();
  });
  $('#nextStage').addEventListener('click', () => {
    if (state.locked || state.stage >= stages().length - 1) return;
    state.stage++;
    startStage();
  });

  renderPicker();
})();
