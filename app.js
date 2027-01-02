/*
 * The page: takes a table, lets the person choose, and shows the pictures.
 * الصفحة نفسها. القراءة والرسم والقفل في مجلد src.
 */
{
  'use strict';
  const { parse, clean, names, groups, fileName, tsv, count, diff, dirOf, WORDS, isLangCol, langOf, translate, addWord, resetWords, card, table, stack, qrOf, THEMES, FONTS, ALPHABET, b64, un64, zip, readExcel, isArabic, dayOf, wordKey, weekStart, shifts, ics, TIMES, contactCols, contactHeads, groupCols, phoneOf, mailOf, messageOf, waLink, mailLink, HELLO, postmanCode, TEMPLATE, readLink, previous, holds, quick, OPS, ruleName, sameValue, datesOf, daysTo, END, roster, addExactly, showSum, moneyCols, spending, totals, template, nameCol, monthOf, monthName, nextMonth, nextTitle, account, pay, standing, newMonth, handover, readHandover, joinMonths, replies, AWAY, awayText, plusDays, CONTACT, VERSION, NAME: BRAND, FIELDS, SETUP, setupPicture, workbook, TEMPLATES, mergeMonth, packMonth, unpackMonth, heroOf, packCard, unpackCard, readPhones, joinPhones, matchPhones, CREDIT } = TD;
  const OFF = new Set(TD.OFF.filter(k => !(window.TDShow || []).includes(k)));   // built, tested, and not shown
  const $ = id => document.getElementById(id);
  const el = (tag, set = {}, ...kids) => { const e = Object.assign(document.createElement(tag), set); e.append(...kids); return e; };
  const host = window.TDHost || {};   // the page can live inside another one that saves files in its own way
  const UI = document.documentElement.lang === 'en' ? 'en' : 'ar';   // the language of the page, which is not the language of the table
  const top_ = new URL(document.documentElement.dataset.top || './', location.href), at_ = f => new URL(f, top_).href;   // the English page lies one folder down
  const site = !host.save && /^https?:$/.test(location.protocol) ? at_('open.html') : '';   // where links lead, once the page is on the internet
  const stored = { get(k) { try { return localStorage.getItem('myline-' + k) || ''; } catch (e) { return ''; } }, set(k, v) { try { v ? localStorage.setItem('myline-' + k, v) : localStorage.removeItem('myline-' + k); } catch (e) { /* the browser keeps nothing: fine */ } } };
  const rowsWord = n => count(n, 'سطر', 'سطران', 'أسطر', 'سطرًا');

  const localDay = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };

  const SAMPLES = {
    grades: { name: 'درجات صف', title: 'الصف السابع، الأسبوع 14', text: 'الاسم\tالحضور من 10\tالواجب من 20\tالمشاركة من 10\tالاختبار من 60\tالمجموع من 100\nسالم\t9\t17\t8\t51\t85\nمريم\t10\t19\t9\t55\t93\nخالد\t8\t14\t7\t44\t73\nنور\t10\t18\t10\t52\t90\nيوسف\t7\t15\t6\t39\t67\nليان\t9\t20\t9\t57\t95', past: 'الاسم\tالحضور من 10\tالواجب من 20\tالمشاركة من 10\tالاختبار من 60\tالمجموع من 100\nسالم\t8\t15\t8\t44\t75\nمريم\t10\t18\t9\t54\t91\nخالد\t9\t14\t7\t48\t78\nنور\t10\t18\t10\t52\t90\nيوسف\t6\t11\t5\t33\t55\nليان\t9\t19\t9\t56\t93' },
    shifts: { name: 'مناوبات', title: 'المناوبات هذا الأسبوع', lang: 'col', text: 'الاسم\tاللغة\tالمكان\tالأحد\tالاثنين\tالثلاثاء\tالأربعاء\tالخميس\tالساعات\nRahim\tبنغالي\tالمخزن\tصباح\tصباح\tمساء\tمساء\tراحة\t32\nSuresh\tهندي\tالمطبخ\tمساء\tمساء\tراحة\tصباح\tصباح\t32\nImran\tأردو\tالمحل\tصباح\tراحة\tصباح\tمساء\tمساء\t32\nهدى\tعربي\tالمحل\tراحة\tصباح\tصباح\tصباح\tمساء\t32\nJoseph\tإنجليزي\tالمطبخ\tمساء\tصباح\tمساء\tراحة\tصباح\t32', past: 'الاسم\tاللغة\tالمكان\tالأحد\tالاثنين\tالثلاثاء\tالأربعاء\tالخميس\tالساعات\nRahim\tبنغالي\tالمخزن\tصباح\tصباح\tصباح\tمساء\tراحة\t32\nSuresh\tهندي\tالمطبخ\tمساء\tمساء\tراحة\tصباح\tصباح\t32\nImran\tأردو\tالمحل\tصباح\tراحة\tصباح\tمساء\tمساء\t32\nهدى\tعربي\tالمحل\tراحة\tصباح\tصباح\tصباح\tصباح\t32\nJoseph\tإنجليزي\tالمطبخ\tمساء\tصباح\tمساء\tراحة\tصباح\t32' },
    fees: { name: 'رسوم واشتراكات', title: 'رسوم ديسمبر', mode: 'send', spent: 'تنظيف 30\nكهرباء 18\nصيانة 25', text: 'الاسم\tالهاتف\tالإيميل\tالمطلوب\tالمدفوع\tالمتبقي\nسالم\t+1 202 555 0101\tsalim@example.com\t25\t25\t0\nهدى\t+1 202 555 0102\thuda@example.com\t25\t10\t15\nخالد\t+1 202 555 0103\tkhalid@example.com\t25\t0\t25\nمريم\t+1 202 555 0104\tmaryam@example.com\t25\t25\t0\nيوسف\t+1 202 555 0105\tyousuf@example.com\t25\t20\t5' },
    staff: { name: 'أقسام شركة', title: 'خطة الأسبوع', mode: 'send', text: 'الموظف\tالقسم\tالوظيفة\tالهاتف\tالإيميل\tالمهمة\tالتسليم\tالإجازات المتبقية\nسالم\tالمهندسون\tرئيس القسم\t+1 202 555 0111\tsalim@example.com\tفحص المضخات\tالثلاثاء\t12\nهدى\tالمهندسون\tمهندسة\t+1 202 555 0112\thuda@example.com\tرسم المخطط\tالأربعاء\t9\nخالد\tالمهندسون\tمهندس\t+1 202 555 0113\tkhalid@example.com\tزيارة الموقع\tالاثنين\t15\nمريم\tالمبيعات\tرئيسة القسم\t+1 202 555 0114\tmaryam@example.com\tعروض العملاء\tالخميس\t7\nيوسف\tالمبيعات\tمندوب\t+1 202 555 0115\tyousuf@example.com\tمتابعة الطلبات\tالأربعاء\t11\nليان\tالمحاسبة\tرئيسة القسم\t+1 202 555 0116\tlayan@example.com\tإقفال الشهر\tالخميس\t14\nنور\tالمحاسبة\tمحاسبة\t+1 202 555 0117\tnoor@example.com\tمراجعة الفواتير\tالثلاثاء\t10' }
  };
  /* Everything the page can do, in four groups. A group opens on what was used in it last. */
  const TABS = {
    see: ['صور', {
      each: ['صورة لكل شخص', 'كل واحد يرى سطره فقط'],
      one: ['صورة واحدة', 'الجدول كله، مع تنبيه للهاتف']
    }],
    send: ['إرسال', {
      send: ['إرسال لكل شخص', 'رسالة لكل شخص على واتساب أو الإيميل، وفيها سطره وحده.'],
      pay: ['من دفع؟', 'اضغط على من دفع، فيُحسب ما بقي عليه، ويخرج له إيصال.'],
      away: ['غياب اليوم', 'اضغط على الغائبين، فتصل رسالة إلى أهلهم وحدهم.'],
      heads: ['جدول لكل رئيس قسم', 'رئيس كل قسم يصله جدول قسمه وحده.'],
      cal: ['تقويم لكل شخص', 'مناوبات الأسبوع تدخل تقويم الهاتف، ومعها تنبيه قبل الدوام.']
    }],
    look: ['مراجعة', {
      sent: ['سجل الإرسال', 'إلى من أُرسل، وماذا، ومتى، ومن أرسله.'],
      diff: ['ما الذي تغيّر؟', 'قارن بجدول أقدم، فيظهر كل ما ارتفع أو انخفض.'],
      sum: ['ملخص بلا أسماء', 'صورة للجميع: ما جُمع، وما صُرف، وما بقي. لا يظهر فيها اسم أحد.']
    }]
  };

  const known = k => Object.values(TABS).some(t => t[1][k]);

  let st = { org: stored.get('org'), sent: [], book: '', log: [], away: { date: '', who: [], text: AWAY }, told: [], sample: 'grades', rows: parse(SAMPLES.grades.text).rows, old: null, mode: 'each', style: 'calm', lang: '', col: 0, hide: [], title: SAMPLES.grades.title, qr: false, merge: false, cards: false, start: '', times: {}, alarm: 60, by: '', only: [], hello: HELLO[UI], end: '', when: null, was: true, notes: [], rest: 11, spent: '', sum: {}, heads: {} };
  const lastIn = {};        // what was used last in each group
  let prev = null;          // the table that was here before this one
  let sheets = [];          // the sheets of the opened file
  let jobs = [];            // the pictures to make: { name, make }
  let run = 0;              // a new drawing stops the one before it
  let missed = new Map();   // words that are not in the list, and the languages they are needed in
  let own = [];             // the person's own words: [word, language, text]
  let logo = null;

  /* ---------- the table ---------- */

  const NAME = /^(ال)?(اسم|موظف|طالب|طفل|عامل|شقة|بيت|محل|مستأجر|ساكن|مالك|عميل|زبون|مشترك|متدرب|متطوع|معلم|مدرس|سائق|فني|مندوب|شخص|صنف|لاعب|كوكب|دولة|حيوان|عضو)|^رقم (ال)?(شقة|بيت|وحدة)|name|student|employee|worker/i;
  let picked = false;   // whether the kind was chosen by hand
  let blank = true;     // nothing is on the page yet but the place to paste
  const ownAddress = () => { if (/[?&](try|shared)\b/.test(location.search)) history.replaceState(null, '', location.pathname); };
  /** The same table again, mended in Excel an hour after it was sent: what was sent stays known, so that a mend can go to its person alone. */
  const again_ = t => !st.sample && st.sent.length && Date.now() - st.sent.at(-1).t < 432e5 && t.rows[0].join('\t') === st.rows[0].join('\t') && (!t.title || t.title === st.title);
  function useTable(t, from = '') {
    const again = !blank && again_(t); prev = blank ? null : st.rows; blank = false; ownAddress(); if (!again) opened = new Set(); sheetClosed(); if (again && !from) from = st.title;
    const head = t.rows[0], found_ = head.findIndex(h => NAME.test(h)), col = found_ < 0 ? nameCol(t.rows) : found_, C = contactCols(head), reach = C.phone >= 0 || C.mail >= 0 || matchPhones(t.rows, col, phoneBook()).found.length > (t.rows.length - 1) / 2;
    st = { ...st, book: '', log: [], sent: again ? st.sent : [], org: stored.get('org'), told: t.told || [], away: { ...st.away, who: [] }, sample: '', rows: t.rows, title: t.title || from, old: null, lang: head.some(isLangCol) ? 'col' : '', col, hide: contactHeads(head, col), cards: false, merge: false, start: '', by: '', only: [], when: null, spent: '', sum: {}, heads: {}, notes: st.notes.filter(n => head.includes(n.h)), mode: reach && !picked && !/^(send|pay|away|heads)$/.test(st.mode) ? 'send' : st.mode === 'diff' || !reach && /^(pay|away)$/.test(st.mode) ? 'each' : st.mode };
    paint();
  }
  function useSample(k) {
    const s = SAMPLES[k]; prev = null; sheets = []; opened = new Set(); examples = blank = false; sheetClosed();
    picked = false; st = { ...st, book: '', log: [], sent: [], org: stored.get('org'), told: [], away: { ...st.away, who: [] }, sample: k, rows: parse(s.text).rows, old: s.old ? parse(s.old).rows : null, title: s.title, lang: s.lang || '', col: 0, hide: contactHeads(parse(s.text).rows[0], 0), mode: s.mode || (st.mode === 'diff' || st.sample && SAMPLES[st.sample].mode === st.mode ? 'each' : st.mode), cards: false, merge: false, start: '', by: '', only: [], when: null, spent: s.spent || '', sum: {}, heads: {}, notes: [] }; if (!fits(st.mode)) st.mode = 'each';
    paint();
  }
  /* A department, a team, a branch: with one chosen, everything below is for its people only. */
  const noGroup = h => isLangCol(h) || dayOf(h) >= 0;
  function groupNow() { const all = groupCols(st.rows, st.col, noGroup); return { all, g: all.find(g => g.h === st.by) || all[0] }; }
  const picking = () => !(st.mode === 'diff' && st.old && groupNow().g && !st.old[0].includes(groupNow().g.h));
  /* The older table, when there is one. Hidden columns and contacts do not count as a change. */
  const pastOf = () => st.old && previous(st.rows, st.old, st.col), hidden = h => st.hide.includes(h) || isLangCol(h), rest = () => ({ today: localDay(), past: pastOf(), skip: hidden });
  /** The code that gives the table back is for a picture of the whole table: one that is printed, or put on a wall. */
  const codeFits = () => st.mode === 'one' ? !st.cards : st.mode === 'each' && !OFF.has('code');
  const asking = () => /^(each|one|send|pay|heads|cal)$/.test(st.mode);
  const byGroup = (rows, i) => { const g = st.only.length && picking() && groupNow().g, j = g ? rows[0].indexOf(g.h) : -1; return i.filter(k => j < 0 || st.only.includes(rows[k + 1][j])); };
  /** The numbers of the rows that everything below is about: the chosen group, and in it whoever the condition holds for. */
  function whoNow(rows = st.rows) {
    const i = byGroup(rows, rows.slice(1).map((_, k) => k)); if (rows !== st.rows || !st.when || !asking()) return i;
    const { keep } = ruleOf(st.when); return i.filter(k => keep[k]);
  }
  /* What somebody was sent, and what their row says now. A payment that was written down here is not a mistake that was mended. */
  const factsOf = i => st.rows[0].map((h, j) => j === st.col || hidden(h) ? null : [h, st.rows[i + 1][j]]).filter(Boolean);
  function mended() {
    const last_ = new Map(), out = new Set(); for (const p of st.sent) if (p.kind === 'send' && p.ok !== 'failed' && p.f) last_.set(p.to, p); if (!last_.size) return out; const m = money(), paidNow = new Set(st.log.map(p => p.i));
    names(st.rows, st.col).forEach(({ name, i }) => { const p = last_.get(name); if (p && p.f.some(([h, v]) => { const j = st.rows[0].indexOf(h); return j >= 0 && !(paidNow.has(i) && (h === m.paid || h === m.left)) && !sameValue(st.rows[i + 1][j], v); })) out.add(i); }); return out;
  }
  const ruleOf = w => { if (w.op !== 'mended') return holds(st.rows, w, rest()); const s = mended(); return { keep: st.rows.slice(1).map((_, i) => s.has(i)), unsure: [] }; }, MENDED = { h: '', op: 'mended', v: '', name: 'تغيّر بعد الإرسال' };
  const chosen = (rows = st.rows) => [rows[0], ...whoNow(rows).map(k => rows[k + 1])];
  const whom = () => [...(picking() ? st.only : []), st.when && asking() ? ruleName(st.when) : ''].filter(Boolean).join('، ');
  const pick = (list, now, set, o = {}) => el('select', { onchange: e => set(e.target.value), ...o }, ...list.map(([v, t]) => el('option', { value: v, textContent: t, selected: v === now })));
  let form = false, wide = false;   // the small form for a choice of your own; and a long list of groups, opened
  /** One question, "for whom?": everybody, a department, those who still owe, or a choice of your own. */
  function paintWho() {
    const { all, g } = groupNow(), box = $('who'), R = st.rows.slice(1), grouped = g && picking(); st.only = g ? st.only.filter(v => g.values.some(([w]) => w === v)) : []; box.hidden = !grouped && !asking(); if (box.hidden) return;
    if (st.when && st.when.op === 'mended' && !mended().size) st.when = null;
    const again = () => { paintWho(); render(); }, Q = asking() ? [...quick(st.rows, st.col, st.old), ...(st.mode === 'send' && mended().size ? [MENDED] : [])] : [], key = w => w && [w.h, w.op, w.v].join('|'), set = w => { st.when = key(w) === key(st.when) ? null : w; form = false; again(); }, mine = byGroup(st.rows, R.map((_, k) => k)), n = w => { const { keep } = ruleOf(w); return mine.filter(k => keep[k]).length; }, own_ = asking() && st.when && !Q.some(q => key(q) === key(st.when)), few = grouped ? g.values.filter(([w], i) => wide || i < 8 || st.only.includes(w)) : [];
    $('everybody').textContent = `الكل (${R.length})`; $('everybody').setAttribute('aria-pressed', !(grouped && st.only.length) && !(asking() && st.when)); $('everybody').onclick = () => { st.only = []; st.when = null; form = false; again(); };
    $('group').hidden = !grouped; $('group').replaceChildren(...(grouped ? [...(all.length > 1 ? [el('select', { ariaLabel: 'قسّمهم حسب', onchange: e => { st.by = e.target.value; st.only = []; again(); } }, ...all.map(x => el('option', { value: x.h, textContent: x.h, selected: x === g })))] : []),
      ...few.map(([w, k]) => choice({ textContent: `${w} (${k})`, onclick: () => { st.only = st.only.includes(w) ? st.only.filter(x => x !== w) : [...st.only, w]; again(); } }, st.only.includes(w))), ...(few.length < g.values.length ? [el('button', { textContent: `${g.values.length - few.length} غيرها…`, onclick: () => { wide = true; paintWho(); } })] : [])] : []));
    $('which').hidden = !asking(); $('which').replaceChildren(...Q.map(q => choice({ textContent: `${q.name} (${n(q)})`, onclick: () => set(q) }, key(q) === key(st.when))), ...(own_ ? [choice({ textContent: `${ruleName(st.when)} (${n(st.when)}) ✕`, onclick: () => set(st.when) }, true)] : []), el('button', { id: 'more-if', textContent: 'اختر بنفسك…', ariaExpanded: form, onclick: () => { form = !form; paintWho(); } }));
    $('ask').replaceChildren(); if (!form || !asking()) return;
    const c = { h: st.rows[0].find((h, j) => j !== st.col && !hidden(h)) || st.rows[0][0], op: '>', v: '' }, v = el('input', { id: 'if-v', dir: 'auto', autocomplete: 'off', ariaLabel: 'القيمة', placeholder: 'مثل: 50', oninput: e => { c.v = e.target.value; } });
    $('ask').append(el('div', { className: 'rule' }, el('span', { textContent: 'من كان عنده' }), pick(st.rows[0].map(h => [h, h]), c.h, x => { c.h = x; }, { id: 'if-h', ariaLabel: 'العمود' }), pick(Object.entries(OPS), c.op, x => { c.op = x; v.hidden = /^(empty|past)$/.test(x); }, { id: 'if-op', ariaLabel: 'الشرط' }), v, el('button', { id: 'if-ok', className: 'main', textContent: 'اخترهم', onclick: () => { if (c.v.trim() || /^(empty|past)$/.test(c.op)) set({ ...c, v: c.v.trim() }); else v.focus(); } })));
  }
  /** What goes into the pictures: the chosen people, without the columns that were turned off. `at` says which rows of the table they are. */
  function shownPart() {
    const at = whoNow(), full = chosen(), keep = full[0].map((_, j) => j).filter(j => j === st.col || !st.hide.includes(st.rows[0][j]));
    return { rows: full.map(r => keep.map(j => r[j])), col: keep.indexOf(st.col), at, full, past: /^(each|send)$/.test(st.mode) && st.was && pastOf() };
  }

  const trouble = { old: 'هذا ملف من Excel قديم جدًا. افتحه في Excel واحفظه بصيغة xlsx.', locked: 'هذا الملف مقفل بكلمة سر. افتحه في Excel وانسخ الجدول من هناك.', unsupported: 'متصفحك لا يستطيع فتح هذا الملف. انسخ الجدول وألصقه.' };
  function say(text) { $('checks').replaceChildren(el('li', { className: 'w', textContent: text })); }
  async function openFile(file) {
    if (!file) return;
    try {
      const data = await file.arrayBuffer(); if (new Uint8Array(data)[0] === 0x7B) { const m = readHandover(new TextDecoder().decode(data)); if (m) return takeOver(m); }
      const b = new Uint8Array(data, 0, Math.min(2, data.byteLength)); let found;
      if (b[0] === 0x50 && b[1] === 0x4B || b[0] === 0xD0 && b[1] === 0xCF) found = await readExcel(data);
      else {
        let text; try { text = new TextDecoder('utf-8', { fatal: true }).decode(data); } catch (e) { text = new TextDecoder(b[0] === 0xFF && b[1] === 0xFE ? 'utf-16le' : 'windows-1256').decode(data); }
        if (/<table[\s>]/i.test(text)) found = await readExcel(data); else { const t = parse(text); found = t ? [{ name: '', table: t }] : []; }
      }
      const blank = found.find(s => /^(جدولي|My table)$/.test(s.name)); if (blank && !(blank.table || clean(blank.rows))) return say(`ورقة «${blank.name}» فارغة. املأها أولًا، ثم افتح الملف من جديد.`); if (blank) found = found.filter(s => !/^(مثال|Example)$/.test(s.name));
      sheets = found.map(s => ({ name: s.name, table: s.table || clean(s.rows) })).filter(s => s.table);
      if (!sheets.length) return say('فتحتُ الملف، ولم أجد فيه جدولًا له عناوين.');
      useTable(sheets[0].table);
    } catch (e) { say(trouble[e.message] || 'لم أستطع فتح هذا الملف. انسخ الجدول من Excel وألصقه.'); }
  }

  /* ---------- the controls ---------- */

  let more_ = false, examples = false;   // the kinds that do not suit this table; the examples, once a table of your own is here
  /** Does this kind suit the table? What does not is one press away, not in the way. */
  function fits(k) {
    const H = st.rows[0], days = H.some(h => dayOf(h) >= 0);
    return k === 'cal' ? days : k === 'heads' ? !!groupNow().g : k === 'sent' ? st.sent.length > 0 : k === 'pay' ? !!(money().due || money().paid || money().left) : k === 'away' ? contactCols(H).phone >= 0 && H.some(h => /طالب|تلميذ|طفل|صف|حضور|ولي|student|pupil|child|class|parent|attendance/i.test(h)) : k === 'sum' ? !!money().paid : true;
  }
  const sheetClosed = () => { $('sheetbox').open = false; };
  /** Opens the table at the cell that needs a hand. */
  function goCell(i, j) {
    $('sheetbox').open = true; if (!$('grid').querySelector(`[data-c="${i}-${j}"]`)) grid(i + 2); const d = $('grid').querySelector(`[data-c="${i}-${j}"]`); if (!d) return;
    $('grid').querySelectorAll('.look').forEach(x => x.classList.remove('look')); d.classList.add('look'); d.scrollIntoView({ block: 'center', inline: 'center' }); d.focus({ preventScroll: true }); getSelection().selectAllChildren(d);
  }
  const fix = (text, i, j) => i > 0 && j >= 0 ? el('button', { className: 'fix', textContent: text, title: 'اذهب إلى الخلية', onclick: () => { if ($('review').open) $('review').close(); goCell(i, j); } }) : document.createTextNode(text);
  const fixes = (list, most = 5) => [...list.slice(0, most).flatMap(([t, i, j], k) => [k ? '، ' : '', fix(t, i, j)]), list.length > most ? `، و${list.length - most} غيرهم` : ''];
  function choice(set, on, ...kids) { const b = el('button', set, ...kids); b.setAttribute('aria-pressed', on); return b; }
  function paint() {
    const mine_ = !st.sample && !blank; document.body.classList.toggle('blank', blank); $('samples').hidden = mine_ && !examples; $('try-line').hidden = !blank; $('examples').hidden = !mine_ || examples; $('template').hidden = mine_;
    $('samples').replaceChildren(...Object.entries(SAMPLES).map(([k, s]) => choice({ textContent: s.name, onclick: () => useSample(k) }, !blank && st.sample === k)));
    if (blank) return paintBook();
    const now = Object.keys(TABS).find(t => TABS[t][1][st.mode]) || 'see', kinds = TABS[now][1], go = k => { st.mode = k; picked = true; more_ = false; paint(); }, fit = Object.keys(kinds).filter(k => k === st.mode || fits(k)), rest_ = Object.keys(kinds).length - fit.length; lastIn[now] = st.mode;
    $('tabs').replaceChildren(...Object.entries(TABS).map(([t, [name, k]]) => choice({ textContent: name, onclick: () => { if (t !== now) go(lastIn[t] && fits(lastIn[t]) ? lastIn[t] : Object.keys(k).find(fits) || Object.keys(k)[0]); } }, t === now)));
    $('ideas').replaceChildren(...Object.entries(kinds).filter(([k]) => more_ || fit.includes(k)).map(([k, m]) => choice({ textContent: m[0], onclick: () => go(k) }, st.mode === k)), ...(rest_ && !more_ ? [el('button', { id: 'others', textContent: 'أنواع أخرى…', title: 'لا تناسب هذا الجدول الآن', onclick: () => { more_ = true; paint(); } })] : []));
    $('about').textContent = kinds[st.mode][1];
    $('sheets').hidden = sheets.length < 2;
    $('sheets').replaceChildren(...sheets.map(s => choice({ textContent: s.name, onclick: () => useTable(s.table) }, st.rows === s.table.rows)));
    grid();
    $('fake').hidden = !st.sample; $('fake').textContent = /fees|staff/.test(st.sample) ? 'الأسماء والهواتف والإيميلات هنا مخترعة، ولا تصل إلى أحد. اكتب رقمك مكان أحدها لتجرّب.' : 'أسماء هذا المثال وأرقامه مخترعة. اضغط أي خلية لتغيّرها.';
    $('nameCol').replaceChildren(...st.rows[0].map((h, j) => el('option', { value: j, textContent: h, selected: j === st.col })));
    $('style').value = st.style; $('lang').value = st.lang; $('title').value = st.title; $('qr').checked = st.qr; $('merge').checked = st.merge;
    $('lang').querySelector('[value=col]').disabled = !st.rows[0].some(isLangCol);
    $('lLang').hidden = !/each|cal|send/.test(st.mode); if (!/^(pay|away|sent)$/.test(st.mode)) $('list').replaceChildren(); $('lQr').hidden = !codeFits(); $('noLogo').hidden = !logo; if (document.activeElement !== $('org')) $('org').value = st.org;
    $('cols').replaceChildren(...st.rows[0].map((h, j) => j === st.col ? '' : el('label', { className: 'ck' }, el('input', { type: 'checkbox', checked: !st.hide.includes(h), onchange: e => { st.hide = e.target.checked ? st.hide.filter(x => x !== h) : [...st.hide, h]; render(); } }), h)));
    paintWho(); extra(); render();
  }
  function grid(most = 151) {
    const t = el('table');
    st.rows.slice(0, most).forEach((r, i) => {
      const line = el('tr', {}, el(i ? 'td' : 'th', { className: 'n', textContent: i || '' }));
      r.forEach((c, j) => {
        const d = el(i ? 'td' : 'th', { textContent: c, dir: dirOf(c), className: i && j === st.col ? 'nm' : '', contentEditable: 'true' }); d.dataset.c = i + '-' + j;
        d.oninput = () => { st.rows[i][j] = d.textContent.replace(/\s+/g, ' ').trim(); st.sample = ''; later(() => { paintWho(); render(); }); };
        d.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); d.blur(); } };
        d.onpaste = e => { e.preventDefault(); const v = e.clipboardData.getData('text/plain'); if (!(/\t/.test(v) && take(v))) document.execCommand('insertText', false, v.replace(/\s+/g, ' ')); };
        line.append(d);
      });
      t.append(line);
    });
    $('grid').replaceChildren(t); if (st.rows.length > most) $('grid').append(el('p', { className: 'small', textContent: 'يظهر هنا أول 150 سطرًا، والصور تشمل الجدول كله.' }));
  }
  let timer; const later = f => { clearTimeout(timer); timer = setTimeout(f, 350); };

  function extra() {
    const x = $('extra'), later_ = el('div'); x.replaceChildren();
    if (st.mode === 'diff') {
      const a = el('textarea', { id: 'pasteOld', className: 'drop', placeholder: 'ألصق الجدول الأقدم هنا' });
      a.oninput = () => { const r = parse(a.value); if (r) { st.old = r.rows; paint(); } };
      x.append(a, el('p', { className: 'small', textContent: st.old ? `الجدول الأقدم جاهز: ${rowsWord(st.old.length - 1)}.` : 'نقارن الأسطر بالاسم، والأعمدة بالعنوان.' }));
    }
    if (sending()) {
      const C = contactCols(st.rows[0]), maybe = C.phone < 0 ? phoneLike() : [], add = (h, t) => el('button', { textContent: t, onclick: () => { st.rows = st.rows.map((r, i) => [...r.slice(0, st.col + 1), i ? '' : h, ...r.slice(st.col + 1)]); st.sample = ''; st.hide = [...st.hide, h]; paint(); goCell(1, st.col + 1); } });
      if (st.mode === 'heads') x.append(headsForm()); else if (C.phone < 0 || C.mail < 0) (C.phone < 0 && C.mail < 0 ? x : later_).append(el('div', { className: 'who' }, ...maybe.map(j => el('button', { className: 'main', textContent: `«${st.rows[0][j]}» هو عمود الهاتف`, onclick: () => { const h = st.rows[0][j]; st.rows = st.rows.map((r, i) => i ? r : r.map((x, k) => k === j ? 'الهاتف' : x)); st.hide = [...st.hide.filter(x => x !== h), 'الهاتف']; st.sample = ''; paint(); } })), C.phone < 0 ? add('الهاتف', 'أضف عمود الهاتف') : '', C.mail < 0 ? add('الإيميل', 'أضف عمود الإيميل') : ''));
      if (st.mode !== 'heads') { const [on, more] = phonesForm(); x.append(...on); later_.append(more); if (C.phone < 0) x.append(more); }
      const owing = !!(money().due || money().left), keep_ = (k, set = {}) => ({ id: k, autocomplete: 'off', value: stored.get(k), oninput: e => { stored.set(k, e.target.value.trim()); later(render); }, ...set });
      if (st.mode === 'away') x.append(el('label', { className: 'fld wide' }, 'نص الرسالة. يُكتب الاسم والتاريخ وحدهما', el('textarea', { id: 'away-text', rows: 3, value: st.away.text, oninput: e => { st.away = { ...st.away, text: e.target.value }; later(render); } })));
      x.append(section('words', st.mode === 'send' ? `التحية${owing ? '، وطريقة الدفع' : ''}، وزر الرد` : 'التحية، وكلام للجميع', el('div', { className: 'set' }, st.mode === 'send' && owing ? el('label', {}, 'طريقة الدفع. تصل إلى من بقي عليه مبلغ', el('input', keep_('payway', { placeholder: 'مثل: حوّل إلى 9000 0000 باسم سالم' }))) : '', st.mode === 'send' ? el('label', {}, 'رقمك على واتساب. فيه يصلك «وصلتني» و«دفعت»', el('input', keep_('mine', { dir: 'ltr', inputMode: 'tel' }))) : '', el('label', {}, 'تبدأ كل رسالة بـ', el('input', { id: 'hello', value: st.hello, autocomplete: 'off', oninput: e => { st.hello = e.target.value; later(render); } })),
        el('label', {}, 'كلام تضيفه لهم كلهم (اختياري)', el('input', { id: 'end', value: st.end, autocomplete: 'off', placeholder: 'مثل: الاجتماع غدًا الساعة 9', oninput: e => { st.end = e.target.value; later(render); } })),
        st.mode === 'send' && site ? el('label', { className: 'ck' }, el('input', { type: 'checkbox', id: 'with-link', checked: !stored.get('nolink'), onchange: e => { stored.set('nolink', e.target.checked ? '' : '1'); render(); } }), 'ضع في الرسالة رابطًا يفتح بطاقة الشخص. من يُعاد إليه الرابط يراها') : '',
        el('label', {}, 'رمز الدولة للأرقام القصيرة', el('input', { id: 'country', inputMode: 'numeric', dir: 'ltr', value: country(), oninput: e => { const v = e.target.value.replace(/\D/g, ''); if (v) { stored.set('country', v === '968' ? '' : v); later(render); } } }))), later_));
    }
    if (/^(send|heads|pay)$/.test(st.mode)) x.append(remindForm());
    if (st.mode === 'sum') x.append(sumForm());
    if (/^(each|send)$/.test(st.mode)) x.append(notesForm(), pastForm());
    if (st.mode === 'cal') {
      const head = st.rows[0], first = head.find(h => dayOf(h) >= 0), used = [...new Set(st.rows.slice(1).flatMap(r => r.map((c, j) => dayOf(head[j]) >= 0 ? wordKey(c) : '')))].filter(k => TIMES[k]); if (!st.start) st.start = weekStart(head);
      const name = { morning: 'الصباح', evening: 'المساء', night: 'الليل' }, time = (k, i) => el('input', { type: 'time', value: (st.times[k] || TIMES[k])[i], ariaLabel: `${i ? 'نهاية' : 'بداية'} ${name[k]}`, onchange: e => { const t = [...(st.times[k] || TIMES[k])]; t[i] = e.target.value || t[i]; st.times = { ...st.times, [k]: t }; render(); } });
      if (first) x.append(el('div', { className: 'set' }, el('label', {}, `تاريخ أول ${first}`, el('input', { type: 'date', id: 'start', value: st.start, onchange: e => { if (e.target.value) { st.start = weekStart([first], e.target.value); e.target.value = st.start; render(); } } })),
        ...used.map(k => el('div', { className: 'pair' }, name[k], el('span', {}, time(k, 0), ' إلى ', time(k, 1)))),
        el('label', {}, 'التنبيه قبل الدوام', el('select', { id: 'alarm', onchange: e => { st.alarm = +e.target.value; render(); } }, ...[[30, 'نصف ساعة'], [60, 'ساعة'], [120, 'ساعتان'], [720, '12 ساعة'], [0, 'بلا تنبيه']].map(([v, t]) => el('option', { value: v, textContent: t, selected: v === st.alarm }))))));
    }
  }

  /* ---------- the numbers of the people you write to, kept once ---------- */

  const phoneBook = () => { try { const a = JSON.parse(stored.get('phones') || '[]'); return Array.isArray(a) ? a.filter(p => p && ['name', 'phone', 'mail'].every(k => typeof p[k] === 'string')) : []; } catch (e) { return []; } };
  const setPhones = a => stored.set('phones', a.length ? JSON.stringify(a) : '');
  let phoneNote = '';
  /** Writes numbers into the empty cells only. A number that is already in the table is never changed. */
  function fillPhones(pairs) {
    for (const [k, h] of [['mail', 'الإيميل'], ['phone', 'الهاتف']]) {
      if (!pairs.some(([, p]) => p[k])) continue; let j = contactCols(st.rows[0])[k]; if (j < 0) { j = st.col + 1; st.rows = st.rows.map((r, i) => [...r.slice(0, j), i ? '' : h, ...r.slice(j)]); st.hide = [...st.hide, h]; }
      st.rows = st.rows.map(r => r.slice()); for (const [i, p] of pairs) if (!st.rows[i + 1][j]) st.rows[i + 1][j] = p[k];
    }
    st.sample = ''; paint();
  }
  /** Gives [what goes on top, the small section]. */
  function phonesForm() {
    const list = phoneBook(), C = contactCols(st.rows[0]), m = matchPhones(st.rows, st.col, list), need = i => C.phone < 0 || !st.rows[i + 1][C.phone], found = m.found.filter(([i, p]) => p.phone && need(i)), ask = m.ask.filter(([i]) => need(i)), who = i => st.rows[i + 1][st.col] || 'سطر ' + (i + 1), some = a => a.slice(0, 4).map(who).join('، ') + (a.length > 4 ? '…' : '');
    const none = m.none.filter(need), same = m.same.filter(need), on = [], box = el('textarea', { id: 'phones-in', className: 'drop', placeholder: 'ألصق هنا: اسم ورقم في كل سطر' }), mine_ = C.phone < 0 ? [] : st.rows.slice(1).filter(r => r[st.col] && phoneOf(r[C.phone], country()).n).map(r => ({ name: r[st.col], phone: r[C.phone], mail: C.mail < 0 ? '' : r[C.mail] }));
    if (found.length) on.push(el('div', { className: 'who' }, el('button', { id: 'fill-phones', className: 'main', textContent: `املأ الأرقام من دليلك: وجدت ${found.length} من ${st.rows.length - 1}`, onclick: () => { phoneNote = ''; fillPhones(found); } })));
    for (const [i, all] of ask.slice(0, 20)) on.push(el('label', { className: 'ask which' }, el('span', { textContent: `في دليلك أكثر من «${who(i)}». أي رقم؟` }), pick([['', 'اختر'], ...all.map((p, k) => [String(k), p.phone || p.mail])], '', x => { if (x) fillPhones([[i, all[+x]]]); })));
    if (list.length && (none.length || same.length) && (found.length || C.phone < 0)) on.push(el('p', { className: 'small' }, none.length ? `ليسوا في دليلك: ${some(none)}. ` : '', same.length ? `اسم مكرر في الجدول، فاكتب رقمه بنفسك: ${some(same)}.` : ''));
    const add = more => { const was = list.length, now = joinPhones(list, more, country()); setPhones(now); phoneNote = `في دليلك الآن ${count(now.length, 'اسم', 'اسمان', 'أسماء', 'اسمًا')}، والجديد ${now.length - was}.`; OPEN.phones = true; paint(); };
    return [on, section('phones', list.length ? `دليل الأرقام (${list.length})` : 'دليل الأرقام: ألصقه مرة، فتعمل الكشوف التي بلا هواتف', el('p', { className: 'small', textContent: phoneNote || 'يبقى في هذا المتصفح وحده. الاسم الذي له رقمان نسألك عنه، ولا نخمّنه.' }), box,
      el('div', { className: 'who' }, el('button', { id: 'phones-add', textContent: 'أضفهم إلى الدليل', onclick: () => { const r = readPhones(box.value, country()); if (!r.list.length) { phoneNote = 'لم أجد اسمًا معه رقم كامل.'; OPEN.phones = true; return paint(); } add(r.list); if (r.bad.length) { phoneNote += ` لم أفهم: ${r.bad.slice(0, 3).join('، ')}${r.bad.length > 3 ? '…' : ''}.`; paint(); } } }), !st.sample && mine_.length ? el('button', { id: 'phones-keep', textContent: `احفظ أرقام هذا الجدول (${mine_.length})`, onclick: () => add(mine_) }) : '', list.length ? el('button', { id: 'phones-drop', textContent: 'امسح الدليل', onclick: e => { if (e.target.dataset.sure) { setPhones([]); phoneNote = 'مُسح الدليل.'; paint(); } else { e.target.dataset.sure = '1'; e.target.textContent = 'اضغط مرة أخرى لتمسحه'; } } }) : ''))];
  }

  const OPEN = {};   // which of the small sections are open
  const section = (id, title, ...kids) => el('details', { id, open: !!OPEN[id], ontoggle: e => { OPEN[id] = e.target.open; } }, el('summary', { textContent: title }), ...kids);
  /** Words for some of them: "well done" above 90, or one sentence for the engineers and another for sales. */
  function notesForm() {
    const add = list => { st.notes = [...st.notes, ...list]; OPEN.notes = true; paint(); }, g = groupNow().g, N = st.rows[0].filter((h, j) => j !== st.col && !hidden(h) && st.rows.slice(1).some(r => TD.num(r[j]) !== null)), mark = N.find(h => /مجموع|درجة|معدل|total|grade|score|mark/i.test(h));
    return section('notes', `رسالة خاصة لبعضهم${st.notes.length ? ` (${st.notes.length})` : ''}`, el('p', { className: 'small', textContent: 'يظهر الكلام في صورة من ينطبق عليه الشرط وفي رسالته، ولا يراه غيره.' }),
      ...st.notes.map(n => el('div', { className: 'rule' }, pick(st.rows[0].map(h => [h, h]), n.h, x => { n.h = x; later(render); }, { ariaLabel: 'العمود' }), pick(Object.entries(OPS), n.op, x => { n.op = x; paint(); }, { ariaLabel: 'الشرط' }), /^(empty|past)$/.test(n.op) ? '' : el('input', { className: 'v', value: n.v, dir: 'auto', autocomplete: 'off', ariaLabel: 'القيمة', oninput: e => { n.v = e.target.value; later(render); } }), el('input', { className: 't', value: n.text, dir: 'auto', autocomplete: 'off', ariaLabel: 'الكلام', placeholder: 'اكتب الكلام هنا', oninput: e => { n.text = e.target.value; later(render); } }), el('button', { textContent: '✕', ariaLabel: 'احذف هذا الكلام', onclick: () => { st.notes = st.notes.filter(x => x !== n); paint(); } }))),
      el('div', { className: 'who' }, mark ? el('button', { textContent: 'حسب الدرجة', onclick: () => add([{ h: mark, op: '>=', v: '90', text: 'أحسنت' }, { h: mark, op: '<', v: '50', text: 'نرجو زيارة المدرسة' }]) }) : '', g ? el('button', { textContent: `كلام لكل ${g.h.replace(/^ال/, '')}`, onclick: () => add(g.values.map(([w]) => ({ h: g.h, op: '=', v: w, text: '' }))) }) : '', el('button', { textContent: 'أضف كلامًا', onclick: () => add([{ h: N[0] || st.rows[0][0], op: '>', v: '', text: '' }]) })));
  }
  /** The older table: what each person had before, and who changed. */
  function pastForm() {
    const a = el('textarea', { id: 'pasteOld', className: 'drop', placeholder: 'ألصق الجدول السابق هنا', oninput: () => { const r = parse(a.value); if (r) { st.old = r.rows; paint(); } } }), s = SAMPLES[st.sample], like = prev && prev[0].includes(st.rows[0][st.col]) && prev[0].filter(h => st.rows[0].includes(h)).length > 1 && JSON.stringify(prev) !== JSON.stringify(st.rows), use = (t, rows, id) => el('button', { id, textContent: t, onclick: () => { st.old = rows; paint(); } });
    return section('past', st.old ? `الجدول السابق: ${rowsWord(st.old.length - 1)}` : 'قارن بجدول سابق', el('p', { className: 'small', textContent: 'يظهر لكل شخص ما كان عنده وما صار، وتستطيع أن ترسل لمن تغيّر سطره فقط.' }),
      st.old ? el('div', { className: 'who' }, el('label', { className: 'ck' }, el('input', { type: 'checkbox', id: 'was', checked: st.was, onchange: e => { st.was = e.target.checked; render(); } }), 'اكتب القيمة السابقة بجانب الجديدة'), use('أزل الجدول السابق', null, 'noPast')) : a,
      !st.old && (like || s && s.past) ? el('div', { className: 'who' }, like ? use('استعمل الجدول الذي كان هنا قبله', prev, 'usePast') : '', s && s.past ? use('جرّب بجدول سابق جاهز', parse(s.past).rows, 'tryPast') : '') : '');
  }

  function check() {
    const R = st.rows.slice(1), c = st.col, out = [], H = st.rows[0], size = `${rowsWord(R.length)}، و${count(H.length, 'عمود', 'عمودان', 'أعمدة', 'عمودًا')}`, add = (t, list) => out.push(el('li', { className: 'w' }, t, ...fixes(list, 3)));
    $('size').textContent = `${st.sample ? 'مثال: ' : ''}${size}`; if (whom()) out.push(el('li', { textContent: `اخترت ${chosen().length - 1} منهم` }));
    const empty = R.flatMap((r, i) => r.map((x, j) => !x && j !== c && !st.hide.includes(H[j]) ? [r[c] || 'سطر ' + (i + 1), i + 1, j] : null).filter(Boolean)), none = R.map((r, i) => r[c] ? null : ['سطر ' + (i + 1), i + 1, c]).filter(Boolean), twice = R.map((r, i) => [r[c], i + 1, c]).filter(([n], i, a) => n && a.findIndex(x => x[0] === n) !== i);
    if (empty.length) add(`${count(empty.length, 'خلية فارغة', 'خليتان فارغتان', 'خلايا فارغة', 'خلية فارغة').replace(' واحد', ' واحدة')}: `, empty); if (none.length) add('بلا اسم: ', none); if (twice.length) add('اسم مكرر: ', twice);
    $('lMerge').hidden = !twice.length || st.mode !== 'each'; if (!twice.length) st.merge = false;
    for (const t of st.told) out.push(el('li', { textContent: t }));
    const g = groupCols([H, ...R], c, noGroup).find(g => g.known && R[0][g.j]), holes = g ? R.filter(r => !r[g.j]).length : 0; if (holes > 1) out.push(el('li', {}, el('button', { id: 'fill', className: 'fix', textContent: `املأ خانات «${g.h}» الفارغة بما فوقها (${holes})`, onclick: () => { let last_ = ''; st.rows = st.rows.map((r, i) => { if (!i) return r; if (r[g.j]) { last_ = r[g.j]; return r; } return r.map((x, j) => j === g.j ? last_ : x); }); st.sample = ''; paint(); } })));
    $('checks').replaceChildren(...out); paintRoster();
  }

  let looking = false;
  function paintRoster() {
    const box = $('roster'), found = roster(st.rows, st.col, { times: { ...TIMES, ...st.times }, rest: st.rest }); box.hidden = !found; box.replaceChildren(); if (!found) return;
    const n = found.length, d = el('details', { open: looking, ontoggle: e => { looking = e.target.open; } }, el('summary', { className: n ? 'w' : '', textContent: n ? `راجع المناوبات: ${count(n, 'ملاحظة', 'ملاحظتان', 'ملاحظات', 'ملاحظة').replace(/ واحد$/, ' واحدة')}` : 'المناوبات: لم أجد خطأ' }), el('ul', {}, ...found.slice(0, 40).map(x => el('li', {}, fix(x.text, x.i, x.j)))), n > 40 ? el('p', { className: 'small', textContent: `و${n - 40} غيرها.` }) : '',
      el('label', { className: 'fld' }, 'أقل راحة بين دوامين، بالساعات', el('input', { id: 'rest', type: 'number', min: 0, max: 48, value: st.rest, onchange: e => { const v = +e.target.value; if (v >= 0 && v <= 48) { st.rest = v; paintRoster(); } } })), el('p', { className: 'small', textContent: 'هذا تنبيه فقط، والقرار لك. أوقات الدوام تغيّرها في «تقويم لكل شخص».' })); box.append(d);
  }

  /* ---------- the pictures ---------- */

  /* Undo, one step for each change. Typing in one cell is one step. Which kind of work is open is not a change. */
  const hist = []; let last = '', typed = null, quiet = false;
  const PREFS = ['hello', 'style', 'qr', 'alarm', 'times', 'rest', 'was'];
  function remember() {
    const { mode, start: _, sent: __, ...x } = st, s = JSON.stringify(x), e = document.activeElement, typing = e && (e.isContentEditable || e.tagName === 'INPUT' && !/checkbox|file/.test(e.type) || e.id === 'spent') ? e : null; void mode; void _; void __;
    if (s !== last) { if (last && !(typing && typing === typed)) { hist.push(last); while (hist.length > 60 || hist.length > 1 && hist.reduce((a, h) => a + h.length, 0) > 2e7) hist.shift(); } last = s; typed = typing; }
    $('undo').hidden = !hist.length; keepBook();
    // Only how you like things, never who is in the table or what you wrote to them
    if (!quiet) stored.set('prefs', JSON.stringify(Object.fromEntries(PREFS.map(k => [k, st[k]]))));
  }

  const png = cv => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(Error('تعذّر حفظ الصورة')), 'image/png'));

  const langFor = (g, v) => st.lang === 'col' ? langOf(v.full[0], v.full[g.rows[0] + 1]) : st.lang;
  /** Puts a text in the language of the card, and remembers what it could not. */
  const teller = L => t => { const s = new Set(), out = translate(t, L, s); s.forEach(w => missed.set(w, (missed.get(w) || new Set()).add(L))); return out; };
  const WAS = { ur: 'پہلے', hi: 'पहले', bn: 'আগে', en: 'was' };
  /** The value with the one from the older table beside it: "73 ▲ was 60". Nothing for somebody new, or for a name that two people have. */
  function wasCell(v, g) {
    const p = v.past && g.rows.length === 1 && v.past.rows[v.at[g.rows[0]]]; if (!p) return undefined;
    return (j, r, tell, L) => {
      const h = v.rows[0][j], k = v.past.head.indexOf(h); if (k < 0 || j === v.col || sameValue(r[j], p[k])) return null;
      const a = TD.num(p[k] || ''), b = TD.num(r[j] || ''), arrow = a !== null && b !== null ? (b > a ? ' ▲ ' : ' ▼ ') : ' ← '; return [tell(h), `${tell(r[j]) || '—'}${arrow}${WAS[L] || (isArabic(st.rows.flat().join('')) ? 'كان' : 'was')} ${tell(p[k]) || '—'}`, h];
    };
  }
  /** The words that go with this person: every rule of yours that holds for the row. */
  let ruled = [];
  const notesOf = (v, g) => ruled.filter(x => g.rows.some(i => x.keep[v.at[i]])).map(x => x.text);
  let M = {}, way_ = '';   // the money columns, and how to pay, read once for each drawing
  const owes = i => { if (!M.due && !M.left) return false; const a = account(st.rows, i, M); return !a.why && a.left > 0; };
  const payLine = (v, g) => way_ && g.rows.some(i => owes(v.at[i])) ? [`طريقة الدفع: ${way_}`] : [];
  const readNotes = () => { M = /^(send|pay|sum)$/.test(st.mode) ? money() : {}; way_ = st.mode === 'send' ? stored.get('payway').replace(/\s+/g, ' ') : ''; ruled = /^(each|send)$/.test(st.mode) ? st.notes.filter(n => n.text.trim() && (n.v.trim() || /^(empty|past)$/.test(n.op))).map(n => ({ text: n.text.trim().replace(/\s+/g, ' '), ...holds(st.rows, n, rest()) })) : []; };
  /** One person's card. The text that was drawn is compared with the row, so a wrong picture stops everything. */
  function pieceOf(v, g, more = {}) {
    const head = v.rows[0], mine = g.rows.map(i => v.rows[i + 1]), L = langFor(g, v), tell = teller(L);
    const cols = head.map((_, j) => j).filter(j => j !== v.col && !(isLangCol(head[j]) && st.lang));
    const blocks = mine.map(r => cols.map(j => { const own_ = more.cell && more.cell(j, r, tell, L); return own_ || [tell(head[j]), tell(r[j]), head[j]]; }));
    return { name: g.name, title: [more.before, tell(st.title)].filter(Boolean).join('، '), L, style: st.style, blocks, org: st.org, qr: !more.noQr && st.qr && codeFits() && tsv([head, ...mine]), note: more.note, hero: more.flat ? false : undefined };
  }
  const creditOf = L => CREDIT && !logo ? L && L !== 'ar' || !L && !isArabic(st.rows.flat().join('')) ? 'Sent with Myline' : 'أُرسلت بسطري' : '';
  function cardOf(v, g, more) {
    const p = pieceOf(v, g, more), { blocks } = p, c = card({ ...p, logo, credit: creditOf(p.L) });
    const plain = a => a.join('\u0001').replace(/ /g, '');
    if (plain([g.name, ...blocks.flat().map(b => b[1] || '—'), ...(p.note || [])]) !== plain(c.log)) throw Error('صورة لا تطابق سطرها: ' + g.name);
    return c.cv;
  }
  /** The same card as a link. What comes out of it is compared with what went in, and a link too long for a chat is left out. */
  function linkOf(p) {
    if (!site || stored.get('nolink') || p.blocks.length !== 1) return ''; const pairs = p.blocks[0].map(b => [b[0], b[1]]), c = { L: p.L, style: p.style, name: p.name, title: p.title, org: p.org, pairs, note: p.note || [], hero: p.hero === undefined ? heroOf(p.blocks[0]) : p.hero }, t = packCard(c), back = unpackCard(t);
    if (!back || back.name !== p.name || JSON.stringify([back.pairs, back.note]) !== JSON.stringify([pairs, c.note])) return ''; return t.length > 1400 ? '' : `${site}#k.${t}`;
  }
  const YOURS = { en: 'Your card:', ur: 'آپ کا کارڈ:', hi: 'आपका कार्ड:', bn: 'আপনার কার্ড:' }, withLink = (text, link, L) => link ? `${text}\n\n${YOURS[L] || (isArabic(text) ? 'بطاقتك:' : YOURS.en)}\n${link}` : text;
  async function fonts() {
    const text = (tsv(st.rows) + st.title + (st.old ? tsv(st.old) : '') + 'صوّر الرمز بهاتف آخر لتنسخ هذه الأرقام الجدول كله كان جديد خرج من القائمة▲▼←0123456789—التاريخ أين ذهبت الرسوم؟ جُمع صُرف' + st.notes.map(n => n.text).join('')).slice(0, 9000);
    const list = [[THEMES[st.style].f, text], [THEMES.calm.f, text]];
    if (/each|cal|send/.test(st.mode) && st.lang) for (const L of ['ur', 'hi', 'bn']) list.push([FONTS[L], Object.values(WORDS).map(w => w[L] || '').join('')]);
    await Promise.race([Promise.all(list.flatMap(([f, t]) => [400, 700].map(w => document.fonts.load(`${w} 40px ${f}`, t).catch(() => 0)))), new Promise(r => setTimeout(r, 5000))]);
  }
  const readable = 13;
  function phone(r, quiet) {   // هل يُقرأ على الهاتف؟
    const p = Math.round(r.pt); if (p >= readable) return `تُقرأ على الهاتف. حجم الخط ${p}، والمريح ${readable} فأكثر`;
    $('msg').append(p < 10 ? 'هذا لن يُقرأ على الهاتف دون تكبير.' : 'سيُقرأ بصعوبة على الهاتف.');
    if (!quiet) $('msg').append(el('button', { textContent: 'حوّله إلى بطاقات', onclick: () => { st.cards = true; paint(); } }));
    return `حجم الخط على الهاتف ${p}، والمريح ${readable} فأكثر`;
  }
  const paged = list => list.map((make, i) => ({ name: (st.title || 'الجدول') + (list.length > 1 ? ' ' + (i + 1) : ''), make }));

  const sending = () => /^(send|heads|away)$/.test(st.mode);
  async function render() {
    const me = ++run, strip = $('strip'); clearTimeout(timer); remember(); check(); $('msg').replaceChildren(); $('trust').textContent = ''; $('note').textContent = ''; missed = new Map(); jobs = []; $('strip').hidden = false; $('next').hidden = true; $('after').hidden = true; $('everyone').hidden = !sending();
    await fonts(); if (me !== run) return;
    try {
      const v = shownPart(); let head = ''; readNotes();
      if (!sending() && st.mode !== 'pay') forget();
      if (v.rows.length < 2) throw Error('لا أحد ينطبق عليه هذا الاختيار الآن.');
      doubts(v);
      if (st.mode === 'send') head = renderSend(v);
      else if (st.mode === 'pay') head = renderPay(v);
      else if (st.mode === 'away') head = renderAway(v);
      else if (st.mode === 'sent') head = renderSent();
      else if (st.mode === 'heads') head = renderHeads(v);
      else if (st.mode === 'sum') head = renderSum(v);
      else if (st.mode === 'cal') head = renderCalendar(v);
      else if (st.mode === 'each') {
        const G = groups(v.rows, v.col, st.merge); jobs = G.map(g => ({ name: g.name, make: () => cardOf(v, g, { cell: wasCell(v, g), note: notesOf(v, g).map(teller(langFor(g, v))) }) }));
        proof();
        head = `${rowsWord(v.rows.length - 1)} في الجدول، و${count(G.length, 'صورة', 'صورتان', 'صور', 'صورة').replace(' واحد', ' واحدة')} ${G.length === 2 ? 'جاهزتان' : 'جاهزة'}`;
        if (st.qr && codeFits() && G.some(g => !qrOf(tsv([v.rows[0], ...g.rows.map(i => v.rows[i + 1])])))) $('msg').append('بعض الأسطر أكبر من أن يحملها الرمز، فصورها بلا رمز. ');
      } else if (st.mode === 'one' && st.cards) {
        jobs = paged(stack(groups(v.rows, v.col, false).map(g => cardOf(v, g, { flat: true })))); head = 'الجدول على شكل بطاقات';
      } else {
        let d = null;
        if (st.mode === 'diff') {
          if (!st.old) { $('count').textContent = 'ألصق الجدول الأقدم لنقارن'; strip.replaceChildren(); $('all').hidden = true; return; }
          d = diff(v.rows, chosen(st.old), v.col);
        }
        const r = table({ rows: d ? d.rows : v.rows, title: st.title, style: st.style, org: st.org, nameCol: v.col, qr: !d && st.qr && tsv(v.rows), foot: d && d.gone.length ? 'خرج من القائمة: ' + d.gone.slice(0, 6).join('، ') : '' });
        jobs = paged(r.cvs.map(cv => () => cv));
        if (!d) head = phone(r);
        else {
          const p = [d.up && `ارتفع ${d.up}`, d.down && `انخفض ${d.down}`, d.fresh && `أُضيف ${d.fresh}`, d.other && `تغيّر نص ${d.other}`, d.gone.length && `خرج ${d.gone.length}`].filter(Boolean);
          head = p.join('، و') || 'لا فرق بين الجدولين'; if (r.pt < 11) phone(r, true);
        }
        if (r.qrBig) $('msg').append(' الجدول أكبر من أن يحمله الرمز.');
      }
      strip.className = { one: 'one', diff: 'one', heads: 'one', sum: 'one' }[st.mode] || ''; show(me); strip.scrollLeft = 0;
      $('count').textContent = head; $('all').hidden = jobs.length < 2 || /^(send|away)$/.test(st.mode); $('strip').hidden = !jobs.length; $('all').textContent = { pay: `نزّل الإيصالات كلها (${jobs.length})`, cal: `نزّل كل المواعيد (${jobs.length})` }[st.mode] || `نزّل الصور كلها (${jobs.length})`;
      if (missed.size) $('msg').append(`كلمات بقيت كما هي، لأنها ليست في القاموس: ${[...missed.keys()].slice(0, 6).join('، ')}. أضف ترجمتها تحت «كلماتك».`);
      mine();
    } catch (e) { if (me !== run) return; $('count').textContent = 'توقفت، فلم أصنع الصور'; $('msg').textContent = e.message; strip.replaceChildren(); $('all').hidden = true; $('next').hidden = true; $('everyone').hidden = true; $('list').replaceChildren(); jobs = []; }
  }

  /** Every card is drawn and compared with its row before the first is shown, and the page says so. One that differs stops everything. */
  function proof() {
    const n = Math.min(jobs.length, 400); for (let i = 0; i < n; i++) jobs[i].make();
    $('trust').textContent = n < jobs.length ? `طابقنا أول ${n} بطاقة مع أسطرها ✓، والباقي يُفحص عند إرساله` : n === 1 ? 'طابقنا بطاقة واحدة مع سطرها ✓' : n === 2 ? 'طابقنا بطاقتين مع سطريهما ✓' : `طابقنا ${count(n, 'بطاقة', 'بطاقتين', 'بطاقات', 'بطاقة')} مع ${count(n, 'سطر', 'سطرين', 'أسطر', 'سطرًا')} ✓`;
  }
  /** Says what a condition could not read, before anybody trusts it. */
  function doubts(v) {
    const R = st.rows.slice(1), out = [], name = i => R[i][st.col] || 'سطر ' + (i + 1), some = a => a.slice(0, 4).join('، ') + (a.length > 4 ? '…' : ''), ask = [st.when && asking() && [st.when, ruleOf(st.when)], ...(/^(each|send)$/.test(st.mode) ? st.notes.filter(n => n.text.trim()).map(n => [n, holds(st.rows, n, rest())]) : [])].filter(Boolean), told = new Set();
    for (const [c, h] of ask) { const u = byGroup(st.rows, h.unsure), k = c.h + (h.order || ''); if (u.length && !told.has(k)) out.push(`لم أفهم «${c.h}» عند: `, ...fixes(u.map(i => [name(i), i + 1, st.rows[0].indexOf(c.h)]), 4), '، فلم أحسبهم. '); if (h.sure === false && !told.has(k)) out.push(`قرأت تواريخ «${c.h}» هكذا: يوم ثم شهر. `); told.add(k); }
    if (v.past) { if (v.past.twice.length) out.push(`اسم مكرر، فلم أقارنه بالجدول السابق: ${some(v.past.twice)}. `); if (v.past.rows.every(r => r === null)) out.push('لا اسم مشترك بين الجدولين. تأكد من عمود الاسم. '); else if (v.past.gone.length && !st.only.length) out.push(`كانوا في الجدول السابق وليسوا هنا: ${some(v.past.gone)}. `); }
    if (out.length) $('msg').append(...out);
  }

  // The pictures are drawn when they come near the screen: a class of 300 should not wait for all of them.
  let watch;
  function show(me) {
    const strip = $('strip'); strip.querySelectorAll('img[src]').forEach(i => URL.revokeObjectURL(i.src));
    if (watch) watch.disconnect();
    watch = new IntersectionObserver(list => list.filter(x => x.isIntersecting).forEach(x => { watch.unobserve(x.target); x.target.draw(me); }), { root: strip, rootMargin: '0px 900px' });
    const figs = jobs.map(figure); strip.replaceChildren(...figs); figs.forEach(f => watch.observe(f));
  }
  const canSend = !host.save && (() => { try { return navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }); } catch (e) { return false; } })();
  /** The files of one person: the picture, and whatever this kind of work adds to it. */
  async function filesOf(j) { const f = fileName(j.name), out = j.more ? await j.more(f) : []; return [{ name: f + '.png', blob: await png(j.make()), type: 'image/png' }, ...out]; }
  function figure(j) {
    const img = el('img', { alt: 'صورة ' + j.name }), b = el('button', { textContent: canSend ? 'أرسل' : 'احفظ', disabled: true }), two = j.second ? el('button', { textContent: j.second, disabled: true }) : ''; let files;
    b.setAttribute('aria-label', (canSend ? 'أرسل ' : 'احفظ ') + j.name);
    if (j.to) b.textContent = 'الصورة';
    const f = el('figure', {}, img, el('figcaption', {}, el('span', { textContent: j.name }), el('span', { className: 'do' }, two, ...(j.to ? doors(j) : []), b)), j.to ? el('details', { className: 'text' }, el('summary', { textContent: 'نص الرسالة' }), el('p', { textContent: j.plain, dir: 'auto' }), j.link ? el('a', { href: j.link, target: '_blank', rel: 'noopener', className: 'peek', textContent: 'افتح بطاقته كما يراها' }) : '') : '');
    f.draw = async me => {
      const blob = await png(j.make()); files = await filesOf(j); if (me !== run) return;
      img.src = URL.createObjectURL(blob); b.disabled = false; if (two) two.disabled = false;
    };
    if (two) two.onclick = () => { const x = files[files.length - 1]; save(x.name, x.blob); };
    b.onclick = async () => {
      const x = files[0]; if (!canSend) return save(x.name, x.blob);
      const what = { files: [new File([x.blob], x.name, { type: x.type })] }; if (j.text) what.text = j.text;
      try { if (!navigator.canShare(what)) return save(x.name, x.blob); await navigator.share(what); } catch (e) { if (e.name === 'AbortError') return; return save(x.name, x.blob); }
      b.textContent = '✓ شاركتها'; b.className = 'done'; const done = $('strip').querySelectorAll('.done').length;
      $('note').textContent = done < jobs.length ? `شاركت ${done} من ${jobs.length}.` : 'شاركتها كلها.';
      const next = [...$('strip').children].find(x => !x.querySelector('.done')); if (next) { const strip = $('strip'); strip.scrollBy({ left: next.getBoundingClientRect().right - strip.getBoundingClientRect().right + parseFloat(getComputedStyle(strip).paddingRight), behavior: 'smooth' }); }
    };
    return f;
  }
  async function save(name, blob) {
    if (host.save) { $('note').textContent = await host.save(name, blob); return; }
    const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  }
  async function pack() {
    const files = [], used = {}; let people = 0;
    for (const [n, j] of jobs.entries()) {
      const mine = await filesOf(j), base = mine[0].name.replace(/\.\w+$/, ''), k = base.toLowerCase(); used[k] = (used[k] || 0) + 1; people++;
      for (const x of mine) files.push({ name: (used[k] > 1 ? `${base} ${used[k]}` : base) + x.name.slice(x.name.lastIndexOf('.')), data: new Uint8Array(await x.blob.arrayBuffer()) });
      if (n % 5 === 4) { $('note').textContent = `${n + 1} من ${jobs.length}`; await new Promise(r => setTimeout(r)); }
    }
    if (people !== jobs.length || new Set(files.map(f => f.name.toLowerCase())).size !== files.length) throw Error('عدد الملفات لا يطابق عدد الأسطر');
    return zip(files);
  }

  /* ---------- a calendar for each person ---------- */

  const RANGE = { ar: (a, b) => `${a} إلى ${b}`, ur: (a, b) => `${a} تا ${b}` }, TO = L => RANGE[L || 'ar'] || ((a, b) => `${a}–${b}`);
  const ADD = { ar: 'أضف مناوباتك إلى تقويم هاتفك:', en: 'Add your shifts to your phone calendar:', ur: 'اپنی شفٹیں فون کے کیلنڈر میں شامل کریں:', hi: 'अपनी शिफ्ट फोन के कैलेंडर में जोड़ें:', bn: 'আপনার শিফট ফোনের ক্যালেন্ডারে যোগ করুন:' };
  function renderCalendar(v) {
    const head = v.rows[0]; if (!head.some(h => dayOf(h) >= 0)) throw Error('لا أجد أيام الأسبوع في العناوين. جرّب مثال «مناوبات».');
    if (!st.start) st.start = weekStart(head);
    const times = { ...TIMES, ...st.times }, unread = new Set(), where = head.findIndex(h => /^(place|site|branch)$/.test(wordKey(h)));
    jobs = groups(v.rows, v.col, false).map(g => {
      const row = v.rows[g.rows[0] + 1], L = langFor(g, v), tell = teller(L), s = shifts(head, row, st.start, times), place = where < 0 ? '' : tell(row[where]), events = s.events.map(e => ({ ...e, word: tell(e.word) }));
      s.unread.forEach(j => unread.add(`${g.name}، ${head[j]}: ${row[j]}`));
      const text = ics(events, { who: g.name, place, alarm: st.alarm }), link = site && events.length ? site + '#c.' + b64(new TextEncoder().encode(JSON.stringify([L, tell(st.title), place, st.alarm, events.map(e => [e.date, e.from, e.to, e.word]), g.name]))) : '';
      const cell = (j, r, t) => { const e = s.events.find(x => x.col === j); if (dayOf(head[j]) < 0) return null; const d = e ? e.date : TD.plusDays(st.start, (dayOf(head[j]) - new Date(st.start + 'T12:00').getDay() + 7) % 7), [, m, day] = d.split('-').map(Number); return [`${t(head[j])} ${day}/${m}`, e ? `${t(r[j])} ${TO(L)(e.from, e.to)}` : t(r[j]), head[j]]; };
      return { name: g.name, text: link ? `${ADD[L] || ADD.ar}\n${link}` : '', second: 'التقويم', make: () => cardOf(v, g, { cell, noQr: true }), more: async f => [{ name: f + '.ics', blob: new Blob([text], { type: 'text/calendar' }), type: 'text/calendar' }] };
    });
    if (unread.size) $('msg').append(`لم أفهم هذه الخلايا، فلم أضعها في التقويم: ${[...unread].slice(0, 4).join('، ')}. اكتب صباح أو مساء أو ليل، أو 7:00-15:00. `);
    if (!site) $('msg').append('زر «التقويم» يحفظ ملفًا. وحين تكون الصفحة على الإنترنت، يصل إلى كل شخص رابط بدل الملف.');
    return `${count(jobs.length, 'تقويم', 'تقويمان', 'تقاويم', 'تقويمًا')} جاهزة`.replace('واحد جاهزة', 'واحد جاهز').replace('تقويمان جاهزة', 'تقويمان جاهزان');
  }

  /* ---------- a message for each person, and one button for all of them ---------- */

  const country = () => stored.get('country') || '968';
  const WAY = { wa: ['واتساب', 'phone'], mail: ['إيميل', 'mail'] }, idOf = (how, j) => { let h = 7; for (const c of how + j.to[how].n + j.plain) h = Math.imul(h, 31) + c.codePointAt(0) | 0; return how + h; };   // a new text is a new message
  let opened = new Set();    // whose chat was opened. Whether "send" was pressed there, only the person knows
  const session = { get() { try { return JSON.parse(sessionStorage.getItem('myline-send')); } catch (e) { return null; } }, set(v) { try { v ? sessionStorage.setItem('myline-send', JSON.stringify(v)) : sessionStorage.removeItem('myline-send'); } catch (e) { /* the browser keeps nothing: fine */ } } };
  const forget = () => session.set(null);
  // A phone may close this page while WhatsApp is open, so the table and the place in the list wait in this tab
  const hold = () => session.set({ st, opened: [...opened], reviewed, began, ui: UI });
  let began = 0;           // when the first chat of this round was opened
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), b => ALPHABET[b % 31]).join('');
  const letters = n => count(n, 'رسالة', 'رسالتين', 'رسائل', 'رسالة').replace(/ واحد$/, ' واحدة');

  const whereTo = (row, C) => ({ wa: C.phone < 0 ? { why: '' } : phoneOf(row[C.phone], country()), mail: C.mail < 0 ? { why: '' } : mailOf(row[C.mail]) });
  function renderSend(v) {
    const rows = chosen(), C = contactCols(rows[0]), bad = [], seen = new Map(), G = groups(v.rows, v.col, false), my = phoneOf(stored.get('mine'), country()), me_ = my.n || ''; if (stored.get('mine') && !me_) $('msg').append(`رقمك الذي يصل إليه الرد: ${my.why}. `);
    const wrong = mended(), FIX = ar => ar ? ['تصحيح', 'هذه بدل الرسالة التي وصلتك قبلها.'] : ['Correction', 'This replaces the message you had before.'];
    jobs = G.map(g => {
      const i = g.rows[0] + 1, L = langFor(g, v), tell = teller(L), head = v.rows[0], cell = wasCell(v, g), fix_ = wrong.has(v.at[g.rows[0]]) && FIX(L ? L === 'ar' || L === 'ur' : isArabic(tsv(v.rows))), note = [...notesOf(v, g).map(tell), ...payLine(v, g)], pairs = head.map((h, j) => j === v.col || isLangCol(h) && st.lang ? null : cell && cell(j, v.rows[i], tell, L) || [tell(h), tell(v.rows[i][j])]).filter(Boolean).map(p => p.slice(0, 2));
      const say_ = star => messageOf({ L, hello: st.hello, end: [fix_ ? fix_[1] : '', ...note, st.end, st.org, replies(L, g.name, me_, owes(v.at[g.rows[0]]))].filter(t => t.trim()).join('\n\n'), title: [fix_ && fix_[0], tell(st.title)].filter(Boolean).join('، '), name: g.name, pairs, star }), subject = [fix_ && fix_[0], tell(st.title), g.name].filter(Boolean).join('، ');
      const to = whereTo(rows[i], C);
      for (const k of ['wa', 'mail']) { const n = to[k].n, cell_ = [v.at[g.rows[0]] + 1, k === 'wa' ? C.phone : C.mail]; if (to[k].why) bad.push([`${g.name}: ${to[k].why}`, ...cell_]); if (n) { if (seen.has(n)) bad.push([`${seen.get(n)} و${g.name}: ${k === 'wa' ? 'الرقم' : 'الإيميل'} نفسه`, ...cell_]); else seen.set(n, g.name); } }
      const more = { cell, note, before: fix_ && fix_[0] }, link = linkOf(pieceOf(v, g, more));
      return { name: g.name, to, subject, L, link, fix: !!fix_, f: factsOf(v.at[g.rows[0]]), plain: say_(false), bold: withLink(say_(true), link, L), long: withLink(say_(false), link, L), make: () => cardOf(v, g, more) };
    });
    if (!jobs.length) throw Error('لا أحد في هذه المجموعة.');
    if (C.phone < 0 && C.mail < 0) $('msg').append('أضف عمود الهاتف أو الإيميل، واكتب فيه، فتظهر أزرار الإرسال.');
    troubled = bad; if (bad.length) $('msg').append('راجع هؤلاء قبل الإرسال: ', ...fixes(bad), '. ');
    const mend = jobs.filter(j => j.fix), some_ = mend.slice(0, 4).map(j => j.name).join('، ') + (mend.length > 4 ? '…' : ''); if (mend.length && !(st.when && st.when.op === 'mended')) $('msg').append(`تغيّر بعد أن أرسلت: ${some_}. `, el('button', { id: 'mend', textContent: mend.length === 1 ? `أرسل التصحيح إلى ${mend[0].name} وحده` : `أرسل التصحيح إليهم وحدهم (${mend.length})`, onclick: () => { st.when = MENDED; st.only = []; paintWho(); render(); } }));
    proof(); hold(); nextOne(); everyone();
    const who = whom() ? ` (${whom()})` : ''; return `${count(jobs.length, 'رسالة', 'رسالتان', 'رسائل', 'رسالة').replace(/ واحد$/, ' واحدة')}${who}، لكل شخص سطره`;
  }
  const doorTo = (how, j) => how === 'wa' ? waLink(j.to.wa.n, j.bold) : mailLink(j.to.mail.n, j.subject, j.long || j.plain);
  function door(how, j, text) {
    const a = el('a', { className: 'go', textContent: text, href: doorTo(how, j) }); if (how === 'wa') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.addEventListener('click', () => { if (!opened.size) began = Date.now(); opened.add(idOf(how, j)); record(how, j, 'opened'); hold(); setTimeout(() => { doorsNow(); nextOne(); }, 50); }); return a;
  }
  function doors(j) { return Object.keys(WAY).filter(k => j.to[k].n).map(k => { const a = door(k, j, WAY[k][0]); a.dataset.id = idOf(k, j); a.setAttribute('aria-label', `${WAY[k][0]} ${j.name}`); if (opened.has(a.dataset.id)) a.classList.add('done'); return a; }); }
  const doorsNow = () => $('strip').querySelectorAll('a.go').forEach(a => a.classList.toggle('done', opened.has(a.dataset.id)));
  /** The big button: always the next person whose chat is not open yet. */
  function nextOne() {
    if (!sending()) return; const way = j => j.to.wa.n ? 'wa' : j.to.mail.n ? 'mail' : '', can = jobs.filter(way), left = can.filter(j => !opened.has(idOf('wa', j)) && !opened.has(idOf('mail', j))), old = $('next'), j = left[0], n = can.length - left.length + 1;
    const first = j && can.length > 1 && n === 1 && reviewed !== batch();
    const a = first ? el('button', { textContent: `راجع ${letters(can.length)}`, onclick: () => review() }) : j ? door(way(j), j, `${way(j) === 'wa' ? 'واتساب' : 'إيميل'}: ${j.name} (${n} من ${can.length})`) : el('button', { textContent: 'ابدأ من جديد', onclick: () => { opened = new Set(); hold(); doorsNow(); nextOne(); } });
    a.id = 'next'; a.hidden = !can.length; old.replaceWith(a);
    $('note').textContent = !can.length ? '' : j ? n > 1 ? `فتحت ${n - 1} من ${can.length}.` : j.link ? 'تُفتح المحادثة والرسالة مكتوبة، وفيها رابط بطاقته. أنت تضغط إرسال فقط.' : 'تُفتح المحادثة والرسالة مكتوبة، وأنت تضغط إرسال. الصورة لا تذهب معها: لها زر وحدها.' : 'فتحت محادثاتهم كلها.';
    if (can.length && !j) after(`فتحت ${count(can.length, 'محادثة', 'محادثتين', 'محادثات', 'محادثة').replace(/ واحد$/, ' واحدة')}`); else $('after').hidden = true;
  }

  let reviewed = '', troubled = [];
  const batch = () => jobs.map(j => (j.to.wa.n ? idOf('wa', j) : '') + (j.to.mail.n ? idOf('mail', j) : '')).join();
  /** One look before anything leaves: how many, who is left out, and one of them as it will arrive. */
  function review(how) {
    const way = how || (jobs.some(j => j.to.wa.n) ? 'wa' : 'mail'), ok = jobs.filter(j => how ? j.to[how].n : j.to.wa.n || j.to.mail.n), out = jobs.filter(j => !ok.includes(j)), j = ok[0], box = $('review'), img = el('img', { alt: 'صورة ' + j.name }), done_ = () => { reviewed = batch(); hold(); box.close(); }; png(j.make()).then(b => { img.src = URL.createObjectURL(b); });
    const go = how ? el('button', { className: 'main', id: 'go', textContent: `أرسل الآن ${letters(ok.length)}`, onclick: () => { done_(); nextOne(); sendAll(how); } }) : door(j.to.wa.n ? 'wa' : 'mail', j, `ابدأ بـ ${j.name}`); if (!how) { go.id = 'go'; go.classList.add('main'); go.addEventListener('click', done_); }
    box.replaceChildren(el('h2', { textContent: 'قبل أن ترسل' }), el('ul', {}, el('li', { textContent: `${count(ok.length, 'رسالة', 'رسالتان', 'رسائل', 'رسالة').replace(/ واحد$/, ' واحدة')} ${ok.length === 2 ? 'ستخرجان' : 'ستخرج'} ${how ? (how === 'wa' ? 'بواتساب' : 'بالإيميل') : way === 'wa' ? 'بواتساب، واحدة بعد أخرى' : 'بالإيميل، واحدة بعد أخرى'}` }), !how && way === 'wa' ? el('li', { textContent: j.link ? 'يصل النص الذي تحت، ومعه رابط يفتح بطاقته وحده' : 'يصل النص الذي تحت. والصورة ترسلها بعده إن أردت، من زر «الصورة»' }) : '', whom() ? el('li', { textContent: 'إلى: ' + whom() }) : '', out.length ? el('li', { className: 'w' }, 'لن تصل إلى: ' + out.slice(0, 6).map(x => x.name).join('، ') + (out.length > 6 ? '…' : '')) : '', troubled.length ? el('li', { className: 'w' }, 'صحّح: ', ...fixes(troubled, 4)) : ''),
      el('h3', { textContent: `هكذا تصل إلى ${j.name}` }), ...(how === 'wa' ? [el('p', { textContent: TEMPLATE.replace('{{1}}', j.hi || j.name) })] : [el('p', { className: 'sample', dir: 'auto', textContent: j.plain }), !how && j.link ? el('p', {}, el('a', { href: j.link, target: '_blank', rel: 'noopener', textContent: 'افتح بطاقته كما يراها' })) : '']), how ? img : '', el('div', { className: 'row' }, go, el('button', { textContent: 'رجوع', onclick: () => box.close() }))); box.showModal(); box.scrollTop = 0;
  }

  /* Everybody at once. The sending is done by a small program in the person's own Google account: src/postman.js */
  let ask_ = null, going = null; const done = new Map();   // done: id of a message -> what became of it
  const online = !host.save && /^https?:$/.test(location.protocol);
  const myKey = () => { let k = stored.get('key'); if (!k) { k = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => ALPHABET[b % 31]).join(''); stored.set('key', k); } return k; };
  const mySender = () => readLink(stored.get('sender'), '');
  /** post.html is the only page here that may use the internet, and it is not even loaded before this. */
  function post(body, link = mySender()) {
    ask_ = ask_ || new Promise((ok, no) => {
      const f = el('iframe', { src: at_('post.html'), hidden: true, title: 'الإرسال' }), waiting = new Map(); let n = 0; const late = setTimeout(() => { ask_ = null; f.remove(); no(Error('frame')); }, 15000);
      addEventListener('message', e => {
        if (e.source !== f.contentWindow || e.origin !== location.origin) return;
        if (e.data.ready) { clearTimeout(late); return ok((url, b) => new Promise(r => { const id = ++n; waiting.set(id, r); setTimeout(() => { if (waiting.delete(id)) r({ error: 'net' }); }, 70000); f.contentWindow.postMessage({ id, url, body: b }, location.origin); })); }
        const r = waiting.get(e.data.id); if (r) { waiting.delete(e.data.id); r(e.data); }
      });
      document.body.append(f);
    });
    return ask_.then(send => send(link.url, { ...body, key: link.key })).then(r => r.error ? { error: r.error } : r.answer || { error: 'bad' }, () => ({ error: 'net' }));
  }
  const WHY = { net: 'لم يصل رد. راجع الإنترنت، والرابط، وأنك اخترت Anyone', link: 'الرابط ليس رابط Google Apps Script', key: 'المفتاح لا يطابق الكود. انسخ الكود من جديد', bad: 'رد غير مفهوم', address: 'العنوان غير صحيح', admin: 'هذا لمدير الفريق وحده', full: 'الفريق كامل: 50 موظفًا', big: 'هذا الشهر أكبر من أن يُحفظ عند الفريق. احذف منه أعمدة لا تحتاجها', gone: 'هذا الشهر لم يعد عند الفريق', old: 'غيّره زميلك الآن. حدّث وأعد المحاولة' };
  const why = e => WHY[e] || (/quota|too many times|limit/i.test(e) ? 'بلغت حد الإرسال اليومي في حسابك. ' : '') + e;
  const hash = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
  async function letter(how, j, to = j.to[how].n) {
    const picture = b64(new Uint8Array(await (await png(j.make())).arrayBuffer()))
      .replace(/-/g, '+').replace(/_/g, '/').replace(/=*$/, ''); const full = picture + '='.repeat((4 - picture.length % 4) % 4);
    return { how, id: await hash([how, to, j.name, j.plain].join('\u0001')), to, name: j.hi || j.name, subject: j.subject, text: j.plain, picture: full };
  }
  const forMe = () => stored.get('me');

  function everyone(note = '') {
    const box = $('everyone'), link = mySender(), n = k => jobs.filter(j => j.to[k].n).length, busy = !!going; if (busy) return; box.replaceChildren(); box.hidden = !jobs.length; if (!jobs.length) return;
    const list = el('ol', { id: 'sent' }), say_ = el('p', { id: 'allnote', role: 'status', textContent: note }), row = el('div', { className: 'who' });
    box.append(el('h2', { textContent: `${st.mode === 'heads' ? 'رؤساء الأقسام' : whom() || 'الجميع'} بضغطة واحدة` }), row, say_, list);
    const any = n('mail') ? 'mail' : n('wa') ? 'wa' : '';
    if (link && online) {
      for (const k of ['mail', 'wa']) if (n(k)) row.append(el('button', { className: 'main', id: 'all-' + k, textContent: `أرسل ${letters(n(k))} ${k === 'mail' ? 'بالإيميل' : 'بواتساب'}`, onclick: () => reviewed === batch() ? sendAll(k) : review(k) }));
      if (any) box.append(el('div', { className: 'me' }, el('label', { className: 'fld' }, 'جرّب على نفسك أولًا: بريدك أو رقمك', el('input', { id: 'me', dir: 'ltr', autocomplete: 'off', value: forMe(), onchange: e => stored.set('me', e.target.value.trim()) })), el('button', { id: 'tome', textContent: 'أرسل لي أول رسالة', onclick: toMe })));
      if (n('wa') && st.end.trim()) box.append(el('p', { className: 'small', id: 'fixed', textContent: 'في واتساب تصل الصورة مع النص الذي وافقت عليه واتساب فقط، فلا يصل الكلام الذي أضفته. في الإيميل يصل كله.' }));
    } else say_.textContent = note || (helper('') ? 'نعدّه معك مرة واحدة، ثم ترسل للكل بضغطة: من بريدك في Gmail، أو من رقم واتساب للأعمال.' : 'تعدّه مرة واحدة، ثم ترسل للكل بضغطة: من بريدك في Gmail، أو من رقم واتساب للأعمال.');
    if (any) row.append(el('button', { id: 'dry', textContent: 'تجربة بلا إرسال', onclick: () => sendAll(any, true) }));
    box.append(setup(link));
  }
  function setup(link) {
    const key = link ? link.key : myKey(), copy = (t, text, id) => { const b = el('button', { id, textContent: t, onclick: async () => { try { await navigator.clipboard.writeText(text); b.textContent = '✓ نُسخ'; } catch (e) { b.after(el('textarea', { className: 'code', readOnly: true, value: text, dir: 'ltr' })); b.hidden = true; } } }); return b; }, out = (t, href) => el('a', { textContent: t, href, target: '_blank', rel: 'noopener noreferrer', dir: 'ltr' }), li = (...k) => el('li', {}, ...k), en = t => el('bdi', { textContent: t, dir: 'ltr' });
    const paste = el('input', { id: 'sender', dir: 'ltr', autocomplete: 'off', placeholder: 'https://script.google.com/…/exec', value: link ? link.url : '' }), state = el('p', { className: 'small', id: 'linked' });
    paste.onchange = async () => {
      const l = readLink(paste.value, key); if (!paste.value.trim()) { stored.set('sender', ''); return everyone(); } if (!l) { state.textContent = 'هذا ليس رابط Google Apps Script. ينتهي الرابط الصحيح بـ exec.'; return; }
      if (!online) { state.textContent = 'الإرسال الحقيقي لا يعمل داخل هذه الصفحة التجريبية. يعمل حين تكون الصفحة على الإنترنت أو على حاسوبك.'; return; }
      state.textContent = 'أسأل حسابك…'; const a = await post({ how: 'hello' }, l); if (!a.ok) { state.textContent = why(a.error); return; }
      stored.set('sender', `${l.url}#${l.key}`); team_.me = a; everyone(`جاهز. بقي لك اليوم ${a.mail} إيميل. واتساب: ${a.wa ? 'جاهز' : 'لم تعدّه بعد'}.`);
    };
    const self = [
      el('h3', { textContent: 'الإيميل: من بريدك في Gmail، مجانًا' }),
      el('p', { className: 'small', textContent: `ست خطوات، نحو خمس دقائق، من حاسوب. فتحت الصفحة من هاتفك؟ أعدّه من الحاسوب، ثم انقل الرابط إلى هاتفك.` }), wizard(copy('انسخ الكود', postmanCode(key), 'code'), el('label', { className: 'fld' }, 'ألصق الرابط هنا', paste), state),
      el('details', { id: 'film' }, el('summary', { textContent: 'شاهد الخطوات في فيديو قصير' }), el('video', { controls: true, preload: 'none', playsInline: true, src: at_('help/setup.mp4'), poster: at_('help/setup.jpg') })),
      el('p', { className: 'small', textContent: 'يسمح Google بمئة إيميل في اليوم للحساب المجاني.' }),
      el('h3', { textContent: 'واتساب: من رقم للأعمال، بأجر قليل' }),
      el('ol', {}, li('أنشئ حسابًا في ', out('خدمة واتساب الرسمية', 'https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started'), '. تعطيك رقمًا تجريبيًا مجانيًا يرسل إلى خمسة أرقام.'),
        li('أنشئ فيها قالبًا من نوع ', en('Utility'), '، رأسه صورة، ونصه هذا، وانتظر الموافقة عليه: ', el('q', { textContent: TEMPLATE }), ' ', copy('انسخ النص', TEMPLATE, 'wa-text')),
        li('في مشروع Google نفسه، افتح ', en('Project Settings › Script properties'), '، وأضف ', en('WA_TOKEN'), ' و', en('WA_PHONE_ID'), ' و', en('WA_TEMPLATE'), '. المفتاح السري يبقى في حسابك، ولا تكتبه في هذه الصفحة.')),
      link ? el('p', {}, copy('انسخ الرابط لهاتفك', `${link.url}#${link.key}`, 'carry')) : ''];
    /* Most people should not have to do this themselves. With a contact in src/config.js the page offers to do it with them; without one, only the steps are here. */
    const ask = !link && helper('أريد إعداد «الإرسال للجميع» في سطري.'), title = link ? 'تغيير الإعداد' : 'الإعداد، مرة واحدة فقط';
    return el('details', { id: 'setup' }, el('summary', { textContent: title }), ...(ask ? [el('p', { textContent: 'نعدّه معك في جلسة واحدة. يبقى كل شيء في حساب Google الذي لك، ولا نطلب كلمة سرك أبدًا.' }), el('p', {}, el('a', { id: 'setup-ask', className: 'button main', href: ask, target: '_blank', rel: 'noopener noreferrer', textContent: 'اطلب الإعداد' })), el('details', { id: 'self' }, el('summary', { textContent: 'أو أعدّه بنفسي' }), ...self)] : self));
  }
  /** A message to whoever runs this page, or nothing when they left no address. */
  const helper = text => CONTACT.whatsapp ? waLink(CONTACT.whatsapp, text) : CONTACT.mail ? mailLink(CONTACT.mail, text, text) : '';
  /** One step at a time, each with a drawing of where to press. It opens where it was left. */
  function wizard(code, box, state) {
    const last_ = SETUP.length - 1, w = el('div', { id: 'steps' }), go = n => { stored.set('step', n ? String(n) : ''); show_(n); };
    function show_(n) {
      const p = el('div', { className: 'pic' }); p.innerHTML = setupPicture(n); const head = el('h4', { textContent: `${n + 1} من ${SETUP.length}`, tabIndex: -1 });
      w.replaceChildren(head, el('p', { textContent: SETUP[n].say }), n ? '' : el('p', {}, el('a', { textContent: 'script.new', href: 'https://script.new', target: '_blank', rel: 'noopener noreferrer', dir: 'ltr' })), n === 1 ? code : '', p, ...(n === last_ ? [box, state] : []), el('div', { className: 'row' }, n ? el('button', { id: 'step-back', textContent: 'السابق', onclick: () => go(n - 1) }) : '', n < last_ ? el('button', { id: 'step-next', className: 'main', textContent: 'فعلتها، التالي', onclick: () => go(n + 1) }) : ''));
    }
    show_(Math.min(last_, Math.max(0, +stored.get('step') || 0))); return w;
  }
  async function toMe() {
    const me = $('me').value.trim(), m = mailOf(me), p = phoneOf(me, country()), how = m.n ? 'mail' : p.n ? 'wa' : '', say_ = $('allnote'); if (!how) { say_.textContent = 'اكتب بريدك أو رقمك.'; return; }
    stored.set('me', me); $('tome').disabled = true; say_.textContent = 'أرسل…'; const l = await letter(how, jobs[0], how === 'mail' ? m.n : p.n); l.id += Date.now(); const a = await post(l);
    say_.textContent = a.ok ? 'أُرسلت. افتحها، وتأكد أنها كما تريد.' : why(a.error); if ($('tome')) $('tome').disabled = false;
  }
  /** One press. Five seconds to change your mind, then one message after another; nobody gets the same one twice. */
  async function sendAll(how, dry = false) {
    if (going) return; const me = run, box = $('everyone'), list = $('sent'), say_ = $('allnote'), all = jobs, mine = going = { stop: false }, stop = el('button', { id: 'stop', textContent: 'أوقف', onclick: () => { mine.stop = true; } });
    const buttons = [...box.querySelectorAll('.who button, .me button')]; buttons.forEach(b => { b.disabled = true; }); say_.after(stop); list.replaceChildren();
    const lines = new Map(all.map(j => { const l = el('li', {}, el('span', { textContent: j.name }), el('span', { className: 'small', textContent: j.to[how].n ? 'ينتظر' : j.to[how].why || 'بلا عنوان' })); list.append(l); return [j, l]; }));
    const mark = (j, t, c) => { const l = lines.get(j); l.className = c || ''; l.lastChild.textContent = t; }, wait = ms => new Promise(r => setTimeout(r, ms)); let sent = 0, failed = 0, end = '';
    try {
      const todo = []; for (const j of all) if (j.to[how].n) todo.push(j);
      if (!dry) {
        const a = await post({ how: 'hello' }); if (!a.ok) throw Error(why(a.error));
        if (how === 'wa' && !a.wa) throw Error('واتساب لم تعدّه بعد في مشروع Google. الخطوات تحت «الإعداد».');
        if (how === 'mail' && a.mail < todo.length) throw Error(`بقي لك اليوم ${a.mail} إيميل، والقائمة ${todo.length}. لم أرسل شيئًا.`);
        for (let s = 5; s > 0 && !mine.stop; s--) { say_.textContent = `يبدأ الإرسال بعد ${s}`; await wait(1000); }
      }
      for (const [i, j] of todo.entries()) {
        if (mine.stop || me !== run) break; say_.textContent = `${i + 1} من ${todo.length}`; const l = await letter(how, j);
        if (dry) { await wait(120); mark(j, `كانت ستصل إلى ${j.to[how].n}`, 'ok'); sent++; continue; }
        if (done.get(l.id) === 'ok') { mark(j, 'أُرسلت قبل قليل', 'ok'); sent++; continue; }
        mark(j, 'أرسل…'); const a = await post(l);
        if (a.ok) { if (!a.again) record(how, j, how === 'wa' ? 'accepted' : 'sent'); done.set(l.id, 'ok'); sent++; mark(j, a.again ? 'أُرسلت قبل قليل' : how === 'wa' ? 'قبلتها واتساب' : 'أُرسلت', 'ok'); }
        else { failed++; record(how, j, 'failed'); mark(j, why(a.error), 'no'); if (/^(key|link|net)$/.test(a.error) || /quota|too many times/i.test(a.error)) { end = `توقفت: ${why(a.error)}. `; break; } }
      }
      const left = todo.length - sent - failed;
      say_.textContent = dry ? `تجربة فقط، ولم يُرسل شيء. ${letters(sent).replace('رسالتين', 'رسالتان')} جاهزة.`.replace('رسالتان جاهزة', 'رسالتان جاهزتان') : `${end}${sent} من ${todo.length} أُرسلت.` + (failed || left ? ' اضغط الزر من جديد لتصل إلى الباقين، ومن وصلته لا تصله مرتين.' : '');
      if (!dry && sent) after(`أُرسلت ${count(sent, 'رسالة', 'رسالتان', 'رسائل', 'رسالة').replace(/ واحد$/, ' واحدة')}`);
    } catch (e) { say_.textContent = e.message; list.replaceChildren(); }
    stop.remove(); going = null; buttons.forEach(b => { b.disabled = false; }); if (me !== run && sending()) everyone(say_.textContent);
  }

  /* ---------- the months kept on this device ---------- */

  const months = () => { try { const m = JSON.parse(stored.get('months') || '[]'); return Array.isArray(m) ? m.filter(x => x && x.id && x.st && x.st.rows) : []; } catch (e) { return []; } };
  function setMonths(list) { try { list.length ? localStorage.setItem('myline-months', JSON.stringify(list)) : localStorage.removeItem('myline-months'); return true; } catch (e) { return false; } }
  const slim = () => Object.fromEntries(FIELDS.map(k => [k, st[k]])), full_ = 'ذاكرة المتصفح لا تتسع لهذا. نزّل ملف النسخة، وامسح شهرًا قديمًا.';
  let bookNote = '', sure = false;
  /** After you said yes once, a new month is kept by itself: when its first message goes, or its first payment is written. */
  function autoKeep() {
    if (st.book || st.sample || !stored.get('auto')) return; const month = monthOf(st.title, localDay()); if (months().some(m => m.month === month && (m.st.title || '') === (st.title || ''))) { bookNote = 'عندك شهر محفوظ بهذا العنوان، فلم أحفظ هذا فوقه. افتحه من القائمة، أو غيّر العنوان.'; return; }
    for (const x of st.log) if (!x.id) x.id = uid(); if (addBook(month)) bookNote = 'حُفظ هذا الشهر على جهازك، كما وافقت من قبل.';
  }
  const daysSince = d => d ? Math.round((Date.parse(localDay()) - Date.parse(d)) / 864e5) : 0, backupDue = () => stored.get('backup') ? daysSince(stored.get('backup')) >= 30 : daysSince(stored.get('since')) >= 7;
  const keepCopy = () => { save(fileName(`${BRAND} ${st.title || 'أشهري'}`) + '.json', new Blob([handover(months(), localDay())], { type: 'application/json' })); stored.set('backup', localDay()); paintBook(); };
  const backupBox = () => backupDue() ? el('div', { id: 'backup', className: 'warn row' }, el('span', { textContent: stored.get('backup') ? `آخر نسخة احتياطية قبل ${daysSince(stored.get('backup'))} يومًا. إن ضاع الجهاز ضاع ما بعدها.` : 'سجلك في هذا المتصفح وحده، وبلا نسخة احتياطية. إن ضاع الجهاز ضاع معه.' }), el('button', { id: 'backup-now', textContent: 'نزّل نسخة الآن', onclick: keepCopy })) : '';
  /** Once a month is kept, every change goes into it. */
  function keepBook() {
    if (st.book) { const all = months(), m = all.find(x => x.id === st.book), s = slim(); if (m && JSON.stringify(m.st) !== JSON.stringify(s)) { m.st = s; m.saved = Date.now(); if (!setMonths(all)) bookNote = full_; else if (m.team) soon(); } }
    paintBook();
  }
  function addBook(month, from = '') { const all = months(), before = all.find(m => m.id === from), team = before && before.team ? { rev: 0, base: null } : undefined, id = team ? month + before.id.slice(7) : `${month}-${uid().slice(0, 4)}`; if (all.some(m => m.id === id)) { openBook(id); return true; } st.book = id; st.sample = ''; if (!setMonths([...all, { id, month, from, saved: Date.now(), st: slim(), team }])) { st.book = ''; bookNote = full_; return false; } stored.set('book', id); if (team) soon(200); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => 0); return true; }
  function openBook(id) {
    const m = months().find(x => x.id === id); if (!m) return; blank = false; ownAddress(); stored.set('book', id); prev = null; sheets = []; opened = new Set(); reviewed = ''; sure = false; bookNote = ''; sheetClosed();
    st = { ...st, spent: '', sum: {}, notes: [], end: '', log: [], sent: [], org: '', merge: false, ...m.st, book: id, sample: '', told: [], old: null, when: null, only: [], by: '', heads: {}, cards: false, start: '', away: { ...st.away, who: [] } }; if (!known(st.mode)) st.mode = 'each'; paint();
  }
  function goNewMonth() {
    const all = months(), now = all.find(m => m.id === st.book), next = nextMonth(now.month), there = all.find(m => m.from === now.id); if (there) { openBook(there.id); bookNote = 'هذا الشهر كان محفوظًا، ففتحته.'; return paintBook(); }
    const n = newMonth(st.rows, money()), who = n.unsure.map(i => st.rows[i + 1][st.col]); st = { ...st, rows: n.rows, title: nextTitle(st.title), log: [], sent: [], spent: '', end: '', told: [], when: null, only: [], old: null, mode: fits('pay') || contactCols(st.rows[0]).phone >= 0 ? 'send' : st.mode }; opened = new Set(); reviewed = '';
    if (addBook(next, now.id)) bookNote = `بدأ ${monthName(next)}. الأسماء والأرقام كما هي${money().paid ? '، والمدفوع صفر' : ''}.` + (n.carried ? ` نقلت إلى الشهر الجديد ما بقي على ${n.carried === 1 ? 'واحد' : n.carried === 2 ? 'اثنين' : n.carried} منهم، في عمود «${TD.BEFORE}».` : '') + (who.length ? ` لم أستطع قراءة حساب: ${who.slice(0, 4).join('، ')}. اكتبه بنفسك.` : ''); paint();
  }
  function takeOver(list) { if (!list.length) return say('ملف النسخة فارغ أو تالف.'); const j = joinMonths(months(), list); if (!setMonths(j.months)) return say(full_); openBook(list.reduce((a, m) => m.month > a.month || m.month === a.month && m.saved > a.saved ? m : a).id); bookNote = j.fresh ? `فتحت الملف: ${count(j.fresh, 'شهر', 'شهران', 'أشهر', 'شهرًا')}.` : 'ما في الملف موجود هنا كله.'; paintBook(); }
  const forgetful = /iPad|iPhone|iPod/.test(navigator.userAgent) || /^((?!chrome|android|firefox).)*safari/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent), alone_ = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  function paintBook() {
    const box = $('book'), all = months(), now = all.find(m => m.id === st.book), small = t => el('p', { className: 'small', textContent: t }); box.hidden = (blank || !!st.sample) && !all.length; if (!now) $('private').textContent = 'جدولك لا يغادر جهازك. لا يخرج إلا ما ترسله أنت.'; if (box.hidden) return;
    const list = all.length ? el('select', { id: 'months', ariaLabel: 'أشهرك المحفوظة', onchange: e => e.target.value && openBook(e.target.value) }, ...(now ? [] : [el('option', { value: '', textContent: 'افتح شهرًا محفوظًا' })]), ...all.map(m => el('option', { value: m.id, selected: m === now, textContent: [monthName(m.month), m.st.title].filter(Boolean).join(' · ') })).reverse()) : '';
    if (!now) return box.replaceChildren(el('div', { className: 'row' }, st.sample || blank ? '' : el('button', { id: 'keep-month', textContent: 'احفظ هذا الشهر على جهازي', onclick: () => { for (const x of st.log) if (!x.id) x.id = uid(); if (addBook(monthOf(st.title, localDay()))) { stored.set('auto', '1'); if (!stored.get('since')) stored.set('since', localDay()); } paint(); } }), list), small(bookNote || (st.sample || blank ? '' : 'تجده الشهر القادم، فتغيّر المبالغ فقط. وبعد هذه الموافقة تُحفظ أشهرك الجديدة وحدها. كلها في هذا المتصفح وحده، فلا تحفظها على جهاز يستعمله غيرك.')), all.length ? backupBox() : '');
    const was = box.querySelector('#copy'), focus_ = document.activeElement && box.contains(document.activeElement) && document.activeElement.id; $('private').textContent = now.team ? 'هذا الشهر محفوظ في حساب Google لجهتك، ويراه فريقك. لا يصل إلينا.' : 'جدولك لا يغادر جهازك. لا يخرج إلا ما ترسله أنت.'; if (focus_ === 'new-name') return;
    box.replaceChildren(el('div', { className: 'row' }, list, el('button', { id: 'new-month', textContent: `ابدأ ${monthName(nextMonth(now.month))}`, onclick: goNewMonth })), bookNote ? small(bookNote) : '',
      backupBox(),
      el('details', { id: 'copy', open: !!(was && was.open) }, el('summary', { textContent: 'نسخة احتياطية، أو تسليم لمسؤول جديد' }), small('ملف واحد فيه أشهرك كلها. يفتحه المسؤول الجديد من زر «ملف». فيه الأسماء والأرقام، فلا تعطه لغيره.' + (forgetful && !alone_ ? ' متصفح Safari قد يمسح السجل إن لم تفتح الصفحة أسبوعًا، فنزّل نسخة كل شهر، أو أضف الصفحة إلى الشاشة الرئيسية قبل أن تحفظ فيها.' : '')),
        el('div', { className: 'row' }, el('button', { id: 'hand', className: 'main', textContent: 'نزّل الملف', onclick: keepCopy }), now.team && !(team_.me && team_.me.admin) ? '' : el('button', { id: 'drop-month', textContent: sure ? 'اضغط مرة أخرى لتمسحه' : now.team ? `امسح ${monthName(now.month)} عند الفريق كله` : `امسح ${monthName(now.month)} من جهازي`, onclick: async () => { if (!sure) { sure = true; return paintBook(); } sure = false; if (now.team && now.team.rev) { const a = await post({ how: 'drop', id: now.id }); if (!a.ok) { bookNote = why(a.error); return paintBook(); } } const left = months().filter(m => m.id !== now.id); setMonths(left); hist.length = 0; bookNote = ''; if (left.length) openBook(left.at(-1).id); else { st.book = ''; stored.set('book', ''); forget(); blank = true; st.sample = 'grades'; st.rows = parse(SAMPLES.grades.text).rows; paint(); } } }))), el('label', { className: 'ck' }, el('input', { type: 'checkbox', id: 'auto', checked: !!stored.get('auto'), onchange: e => stored.set('auto', e.target.checked ? '1' : '') }), 'احفظ كل شهر جديد وحده، عند أول إرسال أو دفعة'), teamForm(now));
  }

  /* ---------- several people, one month ---------- */

  /* The months that are shared lie in the organisation's own Google account, through the same small program that sends to
     everybody. Here: what this device last knew of them, what it asks, and what it does when somebody else was first. */
  const team_ = { me: null, asking: false, busy: false, note: '', people: null, link: '', sure: '' };
  const receiptMark = () => { const l = mySender(); return l ? l.key.slice(-2).toUpperCase().replace(/\W|_/g, 'X').replace(/\d/g, d => 'ABCDEFGHJK'[d]) : ''; };
  const clock = () => new Date().toLocaleTimeString(UI, { hour: '2-digit', minute: '2-digit', numberingSystem: 'latn' });
  const typing_ = () => { const e = document.activeElement; return !!e && (e.isContentEditable || /^(INPUT|TEXTAREA)$/.test(e.tagName) && !/checkbox|file/.test(e.type) && !e.closest('#book')); };
  let wait_ = 0; const soon = (ms = 1500) => { clearTimeout(wait_); wait_ = setTimeout(sync, ms); };
  const editBook = (id, f) => { const all = months(), m = all.find(x => x.id === id); if (!m) return null; f(m); setMonths(all); return m; };
  /** Brings what the others did, joins it with what was done here, and gives it back. Safe to call at any time. */
  async function sync() {
    if (team_.busy || !online || !mySender() || !months().some(m => m.team)) return; if (going) return soon(5000); team_.busy = true; let again = false; const tell = t => { team_.note = t; };
    try {
      if (!team_.me) { const a = await post({ how: 'hello' }); if (!a.ok) return tell(why(a.error)); if (!(a.v >= 2)) return tell(OLDCODE); team_.me = a; }
      const list = await post({ how: 'months' }); if (!list.ok) return tell(why(list.error)); const there = new Map(list.months.map(b => [b.id, b]));
      for (const b of list.months) if (!months().some(m => m.id === b.id)) { const a = await post({ how: 'get', id: b.id }); if (a.ok) { const m = await read(a, b); if (m) setMonths(joinMonths(months(), [m]).months); } }
      for (const m of months().filter(m => m.team && m.team.rev && !there.has(m.id))) { setMonths(months().filter(x => x.id !== m.id)); if (st.book === m.id) { st.book = ''; bookNote = 'مسح مدير الفريق هذا الشهر. ما تراه الآن نسخة على شاشتك فقط.'; paint(); } }
      for (const id of months().filter(m => m.team).map(m => m.id)) for (let k = 0; k < 5; k++) {
        let m = months().find(x => x.id === id); const b = there.get(id); if (!m) break;
        if (b && b.rev !== m.team.rev) {
          if (st.book === id && typing_()) { again = true; break; }
          const a = await post({ how: 'get', id }); if (!a.ok) { tell(why(a.error)); break; } const now = await read(a, b); if (!now) { tell('ما عند الفريق لا يُقرأ. لم أغيّر شيئًا هنا.'); break; }
          if (st.book === id && typing_()) { again = true; break; } m = months().find(x => x.id === id); if (!m) break; const mine = m.st, r = mergeMonth(m.team.base, mine, now.st);
          if (r.lost) setMonths([...months(), { id: `${m.month}-${uid().slice(0, 4)}`, month: m.month, from: '', saved: Date.now(), st: { ...mine, title: `${mine.title || ''} (نسختي)`.trim() } }]);
          editBook(id, x => { x.st = r.st; x.team = { rev: a.rev, base: now.st }; x.saved = Date.now(); }); b.rev = a.rev; const moved = JSON.stringify(r.st) !== JSON.stringify(mine);
          if (r.lost) bookNote = 'غيّر زميلك شكل الجدول في الوقت نفسه. بقي جدوله، وحفظت جدولك باسم «نسختي».'; else if (r.clash.length) bookNote = `غيّر زميلك قبلك: ${r.clash.slice(0, 4).join('، ')}. بقي ما كتبه هو، ولم يُحسب ما كتبته أنت. راجعه.`;
          if (st.book === id && (moved || r.clash.length)) { const mode = st.mode; st = { ...st, ...r.st, mode, book: id }; hist.length = 0; last = ''; paint(); }
        }
        m = months().find(x => x.id === id); if (!m || b && JSON.stringify(m.st) === JSON.stringify(m.team.base)) break;
        const shot = m.st, data = await packMonth(shot), a = await post({ how: 'put', id, month: m.month, rev: m.team.rev, data });
        if (a.ok) { editBook(id, x => { x.team = { rev: a.rev, base: shot }; }); there.set(id, { id, month: m.month, rev: a.rev }); break; }
        if (a.error !== 'old') { tell(why(a.error)); return; } const l = await post({ how: 'months' }); if (!l.ok) return tell(why(l.error)); for (const y of l.months) there.set(y.id, y);
      }
      if (!again) tell(`محفوظ عند الفريق، ${clock()}`);
    } finally { team_.busy = false; paintBook(); if (again) soon(4000); }
  }
  async function read(a, b) { try { const o = await unpackMonth(a.data), [m] = readHandover(handover([{ id: b.id, month: b.month, saved: Date.now(), from: o.from || '', st: o.st || o }], '')) || []; return m ? { ...m, team: { rev: a.rev, base: m.st } } : null; } catch (e) { return null; } }
  const OLDCODE = 'الكود في حساب Google قديم. افتح «الإعداد»، وانسخ الكود من جديد، ثم اختر Deploy، ثم Manage deployments، ثم Edit، ثم New version.';
  async function shareBook() {
    const id = st.book; team_.note = 'أسأل حسابك…'; paintBook(); const a = await post({ how: 'hello' }); if (!a.ok || !(a.v >= 2)) { team_.note = a.ok ? OLDCODE : why(a.error); return paintBook(); } team_.me = a;
    for (const x of st.log) if (!x.id) x.id = uid(); keepBook(); editBook(id, m => { m.team = { rev: 0, base: null }; }); team_.note = 'أحفظه عند الفريق…'; paint(); await sync();
  }
  async function loadPeople() { const a = await post({ how: 'team' }); team_.people = a.ok ? a.team : []; if (!a.ok) team_.note = why(a.error); paintBook(); }
  function teamForm(now) {
    const small = t => el('p', { className: 'small', textContent: t }), me = team_.me, was = $('team'), box = el('details', { id: 'team', open: !!(was && was.open), ontoggle: async e => { if (!e.target.open || !online || !mySender()) return; const fresh = !team_.me; if (fresh && team_.asking) return; if (fresh) { team_.asking = true; const a = await post({ how: 'hello' }); if (!a.ok) { if (team_.note !== why(a.error)) { team_.note = why(a.error); paintBook(); } team_.asking = false; return; } team_.me = a; team_.asking = false; } if (team_.me.admin && now.team && !team_.people) loadPeople(); else if (fresh) paintBook(); } }, el('summary', { textContent: now.team ? 'الفريق' : 'أكثر من موظف للسجل نفسه' }));
    if (!online) { box.append(small('يعمل هذا حين تكون الصفحة على الإنترنت، لا داخل هذه الصفحة التجريبية.')); return box; }
    if (!mySender()) { box.append(small('يُحفظ السجل المشترك في حساب Google لجهتك، لا عندنا. لذلك يحتاج أولًا إلى إعداد «الإرسال للجميع»، مرة واحدة.'), el('button', { textContent: 'افتح الإعداد', onclick: () => { st.mode = 'send'; picked = true; paint(); setTimeout(() => { const s = $('setup'); if (s) { s.open = true; s.scrollIntoView({ block: 'start' }); } }, 900); } })); return box; }
    if (!now.team) { box.append(small('إذا شاركت هذا الشهر، يخرج من جهازك إلى حساب Google لجهتك، ويراه كل من تدعوه: الأسماء، والهواتف، والمبالغ، وسجل الإرسال.'), el('button', { id: 'share', className: 'main', textContent: `شارك ${monthName(now.month)} مع الفريق`, onclick: shareBook }), team_.note ? small(team_.note) : ''); return box; }
    box.append(el('p', { className: 'small', id: 'synced', role: 'status', textContent: team_.note || 'أسأل عن آخر التغييرات…' }));
    if (me && me.name) box.append(small(`أنت في الفريق باسم «${me.name}».`));
    if (me && me.admin) {
      const name = el('input', { id: 'new-name', autocomplete: 'off', maxLength: 40, placeholder: 'اسم الموظف' });
      box.append(...(team_.people || []).map(p => el('div', { className: 'member' }, el('span', { textContent: p.name }), el('button', { textContent: team_.sure === p.id ? 'اضغط مرة أخرى' : 'أخرجه', onclick: async () => { if (team_.sure !== p.id) { team_.sure = p.id; return paintBook(); } team_.sure = ''; const a = await post({ how: 'remove', id: p.id }); team_.note = a.ok ? `خرج ${p.name}. لا يستطيع أن يفتح السجل بعد الآن، لكن ما رآه من قبل قد يبقى على جهازه.` : why(a.error); await loadPeople(); } }))),
        el('div', { className: 'row' }, name, el('button', { id: 'invite', className: 'main', textContent: 'ادعُه', onclick: async () => { const n = name.value.trim(); if (!n) return name.focus(); const member = Array.from(crypto.getRandomValues(new Uint8Array(28)), b => ALPHABET[b % 31]).join(''), a = await post({ how: 'invite', name: n, member }); if (!a.ok) { team_.note = why(a.error); return paintBook(); } team_.link = `${new URL('./', location.href).href.replace(/[?#].*/, '')}#t.${b64(new TextEncoder().encode(`${mySender().url}#${member}`))}`; team_.asked = n; name.value = ''; name.blur(); await loadPeople(); } })));
      if (team_.link) { const text = `دعوة إلى سجل ${st.org || 'الفريق'} في ${BRAND}. افتح الرابط من جهازك:\n${team_.link}`, c = el('button', { id: 'copy-invite', textContent: 'انسخ الدعوة', onclick: async () => { try { await navigator.clipboard.writeText(text); c.textContent = '✓ نُسخت'; } catch (e) { c.after(el('textarea', { className: 'code', readOnly: true, value: text, dir: 'ltr' })); } } }); box.append(small(`دعوة ${team_.asked} جاهزة. أرسلها إليه وحده: من معه الرابط يقرأ السجل، ويرسل من بريد الجهة.`), el('div', { className: 'row' }, c, el('a', { className: 'go', textContent: 'أرسلها بواتساب', target: '_blank', rel: 'noopener noreferrer', href: `https://wa.me/?text=${encodeURIComponent(text)}` }))); }
    }
    box.append(el('button', { id: 'sync-now', textContent: 'حدّث الآن', onclick: () => { clearTimeout(wait_); sync(); } })); return box;
  }
  /** An invitation: the link holds the way in, after the #, which a browser never sends to a server. */
  async function invited() {
    const t = /^#t\.([\w-]+)$/.exec(location.hash); if (!t) return; history.replaceState(null, '', location.pathname + location.search); let l = null; try { l = readLink(new TextDecoder().decode(un64(t[1])), ''); } catch (e) { /* not an invitation */ } const box = $('review'); if (!l) return say('هذه الدعوة ناقصة. اطلبها من جديد.');
    const had = mySender(), state = el('p', { className: 'small', role: 'status' }), ok = el('button', { id: 'join', className: 'main', textContent: 'انضم إلى الفريق', onclick: async () => {
      ok.disabled = true; state.textContent = 'أسأل…'; const a = await post({ how: 'hello' }, l); if (!a.ok) { ok.disabled = false; state.textContent = why(a.error); return; } stored.set('sender', `${l.url}#${l.key}`); team_.me = a; const list = await post({ how: 'months' }); if (!list.ok) { ok.disabled = false; state.textContent = why(list.error); return; }
      for (const b of list.months) { const r = await post({ how: 'get', id: b.id }), m = r.ok && await read(r, b); if (m) setMonths(joinMonths(months().filter(x => x.id !== m.id), [m]).months); } box.close(); const last_ = list.months.sort((x, y) => x.month < y.month ? 1 : -1)[0]; if (last_) { openBook(last_.id); bookNote = 'أنت الآن في الفريق.'; paintBook(); } else { bookNote = 'أنت الآن في الفريق. لم يشارك أحد شهرًا بعد.'; paint(); } sync(); } });
    box.replaceChildren(el('h2', { textContent: 'دعاك زميل إلى سجل فريقه' }), el('p', { textContent: 'سترى أسماء الناس وهواتفهم ومبالغهم. ويُكتب اسمك بجانب كل ما ترسله. لا تفتحها على جهاز يستعمله غيرك.' }), had && had.url !== l.url ? el('p', { className: 'w', textContent: 'في هذا الجهاز إعداد لحساب آخر، وستحل هذه الدعوة محله.' }) : '', state, el('div', { className: 'row' }, ok, el('button', { textContent: 'لا', onclick: () => box.close() }))); box.showModal();
  }

  /* ---------- the record: to whom, what, when, and by whom ---------- */

  const STATE = { opened: { wa: 'فُتحت محادثته', mail: 'فُتح البريد' }, sent: { mail: 'أُرسلت بالإيميل' }, accepted: { wa: 'قبلتها واتساب' }, failed: { wa: 'لم تُرسل', mail: 'لم تُرسل' } }, KIND = { send: 'رسالة', pay: 'إيصال', away: 'غياب', heads: 'جدول قسم' };
  function record(how, j, ok) { st.sent = [...st.sent, { id: uid(), t: Date.now(), who: team_.me && (team_.me.name || months().some(m => m.id === st.book && m.team) && 'مدير الفريق') || '', to: j.who || j.name, how, n: j.to[how].n, kind: st.mode, x: j.plain, ok, ...(j.f ? { f: j.f } : {}) }].slice(-3000); autoKeep(); keepBook(); }
  const when_ = t => { const d = new Date(t), z = n => String(n).padStart(2, '0'); return `\u2066${d.getDate()}/${d.getMonth() + 1} ${z(d.getHours())}:${z(d.getMinutes())}\u2069`; }, stateOf = p => (STATE[p.ok] || {})[p.how] || p.ok;
  let find_ = '';
  function renderSent() {
    const L = $('list'), all = [...st.sent].reverse(), hit = () => all.filter(p => !find_ || [p.to, p.who, p.n].some(t => t.includes(find_))), items = el('ul', { id: 'record' }), draw = () => { const a = hit(); items.replaceChildren(...a.slice(0, 200).map(p => el('li', { className: p.ok === 'failed' ? 'no' : '' }, el('details', {}, el('summary', {}, el('b', { textContent: p.to }), el('span', { textContent: `${KIND[p.kind] || 'رسالة'} · ${stateOf(p)}` }), el('span', { textContent: [when_(p.t), p.who].filter(Boolean).join(' · ') })), el('p', { dir: 'auto', textContent: p.x }), el('p', { dir: 'ltr', textContent: p.how === 'wa' ? '+' + p.n : p.n }))))); if (a.length > 200) items.append(el('li', { textContent: `و${a.length - 200} غيرها. ابحث بالاسم، أو نزّل السجل.` })); if (!a.length) items.append(el('li', { textContent: 'لا شيء بهذا الاسم.' })); };
    const good = new Set(all.filter(p => p.ok !== 'failed').map(p => p.to)), none = groups(st.rows, st.col, false).map(g => g.name).filter(n => !good.has(n)); jobs = [];
    L.replaceChildren(el('div', { className: 'row' }, el('input', { id: 'find', type: 'search', autocomplete: 'off', placeholder: 'ابحث بالاسم أو الرقم', value: find_, oninput: e => { find_ = e.target.value.trim(); draw(); } }), el('button', { id: 'get-record', textContent: 'نزّله ملف Excel', onclick: () => save(fileName(`سجل الإرسال ${st.title}`) + '.xlsx', workbook([{ name: 'سجل الإرسال', rows: [['الوقت', 'إلى', 'النوع', 'الطريقة', 'الرقم أو البريد', 'الحالة', 'أرسلها', 'النص'], ...[...st.sent].map(p => [`${new Date(p.t - new Date(p.t).getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' ')}`, p.to, KIND[p.kind] || 'رسالة', p.how === 'wa' ? 'واتساب' : 'إيميل', p.how === 'wa' ? '+' + p.n : p.n, stateOf(p), p.who, p.x])] }])) })), items); draw();
    if (!all.length) $('msg').append('لم تُرسل شيئًا بعد. كل رسالة ترسلها من هنا تُكتب في هذا السجل. '); else if (none.length) $('msg').append(`لم يُرسل إليهم شيء: ${none.slice(0, 6).join('، ')}${none.length > 6 ? '…' : ''}. `); if (all.length && !st.book) $('msg').append('احفظ الشهر، ليبقى السجل بعد أن تغلق الصفحة. ');
    if (all.some(p => p.ok === 'opened')) $('msg').append('«فُتحت محادثته» تعني أنك فتحتها. هل ضغطت إرسال؟ هذا لا تعرفه الصفحة.');
    return all.length ? `${count(all.length, 'رسالة', 'رسالتان', 'رسائل', 'رسالة').replace(/ واحد$/, ' واحدة')} في السجل` : 'السجل فارغ';
  }

  /* ---------- who paid ---------- */

  const spelled_ = d => spelled(d), addColumn = (h, after, value) => { const k = st.rows[0].indexOf(after) + 1; st.rows = st.rows.map((r, i) => [...r.slice(0, k), i ? value(r) : h, ...r.slice(k)]); st.sample = ''; };
  let other = -1;   // whose "another amount" is open
  function renderPay(v) {
    const L = $('list'), C = contactCols(st.rows[0]); if (!M.due && !M.left) throw Error('لا أجد عمود المطلوب. أضف إلى جدولك عمود «المطلوب»، وفيه مبلغ كل واحد.');
    if (!M.paid) { jobs = []; L.replaceChildren(el('button', { id: 'add-paid', className: 'main', textContent: 'أضف عمود «المدفوع»', onclick: () => { const due = M.due || M.left, k = st.rows[0].indexOf(due); if (!M.left) addColumn('المتبقي', due, r => r[k]); addColumn('المدفوع', due, () => '0'); paint(); } })); return 'أضف عمود المدفوع لتبدأ'; }
    const s = standing(st.rows, M, v.at), of = i => st.rows[i + 1][st.col] || 'سطر ' + (i + 1), show_ = n => showSum(addExactly([n]));
    const press = (i, n) => { autoKeep(); try { const a = account(st.rows, i, M), p = pay(st.rows, i, M, n), day = localDay(), book = months().find(m => m.id === st.book), key = (book ? book.month : day.slice(0, 7)).replace('-', ''), mark_ = book && book.team ? receiptMark() : ''; st.rows = p.rows; st.log = [...st.log, { i, who: of(i), amt: n, left: p.left, date: day, id: uid(), no: `${key}-${mark_}${String(st.log.filter(x => x.no.startsWith(`${key}-${mark_}`)).reduce((m, x) => Math.max(m, +(/(\d+)$/.exec(x.no) || [])[1] || 0), 0) + 1).padStart(3, '0')}` }]; st.sample = ''; other = -1; void a; paint(); } catch (e) { $('note').textContent = e.message; } };
    const G = groups(v.rows, v.col, false), nameAt = new Map(G.map(g => [v.at[g.rows[0]], g.name])), mine = st.log.filter(p => nameAt.has(p.i) && of(p.i) === p.who);
    jobs = [...mine].reverse().map(p => {
      const name = nameAt.get(p.i), what = [['رقم الإيصال', p.no], ['دفع', show_(p.amt)], ...(st.title ? [['عن', st.title]] : []), ['التاريخ', spelled_(p.date)], ['المتبقي', show_(Math.max(0, p.left))], ...(p.left < 0 ? [['له عندنا', show_(-p.left)]] : [])], text = star => messageOf({ L: '', hello: st.hello, title: 'إيصال دفع', name, pairs: what, end: st.org, star }), piece = { name, title: 'إيصال دفع', L: '', style: st.style, org: st.org, blocks: [what.map(([a, b]) => [a, b, ''])], hero: { i: 1, stamp: p.left <= 0 } }, link = linkOf(piece);
      return { name: `إيصال ${name}`, who: name, no: p.no, i: p.i, to: whereTo(st.rows[p.i + 1], C), subject: `إيصال دفع، ${name}`, link, plain: text(false), bold: withLink(text(true), link, ''), long: withLink(text(false), link, ''), make: () => exact(card({ ...piece, logo, credit: creditOf('') }), [name, ...what.map(x => x[1])], name) };
    });
    jobs.forEach((j, k) => { if (k < 100) j.make(); });
    L.replaceChildren(el('ul', { id: 'payers' }, ...v.at.map(i => {
      const a = account(st.rows, i, M), n = nameAt.get(i), last_ = jobs.find(j => j.i === i), box = el('input', { inputMode: 'decimal', dir: 'ltr', className: 'amount', ariaLabel: `كم دفع ${n}؟`, placeholder: 'المبلغ', onkeydown: e => { if (e.key === 'Enter') ok.click(); } }), ok = el('button', { textContent: 'سجّل', onclick: () => press(i, TD.num(box.value) ?? NaN) });
      if (a.why) return el('li', { className: 'w' }, el('b', { textContent: n }), el('span', {}, fix(a.why, i + 1, st.rows[0].indexOf(a.h))));
      return el('li', { className: a.left <= 0 ? 'paid' : '' }, el('b', { textContent: n }), el('span', { textContent: a.left > 0 ? `بقي ${show_(a.left)}${a.paid ? `، ودفع ${show_(a.paid)}` : ''}` : a.left < 0 ? `✓ دفع، وله ${show_(-a.left)}` : '✓ دفع' }), el('div', { className: 'do' }, ...(a.left > 0 ? [el('button', { className: 'got', textContent: `دفع ${show_(a.left)}`, onclick: () => press(i, a.left) }), other === i ? '' : el('button', { textContent: 'مبلغ آخر', onclick: () => { other = i; render(); } })] : []), ...(last_ ? doors(last_).map(d => { d.textContent = `إيصال ${d.textContent}`; return d; }) : [])), other === i && a.left > 0 ? el('div', { className: 'do' }, box, ok) : '');
    })));
    if (other >= 0) { const b = L.querySelector('.amount'); if (b) b.focus({ preventScroll: true }); }
    if (s.unsure.length) $('msg').append(`لم أستطع قراءة حساب ${s.unsure.length} منهم. اضغط الكلمة لتصححها. `); hold();
    return `دفع ${s.full} من ${s.people}، وبقي ${showSum(s.left)}`;
  }

  /* ---------- who is away today ---------- */

  function renderAway(v) {
    const C = contactCols(st.rows[0]), today = localDay(), day = `${new Intl.DateTimeFormat(UI, { weekday: 'long' }).format(new Date(today + 'T12:00'))} ${spelled(today)}`, G = groups(v.rows, v.col, false), bad = []; if (st.away.date !== today) st.away = { ...st.away, date: today, who: [] };
    const on = i => st.away.who.includes(i); $('list').replaceChildren(el('div', { className: 'who', id: 'absent', role: 'group', ariaLabel: 'من غاب اليوم؟' }, ...G.map(g => { const i = v.at[g.rows[0]]; return choice({ textContent: g.name, onclick: () => { st.away = { ...st.away, who: on(i) ? st.away.who.filter(x => x !== i) : [...st.away.who, i] }; render(); } }, on(i)); })));
    jobs = G.filter(g => on(v.at[g.rows[0]])).map(g => {
      const i = v.at[g.rows[0]], to = whereTo(st.rows[i + 1], C), text = awayText(st.away.text.trim() || AWAY, g.name, day).replace(/\s+/g, ' '), say_ = star => messageOf({ L: '', hello: st.hello, title: st.title, name: '', pairs: [], end: [text, st.end, st.org].filter(t => t.trim()).join('\n\n'), star }); for (const k of ['wa', 'mail']) if (to[k].why && !to[k === 'wa' ? 'mail' : 'wa'].n) bad.push([`${g.name}: ${to[k].why}`, i + 1, k === 'wa' ? C.phone : C.mail]);
      return { name: g.name, to, subject: `غياب ${g.name}`, plain: say_(false), bold: say_(true), make: () => exact(card({ name: g.name, title: ['غياب', st.title].filter(Boolean).join('، '), L: '', style: st.style, logo, org: st.org, blocks: [[['اليوم', day, '']]], note: [text] }), [g.name, day, text], g.name) };
    });
    jobs.forEach(j => j.make()); troubled = bad; if (bad.length) $('msg').append('راجع هؤلاء قبل الإرسال: ', ...fixes(bad), '.'); hold(); nextOne(); everyone();
    return jobs.length ? `${count(jobs.length, 'غائب', 'غائبان', 'غائبين', 'غائبًا')} من ${G.length}` : 'اضغط على من غاب اليوم';
  }

  /* ---------- after the last message, and the next time ---------- */

  function phoneLike() { const R = st.rows.slice(1), seen = j => R.map(r => r[j]).filter(Boolean); return st.rows[0].map((_, j) => j).filter(j => j !== st.col && seen(j).length && seen(j).filter(c => c.replace(/\D/g, '').length > 7 && phoneOf(c, country()).n).length >= seen(j).length * .6); }
  /** What was done, in one sentence that can be shown to others, and what may come next. */
  function after(done_) {
    const m = money(), s = (m.due || m.left) && st.mode === 'send' ? standing(st.rows, m) : null, min = began ? Math.round((Date.now() - began) / 6e4) : 0, time = began && min < 180 ? ` في ${min < 1 ? 'أقل من دقيقة' : count(min, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة').replace(/ واحد$/, ' واحدة')}` : '', text = [`${done_}${time}.`, s ? `دفع كاملًا ${s.full} من ${s.people}، وبقي ${showSum(s.left)} على ${s.owe === 1 ? 'واحد' : s.owe === 2 ? 'اثنين' : s.owe} منهم.` : ''].filter(Boolean).join(' '), box = $('after'), copy = el('button', { textContent: 'انسخ الملخص', onclick: async () => { try { await navigator.clipboard.writeText([st.title, text].filter(Boolean).join('\n')); copy.textContent = '✓ نُسخ'; } catch (e) { copy.textContent = 'لم يسمح المتصفح'; } } });
    box.hidden = false; box.replaceChildren(el('b', { textContent: text }), el('div', { className: 'row' }, copy, s ? el('button', { id: 'who-paid', textContent: 'سجّل من دفع', onclick: () => { st.mode = 'pay'; picked = true; paint(); } }) : '', !$('remind') ? '' : el('button', { id: 'remind-me', textContent: 'ذكّرني بالمرة القادمة', onclick: () => { OPEN.remind = true; const d = $('remind'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } } })));
  }
  const nextDate = () => { const t = localDay(); if (st.rows[0].some(h => dayOf(h) >= 0)) return plusDays(t, 7); const [y, m] = t.split('-').map(Number); return m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`; };
  let remind = null;
  function remindForm() {
    const week = st.rows[0].some(h => dayOf(h) >= 0), r = remind || { date: nextDate(), time: '09:00', repeat: week ? 'WEEKLY' : 'MONTHLY' }, set = x => { remind = { ...r, ...x }; Object.assign(r, x); link.href = google(); }, word = () => `أرسل ${st.title ? nextTitle(st.title) : 'الرسائل'} من ${BRAND}`, end = () => { const [h, m] = r.time.split(':').map(Number), t = Math.min(h * 60 + m + 15, 1439); return `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }, stamp = t => r.date.replace(/-/g, '') + 'T' + t.replace(':', '') + '00', google = () => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(word())}&dates=${stamp(r.time)}/${stamp(end())}${r.repeat ? `&recur=${encodeURIComponent('RRULE:FREQ=' + r.repeat)}` : ''}`;
    const link = el('a', { textContent: 'أو أضفه إلى تقويم Google', target: '_blank', rel: 'noopener noreferrer', href: google(), onclick: () => { link.href = google(); } });
    return section('remind', 'ذكّرني بالموعد القادم', el('p', { className: 'small', textContent: 'يدخل الموعد تقويم هاتفك. فيه عنوان الجدول فقط، بلا أسماء.' }), el('div', { className: 'set' }, el('label', {}, 'اليوم', el('input', { type: 'date', id: 'r-date', value: r.date, onchange: e => { if (e.target.value) set({ date: e.target.value }); } })), el('label', {}, 'الساعة', el('input', { type: 'time', id: 'r-time', value: r.time, onchange: e => { if (e.target.value) set({ time: e.target.value }); } })), el('label', {}, 'يتكرر', pick([['MONTHLY', 'كل شهر'], ['WEEKLY', 'كل أسبوع'], ['', 'مرة واحدة']], r.repeat, x => set({ repeat: x }), { id: 'r-repeat' }))),
      el('div', { className: 'row' }, el('button', { id: 'r-add', className: 'main', textContent: 'أضفه إلى التقويم', onclick: () => save(`تذكير ${BRAND}.ics`, new Blob([ics([{ date: r.date, from: r.time, to: end(), word: word(), repeat: r.repeat }], { who: 'remind' + r.repeat, alarm: 10 })], { type: 'text/calendar' })) }), link));
  }

  /* ---------- the table of a department, for its head ---------- */

  const HEAD = /^(رئيس|رئيسة|مدير|مديرة|مشرف|مشرفة|head|manager|supervisor|team lead|lead)(?=\s|$)/i, HEADCOL = /^(ال)?(رئيس|رئيسة|مدير|مديرة|مشرف|مشرفة)|head|manager|supervisor/i;
  /** Who leads this group: the one person whose job says so, or the one that a "manager" column names. */
  function headOf(g, w) {
    const H = st.rows[0], R = st.rows.slice(1).filter(r => r[g.j] === w), a = R.filter(r => r.some((c, j) => j !== st.col && HEAD.test(c))), j = H.findIndex((h, k) => k !== st.col && HEADCOL.test(h)), n = j < 0 ? '' : R[0][j];
    if (a.length === 1) return a[0][st.col]; return n && R.every(r => r[j] === n) && st.rows.slice(1).filter(r => r[st.col] === n).length === 1 ? n : '';
  }
  const headNow = (g, w) => { const h = st.heads[w]; return h ? h : { who: headOf(g, w), to: '' }; };
  function headsForm() {
    const g = groupNow().g; if (!g) return el('p', { className: 'small', textContent: 'أضف إلى جدولك عمود «القسم».' });
    const names_ = st.rows.slice(1).map(r => r[st.col]), once = [...new Set(names_)].filter(n => n && names_.indexOf(n) === names_.lastIndexOf(n));
    return el('div', { className: 'set' }, ...g.values.map(([w]) => { const h = headNow(g, w), set = x => { st.heads = { ...st.heads, [w]: { ...headNow(g, w), ...x } }; }; return el('div', { className: 'head' }, el('label', {}, `رئيس ${w}`, pick([['', 'شخص ليس في الجدول'], ...once.map(n => [n, n])], h.who, x => { set({ who: x }); paint(); })), h.who ? '' : el('label', {}, 'هاتفه أو بريده', el('input', { dir: 'ltr', autocomplete: 'off', value: h.to, oninput: e => { set({ to: e.target.value }); later(render); } }))); }));
  }
  function renderHeads(v) {
    const g = groupNow().g; if (!g) throw Error('لا أجد عمود القسم. أضفه إلى جدولك، أو جرّب مثال «أقسام شركة».');
    const C = contactCols(st.rows[0]), none = v.full.slice(1).filter(r => !r[g.j]).map(r => r[st.col]), bad = [], long_ = [];
    jobs = g.values.map(([w]) => w).filter(w => v.full.some((r, i) => i && r[g.j] === w)).map(w => {
      const at = v.full.map((r, i) => i).filter(i => i && v.full[i][g.j] === w), rows = [v.rows[0], ...at.map(i => v.rows[i])], h = headNow(g, w), r = h.who && st.rows.slice(1).find(x => x[st.col] === h.who), title = [st.title, w].filter(Boolean).join('، '), t = table({ rows, title, style: st.style, org: st.org, nameCol: v.col });
      const line = i => `• ${v.rows[i][v.col] || '—'}: ${v.rows[0].map((x, j) => j === v.col || x === g.h || !v.rows[i][j] ? '' : `${x} ${v.rows[i][j]}`).filter(Boolean).join('، ')}`, all = at.map(line).join('\n'), body = star => [st.hello, star && !/[*\n]/.test(title) ? `*${title}*` : title, all.length > 2500 ? `جدول القسم فيه ${rowsWord(at.length)}، وصورته تصلك وحدها.` : all, st.end, st.org].filter(x => x && x.trim()).join('\n\n');
      const to = { wa: r ? (C.phone < 0 ? { why: 'لا يوجد عمود هاتف' } : phoneOf(r[C.phone], country())) : phoneOf(h.to, country()), mail: r ? (C.mail < 0 ? { why: '' } : mailOf(r[C.mail])) : mailOf(h.to) };
      if (t.cvs.length > 1) { long_.push(w); to.wa = to.mail = { why: 'جدول طويل. أرسل صوره بنفسك' }; } else if (!to.wa.n && !to.mail.n) bad.push(w);
      return { name: w, hi: h.who || `رئيس ${w}`, to, subject: title, plain: body(false), bold: body(true), make: () => t.cvs[0], more: async f => Promise.all(t.cvs.slice(1).map(async (cv, i) => ({ name: `${f} ${i + 2}.png`, blob: await png(cv), type: 'image/png' }))) };
    });
    if (none.length) $('msg').append(`بلا قسم، فليسوا في أي جدول: ${none.slice(0, 5).join('، ')}. `); if (bad.length) $('msg').append(`لا أعرف إلى من أرسل جدول: ${bad.join('، ')}. اختر الرئيس، أو اكتب رقمه. `); if (long_.length) $('msg').append(`أطول من صورة واحدة: ${long_.join('، ')}. `);
    hold(); nextOne(); everyone(); return `${count(jobs.length, 'جدول', 'جدولان', 'جداول', 'جدولًا')}، لكل رئيس قسمه وحده`;
  }

  /* ---------- the sums, without a name ---------- */

  const money = () => { const m = moneyCols(st.rows, st.col, h => dayOf(h) >= 0 || TD.contactHeads(st.rows[0], st.col).includes(h)); return { ...m, ...st.sum }; };
  function sumForm() {
    const m = money(), one = (k, t) => el('label', {}, t, pick([['', 'لا يوجد'], ...m.all.map(h => [h, h])], m[k], x => { st.sum = { ...st.sum, [k]: x }; render(); }, { id: 'sum-' + k }));
    return el('div', {}, el('div', { className: 'set' }, one('paid', 'عمود ما دُفع'), one('due', 'عمود المطلوب'), one('left', 'عمود ما بقي')), el('label', { className: 'fld wide' }, 'ما صُرف: كل بند في سطر، ثم مبلغه', el('textarea', { id: 'spent', rows: 4, value: st.spent, placeholder: 'تنظيف 30\nكهرباء 18', oninput: e => { st.spent = e.target.value; later(render); } })));
  }
  function renderSum(v) {
    const m = money(); if (!m.paid) throw Error('اختر عمود ما دُفع. أو جرّب مثال «رسوم واشتراكات».');
    const s = spending(st.spent); if (s.bad.length) throw Error(`لم أفهم هذا في المصروف: «${s.bad[0]}». اكتب البند، ثم مبلغه، مثل: تنظيف 30`);
    const t = totals(v.full, st.col, m, s.items), a = [], n = x => showSum(x); if (t.due) a.push(['المطلوب من الجميع', n(t.due), '']); if (t.before && t.before.n) a.push(['باقٍ من الشهر الماضي', n(t.before), '']); a.push(['جُمع', n(t.paid), 'المجموع']); if (t.left) a.push(['لم يُدفع بعد', n(t.left), '']); if (t.due) a.push(['دفعوا كاملًا', `${t.full} من ${t.people}`, '']);
    const b = [...s.items.map(([w, x]) => [w, n({ n: x, d: t.spent.d }), '']), ['صُرف', n(t.spent), 'المجموع'], [t.rest.n < 0 ? 'العجز' : 'بقي في الصندوق', n({ ...t.rest, n: Math.abs(t.rest.n) }), 'المجموع']], blocks = s.items.length ? [a, b] : [a];
    if (t.odd) $('msg').append('انتبه: المطلوب ناقص المدفوع لا يساوي عمود المتبقي. راجع الجدول. '); if (t.blank) $('msg').append(`حسبت الخانة الفارغة في «${m.paid}» صفرًا، وعددها ${t.blank}. `); if (t.people < 4) $('msg').append('العدد قليل، فقد يُعرف صاحب المبلغ من المجموع. ');
    const name = 'أين ذهبت الرسوم؟', c = card({ name, title: [st.title, st.only.length ? st.only.join('، ') : ''].filter(Boolean).join('، '), L: '', style: st.style, logo, org: st.org, blocks }), hush = new Set(v.full.slice(1).map(r => r[st.col]).filter(Boolean));
    if (c.log.join('\u0001').replace(/ /g, '') !== [name, ...blocks.flat().map(x => x[1])].join('\u0001').replace(/ /g, '')) throw Error('الصورة لا تطابق الأرقام.'); if (s.items.some(([w]) => [...hush].some(x => x.length > 2 && w.includes(x)))) $('msg').append('في المصروف اسم من الجدول. احذفه إن أردتها بلا أسماء. ');
    jobs = [{ name: 'أين ذهبت الرسوم', make: () => c.cv }]; return 'صورة واحدة، بلا أسماء';
  }

  /** A picture whose text is not what was meant never leaves. */
  const exact = (c, want, who) => { if (c.log.join('\u0001') !== want.map(x => x || '—').join('\u0001')) throw Error('صورة لا تطابق سطرها: ' + who); return c.cv; };
  const spelled = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][m - 1]} ${y}`; };

  /* ---------- the person's own words, and their logo ---------- */

  const LNAME = { en: 'English', ur: 'اردو', hi: 'हिन्दी', bn: 'বাংলা', ar: 'العربية' };
  function learn() { resetWords(); own.forEach(w => addWord(...w)); stored.set('words', own.length ? JSON.stringify(own) : ''); }
  function mine() {
    const box = $('mine'), asks = [...missed].slice(0, 12).flatMap(([w, ls]) => [...ls].map(L => [w, L])); box.replaceChildren(); if (!/each|cal|send/.test(st.mode) || !asks.length && !own.length) return;
    box.append(el('h3', { textContent: 'كلماتك' }), el('p', { className: 'small', textContent: 'تُحفظ في هذا المتصفح وحده، وتُستعمل في كل جدول بعد ذلك.' }));
    box.append(...asks.map(([w, L]) => el('label', { className: 'ask' }, el('span', { textContent: `${w} بـ ${LNAME[L]}` }), el('input', { dir: 'auto', autocomplete: 'off', onchange: e => { const t = e.target.value.trim(); if (t) { own = [...own.filter(o => o[0] !== w || o[1] !== L), [w, L, t]]; learn(); render(); } } }))));
    if (own.length) box.append(el('div', { className: 'who' }, ...own.map(o => el('button', { textContent: `${o[0]} ← ${o[2]} ✕`, ariaLabel: `احذف ترجمة ${o[0]}`, onclick: () => { own = own.filter(x => x !== o); learn(); render(); } }))));
  }
  async function useLogo(blob, keep) {
    const url = URL.createObjectURL(blob), im = new Image(); try { await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; }); } catch (e) { $('note').textContent = 'هذه ليست صورة أستطيع فتحها.'; return; }
    const w = im.naturalWidth || 300, h = im.naturalHeight || 300, k = Math.min(1, 460 / w, 240 / h), cv = el('canvas', { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) }); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); logo = cv;
    if (keep) stored.set('logo', cv.toDataURL('image/png').split(',')[1]);
  }

  /* ---------- what the person does ---------- */

  function take(text) { const t = parse(text); if (t) { sheets = []; useTable(t); $('paste').value = ''; } return t; }
  $('paste').oninput = () => { const v = $('paste').value; if (v.trim() && !take(v)) say('لم أجد جدولًا. انسخ الخلايا مع صف العناوين، ثم ألصقها.'); };
  document.addEventListener('paste', e => { if (/^(TEXTAREA|INPUT)$/.test(e.target.tagName) || e.target.isContentEditable) return; const v = e.clipboardData ? e.clipboardData.getData('text/plain') : ''; if (/[\t\n]/.test(v) && take(v)) e.preventDefault(); });
  $('file').onchange = e => { openFile(e.target.files[0]); e.target.value = ''; };
  document.addEventListener('dragover', e => e.preventDefault());
  document.addEventListener('drop', e => { e.preventDefault(); openFile(e.dataTransfer.files[0]); });
  $('undo').onclick = () => { const s = hist.pop(); if (!s) return; st = { ...st, ...JSON.parse(s) }; last = s; typed = null; paint(); };
  document.addEventListener('focusout', () => { typed = null; });
  $('get').hidden = !!host.save || !(navigator.clipboard && navigator.clipboard.readText);
  $('get').onclick = async () => { let t = ''; try { t = await navigator.clipboard.readText(); } catch (e) { $('paste').focus(); return say('لم يسمح المتصفح. اضغط مطوّلًا في المربع، ثم اختر «لصق».'); } if (!take(t)) say('لم أجد جدولًا فيما نسخته. انسخ الخلايا مع صف العناوين، ثم اضغط «ألصق».'); };
  $('kinds').append(...Object.entries(TEMPLATES).map(([who, all]) => el('div', {}, el('h3', { textContent: who }), el('div', { className: 'who' }, ...Object.entries(all).map(([name, rows]) => el('button', { textContent: name, onclick: () => save(fileName(`قالب ${name}`) + '.xlsx', template(rows)) }))))));
  $('org').oninput = e => { st.org = e.target.value.replace(/\s+/g, ' ').trim(); stored.set('org', st.org); later(render); };
  $('examples').onclick = () => { examples = true; paint(); };
  $('see').onclick = () => $('out').scrollIntoView({ behavior: 'smooth' });
  { const near = new Set(), o = new IntersectionObserver(x => { for (const e of x) near[e.isIntersecting ? 'add' : 'delete'](e.target); $('see').hidden = near.size > 0; }, { rootMargin: '0px 0px -90px' }); o.observe($('strip')); o.observe($('list')); }
  const size_ = on => { document.documentElement.classList.toggle('big', on); $('big').setAttribute('aria-pressed', on); }; $('big').onclick = () => { const on = !document.documentElement.classList.contains('big'); size_(on); stored.set('big', on ? '1' : ''); }; size_(!!stored.get('big'));
  $('forget').onclick = () => { for (const k of ['prefs', 'auto', 'nolink', 'big', 'country', 'me', 'mine', 'payway', 'step', 'org']) stored.set(k, ''); quiet = true; $('forget').textContent = '✓ نسيتها'; };
  $('style').onchange = e => { st.style = e.target.value; render(); };
  $('lang').onchange = e => { st.lang = e.target.value; render(); };
  $('nameCol').onchange = e => { st.col = +e.target.value; paint(); };
  $('title').oninput = e => { st.title = e.target.value; later(render); };
  $('qr').onchange = e => { st.qr = e.target.checked; render(); };
  $('merge').onchange = e => { st.merge = e.target.checked; render(); };
  $('all').onclick = async () => {
    const b = $('all'); b.disabled = true;
    try { const f = fileName(st.title || BRAND); const z = await pack(); $('note').textContent = `${jobs.length} في ملف واحد.`; await save(f + '.zip', z); } catch (e) { $('note').textContent = e.message; }
    b.disabled = false;
  };

  $('logo').onchange = async e => { if (e.target.files[0]) { await useLogo(e.target.files[0], true); e.target.value = ''; paint(); } };
  $('noLogo').onclick = () => { logo = null; stored.set('logo', ''); paint(); };

  { // The way to reach whoever runs this page. The message says which version and which phone, and nothing of the table
    const C = CONTACT, body = `${BRAND} ${VERSION}\n${navigator.userAgent}\n\nالمشكلة: `, a = $('contact'); a.hidden = !C.whatsapp && !C.mail; if (C.whatsapp) { a.href = waLink(C.whatsapp, body); a.target = '_blank'; a.rel = 'noopener noreferrer'; } else if (C.mail) a.href = mailLink(C.mail, `مشكلة في ${BRAND}`, body);
  }

  try { own = JSON.parse(stored.get('words') || '[]').filter(w => Array.isArray(w) && w.length === 3 && w.every(x => typeof x === 'string')); } catch (e) { own = []; }
  if (own.length) learn();
  const kept = stored.get('logo'); if (kept) try { useLogo(new Blob([un64(kept)]), false).then(paint); } catch (e) { stored.set('logo', ''); }

  try { const p = JSON.parse(stored.get('prefs') || '{}'); for (const k of PREFS) if (k in p && typeof p[k] === typeof st[k]) st[k] = p[k]; if (!THEMES[st.style]) st.style = 'calm'; } catch (e) { /* as if they were never kept */ }
  const greet = (s, ui) => { if ((ui || 'ar') !== UI && s.hello === HELLO[ui || 'ar']) s.hello = HELLO[UI]; };   // the greeting follows the language of the page, unless it is their own
  greet(st, stored.get('ui')); stored.set('ui', UI);
  const start = d => {
    const q = new URLSearchParams(location.search), wish = q.get('try'), s = d && d.st || wish ? null : session.get();
    if (s && s.st && s.st.rows) { if (s.st.sample && SAMPLES[s.st.sample] && (s.ui || 'ar') !== UI) return useSample(s.st.sample); d = s; if ((s.ui || 'ar') !== UI) { greet(s.st, s.ui); if (s.st.away && !s.st.away.who.length) s.st.away.text = AWAY; } opened = new Set(s.opened); reviewed = s.reviewed || ''; began = s.began || 0; }
    if (d && d.st && d.st.rows) { st = { ...st, ...d.st }; blank = false; }
    else if (SAMPLES[wish]) { const to = q.get('do'); useSample(wish); if (to !== st.mode && known(to)) { st.mode = to; paint(); } return; }
    else { const m = months().find(m => m.id === stored.get('book')) || months().at(-1); if (m) return openBook(m.id); }
    if (!known(st.mode)) st.mode = 'each'; if (st.book && !months().some(m => m.id === st.book)) st.book = ''; paint();
  };
  if (host.start) host.start(start, () => ({ st })); else start();
  // The other language, with the table that is open now
  $('other').onclick = () => { if (!blank) session.set({ st, opened: [...opened], reviewed, began, ui: UI }); };

  /* An Excel file shared from WhatsApp: on Android, an installed page is in the list of "share". The file goes to sw.js,
     which leaves it in this browser and opens the page; nothing is sent anywhere. */
  async function shared() {
    if (!/[?&]shared\b/.test(location.search) || !window.caches) return; ownAddress();
    try { const c = await caches.open('myline-shared'), r = await c.match('file'); await caches.delete('myline-shared'); if (!r) return say('لم يصل الملف. افتحه من زر «ملف».'); const b = await r.blob(); if (r.headers.get('x-kind') === 'text') { const t = await b.text(); if (!take(t)) say('لم أجد جدولًا فيما شاركته.'); } else await openFile(b); } catch (e) { say('لم يصل الملف. افتحه من زر «ملف».'); }
  }
  if (!host.save && 'serviceWorker' in navigator && isSecureContext && /Android/.test(navigator.userAgent)) navigator.serviceWorker.register(at_('sw.js')).catch(() => 0);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); $('install').hidden = false; $('install-now').onclick = async () => { $('install').hidden = true; await e.prompt(); }; });
  shared(); invited(); soon(300); setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 45000); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') soon(300); });
}
