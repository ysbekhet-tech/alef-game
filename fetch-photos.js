/* أداة تطوير: تجلب صورًا حقيقية من ويكيبيديا وتحفظها محليًا.
   التشغيل مرة واحدة: node fetch-photos.js ثم افتح index.html */
const fs = require('fs');
const path = require('path');

const IMG_DIR = path.join(__dirname, 'images');
if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true });

/* الاسم على اليمين هو عنوان مقالة ويكيبيديا Inglish اللي بناخد صورته */
const ARTICLES = {
  arneb: 'Rabbit', asad: 'Lion', odhn: 'Ear', anf: 'Nose', arz: 'Rice',
  akh: 'Brother', ab: 'Father', um: 'Mother', ana: 'Child', okht: 'Sister',
  al3ab: 'Toy', alwan: 'Color', ras: 'Head', akl: 'Food', osra: 'Family',
  amal: 'Sunrise', kharof: 'Sheep', zurafa: 'Giraffe', lisan: 'Tongue',
  jamal: 'Camel', balah: 'Date (fruit)', samaka: 'Fish', bent: 'Girl',
  laban: 'Milk', hisan: 'Horse', najm: 'Star', qird: 'Macaque',
  shabak: 'Window', kursi: 'Chair',
  tuffaha: 'Apple', qitta: 'Cat', bab: 'Door', shams: 'Sun',
  qamar: 'Moon', kalb: 'Dog', taira: 'Airplane', warda: 'Flower',
  qara: 'Reading'
};

const UA = 'AlefKidsGame/1.0 (educational offline game; contact: local-user)';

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
  const failed = [];
  for (const [id, title] of Object.entries(ARTICLES)) {
    if (photos[id] && fs.existsSync(path.join(__dirname, photos[id]))) {
      console.log(`• ${id.padEnd(10)} موجود بالفعل`);
      continue;
    }
    try {
      const api = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
      const data = await getJson(api);
      const url = data.thumbnail?.source || data.originalimage?.source;
      if (!url) throw new Error('لا توجد صورة');
      const ext = (url.match(/\.(jpe?g|png|webp)(\?|$)/i) || [])[1] || 'jpg';
      const file = `${id}.${ext.toLowerCase() === 'JPEG' ? 'jpg' : ext.toLowerCase()}`;
      const bytes = await download(url, path.join(IMG_DIR, file));
      photos[id] = `images/${file}`;
      console.log(`✓ ${id.padEnd(10)} ${file} (${Math.round(bytes / 1024)}KB)`);
    } catch (e) {
      failed.push({ id, title, error: String(e) });
      console.log(`✗ ${id}: ${e}`);
    }
    await sleep(900);
  }
  fs.writeFileSync(path.join(__dirname, 'photos.js'),
    `/* صور حقيقية محلية من Wikimedia Commons — مولّدة بواسطة fetch-photos.js */\nwindow.PHOTOS = ${JSON.stringify(photos, null, 2)};\n`);
  console.log(`\nتم حفظ ${Object.keys(photos).length} صورة.`);
  if (failed.length) console.log('فشل:', failed);
})();
