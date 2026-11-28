/* بيانات حروف اللغة العربية — ٢٨ حرفًا */
/* pos: start = أول الكلمة | middle = وسطها | end = آخرها */
/* h: حركة الحرف الأول (a فتحة / i كسرة / u ضمة) — تُستخدم مع start فقط */

window.LETTERS = [
  { key: 'ا', name: 'ألف', words: [
    { id: 'arneb', word: 'أرنب', h: 'a', pos: 'start' },
    { id: 'asad', word: 'أسد', h: 'a', pos: 'start' },
    { id: 'anf', word: 'أنف', h: 'a', pos: 'start' },
    { id: 'arz', word: 'أرز', h: 'u', pos: 'start' },
    { id: 'ras', word: 'رأس', h: 'a', pos: 'middle' },
    { id: 'lisan', word: 'لسان', h: 'a', pos: 'middle' },
    { id: 'bab', word: 'باب', h: 'a', pos: 'middle' },
    { id: 'ana', word: 'أنا', h: 'a', pos: 'end' },
    { id: 'qara', word: 'قرأ', h: 'a', pos: 'end' }
  ]},
  { key: 'ب', name: 'باء', words: [
    { id: 'bab', word: 'باب', h: 'a', pos: 'start' },
    { id: 'bayt', word: 'بيت', h: 'a', pos: 'start', article: 'House' },
    { id: 'bent', word: 'بنت', h: 'i', pos: 'start' },
    { id: 'laban', word: 'لبن', h: 'a', pos: 'middle' },
    { id: 'maktaba', word: 'مكتبة', h: 'a', pos: 'middle', article: 'Library' },
    { id: 'sabura', word: 'سبورة', h: 'a', pos: 'middle', article: 'Blackboard' },
    { id: 'kitab', word: 'كتاب', h: 'a', pos: 'end', article: 'Book' },
    { id: 'qalb', word: 'قلب', h: 'a', pos: 'end', article: 'Heart' }
  ]},
  { key: 'ت', name: 'تاء', words: [
    { id: 'tuffaha', word: 'تفاحة', h: 'u', pos: 'start' },
    { id: 'tamar', word: 'تمر', h: 'a', pos: 'start', article: 'Date (fruit)' },
    { id: 'tawt', word: 'توت', h: 'u', pos: 'start', article: 'Mulberry' },
    { id: 'kitab', word: 'كتاب', h: 'a', pos: 'middle', article: 'Book' },
    { id: 'maktaba', word: 'مكتبة', h: 'a', pos: 'middle', article: 'Library' },
    { id: 'bayt', word: 'بيت', h: 'a', pos: 'end', article: 'House' },
    { id: 'bent', word: 'بنت', h: 'a', pos: 'end' },
    { id: 'zayt', word: 'زيت', h: 'a', pos: 'end', article: 'Olive oil' }
  ]},
  { key: 'ث', name: 'ثاء', words: [
    { id: 'dhib', word: 'ثعلب', h: 'a', pos: 'start', article: 'Fox' },
    { id: 'thalj', word: 'ثلج', h: 'a', pos: 'start', article: 'Snow' },
    { id: 'thamar', word: 'ثمر', h: 'a', pos: 'start', article: 'Fruit' },
    { id: 'mithlath', word: 'مثلث', h: 'a', pos: 'middle', article: 'Triangle' },
    { id: 'athath', word: 'أثاث', h: 'a', pos: 'middle', article: 'Furniture' },
    { id: '3uth', word: 'عث', h: 'a', pos: 'end', article: 'Moth' }
  ]},
  { key: 'ج', name: 'جيم', words: [
    { id: 'jamal', word: 'جمل', h: 'a', pos: 'start' },
    { id: 'jabal', word: 'جبل', h: 'a', pos: 'start', article: 'Mountain' },
    { id: 'jaras', word: 'جرس', h: 'a', pos: 'start', article: 'Bell' },
    { id: 'rajul', word: 'رجل', h: 'a', pos: 'middle', article: 'Man' },
    { id: 'sajada', word: 'سجادة', h: 'a', pos: 'middle', article: 'Carpet' },
    { id: 'taj', word: 'تاج', h: 'a', pos: 'end', article: 'Crown' },
    { id: 'dajaj', word: 'دجاج', h: 'a', pos: 'end', article: 'Chicken' }
  ]},
  { key: 'ح', name: 'حاء', words: [
    { id: 'hisan', word: 'حصان', h: 'i', pos: 'start' },
    { id: 'halib', word: 'حليب', h: 'a', pos: 'start', article: 'Milk' },
    { id: 'hut', word: 'حوت', h: 'u', pos: 'start', article: 'Whale' },
    { id: 'ahmar', word: 'أحمر', h: 'a', pos: 'middle', article: 'Red' },
    { id: 'tuffaha', word: 'تفاحة', h: 'a', pos: 'middle' },
    { id: 'bahr', word: 'بحر', h: 'a', pos: 'middle', article: 'Sea' },
    { id: 'lawhe', word: 'لوح', h: 'a', pos: 'end', article: 'Blackboard' },
    { id: 'misbah', word: 'مصباح', h: 'a', pos: 'end', article: 'Lamp' }
  ]},
  { key: 'خ', name: 'خاء', words: [
    { id: 'kharof', word: 'خروف', h: 'a', pos: 'start' },
    { id: 'khubz', word: 'خبز', h: 'u', pos: 'start', article: 'Bread' },
    { id: 'khiyar', word: 'خيار', h: 'i', pos: 'start', article: 'Cucumber' },
    { id: 'akhdar', word: 'أخضر', h: 'a', pos: 'middle', article: 'Green' },
    { id: 'makhbaz', word: 'مخبز', h: 'a', pos: 'middle', article: 'Bakery' },
    { id: 'battikh', word: 'بطيخ', h: 'a', pos: 'end', article: 'Watermelon' },
    { id: 'akh', word: 'أخ', h: 'a', pos: 'end' }
  ]},
  { key: 'د', name: 'دال', words: [
    { id: 'dajaj', word: 'دجاج', h: 'a', pos: 'start', article: 'Chicken' },
    { id: 'dub', word: 'دب', h: 'u', pos: 'start', article: 'Bear' },
    { id: 'dud', word: 'دود', h: 'u', pos: 'start', article: 'Worm' },
    { id: 'madrasa', word: 'مدرسة', h: 'a', pos: 'middle', article: 'School' },
    { id: 'bandura', word: 'بندورة', h: 'a', pos: 'middle', article: 'Tomato' },
    { id: 'yad', word: 'يد', h: 'a', pos: 'end', article: 'Hand' },
    { id: 'walad', word: 'ولد', h: 'a', pos: 'end', article: 'Boy' }
  ]},
  { key: 'ذ', name: 'ذال', words: [
    { id: 'dheeb', word: 'ذئب', h: 'i', pos: 'start', article: 'Wolf' },
    { id: 'dhurra', word: 'ذرة', h: 'u', pos: 'start', article: 'Maize' },
    { id: 'dhahab', word: 'ذهب', h: 'a', pos: 'start', article: 'Gold' },
    { id: 'badhra', word: 'بذرة', h: 'a', pos: 'middle', article: 'Seed' },
    { id: 'odhn', word: 'أذن', h: 'a', pos: 'middle' },
    { id: 'ladhidh', word: 'لذيذ', h: 'a', pos: 'end', article: 'Dessert' }
  ]},
  { key: 'ر', name: 'راء', words: [
    { id: 'ras', word: 'رأس', h: 'a', pos: 'start' },
    { id: 'rumman', word: 'رمان', h: 'u', pos: 'start', article: 'Pomegranate' },
    { id: 'risha', word: 'ريشة', h: 'i', pos: 'start', article: 'Feather' },
    { id: 'shajara', word: 'شجرة', h: 'a', pos: 'middle', article: 'Tree' },
    { id: 'qird', word: 'قرد', h: 'a', pos: 'middle' },
    { id: 'qamar', word: 'قمر', h: 'a', pos: 'end' },
    { id: 'hajar', word: 'حجر', h: 'a', pos: 'end', article: 'Stone' }
  ]},
  { key: 'ز', name: 'زاي', words: [
    { id: 'zurafa', word: 'زرافة', h: 'a', pos: 'start' },
    { id: 'zayt', word: 'زيت', h: 'a', pos: 'start', article: 'Olive oil' },
    { id: 'zahra', word: 'زهرة', h: 'a', pos: 'start', article: 'Flower' },
    { id: 'jazar', word: 'جزر', h: 'a', pos: 'middle', article: 'Carrot' },
    { id: 'mawza', word: 'موزة', h: 'a', pos: 'middle', article: 'Banana' },
    { id: 'mawz', word: 'موز', h: 'a', pos: 'end', article: 'Banana' },
    { id: 'jaws', word: 'جوز', h: 'a', pos: 'end', article: 'Walnut' }
  ]},
  { key: 'س', name: 'سين', words: [
    { id: 'samaka', word: 'سمكة', h: 'a', pos: 'start' },
    { id: 'sa3a', word: 'ساعة', h: 'a', pos: 'start', article: 'Clock' },
    { id: 'sama', word: 'سماء', h: 'a', pos: 'start', article: 'Sky' },
    { id: 'asad', word: 'أسد', h: 'a', pos: 'middle' },
    { id: 'kursi', word: 'كرسي', h: 'a', pos: 'middle' },
    { id: 'shams', word: 'شمس', h: 'a', pos: 'end' },
    { id: 'fass', word: 'فأس', h: 'a', pos: 'end', article: 'Axe' }
  ]},
  { key: 'ش', name: 'شين', words: [
    { id: 'shams', word: 'شمس', h: 'a', pos: 'start' },
    { id: 'shajara', word: 'شجرة', h: 'a', pos: 'start', article: 'Tree' },
    { id: 'shabak', word: 'شباك', h: 'u', pos: 'start' },
    { id: 'misht', word: 'مشط', h: 'a', pos: 'middle', article: 'Comb' },
    { id: '3ashb', word: 'عشب', h: 'a', pos: 'middle', article: 'Grass' },
    { id: '3ush', word: 'عش', h: 'a', pos: 'end', article: 'Nest' },
    { id: 'qash', word: 'قش', h: 'a', pos: 'end', article: 'Hay' }
  ]},
  { key: 'ص', name: 'صاد', words: [
    { id: 'sunduq', word: 'صندوق', h: 'u', pos: 'start', article: 'Box' },
    { id: 'saffara', word: 'صفارة', h: 'a', pos: 'start', article: 'Whistle' },
    { id: 'sarukh', word: 'صاروخ', h: 'a', pos: 'start', article: 'Rocket' },
    { id: 'misbah', word: 'مصباح', h: 'a', pos: 'middle', article: 'Lamp' },
    { id: 'qissa', word: 'قصة', h: 'a', pos: 'middle', article: 'Story' },
    { id: 'qass', word: 'قص', h: 'a', pos: 'end', article: 'Haircut' }
  ]},
  { key: 'ض', name: 'ضاد', words: [
    { id: 'difda3', word: 'ضفدع', h: 'u', pos: 'start', article: 'Frog' },
    { id: 'daw', word: 'ضوء', h: 'a', pos: 'start', article: 'Light' },
    { id: 'dirs', word: 'ضرس', h: 'i', pos: 'start', article: 'Tooth' },
    { id: 'radi3', word: 'رضيع', h: 'a', pos: 'middle', article: 'Baby' },
    { id: 'madgh', word: 'مضغ', h: 'a', pos: 'middle', article: 'Chewing gum' },
    { id: '3add', word: 'عض', h: 'a', pos: 'end', article: 'Bite' }
  ]},
  { key: 'ط', name: 'طاء', words: [
    { id: 'taira', word: 'طائرة', h: 'a', pos: 'start' },
    { id: 'tifl', word: 'طفل', h: 'i', pos: 'start', article: 'Child' },
    { id: 'tawila', word: 'طاولة', h: 'a', pos: 'start', article: 'Table' },
    { id: 'batta', word: 'بطة', h: 'a', pos: 'middle', article: 'Duck' },
    { id: 'matar', word: 'مطر', h: 'a', pos: 'middle', article: 'Rain' },
    { id: 'qitt', word: 'قط', h: 'a', pos: 'end', article: 'Cat' },
    { id: 'bisat', word: 'بساط', h: 'a', pos: 'end', article: 'Carpet' }
  ]},
  { key: 'ظ', name: 'ظاء', words: [
    { id: 'zill', word: 'ظل', h: 'i', pos: 'start', article: 'Shadow' },
    { id: 'zarf', word: 'ظرف', h: 'a', pos: 'start', article: 'Envelope' },
    { id: 'zabi', word: 'ظبي', h: 'a', pos: 'start', article: 'Gazelle' },
    { id: 'nazara', word: 'نظارة', h: 'a', pos: 'middle', article: 'Glasses' },
    { id: 'mizalla', word: 'مظلة', h: 'a', pos: 'middle', article: 'Umbrella' }
  ]},
  { key: 'ع', name: 'عين', words: [
    { id: 'inab', word: 'عنب', h: 'a', pos: 'start', article: 'Grape' },
    { id: '3ayn', word: 'عين', h: 'a', pos: 'start', article: 'Eye' },
    { id: '3ashb', word: 'عشب', h: 'a', pos: 'start', article: 'Grass' },
    { id: 'ma3taf', word: 'معطف', h: 'a', pos: 'middle', article: 'Coat' },
    { id: 'sham3a', word: 'شمعة', h: 'a', pos: 'middle', article: 'Candle' },
    { id: 'sham3', word: 'شمع', h: 'a', pos: 'end', article: 'Candle' }
  ]},
  { key: 'غ', name: 'غين', words: [
    { id: 'ghayma', word: 'غيمة', h: 'a', pos: 'start', article: 'Cloud' },
    { id: 'ghurfa', word: 'غرفة', h: 'u', pos: 'start', article: 'Room' },
    { id: 'ghurab', word: 'غراب', h: 'u', pos: 'start', article: 'Crow' },
    { id: 'aghnam', word: 'أغنام', h: 'a', pos: 'middle', article: 'Sheep' },
    { id: 'babagha', word: 'ببغاء', h: 'a', pos: 'middle', article: 'Parrot' }
  ]},
  { key: 'ف', name: 'فاء', words: [
    { id: 'far', word: 'فأر', h: 'a', pos: 'start', article: 'Mouse' },
    { id: 'fawakeh', word: 'فاكهة', h: 'a', pos: 'start', article: 'Fruit' },
    { id: 'fam', word: 'فم', h: 'a', pos: 'start', article: 'Mouth' },
    { id: 'tuffaha', word: 'تفاحة', h: 'a', pos: 'middle' },
    { id: 'safina', word: 'سفينة', h: 'a', pos: 'middle', article: 'Ship' },
    { id: 'kharof', word: 'خروف', h: 'a', pos: 'end' },
    { id: 'suf', word: 'صوف', h: 'a', pos: 'end', article: 'Wool' }
  ]},
  { key: 'ق', name: 'قاف', words: [
    { id: 'qitta', word: 'قطة', h: 'i', pos: 'start' },
    { id: 'qamar', word: 'قمر', h: 'a', pos: 'start' },
    { id: 'qalb', word: 'قلب', h: 'a', pos: 'start', article: 'Heart' },
    { id: 'baqara', word: 'بقرة', h: 'a', pos: 'middle', article: 'Cow' },
    { id: 'saqf', word: 'سقف', h: 'a', pos: 'middle', article: 'Roof' },
    { id: 'waraq', word: 'ورق', h: 'a', pos: 'end', article: 'Paper' },
    { id: 'suq', word: 'سوق', h: 'a', pos: 'end', article: 'Market' }
  ]},
  { key: 'ك', name: 'كاف', words: [
    { id: 'kursi', word: 'كرسي', h: 'u', pos: 'start' },
    { id: 'kitab', word: 'كتاب', h: 'i', pos: 'start', article: 'Book' },
    { id: 'kalb', word: 'كلب', h: 'a', pos: 'start' },
    { id: 'samaka', word: 'سمكة', h: 'a', pos: 'middle' },
    { id: 'shawka', word: 'شوكة', h: 'a', pos: 'middle', article: 'Fork' },
    { id: 'samak', word: 'سمك', h: 'a', pos: 'end', article: 'Fish' },
    { id: 'shawk', word: 'شوك', h: 'a', pos: 'end', article: 'Fork' }
  ]},
  { key: 'ل', name: 'لام', words: [
    { id: 'laban', word: 'لبن', h: 'a', pos: 'start' },
    { id: 'lisan', word: 'لسان', h: 'i', pos: 'start' },
    { id: 'lawz', word: 'لوز', h: 'a', pos: 'start', article: 'Almond' },
    { id: 'balah', word: 'بلح', h: 'a', pos: 'middle' },
    { id: 'qalb', word: 'قلب', h: 'a', pos: 'middle', article: 'Heart' },
    { id: 'jamal', word: 'جمل', h: 'a', pos: 'end' },
    { id: 'asal', word: 'عسل', h: 'a', pos: 'end', article: 'Honey' }
  ]},
  { key: 'م', name: 'ميم', words: [
    { id: 'mawz', word: 'موز', h: 'a', pos: 'start', article: 'Banana' },
    { id: 'matar', word: 'مطر', h: 'a', pos: 'start', article: 'Rain' },
    { id: 'madrasa', word: 'مدرسة', h: 'a', pos: 'start', article: 'School' },
    { id: 'qamar', word: 'قمر', h: 'a', pos: 'middle' },
    { id: 'shams', word: 'شمس', h: 'a', pos: 'middle' },
    { id: 'ta3am', word: 'طعام', h: 'a', pos: 'end', article: 'Food' },
    { id: 'thum', word: 'ثوم', h: 'a', pos: 'end', article: 'Garlic' }
  ]},
  { key: 'ن', name: 'نون', words: [
    { id: 'najm', word: 'نجم', h: 'a', pos: 'start' },
    { id: 'nahla', word: 'نحلة', h: 'a', pos: 'start', article: 'Bee' },
    { id: 'nur', word: 'نور', h: 'u', pos: 'start', article: 'Light' },
    { id: 'inab', word: 'عنب', h: 'a', pos: 'middle', article: 'Grape' },
    { id: 'bandura', word: 'بندورة', h: 'a', pos: 'middle', article: 'Tomato' },
    { id: '3ayn', word: 'عين', h: 'a', pos: 'end', article: 'Eye' },
    { id: 'laban', word: 'لبن', h: 'a', pos: 'end' }
  ]},
  { key: 'ه', name: 'هاء', words: [
    { id: 'hatif', word: 'هاتف', h: 'a', pos: 'start', article: 'Telephone' },
    { id: 'haram', word: 'هرم', h: 'a', pos: 'start', article: 'Pyramid' },
    { id: 'hadiyya', word: 'هدية', h: 'a', pos: 'start', article: 'Gift' },
    { id: 'sahm', word: 'سهم', h: 'a', pos: 'middle', article: 'Arrow' },
    { id: 'nahr', word: 'نهر', h: 'a', pos: 'middle', article: 'River' },
    { id: 'wajh', word: 'وجه', h: 'a', pos: 'end', article: 'Face' }
  ]},
  { key: 'و', name: 'واو', words: [
    { id: 'warda', word: 'وردة', h: 'a', pos: 'start' },
    { id: 'walad', word: 'ولد', h: 'a', pos: 'start', article: 'Boy' },
    { id: 'waraqa', word: 'ورقة', h: 'a', pos: 'start', article: 'Paper' },
    { id: 'lawn', word: 'لون', h: 'a', pos: 'middle', article: 'Color' },
    { id: 'mawz', word: 'موز', h: 'a', pos: 'middle', article: 'Banana' },
    { id: 'jarw', word: 'جرو', h: 'a', pos: 'end', article: 'Puppy' }
  ]},
  { key: 'ي', name: 'ياء', words: [
    { id: 'yad', word: 'يد', h: 'a', pos: 'start', article: 'Hand' },
    { id: 'yawm', word: 'يوم', h: 'a', pos: 'start', article: 'Day' },
    { id: 'yamama', word: 'يمامة', h: 'a', pos: 'start', article: 'Dove' },
    { id: 'fil', word: 'فيل', h: 'a', pos: 'middle', article: 'Elephant' },
    { id: 'zayt', word: 'زيت', h: 'a', pos: 'middle', article: 'Olive oil' },
    { id: 'shay', word: 'شاي', h: 'a', pos: 'end', article: 'Tea' }
  ]}
];
