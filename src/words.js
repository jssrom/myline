/*
 * The words that can be translated on a card, and the language of each person.
 * كلمات البطاقة ولغة كل شخص. لا تضف ترجمة لم يراجعها متحدث باللغة.
 */
(function (root) {
  'use strict';
  const WORDS = Object.create(null);
  `الاسم|Name|نام|नाम|নাম
  الموظف|Employee|ملازم|कर्मचारी|কর্মচারী
  العامل|Worker|کارکن|कामगार|কর্মী
  المكان|Place|جگہ|जगह|জায়গা
  الفرع|Branch|شاخ|शाखा|শাখা
  الموقع|Site|سائٹ|साइट|সাইট
  المخزن|Warehouse|گودام|गोदाम|গুদাম
  المطبخ|Kitchen|باورچی خانہ|रसोई|রান্নাঘর
  المحل|Shop|دکان|दुकान|দোকান
  الأحد|Sunday|اتوار|रविवार|রবিবার
  الاثنين|Monday|پیر|सोमवार|সোমবার
  الثلاثاء|Tuesday|منگل|मंगलवार|মঙ্গলবার
  الأربعاء|Wednesday|بدھ|बुधवार|বুধবার
  الخميس|Thursday|جمعرات|गुरुवार|বৃহস্পতিবার
  الجمعة|Friday|جمعہ|शुक्रवार|শুক্রবার
  السبت|Saturday|ہفتہ|शनिवार|শনিবার
  صباح|Morning|صبح|सुबह|সকাল
  مساء|Evening|شام|शाम|সন্ধ্যা
  ليل|Night|رات|रात|রাত
  راحة|Day off|چھٹی|छुट्टी|ছুটি
  إجازة|Leave|چھٹی|छुट्टी|ছুটি
  الساعات|Hours|گھنٹے|घंटे|ঘণ্টা
  ملاحظة|Note|نوٹ|टिप्पणी|মন্তব্য
  الراتب|Salary|تنخواہ|वेतन|বেতন
  الإضافي|Overtime|اوور ٹائم|ओवरटाइम|ওভারটাইম
  الخصم|Deduction|کٹوتی|कटौती|কর্তন
  الصافي|Net pay|خالص تنخواہ|कुल देय|নিট বেতন
  المجموع|Total|کل|कुल|মোট
  المناوبات هذا الأسبوع|Shifts this week|اس ہفتے کی شفٹیں|इस सप्ताह की शिफ्ट|এই সপ্তাহের শিফট`
    .split('\n').forEach(l => { const [ar, en, ur, hi, bn] = l.trim().split('|'); WORDS[ar] = WORDS[en.toLowerCase()] = { ar, en, ur, hi, bn }; });
  WORDS.off = WORDS['day off'];
  const LANGS = { 'english': 'en', 'إنجليزي': 'en', 'انجليزي': 'en', 'أردو': 'ur', 'اردو': 'ur', 'urdu': 'ur', 'هندي': 'hi', 'hindi': 'hi', 'بنغالي': 'bn', 'bengali': 'bn', 'bangla': 'bn', 'عربي': 'ar', 'arabic': 'ar' };
  const isLangCol = h => /^(اللغة|لغة|language|lang)$/i.test(h);
  
  /** The language for one row: from its language column, or '' to leave the words as they are. */
  function langOf(head, row) { const j = head.findIndex(isLangCol); return j < 0 ? '' : LANGS[(row[j] || '').toLowerCase()] || ''; }

  /** A word that is not in the list stays as it is, and goes into `missed`. Nothing is guessed. */
  function translate(t, L, missed) {
    if (!L || !t) return t;
    const d = WORDS[t] || WORDS[t.toLowerCase()]; if (d && d[L]) return d[L];
    const arabic = /[\u0600-\u06ff]/.test(t);
    if (missed && (arabic ? L !== 'ar' : /[a-z]{2}/i.test(t) && L !== 'en')) missed.add(t);
    return t;
  }

  // Words that the person adds, on top of the list above. They win over it, and can be taken back.
  const BUILT = Object.assign(Object.create(null), WORDS);
  function addWord(word, L, text) { const home = /[\u0600-\u06ff]/.test(word) ? 'ar' : 'en'; WORDS[word] = { ...(WORDS[word] || WORDS[word.toLowerCase()]), [home]: word, [L]: text }; if (home === 'en') WORDS[word.toLowerCase()] = WORDS[word]; }
  function resetWords() { for (const k of Object.keys(WORDS)) if (BUILT[k]) WORDS[k] = BUILT[k]; else delete WORDS[k]; }

  const api = { WORDS, LANGS, isLangCol, langOf, translate, addWord, resetWords };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
