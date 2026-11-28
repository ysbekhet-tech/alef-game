# رفع اللعبة على GitHub Pages

اللعبة جاهزة للرفع كما هي — كل المسارات نسبية (`styles.css`, `data.js`, `photos.js`, `app.js`, `images/`)، فستشتغل على `https://<username>.github.io/<repo>/` مباشرة. المستودع الحالي `ysbekhet-tech/alef-game` واللينك `https://ysbekhet-tech.github.io/alef-game/` بيفضلوا زي ما هما، واتغير بس عنوان اللعبة إلى «لعبة الحروف».

## الطريقة الأسهل (من الموقع، بدون أوامر)

1. افتح <https://github.com/new> وسجّل الدخول.
2. اكتب اسم المستودع مثل `alef-game` وخلّيه **Public**، و**ما تضفش** README أو license (اتركه فاضي).
3. اضغط **Create repository**.
4. في الصفحة اللي بعدها اضغط **uploading an existing file** (أو **Add file → Upload files**) واسحب كل الملفات الموجودة في هذا المجلد (بعد فك الـ zip)، ومنها مجلد `images`.
5. اضغط **Commit changes**.
6. روح **Settings → Pages** (من شريط المستودع).
7. تحت **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` و **/(root)**
   - اضغط **Save**.
8. بعد دقيقة أو اتنين افتح اللينك:
   `https://<username>.github.io/alef-game/`

> بدّل `<username>` باسم حسابك و `alef-game` باسم المستودع اللي اخترته.

## طريقة سطر الأوامر (المجلد مُهيّأ كـ Git بالفعل)

من داخل مجلد `alef-game`:

```bash
git remote add origin https://github.com/<username>/alef-game.git
git branch -M main
git push -u origin main
```

بعدين نفس الخطوة ٦ و٧ فوق.

## ملاحظات

- `server.js` و`fetch-photos.js` أدوات تطوير فقط، مش محتاجين على GitHub Pages.
- لو الصور ما ظهرتش، تأكد إن مجلد `images/` اترفع بالكامل (١٥٩ صورة حقيقية).
- عشان خيار «تثبيت» يظهر في Chrome، لازم ترفع كمان `manifest.json` و`sw.js` ومجلد `icons/` (الأيقونتان 192 و512). المسارات نسبية فشتغلوا تحت `/alef-game/` تلقائيًا.
- لعبة الأرقام والجمع في مجلد `numbers/`، لينكها `https://ysbekhet-tech.github.io/alef-game/numbers/`. ارفع المجلد كامل (`index.html` و`styles.css` و`app.js`).
- بنك الأسئلة في مجلد `quiz/`، لينكه `https://ysbekhet-tech.github.io/alef-game/quiz/`. ارفع المجلد كامل (`index.html` و`styles.css` و`data.js` و`app.js`).
- لتحديث اللعبة لاحقًا: ارفع الملفات المعدّلة تاني أو اعمل `git add . && git commit -m "update" && git push`.
