/* ============================================================
   لعبة الحروف — ٢٨ حرفًا × ٩ مراحل
   المحتوى كله بصري — مفيش أي صوت أو نطق
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const PHOTOS = window.PHOTOS || {};
  const LETTERS = Array.isArray(window.LETTERS) ? window.LETTERS : [];
  const ALL_WORDS = LETTERS.flatMap(l => (l.words || []).map(w => ({ ...w, letterKey: l.key })));

  const HARAKA = {
    a: { mark: 'َ', name: 'فتحة' },
    i: { mark: 'ِ', name: 'كسرة' },
    u: { mark: 'ُ', name: 'ضمة' }
  };
  const H_KEYS = ['a', 'i', 'u'];

  /* صور الألف المقبولة: الألف المقصورة (ى) مش ألف */
  const ACCEPTED_FORMS = { 'ا': ['أ', 'إ', 'آ', 'ا'] };
  const glyph = key => (key === 'ا' ? 'أ' : key);
  const forms = key => ACCEPTED_FORMS[key] || [key];
  const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

  const shuffle = arr => arr.map(v => ({ v, k: Math.random() })).sort((a, b) => a.k - b.k).map(o => o.v);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const pickDistinct = (pool, n, excludeIds = []) => {
    const ex = new Set(excludeIds);
    return shuffle(pool.filter(w => !ex.has(w.id))).slice(0, n);
  };

  const state = {
    letter: null, stage: 0, stars: 0, locked: false, gen: 0,
    round: 0, pool: [], items: [], placed: 0, selected: null, memory: null
  };

  /* ---------- أدوات عامة ---------- */
  function photoSrc(w) {
    const src = PHOTOS[w.id];
    if (src) return src;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">` +
      `<rect width="200" height="200" rx="42" fill="#e9edff"/>` +
      `<text x="100" y="132" text-anchor="middle" font-size="92" font-family="Arial" fill="#5b6ef5">` +
      `${glyph(state.letter ? state.letter.key : 'ا')}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function photoChoice(w, hideCaption = false) {
    return `<button class="choice${hideCaption ? ' no-cap' : ''}" type="button" data-id="${w.id}">
      <img src="${photoSrc(w)}" alt="${w.word}">
      <span class="cap">${w.word}</span></button>`;
  }

  function qCard(symbol, title, extra = '') {
    return `<div class="q-card"><div class="q-symbol">${symbol}</div><h3>${title}</h3>${extra}</div>`;
  }

  function show(id) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  }

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 1700);
  }

  function addStars(n) {
    state.stars += n;
    $('#score').textContent = String(state.stars);
  }

  function confetti(count = 55) {
    const box = $('#confetti');
    const colors = ['#5b6ef5', '#2fc6c6', '#ffb648', '#ff7aa8', '#2fc98a', '#8b6bf5'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = pick(colors);
      p.style.animationDuration = `${2 + Math.random() * 1.8}s`;
      p.style.animationDelay = `${Math.random() * .7}s`;
      box.appendChild(p);
      setTimeout(() => p.remove(), 5200);
    }
  }

  function correct(btn, msg, word) {
    if (btn) {
      btn.classList.add('is-correct', 'win-pop');
      setTimeout(() => btn.classList.remove('win-pop'), 700);
    }
    addStars(1);
    toast(msg || (word ? `أحسنت! ${word}` : 'أحسنت!'));
  }

  function wrong(btn) {
    if (btn) {
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      setTimeout(() => btn.classList.remove('is-wrong'), 450);
    }
    toast('جرّب مرة تانية 😊');
  }

  /* sleep آمن: لو الطفل تنقّل لمرحلة تانية، المؤقت القديم ما بيأثرش */
  function sleep(ms) {
    const g = state.gen;
    return { then(fn) { setTimeout(() => { if (g === state.gen) fn(); }, ms); } };
  }

  /* ---------- بيانات الحرف الحالي ---------- */
  const wordsOf = () => (state.letter && state.letter.words) || [];
  const startWords = () => wordsOf().filter(w => w.pos === 'start');
  function otherPool() {
    const ids = new Set(wordsOf().map(w => w.id));
    return ALL_WORDS.filter(w => !ids.has(w.id));
  }
  function containsLetter(w) {
    return Array.from(w.word).some(ch => forms(state.letter.key).includes(ch));
  }
  function harakaBase() { return state.letter.key === 'ا' ? 'أ' : state.letter.key; }
  function harakaGlyphs() {
    const b = harakaBase();
    return { a: b + HARAKA.a.mark, i: b + HARAKA.i.mark, u: b + HARAKA.u.mark };
  }
  const marked = w => harakaGlyphs()[w.h || 'a'] + w.word.slice(1);

  /* ---------- حفظ التقدّم ---------- */
  const BEST_KEY = 'haruf-game-best';
  function loadBest() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveBest(key, stars) {
    const all = loadBest();
    if (stars > (all[key] || 0)) {
      all[key] = stars;
      try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch (_) {}
      return stars;
    }
    return all[key] || 0;
  }

  /* ---------- اختيار الحرف ---------- */
  const PALETTE = [
    ['#7c8cff', '#4d60ec'], ['#ff9a9e', '#f5698d'], ['#4fd1a5', '#26a982'],
    ['#ffc371', '#ff8f5a'], ['#a78bfa', '#7c5ce0'], ['#5dd0e8', '#38a9d6'],
    ['#f9a8d4', '#ec6bab'], ['#9be36d', '#63bf6a']
  ];

  function renderPicker() {
    const best = loadBest();
    const done = LETTERS.filter(l => best[l.key] > 0).length;
    $('#doneCount').textContent = `${ar(done)} من ${ar(LETTERS.length)}`;
    $('#letterGrid').innerHTML = LETTERS.map((l, i) => {
      const [c1, c2] = PALETTE[i % PALETTE.length];
      const b = best[l.key] || 0;
      return `<button class="letter-card" type="button" data-key="${l.key}" style="--c1:${c1};--c2:${c2}">
        <span class="big">${glyph(l.key)}</span>
        <span class="small">${l.name || glyph(l.key)}</span>
        ${b ? '<span class="done-dot">✓</span>' : ''}
        ${b ? `<span class="best">${ar(b)} ⭐</span>` : ''}
      </button>`;
    }).join('');
    $$('.letter-card', $('#letterGrid')).forEach(btn => btn.addEventListener('click', () => {
      const letter = LETTERS.find(l => l.key === btn.dataset.key);
      if (letter) startLetter(letter);
    }));
  }

  function startLetter(letter) {
    state.letter = letter;
    addStars(-state.stars);
    goStage(0);
  }

  /* ---------- إدارة المراحل ---------- */
  const STAGES = [
    { title: 'أول الكلمة',       hint: 'اختار الصورة اللي اسمها بيبدأ بالحرف المطلوب', run: stageFirst },
    { title: 'لاقي الحرف',       hint: 'اضغط على الحرف المطلوب بين الحروف التانية', run: stageLetter },
    { title: 'اختار الحرف',      hint: 'شوف أول حرف في الكلمة واختار زيّه', run: stageHear },
    { title: 'حطّ التشكيل',      hint: 'اختار الفتحة أو الكسرة أو الضمة عشان تكمل الكلمة', run: stageSlot },
    { title: 'شجرة ولا سلة؟',    hint: 'الصور اللي فيها الحرف تروح الشجرة، والباقي للسلة', run: stageSort },
    { title: 'وين الحرف؟',       hint: 'دوّر على الحرف داخل الكلمة في أولها أو وسطها أو آخرها', run: stageInside },
    { title: 'لعبة الذاكرة',     hint: 'قلب كرتين: صورة وكلمة متطابقة', run: stageMemory },
    { title: 'عُدّ الحروف',      hint: 'كم كلمة تبدأ بالحرف المطلوب في الصور؟', run: stageCount },
    { title: 'صيد الحرف 🎣',    hint: 'اضغط على كل الصور اللي أولها الحرف وبعدين خلاص', run: stageCatch }
  ];

  function renderProgress() {
    $('#progressTrack').innerHTML = STAGES.map((_, i) =>
      `<i class="${i < state.stage ? 'done' : ''} ${i === state.stage ? 'current' : ''}"></i>`).join('');
  }

  function goStage(n) {
    state.gen++;
    state.stage = n;
    state.locked = false;
    state.selected = null;
    const g = glyph(state.letter.key);
    show('play');
    $('#stageLetter').textContent = g;
    $('#stageEyebrow').textContent = `حرف ${state.letter.name || g} — المرحلة ${ar(n + 1)} من ${ar(STAGES.length)}`;
    $('#stageTitle').textContent = STAGES[n].title;
    $('#stageHint').textContent = STAGES[n].hint;
    renderProgress();
    STAGES[n].run();
  }

  function completeStage() {
    if (state.locked) return;
    state.locked = true;
    addStars(2);
    confetti(40);
    toast(state.stage === STAGES.length - 1 ? 'آخر مرحلة! أحسنت 🎉' : 'مرحلة كاملة! نكمل 🚀');
    sleep(1100).then(() => {
      if (state.stage === STAGES.length - 1) finishGame();
      else goStage(state.stage + 1);
    });
  }

  /* ===== ١ — أول الكلمة ===== */
  function stageFirst() {
    state.round = 0;
    const rights = startWords().length ? startWords() : wordsOf().filter(containsLetter);
    state.pool = shuffle(rights);
    nextFirst();
  }
  function nextFirst() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) {
      state.pool = shuffle(startWords().length ? startWords() : wordsOf().filter(containsLetter));
    }
    const right = state.pool.pop();
    if (!right) return completeStage();
    const g = glyph(state.letter.key);
    const opts = shuffle([right, ...pickDistinct(otherPool(), 3, [right.id])]);
    const title = startWords().length ? `مين يبدأ بحرف ${g}؟` : `مين فيه حرف ${g}؟`;
    $('#stageArea').innerHTML = qCard(g, title) +
      `<div class="choices four">${opts.map(w => photoChoice(w)).join('')}</div>`;
    $$('.choice', $('#stageArea')).forEach((btn, i) => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (opts[i].id === right.id) {
        state.locked = true;
        correct(btn, `أحسنت! ${right.word} بـ ${g}`, right.word);
        sleep(950).then(() => { state.locked = false; nextFirst(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٢ — لاقي الحرف ===== */
  function stageLetter() {
    state.round = 0;
    nextLetter();
  }
  function nextLetter() {
    if (state.round >= 4) return completeStage();
    state.round++;
    const others = LETTERS.map(l => l.key).filter(k => k !== state.letter.key);
    const g = glyph(state.letter.key);
    const tiles = shuffle([...pickN(others, 8), state.letter.key]);
    $('#stageArea').innerHTML = qCard(g, `دوّر على حرف ${g}`) +
      `<div class="letter-grid">${tiles.map(l =>
        `<button class="letter-tile" type="button" data-l="${l}">${glyph(l)}</button>`).join('')}</div>`;
    $$('.letter-tile', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (btn.dataset.l === state.letter.key) {
        state.locked = true;
        correct(btn, `أحسنت! هذا حرف ${g}`);
        sleep(850).then(() => { state.locked = false; nextLetter(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٣ — اختار الحرف من الكلمة (بصري بالكامل) ===== */
  function stageHear() {
    state.round = 0;
    const rights = startWords().length ? startWords() : wordsOf();
    state.pool = shuffle(rights);
    nextHear();
  }
  function nextHear() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) state.pool = shuffle(startWords().length ? startWords() : wordsOf());
    const w = state.pool.pop();
    if (!w) return completeStage();
    const h = w.h || 'a';
    const g = harakaGlyphs();
    $('#stageArea').innerHTML =
      `<div class="q-card"><img class="mini-photo" src="${photoSrc(w)}" alt="${w.word}">
         <h3>شوف أول حرف في <b>${marked(w)}</b> واختار زيّه</h3></div>
       <p class="stage-hint-small">الحرف الأول واضح عليه التشكيل — دوّر على اللي يشبهه</p>
       <div class="haraka-choices" style="margin-top:10px">${H_KEYS.map(k =>
         `<button class="haraka-choice" type="button" data-h="${k}"><b>${g[k]}</b><small>${HARAKA[k].name}</small></button>`).join('')}</div>`;
    $$('.haraka-choice', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (btn.dataset.h === h) {
        state.locked = true;
        correct(btn, `أحسنت! ${marked(w)} أوله ${g[h]}`);
        sleep(950).then(() => { state.locked = false; nextHear(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٤ — حطّ التشكيل ===== */
  function stageSlot() {
    state.round = 0;
    const rights = startWords().length ? startWords() : wordsOf();
    state.pool = shuffle(rights);
    nextSlot();
  }
  function nextSlot() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) state.pool = shuffle(startWords().length ? startWords() : wordsOf());
    const w = state.pool.pop();
    if (!w) return completeStage();
    const h = w.h || 'a';
    const g = harakaGlyphs();
    $('#stageArea').innerHTML =
      `<div class="q-card"><img class="mini-photo" src="${photoSrc(w)}" alt="${w.word}">
         <h3>اختار التشكيل اللي يكمل كلمة <b>${w.word}</b></h3></div>
       <div class="slot-word"><span class="lead-letter">${harakaBase()}</span>` +
      `<span class="slot" id="answerSlot"></span><span class="rest">${w.word.slice(1)}</span></div>
       <div class="haraka-choices" style="margin-top:18px">${H_KEYS.map(k =>
         `<button class="haraka-choice" type="button" data-h="${k}"><b>${g[k]}</b><small>${HARAKA[k].name}</small></button>`).join('')}</div>`;
    $$('.haraka-choice', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (btn.dataset.h === h) {
        state.locked = true;
        $('#answerSlot').textContent = HARAKA[h].mark;
        correct(btn, `صح! ${marked(w)}`, marked(w));
        sleep(1000).then(() => { state.locked = false; nextSlot(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٥ — شجرة الحرف والسلة ===== */
  function stageSort() {
    state.round = 0;
    state.placed = 0;
    state.selected = null;
    const rights = pickN(wordsOf(), 4);
    state.items = shuffle([...rights, ...pickDistinct(otherPool(), 2, rights.map(w => w.id))]);
    const g = glyph(state.letter.key);
    $('#stageArea').innerHTML = `
      <div class="sort-board">
        <div class="zone tree" data-zone="tree" role="button" tabindex="0">
          <div class="zone-title">شجرة ${g}</div><div class="zone-sub">الصور اللي فيها ${g}</div>
          <div class="stickers" data-stickers="tree"></div></div>
        <div class="zone basket" data-zone="basket" role="button" tabindex="0">
          <div class="zone-title">السلة</div><div class="zone-sub">باقي الصور</div>
          <div class="stickers" data-stickers="basket"></div></div>
      </div>
      <div class="tray" id="tray">${state.items.map((w, i) => `
        <button class="sort-card" type="button" data-i="${i}" aria-label="${w.word}">
          <img src="${photoSrc(w)}" alt="${w.word}" draggable="false"><b>${w.word}</b>
        </button>`).join('')}</div>`;

    $$('.zone', $('#stageArea')).forEach(zone => {
      zone.addEventListener('click', () => {
        if (!state.selected) { toast('اختار صورة الأول 👆'); return; }
        placeSort(state.selected.el, state.items[state.selected.index], zone.dataset.zone);
      });
      zone.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zone.click(); }
      });
    });
    $$('.sort-card', $('#stageArea')).forEach(setupSortCard);
  }

  function zoneAt(x, y) {
    const hit = document.elementFromPoint(x, y)?.closest('.zone');
    if (hit) return hit;
    return $$('.zone').find(z => {
      const r = z.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    }) || null;
  }

  function setupSortCard(card) {
    const index = Number(card.dataset.i);
    const item = state.items[index];
    let drag = null;

    card.addEventListener('click', () => {
      if (card.dataset.suppress === '1') { card.dataset.suppress = '0'; return; }
      if (state.locked || card.classList.contains('placed')) return;
      $$('.sort-card.selected').forEach(c => c.classList.remove('selected'));
      if (state.selected?.el === card) state.selected = null;
      else {
        card.classList.add('selected');
        state.selected = { el: card, index };
      }
    });

    card.addEventListener('pointerdown', e => {
      if (state.locked || card.classList.contains('placed')) return;
      card.setPointerCapture?.(e.pointerId);
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, ghost: null };
    });
    card.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) {
        drag.moved = true;
        const ghost = card.cloneNode(true);
        ghost.classList.add('drag-ghost');
        ghost.style.width = `${card.offsetWidth}px`;
        document.body.appendChild(ghost);
        drag.ghost = ghost;
        card.style.opacity = '.35';
      }
      if (drag.moved) {
        e.preventDefault();
        drag.ghost.style.left = `${e.clientX}px`;
        drag.ghost.style.top = `${e.clientY}px`;
        $$('.zone').forEach(z => z.classList.remove('hover'));
        zoneAt(e.clientX, e.clientY)?.classList.add('hover');
      }
    });
    const end = e => {
      if (!drag || drag.id !== e.pointerId) return;
      const moved = drag.moved, ghost = drag.ghost;
      $$('.zone').forEach(z => z.classList.remove('hover'));
      ghost?.remove();
      card.style.opacity = '';
      drag = null;
      if (moved) {
        card.dataset.suppress = '1';
        const zone = zoneAt(e.clientX, e.clientY);
        if (zone) placeSort(card, item, zone.dataset.zone);
        setTimeout(() => { card.dataset.suppress = '0'; }, 60);
      }
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
  }

  function placeSort(card, item, zoneName) {
    if (state.locked || card.classList.contains('placed')) return;
    const zone = $(`.zone[data-zone="${zoneName}"]`);
    const should = wordsOf().some(w => w.id === item.id) ? 'tree' : 'basket';
    if (zoneName !== should) {
      card.classList.add('shake');
      zone.classList.remove('hit-no'); void zone.offsetWidth; zone.classList.add('hit-no');
      toast('لا، جرّب مكان تاني');
      setTimeout(() => { card.classList.remove('shake'); zone.classList.remove('hit-no'); }, 450);
      return;
    }
    state.locked = true;
    card.classList.remove('selected'); card.classList.add('placed');
    state.selected = null;
    zone.classList.remove('hit-ok'); void zone.offsetWidth; zone.classList.add('hit-ok');
    $(`[data-stickers="${zoneName}"]`).insertAdjacentHTML('beforeend',
      `<img src="${photoSrc(item)}" alt="${item.word}">`);
    correct(card, `أحسنت! ${item.word}`, item.word);
    state.placed++;
    sleep(600).then(() => {
      state.locked = false;
      if (state.placed === state.items.length) completeStage();
    });
  }

  /* ===== ٦ — وين الحرف؟ ===== */
  function stageInside() {
    state.round = 0;
    const pool = wordsOf().filter(containsLetter);
    state.pool = shuffle(pool.length ? pool : wordsOf());
    nextInside();
  }
  function nextInside() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) state.pool = shuffle(wordsOf().filter(containsLetter));
    const w = state.pool.pop();
    if (!w) return completeStage();
    const letters = Array.from(w.word);
    const accepted = forms(state.letter.key);
    const g = glyph(state.letter.key);
    $('#stageArea').innerHTML = qCard(g, `دوّر على حرف ${g} داخل الكلمة`) +
      `<div class="word-tiles">${letters.map((l, i) =>
        `<button class="letter-tile" type="button" data-i="${i}">${l}</button>`).join('')}</div>
       <div class="q-card"><img class="mini-photo" src="${photoSrc(w)}" alt="${w.word}"><h3>${w.word}</h3></div>`;
    $$('.word-tiles .letter-tile', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (accepted.includes(letters[Number(btn.dataset.i)])) {
        state.locked = true;
        correct(btn, `شاطر! ${g} في ${w.word}`, w.word);
        sleep(900).then(() => { state.locked = false; nextInside(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٧ — الذاكرة ===== */
  function stageMemory() {
    let pairs = pickN(wordsOf(), 3);
    if (pairs.length < 3) {
      pairs = [...pairs, ...pickDistinct(otherPool(), 3 - pairs.length, pairs.map(w => w.id))];
    }
    const cards = shuffle(pairs.flatMap(w => [
      { id: w.id, kind: 'photo', w }, { id: w.id, kind: 'word', w }
    ]));
    state.memory = { cards, first: null, busy: false, matched: new Set() };
    const g = glyph(state.letter.key);
    $('#stageArea').innerHTML = `<div class="memory-grid">${cards.map((c, i) => `
      <button class="memory-card" type="button" data-i="${i}" data-id="${c.id}" data-kind="${c.kind}">
        <span class="memory-inner">
          <span class="memory-face memory-front">${g}</span>
          <span class="memory-face memory-back ${c.kind === 'word' ? 'word' : ''}">
            ${c.kind === 'photo' ? `<img src="${photoSrc(c.w)}" alt="${c.w.word}">` : c.w.word}
          </span>
        </span>
      </button>`).join('')}</div>`;

    $$('.memory-card', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      const m = state.memory;
      if (m.busy || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;
      btn.classList.add('flipped');
      if (!m.first) { m.first = btn; return; }
      m.second = btn; m.busy = true;
      const match = m.first.dataset.id === m.second.dataset.id;
      if (match) {
        const w = m.cards[Number(m.second.dataset.i)].w;
        addStars(1);
        toast(`مطابقة! ${w.word}`);
        sleep(550).then(() => {
          m.first.classList.add('matched'); m.second.classList.add('matched');
          m.matched.add(m.first.dataset.id);
          m.first = m.second = null; m.busy = false;
          if (m.matched.size === pairs.length) completeStage();
        });
      } else {
        sleep(850).then(() => {
          m.first.classList.remove('flipped'); m.second.classList.remove('flipped');
          m.first = m.second = null; m.busy = false;
        });
      }
    }));
  }

  /* ===== ٨ — عُدّ الحرف ===== */
  function stageCount() {
    state.round = 0;
    const rights = startWords().length ? startWords() : wordsOf().filter(containsLetter);
    state.pool = shuffle(rights);
    nextCount();
  }
  function nextCount() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) {
      const rights = startWords().length ? startWords() : wordsOf().filter(containsLetter);
      state.pool = shuffle(rights);
    }
    const n = Math.min(pick([1, 2, 3]), state.pool.length);
    if (!n) return completeStage();
    const rights = state.pool.splice(0, n);
    const cards = shuffle([...rights, ...pickDistinct(otherPool(), 5 - n, rights.map(w => w.id))]);
    const g = glyph(state.letter.key);
    const title = startWords().length ? `كم كلمة تبدأ بـ ${g}؟` : `كم كلمة فيها ${g}؟`;
    $('#stageArea').innerHTML = qCard('؟', title) +
      `<div class="count-row">${cards.map(w => `
        <div class="count-photo"><img src="${photoSrc(w)}" alt="${w.word}"><b>${w.word}</b></div>`).join('')}</div>
       <div class="number-choices">${[1, 2, 3].map(k =>
        `<button class="number-choice" type="button" data-n="${k}">${k}</button>`).join('')}</div>`;
    $$('.number-choice', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (Number(btn.dataset.n) === n) {
        state.locked = true;
        correct(btn, `صح! فيه ${n} كلمة بـ ${g}`);
        sleep(950).then(() => { state.locked = false; nextCount(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٩ — صيد الحرف (بدون أي نطق) ===== */
  function stageCatch() {
    state.round = 0;
    nextCatch();
  }
  function nextCatch() {
    if (state.round >= 4) return completeStage();
    state.round++;
    const g = glyph(state.letter.key);
    const useStart = startWords().length >= 3;
    const rights = pickN(useStart ? startWords() : wordsOf().filter(containsLetter), 3);
    if (!rights.length) return completeStage();
    const cards = shuffle([...rights, ...pickDistinct(otherPool(), 3, rights.map(w => w.id))]);
    const caught = new Set();
    const title = useStart ? `اصطد كل الصور اللي أولها ${g}` : `اصطد كل الصور اللي فيها ${g}`;
    $('#stageArea').innerHTML = qCard(g, title) +
      `<div class="choices four">${cards.map(w => photoChoice(w)).join('')}</div>
       <div class="q-card catch-bar">
         <b id="caughtCount">٠ من ٣</b>
         <button class="primary-btn" id="doneCatch" type="button">خلاص ✓</button>
       </div>`;

    $$('.choice', $('#stageArea')).forEach((btn, i) => btn.addEventListener('click', () => {
      if (state.locked) return;
      const w = cards[i];
      if (rights.some(r => r.id === w.id)) {
        if (caught.has(w.id)) { toast('اصطدتها قبل كده 😉'); return; }
        caught.add(w.id);
        btn.classList.add('caught');
        addStars(1);
        $('#caughtCount').textContent = `${ar(caught.size)} من ${ar(rights.length)}`;
        toast(`${w.word} — ${g} صح!`);
      } else {
        btn.classList.add('is-wrong');
        toast(`${w.word} مش بـ ${g}`);
        setTimeout(() => btn.classList.remove('is-wrong'), 450);
      }
    }));

    $('#doneCatch').addEventListener('click', () => {
      if (state.locked) return;
      if (caught.size < rights.length) { toast(`لازم تصطد ${ar(rights.length)} صور الأول 🎯`); return; }
      state.locked = true;
      correct($('#doneCatch'), `صيدت كل ${g}! 🎣`);
      sleep(1000).then(() => { state.locked = false; nextCatch(); });
    });
  }

  /* ===== النهاية — النتيجة بس، من غير نجوم ولا كونفيتي ===== */
  function finishGame() {
    /* شاشة النتيجة عرض نتيجة فقط — نمسح أي كونفيتي من المرحلة اللي فاتت */
    $('#confetti').innerHTML = '';
    const best = saveBest(state.letter.key, state.stars);
    $('#finishLetter').textContent = glyph(state.letter.key);
    $('#finishTitle').textContent = `بطل حرف ${state.letter.name || glyph(state.letter.key)}!`;
    $('#finishText').textContent = `جمعت ${state.stars} نجوم — أفضل نتيجة: ${best} ⭐`;
    renderPicker();
    show('finish');
  }

  /* ===== أحداث عامة ===== */
  $('#homeBtn').addEventListener('click', () => { state.gen++; renderPicker(); show('letters'); });
  $('#lettersBtn').addEventListener('click', () => { state.gen++; renderPicker(); show('letters'); });
  $('#retryBtn').addEventListener('click', () => { if (state.letter) startLetter(state.letter); });

  $('#prevStage').addEventListener('click', () => {
    if (state.stage > 0) goStage(state.stage - 1);
    else { state.gen++; renderPicker(); show('letters'); }
  });
  $('#skipStage').addEventListener('click', () => {
    if (state.stage < STAGES.length - 1) goStage(state.stage + 1);
    else finishGame();
  });

  /* ===== التثبيت على التليفون زي تطبيق ===== */
  let deferredInstallPrompt = null;
  const installBtn = $('#installBtn');

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installBtn) installBtn.hidden = false;
  });

  installBtn?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installBtn.hidden = true;
    if (choice.outcome !== 'accepted') toast('تقدر تثبّتها بعدين من قائمة Chrome');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.hidden = true;
    toast('تم التثبيت! لاقي أيقونة لعبة الحروف على الشاشة الرئيسية 🎉');
  });

  renderPicker();
  $('#score').textContent = '0';
})();
