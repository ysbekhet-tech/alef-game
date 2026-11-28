/* ============================================================
   أَلِف — ٩ مراحل لتعلّم حرف الألف والتشكيل
   التشكيل بصري بالكامل — مفيش أي صوت مولّد للحرف
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const PHOTOS = window.PHOTOS || {};

  /* ---------- البيانات ---------- */
  const ALEF = [
    { id: 'arneb',  word: 'أرنب',   h: 'a', pos: 'start'  },
    { id: 'asad',   word: 'أسد',    h: 'a', pos: 'start'  },
    { id: 'odhn',   word: 'أذن',    h: 'u', pos: 'start'  },
    { id: 'anf',    word: 'أنف',    h: 'a', pos: 'start'  },
    { id: 'arz',    word: 'أرز',    h: 'u', pos: 'start'  },
    { id: 'akh',    word: 'أخى',    h: 'a', pos: 'start'  },
    { id: 'ab',     word: 'أبى',    h: 'a', pos: 'start'  },
    { id: 'okht',   word: 'أختى',   h: 'u', pos: 'start'  },
    { id: 'osra',   word: 'أسرتى',  h: 'u', pos: 'start'  },
    { id: 'um',     word: 'أمى',    h: 'u', pos: 'start'  },
    { id: 'ana',    word: 'أنا',    h: 'a', pos: 'start'  },
    { id: 'al3ab',  word: 'ألعابى', h: 'a', pos: 'start'  },
    { id: 'alwan',  word: 'ألوان',  h: 'a', pos: 'start'  },
    { id: 'ras',    word: 'رأس',    h: 'a', pos: 'middle' },
    { id: 'akl',    word: 'أكل',    h: 'a', pos: 'start'  },
    { id: 'amal',   word: 'أمل',    h: 'a', pos: 'start'  }
  ];

  const OTHER = [
    { id: 'kharof',  word: 'خروف'  }, { id: 'zurafa', word: 'زرافة' },
    { id: 'lisan',   word: 'لسان'  }, { id: 'jamal',  word: 'جمل'   },
    { id: 'balah',   word: 'بلح'   }, { id: 'samaka', word: 'سمكة'  },
    { id: 'bent',    word: 'بنت'   }, { id: 'laban',  word: 'لبن'   },
    { id: 'hisan',   word: 'حصان'  }, { id: 'najm',   word: 'نجم'   },
    { id: 'qird',    word: 'قرد'   }, { id: 'shabak', word: 'شباك'  },
    { id: 'kursi',   word: 'كرسى'  }, { id: 'tuffaha', word: 'تفاحة' },
    { id: 'qitta',   word: 'قطة'   }, { id: 'bab',    word: 'باب'   },
    { id: 'shams',   word: 'شمس'   }, { id: 'qamar',  word: 'قمر'   },
    { id: 'kalb',    word: 'كلب'   }, { id: 'taira',  word: 'طائرة' },
    { id: 'warda',   word: 'وردة'  }
  ];

  const ALEF_START = ALEF.filter(w => w.pos === 'start'); // اللي بيبدأوا بـ أ فعلًا (رأس مستنية)

  const HARAKA = {
    a: { mark: 'َ', glyph: 'أَ', name: 'فتحة' },
    i: { mark: 'ِ', glyph: 'أِ', name: 'كسرة' },
    u: { mark: 'ُ', glyph: 'أُ', name: 'ضمة'  }
  };
  const H_KEYS = ['a', 'i', 'u'];
  const OTHER_LETTERS = ['ب','ت','ج','د','ح','خ','ر','ز','س','ش','ص','ض','ط','ع','غ','ف','ق','ل','م','ن','ه','و','ي'];

  const shuffle = arr => arr.map(v => ({ v, k: Math.random() })).sort((a, b) => a.k - b.k).map(o => o.v);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const pickN = (arr, n) => shuffle(arr).slice(0, n);
  const marked = w => w.word.replace(/^أ/, HARAKA[w.h || 'a'].glyph);
  /* sleep آمن: لو الطفل تنقّل لمرحلة تانية، المؤقت القديم ما بيأثرش */
  function sleep(ms) {
    const g = state.gen;
    return { then(fn) { setTimeout(() => { if (g === state.gen) fn(); }, ms); } };
  }

  const state = {
    stage: 0, stars: 0, sound: true, locked: false, gen: 0,
    round: 0, pool: [], selected: null, memory: null
  };

  /* ---------- أدوات العرض ---------- */
  const speakerSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 00-2.2-3.9v7.8a4.5 4.5 0 002.2-3.9zm-2.2-8.7v2.1a7 7 0 010 13.2v2.1a9 9 0 000-17.4z"/></svg>';

  function show(id) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    if ('speechSynthesis' in window) speechSynthesis.cancel();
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

  function photoChoice(w, hideCaption = false) {
    return `<button class="choice${hideCaption ? ' no-cap' : ''}" type="button" data-id="${w.id}">
      <img src="${PHOTOS[w.id] || ''}" alt="${w.word}">
      <span class="cap">${w.word}</span></button>`;
  }

  function qCard(symbol, title, extra = '') {
    return `<div class="q-card"><div class="q-symbol">${symbol}</div><h3>${title}</h3>${extra}</div>`;
  }

  function correct(btn, msg, word) {
    if (btn) {
      btn.classList.add('is-correct', 'win-pop');
      setTimeout(() => btn.classList.remove('win-pop'), 700);
    }
    addStars(1);
    sfx('win');
    if (word) speak(word);
    toast(msg);
  }

  function wrong(btn) {
    btn?.classList.remove('is-wrong');
    void btn?.offsetWidth;
    btn?.classList.add('is-wrong');
    sfx('no');
    setTimeout(() => btn?.classList.remove('is-wrong'), 450);
    toast('جرّب مرة تانية 😊');
  }

  /* ---------- الصوت ---------- */
  let audioCtx = null;
  function getAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur = .12, type = 'sine', delay = 0, vol = .12) {
    if (!state.sound) return;
    try {
      const ctx = getAudio();
      if (!ctx) return;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      const t = ctx.currentTime + delay;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + .015);
      gain.gain.exponentialRampToValueAtTime(.0001, t + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + dur + .03);
    } catch (_) {}
  }

  function sfx(name) {
    if (name === 'win')     { tone(523, .11, 'sine', 0); tone(659, .11, 'sine', .08); tone(784, .18, 'sine', .16); }
    if (name === 'no')      { tone(190, .18, 'triangle', 0, .09); }
    if (name === 'click')   { tone(680, .07, 'sine', 0, .07); }
    if (name === 'fanfare') { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, .22, 'triangle', i * .12, .1)); }
  }

  /* نطق الكلمات: نختار صوتًا عربيًا لو موجود */
  let voices = [];
  function loadVoices() { try { voices = speechSynthesis.getVoices(); } catch (_) {} }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  function speak(text) {
    if (!state.sound || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = voices.find(x => /^ar-EG/i.test(x.lang)) || voices.find(x => /^ar/i.test(x.lang));
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'ar-EG'; }
      u.rate = .78; u.pitch = 1.1;
      speechSynthesis.speak(u);
    } catch (_) {}
  }

  /* ---------- إدارة المراحل ---------- */
  const STAGES = [
    { title: 'أول الكلمة أ',   hint: 'دوّر على الصورة اللي أول حرف من اسمها ألف', run: stageFirst },
    { title: 'لاقي حرف أ',    hint: 'اضغط على حرف الألف بين الحروف التانية', run: stageLetter },
    { title: 'اختار الحرف',   hint: 'شوف أول حرف في الكلمة واختار زيّه', run: stageHear },
    { title: 'حطّ التشكيل',   hint: 'اختار الفتحة أو الضمة عشان تكمل الكلمة', run: stageSlot },
    { title: 'شجرة ولا سلة؟', hint: 'الصور اللي بـ أ تروح الشجرة، والباقي للسلة', run: stageSort },
    { title: 'وين الألف؟',    hint: 'دوّر على حرف أ داخل الكلمة', run: stageInside },
    { title: 'لعبة الذاكرة',  hint: 'قلب كرتين: صورة وكلمة متطابقة', run: stageMemory },
    { title: 'عُدّ الألف',    hint: 'كم كلمة تبدأ بـ أ في الصور؟', run: stageCount },
    { title: 'صيد الألف 🎣', hint: 'اضغط على كل الصور اللي تبدأ بـ أ وبعدين خلاص', run: stageCatch }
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
    show('play');
    $('#stageEyebrow').textContent = `المرحلة ${n + 1} من ${STAGES.length}`;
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
    sfx('win');
    sleep(1100).then(() => {
      if (state.stage === STAGES.length - 1) finishGame();
      else goStage(state.stage + 1);
    });
  }

  /* ===== ١ — أول الكلمة أ ===== */
  function stageFirst() {
    state.round = 0;
    state.pool = shuffle(ALEF.filter(w => w.pos === 'start'));
    nextFirst();
  }
  function nextFirst() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) state.pool = shuffle(ALEF.filter(w => w.pos === 'start'));
    const right = state.pool.pop();
    const opts = shuffle([right, ...pickN(OTHER, 3)]);
    $('#stageArea').innerHTML = qCard('أ', 'مين يبدأ بحرف الألف؟') +
      `<div class="choices four">${opts.map(w => photoChoice(w)).join('')}</div>`;
    $$('.choice', $('#stageArea')).forEach((btn, i) => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (opts[i] === right) {
        state.locked = true;
        correct(btn, `أحسنت! ${right.word} بـ أ`, right.word);
        sleep(950).then(() => { state.locked = false; nextFirst(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٢ — لاقي حرف أ ===== */
  function stageLetter() {
    state.round = 0;
    nextLetter();
  }
  function nextLetter() {
    if (state.round >= 4) return completeStage();
    state.round++;
    const tiles = shuffle([...pickN(OTHER_LETTERS, 8), 'أ']);
    $('#stageArea').innerHTML = qCard('أ', 'دوّر على حرف الألف') +
      `<div class="letter-grid">${tiles.map(l => `<button class="letter-tile" type="button" data-l="${l}">${l}</button>`).join('')}</div>`;
    $$('.letter-tile', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (btn.dataset.l === 'أ') {
        state.locked = true;
        correct(btn, 'أحسنت! هذا حرف الألف');
        sleep(850).then(() => { state.locked = false; nextLetter(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٣ — اختار الحرف من الكلمة (بدون صوت مزعج) ===== */
  function stageHear() {
    state.round = 0;
    state.pool = shuffle(ALEF_START);
    nextHear();
  }
  function nextHear() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) state.pool = shuffle(ALEF_START);
    const w = state.pool.pop();
    const h = w.h || 'a';
    $('#stageArea').innerHTML =
      `<div class="q-card"><img class="mini-photo" src="${PHOTOS[w.id] || ''}" alt="${w.word}">
         <h3>شوف أول حرف في <b>${marked(w)}</b> واختار زيّه</h3></div>
       <p class="stage-hint-small">الحرف الأول واضح عليه التشكيل — دوّر على اللي يشبهه</p>
       <div class="haraka-choices" style="margin-top:10px">${H_KEYS.map(k =>
         `<button class="haraka-choice" type="button" data-h="${k}"><b>${HARAKA[k].glyph}</b><small>${HARAKA[k].name}</small></button>`).join('')}</div>`;
    $$('.haraka-choice', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (btn.dataset.h === h) {
        state.locked = true;
        correct(btn, `أحسنت! ${marked(w)} أوله ${HARAKA[h].glyph}`);
        sleep(950).then(() => { state.locked = false; nextHear(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٤ — حطّ التشكيل ===== */
  function stageSlot() {
    state.round = 0;
    state.pool = shuffle(ALEF_START);
    nextSlot();
  }
  function nextSlot() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) state.pool = shuffle(ALEF_START);
    const w = state.pool.pop();
    const h = w.h || 'a';
    $('#stageArea').innerHTML =
      `<div class="q-card"><img class="mini-photo" src="${PHOTOS[w.id] || ''}" alt="${w.word}">
         <h3>اختار التشكيل اللي يكمل كلمة <b>${w.word}</b></h3>
         <button class="small-btn" id="hearWord" type="button">${speakerSvg} اسمع الكلمة</button></div>
       <div class="slot-word"><span class="lead-letter">أ</span><span class="slot" id="answerSlot"></span><span class="rest">${w.word.slice(1)}</span></div>
       <div class="haraka-choices" style="margin-top:18px">${H_KEYS.map(k =>
         `<button class="haraka-choice" type="button" data-h="${k}"><b>${HARAKA[k].glyph}</b><small>${HARAKA[k].name}</small></button>`).join('')}</div>`;
    $('#hearWord').addEventListener('click', () => speak(marked(w)));
    sleep(250).then(() => speak(marked(w)));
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

  /* ===== ٥ — شجرة الألف والسلة ===== */
  function stageSort() {
    state.round = 0;
    state.placed = 0;
    state.selected = null;
    const items = shuffle([...pickN(ALEF, 4), ...pickN(OTHER, 2)]);
    state.items = items;
    $('#stageArea').innerHTML = `
      <div class="sort-board">
        <div class="zone tree" data-zone="tree" role="button" tabindex="0">
          <div class="zone-title">شجرة الألف</div><div class="zone-sub">الصور اللي بـ أ</div>
          <div class="stickers" data-stickers="tree"></div></div>
        <div class="zone basket" data-zone="basket" role="button" tabindex="0">
          <div class="zone-title">السلة</div><div class="zone-sub">باقي الصور</div>
          <div class="stickers" data-stickers="basket"></div></div>
      </div>
      <div class="tray" id="tray">${items.map((w, i) => `
        <button class="sort-card" type="button" data-i="${i}" aria-label="${w.word}">
          <img src="${PHOTOS[w.id] || ''}" alt="${w.word}" draggable="false"><b>${w.word}</b>
        </button>`).join('')}</div>`;

    $$('.zone', $('#stageArea')).forEach(zone => {
      zone.addEventListener('click', () => {
        if (!state.selected) { toast('اختار صورة الأول 👆'); return; }
        placeSort(state.selected.el, items[state.selected.index], zone.dataset.zone);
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
      if (state.selected?.el === card) { state.selected = null; }
      else {
        card.classList.add('selected');
        state.selected = { el: card, index };
        sfx('click'); speak(item.word);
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
    const should = ALEF.some(w => w.id === item.id) ? 'tree' : 'basket';
    if (zoneName !== should) {
      card.classList.add('shake');
      zone.classList.remove('hit-no'); void zone.offsetWidth; zone.classList.add('hit-no');
      sfx('no'); toast('لا، جرّب مكان تاني');
      setTimeout(() => { card.classList.remove('shake'); zone.classList.remove('hit-no'); }, 450);
      return;
    }
    state.locked = true;
    card.classList.remove('selected'); card.classList.add('placed');
    state.selected = null;
    zone.classList.remove('hit-ok'); void zone.offsetWidth; zone.classList.add('hit-ok');
    $(`[data-stickers="${zoneName}"]`).insertAdjacentHTML('beforeend',
      `<img src="${PHOTOS[item.id] || ''}" alt="${item.word}">`);
    correct(card, `أحسنت! ${item.word}`, item.word);
    state.placed++;
    sleep(600).then(() => {
      state.locked = false;
      if (state.placed === state.items.length) completeStage();
    });
  }

  /* ===== ٦ — وين الألف؟ ===== */
  function stageInside() {
    state.round = 0;
    state.pool = shuffle(ALEF);
    nextInside();
  }
  function nextInside() {
    if (state.round >= 4) return completeStage();
    state.round++;
    if (!state.pool.length) state.pool = shuffle(ALEF);
    const w = state.pool.pop();
    const letters = Array.from(w.word);          // حروف فقط، من غير أي تشكيل
    const at = letters.indexOf('أ');
    $('#stageArea').innerHTML = qCard('أ', 'دوّر على حرف أ داخل الكلمة') +
      `<div class="word-tiles">${letters.map((l, i) =>
        `<button class="letter-tile" type="button" data-i="${i}">${l}</button>`).join('')}</div>
       <div class="q-card"><img class="mini-photo" src="${PHOTOS[w.id] || ''}" alt="${w.word}"><h3>${w.word}</h3></div>`;
    $$('.word-tiles .letter-tile', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (Number(btn.dataset.i) === at) {
        state.locked = true;
        correct(btn, `شاطر! الألف في ${w.word}`, w.word);
        sleep(900).then(() => { state.locked = false; nextInside(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٧ — الذاكرة ===== */
  function stageMemory() {
    const pairs = pickN(ALEF, 3);
    const cards = shuffle(pairs.flatMap(w => [
      { id: w.id, kind: 'photo', w }, { id: w.id, kind: 'word', w }
    ]));
    state.memory = { cards, first: null, busy: false, matched: new Set() };
    $('#stageArea').innerHTML = `<div class="memory-grid">${cards.map((c, i) => `
      <button class="memory-card" type="button" data-i="${i}" data-id="${c.id}" data-kind="${c.kind}">
        <span class="memory-inner">
          <span class="memory-face memory-front">أ</span>
          <span class="memory-face memory-back ${c.kind === 'word' ? 'word' : ''}">
            ${c.kind === 'photo' ? `<img src="${PHOTOS[c.id] || ''}" alt="${c.w.word}">` : c.w.word}
          </span>
        </span>
      </button>`).join('')}</div>`;

    $$('.memory-card', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      const m = state.memory;
      if (m.busy || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;
      btn.classList.add('flipped');
      sfx('click');
      if (!m.first) { m.first = btn; return; }
      m.second = btn; m.busy = true;
      const match = m.first.dataset.id === m.second.dataset.id;
      if (match) {
        const w = m.cards[Number(m.second.dataset.i)].w;
        addStars(1); sfx('win'); speak(w.word);
        toast(`مطابقة! ${w.word}`);
        sleep(550).then(() => {
          m.first.classList.add('matched'); m.second.classList.add('matched');
          m.matched.add(m.first.dataset.id);
          m.first = m.second = null; m.busy = false;
          if (m.matched.size === 3) completeStage();
        });
      } else {
        sfx('no');
        sleep(850).then(() => {
          m.first.classList.remove('flipped'); m.second.classList.remove('flipped');
          m.first = m.second = null; m.busy = false;
        });
      }
    }));
  }

  /* ===== ٨ — عُدّ الألف ===== */
  function stageCount() {
    state.round = 0;
    nextCount();
  }
  function nextCount() {
    if (state.round >= 4) return completeStage();
    state.round++;
    const n = pick([1, 2, 3]);
    const cards = shuffle([...pickN(ALEF.filter(w => w.pos === 'start'), n), ...pickN(OTHER, 5 - n)]);
    $('#stageArea').innerHTML = qCard('؟', 'كم كلمة تبدأ بـ أ؟') +
      `<div class="count-row">${cards.map(w => `
        <div class="count-photo"><img src="${PHOTOS[w.id] || ''}" alt="${w.word}"><b>${w.word}</b></div>`).join('')}</div>
       <div class="number-choices">${[1, 2, 3].map(k =>
        `<button class="number-choice" type="button" data-n="${k}">${k}</button>`).join('')}</div>`;
    $$('.number-choice', $('#stageArea')).forEach(btn => btn.addEventListener('click', () => {
      if (state.locked) return;
      if (Number(btn.dataset.n) === n) {
        state.locked = true;
        correct(btn, `صح! فيه ${n} كلمة بـ أ`);
        sleep(950).then(() => { state.locked = false; nextCount(); });
      } else wrong(btn);
    }));
  }

  /* ===== ٩ — صيد الألف (بدون أي نطق) ===== */
  function stageCatch() {
    state.round = 0;
    nextCatch();
  }
  function nextCatch() {
    if (state.round >= 4) return completeStage();
    state.round++;
    const rights = pickN(ALEF_START, 3);
    const cards = shuffle([...rights, ...pickN(OTHER, 3)]);
    const caught = new Set();
    $('#stageArea').innerHTML = qCard('أ', 'اصطد كل الصور اللي أولها أ') +
      `<div class="choices four">${cards.map(w => photoChoice(w)).join('')}</div>
       <div class="q-card catch-bar">
         <b id="caughtCount">٠ من ٣</b>
         <button class="primary-btn" id="doneCatch" type="button">خلاص ✓</button>
       </div>`;

    $$('.choice', $('#stageArea')).forEach((btn, i) => btn.addEventListener('click', () => {
      if (state.locked) return;
      const w = cards[i];
      if (ALEF_START.some(a => a.id === w.id)) {
        if (caught.has(w.id)) { toast('اصطدتها قبل كده 😉'); return; }
        caught.add(w.id);
        btn.classList.add('caught');
        addStars(1); sfx('win');
        $('#caughtCount').textContent = `${caught.size} من ٣`;
        toast(`${w.word} — ألف صح!`);
      } else {
        btn.classList.add('is-wrong'); sfx('no');
        toast(`${w.word} مش بـ أ`);
        setTimeout(() => btn.classList.remove('is-wrong'), 450);
      }
    }));

    $('#doneCatch').addEventListener('click', () => {
      if (state.locked) return;
      if (caught.size < 3) { toast('لازم تصطد ٣ صور الأول 🎯'); return; }
      state.locked = true;
      correct($('#doneCatch'), 'صيدت كل الألفات! 🎣');
      sleep(1000).then(() => { state.locked = false; nextCatch(); });
    });
  }

  /* ===== النهاية ===== */
  function finishGame() {
    const key = 'alef-game-best';
    let best = 0;
    try { best = Number(localStorage.getItem(key)) || 0; } catch (_) {}
    if (state.stars > best) {
      best = state.stars;
      try { localStorage.setItem(key, String(best)); } catch (_) {}
    }
    $('#finishText').textContent = `جمعت ${state.stars} نجوم — أفضل نتيجة: ${best} ⭐`;
    $('#finalStars').textContent = '★'.repeat(Math.min(14, Math.max(1, Math.round(state.stars / 4))));
    show('finish');
    sfx('fanfare'); confetti(100);
    speak('أحسنت! خلصت مغامرة حرف الألف');
  }

  /* ===== أحداث عامة ===== */
  $('#startBtn').addEventListener('click', () => { sfx('click'); addStars(-state.stars); goStage(0); });
  $('#replayBtn').addEventListener('click', () => { sfx('click'); addStars(-state.stars); goStage(0); });
  $('#homeBtn').addEventListener('click', () => { sfx('click'); show('intro'); });

  $('#soundBtn').addEventListener('click', () => {
    state.sound = !state.sound;
    const btn = $('#soundBtn');
    btn.classList.toggle('off', !state.sound);
    btn.setAttribute('aria-label', state.sound ? 'إيقاف الصوت' : 'تشغيل الصوت');
    if (!state.sound && 'speechSynthesis' in window) speechSynthesis.cancel();
    if (state.sound) sfx('click');
  });

  $('#nameBtn').addEventListener('click', () => {
    sfx('click'); speak('حرف الألف'); toast('حرف الألف');
  });

  $('#prevStage').addEventListener('click', () => {
    sfx('click');
    if (state.stage > 0) goStage(state.stage - 1);
    else show('intro');
  });
  $('#skipStage').addEventListener('click', () => {
    sfx('click');
    if (state.stage < STAGES.length - 1) goStage(state.stage + 1);
    else finishGame();
  });

  $$('.haraka').forEach(btn => btn.addEventListener('click', () => {
    const h = btn.dataset.haraka;
    $$('.haraka').forEach(b => b.classList.remove('playing'));
    btn.classList.add('playing');
    setTimeout(() => btn.classList.remove('playing'), 700);
    toast(`${HARAKA[h].glyph} — ${HARAKA[h].name}`);
  }));

  $('#score').textContent = '0';
})();
