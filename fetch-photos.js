/* أداة تطوير: تجلب صورًا حقيقية من ويكيبيديا لكل كلمات data.js وتحفظها محليًا.
   التشغيل: node fetch-photos.js ثم افتح index.html */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const IMG_DIR = path.join(__dirname, 'images');
if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true });

/* ل loader آمن: data.js بتكتب window.LETTERS */
let LETTERS = [];
try {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8'), ctx);
  LETTERS = Array.isArray(ctx.window.LETTERS) ? ctx.window.LETTERS : [];
} catch (e) {
  console.error('ماقدرتش أقرأ data.js:', e.message);
  process.exit(1);
}
if (!LETTERS.length) {
  console.error('data.js فاضي أو مفيهوش window.LETTERS');
  process.exit(1);
}

/* احتياطي للكلمات اللي ما كتبلهاش article في data.js */
const WORD_FALLBACK = {
  'بيت': 'House', 'كتاب': 'Book', 'قلب': 'Heart', 'شمس': 'Sun', 'قمر': 'Moon',
  'نجم': 'Star', 'سمكة': 'Fish', 'تفاحة': 'Apple', 'وردة': 'Flower', 'شجرة': 'Tree',
  'ماء': 'Water', 'طعام': 'Food', 'حليب': 'Milk', 'كلب': 'Dog', 'قطة': 'Cat',
  'حصان': 'Horse', 'جمل': 'Camel', 'كرسى': 'Chair', 'كرسي': 'Chair', 'طائرة': 'Airplane',
  'دراجة': 'Bicycle', 'سيارة': 'Car', 'قطار': 'Train', 'سفينة': 'Ship', 'قرد': 'Macaque',
  'زرافة': 'Giraffe', 'خروف': 'Sheep', 'أرنب': 'Rabbit', 'أسد': 'Lion', 'ذئب': 'Wolf',
  'ثعلب': 'Fox', 'فيل': 'Elephant', 'دب': 'Bear', 'بط': 'Duck', 'دجاج': 'Chicken',
  'بيضة': 'Egg', 'خبز': 'Bread', 'أرز': 'Rice', 'حليب': 'Milk', 'عسل': 'Honey',
  'برتقالة': 'Orange (fruit)', 'موز': 'Banana', 'عنب': 'Grape', 'توت': 'Blackberry',
  'ليمون': 'Lemon', 'طماطم': 'Tomato', 'بطاطس': 'Potato', 'جزر': 'Carrot',
  'تفاح': 'Apple', 'كرة': 'Ball', 'دمية': 'Doll', 'لعبة': 'Toy', 'مفتاح': 'Key',
  'باب': 'Door', 'شباك': 'Window', 'سرير': 'Bed', 'طاولة': 'Table', 'كرة قدم': 'Football',
  'ساعة': 'Clock', 'قلم': 'Pen', 'دفتر': 'Notebook', 'حقيبة': 'Backpack', 'مظلة': 'Umbrella',
  'جوال': 'Mobile phone', 'تلفاز': 'Television', 'مروحة': 'Fan', 'مصباح': 'Lamp',
  'طير': 'Bird', 'عصفور': 'Sparrow', 'ببغاء': 'Parrot', 'سمك': 'Fish', 'سلحفاة': 'Turtle',
  'ضفدع': 'Frog', 'أفعى': 'Snake', 'حوت': 'Whale', 'دولفين': 'Dolphin', 'نحلة': 'Bee',
  'فراشة': 'Butterfly', 'نمل': 'Ant', 'ذبابة': 'Fly', 'عندليب': 'Nightingale',
  'غابة': 'Forest', 'بحر': 'Sea', 'جبل': 'Mountain', 'نهر': 'River', 'سحابة': 'Cloud',
  'مطر': 'Rain', 'برق': 'Lightning', 'رعد': 'Thunder', 'ثلج': 'Snow', 'ريح': 'Wind',
  'قوس قزح': 'Rainbow', 'أرض': 'Earth', 'سماء': 'Sky', 'ليل': 'Night', 'نهار': 'Day',
  'صباح': 'Morning', 'مساء': 'Evening', 'طفل': 'Child', 'بنت': 'Girl', 'ولد': 'Boy',
  'أم': 'Mother', 'أب': 'Father', 'أخ': 'Brother', 'أخت': 'Sister', 'جد': 'Grandfather',
  'جدة': 'Grandmother', 'عائلة': 'Family', 'صديق': 'Friend', 'معلم': 'Teacher',
  'طبيب': 'Physician', 'شرطي': 'Police officer', 'طيار': 'Pilot', 'بحار': 'Sailor',
  'عامل': 'Worker', 'مزارع': 'Farmer', 'خباز': 'Baker', 'رسام': 'Painter',
  'قارئ': 'Reading', 'كاتب': 'Writing', 'رقص': 'Dance', 'غناء': 'Singing',
  'لعب': 'Play (activity)', 'نوم': 'Sleep', 'أكل': 'Eating', 'شرب': 'Drinking',
  'مشى': 'Walking', 'جري': 'Running', 'سباحة': 'Swimming', 'قفز': 'Jumping',
  'ابتسامة': 'Smile', 'فرح': 'Happiness', 'حزن': 'Sadness', 'غضب': 'Anger',
  'عين': 'Eye', 'أذن': 'Ear', 'أنف': 'Nose', 'فم': 'Mouth', 'يد': 'Hand',
  'رجل': 'Foot', 'شعر': 'Hair', 'رأس': 'Head', 'قلب': 'Heart', 'لسان': 'Tongue',
  'سن': 'Tooth', 'جلد': 'Skin', 'عظم': 'Bone', 'دم': 'Blood', 'صوت': 'Sound'
};

const UA = 'HarufKidsGame/1.0 (educational offline game; contact: local-user)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function request(url, binary = false) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) { await sleep(3000 * (attempt + 1)); continue; }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return binary ? Buffer.from(await res.arrayBuffer()) : res.json();
  }
  throw new Error('HTTP 429 بعد عدة محاولات');
}

const getJson = url => request(url);
const download = async (url, file) => {
  const buf = await request(url, true);
  fs.writeFileSync(file, buf);
  return buf.length;
};

(async () => {
  let photos = {};
  try {
    const old = fs.readFileSync(path.join(__dirname, 'photos.js'), 'utf8');
    photos = JSON.parse(old.match(/window\.PHOTOS = ([\s\S]*);/)[1]);
  } catch (_) {}

  /* عناوين بديلة للصور اللي مقالتها الأصلية ما ظهرتش أو اتعرضت 429 */
  const ARTICLE_OVERRIDES = {
    misbah: 'Incandescent light bulb', qissa: 'Fairy tale',
    tawila: 'Table (furniture)', suq: 'Marketplace', yawm: 'Daytime',
    qass: 'Barber', sham3a: 'Candle', sham3: 'Candle',
    hatif: 'Telephone', risha: 'Feather', dirs: 'Tooth'
  };

  const entries = [];
  const seen = new Set();
  for (const letter of LETTERS) {
    for (const w of letter.words || []) {
      if (!w.id || seen.has(w.id)) continue;
      seen.add(w.id);
      entries.push({ id: w.id, word: w.word, article: ARTICLE_OVERRIDES[w.id] || w.article || WORD_FALLBACK[w.word] });
    }
  }

  const failed = [];
  for (const { id, word, article } of entries) {
    if (photos[id] && fs.existsSync(path.join(__dirname, photos[id]))) {
      console.log(`• ${id.padEnd(12)} موجود بالفعل`);
      continue;
    }
    if (!article) {
      failed.push({ id, word, error: 'مفيش article في data.js' });
      console.log(`✗ ${id.padEnd(12)} مفيش article (${word})`);
      continue;
    }
    try {
      const api = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(article)}`;
      const data = await getJson(api);
      const url = data.thumbnail?.source || data.originalimage?.source;
      if (!url) throw new Error('لا توجد صورة');
      const ext = ((url.match(/\.(jpe?g|png|webp)(\?|$)/i) || [])[1] || 'jpg').toLowerCase();
      const file = `${id}.${ext === 'jpeg' ? 'jpg' : ext}`;
      const bytes = await download(url, path.join(IMG_DIR, file));
      photos[id] = `images/${file}`;
      console.log(`✓ ${id.padEnd(12)} ${file} (${Math.round(bytes / 1024)}KB)`);
    } catch (e) {
      failed.push({ id, word, article, error: String(e) });
      console.log(`✗ ${id.padEnd(12)} ${e}`);
    }
    await sleep(1600);
  }

  fs.writeFileSync(path.join(__dirname, 'photos.js'),
    `/* صور حقيقية محلية من Wikimedia Commons — مولّدة بواسطة fetch-photos.js */\n` +
    `window.PHOTOS = ${JSON.stringify(photos, null, 2)};\n`);
  console.log(`\nتم حفظ ${Object.keys(photos).length} صورة من أصل ${entries.length} كلمة.`);
  if (failed.length) console.log('فشل:', failed);
})();
