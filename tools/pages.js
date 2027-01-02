/*
 * The pages that only speak: what this is, one page for each task, the templates, privacy, and terms, in both languages.
 * They hold no script. `npm run build` writes them, and tools/serve.js shows them while you work.
 * الصفحات التي تشرح فقط. لا برنامج فيها.
 */
const path = require('path'), { translate } = require('./english.js'), fs = require('fs'), root = path.resolve(__dirname, '..');
/** The address of the site, and whether search engines may list it. Opening it is the owner's decision: see PLAN.md. */
const SITE = 'https://jssrom.github.io/myline/', SEARCH = false, ISSUES = 'https://github.com/jssrom/myline/issues', DATE = ['2 يناير 2027', '2 January 2027'];
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- The templates. Every file here comes from src/template.js: [group, name] there.
const FILES = {
  'fees-building': ['العمارات', 'رسوم الصيانة'], 'rents': ['العمارات', 'الإيجارات'],
  'shifts': ['الموارد البشرية', 'المناوبات'], 'payslips': ['الموارد البشرية', 'قسائم الرواتب'], 'leave': ['الموارد البشرية', 'رصيد الإجازات'], 'month': ['الموارد البشرية', 'كشف الشهر'],
  'grades': ['المدارس الخاصة', 'الدرجات'], 'fees-school': ['المدارس الخاصة', 'الأقساط'], 'absence': ['المدارس الخاصة', 'الغياب']
};
let words = null; const inEnglish = t => { words = words || JSON.parse(fs.readFileSync(path.join(__dirname, 'english.json'), 'utf8')).code; if (!(t in words)) throw Error('no English for: ' + t); return words[t]; };
/** src/template.js as it is in one language. */
function templates(k) {
  const own = require('../src/template.js'); if (!k) return own; inEnglish('العمارات');
  const m = { exports: {} }, code = translate(fs.readFileSync(path.join(root, 'src/template.js'), 'utf8'), words); new Function('module', 'require', 'globalThis', code)(m, f => require(path.join(root, 'src', f)), { TD: {} }); return m.exports;
}
const rowsOf = (f, k) => { const [g, n] = FILES[f], T = templates(k).TEMPLATES; return k ? T[inEnglish(g)][inEnglish(n)] : T[g][n]; };
async function files() { const out = {}; for (const k of [0, 1]) for (const f of Object.keys(FILES)) out[`${k ? 'en/' : ''}files/myline-${f}.xlsx`] = Buffer.from(await templates(k).template(rowsOf(f, k)).arrayBuffer()); return out; }

// ---- The tasks: one page for each thing that people look for
const TASKS = {
  'send-fees': { go: '?try=fees&do=send', files: ['fees-school', 'fees-building', 'rents'],
    short: ['الرسوم', 'Fees'], name: ['إرسال الرسوم لكل شخص', 'Send each person their fees'],
    title: ['إرسال الرسوم لكل ولي أمر على واتساب، كل واحد رسومه وحده', 'Send school or building fees on WhatsApp, each person only their own'],
    h: ['أرسل لكل شخص رسومه وحدها', 'Send each person only their own fees'],
    sub: ['كشف فيه المطلوب والمدفوع والمتبقي. يصير كل سطر بطاقة، وتُفتح محادثة صاحبه والرسالة مكتوبة.', 'A sheet with due, paid and remaining. Each row becomes a card, and its owner’s chat opens with the message written.'],
    table: [[['الاسم', 'المطلوب', 'المدفوع', 'المتبقي'], ['سالم', '25', '25', '0'], ['هدى', '25', '10', '15'], ['خالد', '25', '0', '25']], [['Name', 'Due', 'Paid', 'Remaining'], ['Salim', '25', '25', '0'], ['Huda', '25', '10', '15'], ['Khalid', '25', '0', '25']]], hi: 2, big: 3, warm: true,
    good: [['اختر من بقي عليه مبلغ فقط، فلا تصل رسالة إلى من دفع.', 'Choose only those who still owe, so that nobody who paid gets a message.'], ['اكتب طريقة الدفع مرة، فتصل إلى من بقي عليه مبلغ وحده.', 'Write how to pay once. Only those who still owe see it.'], ['حين يدفع أحد، اضغط اسمه: يُحسب الباقي ويخرج له إيصال.', 'When somebody pays, press their name: the rest is worked out, and a receipt is made.']] },
  'send-grades': { go: '?try=grades&do=each', files: ['grades'],
    short: ['الدرجات', 'Grades'], name: ['إرسال الدرجات لكل طالب', 'Send each student their grades'],
    title: ['إرسال الدرجات لكل طالب أو ولي أمر، دون كشف درجات غيره', 'Send grades to each student or parent without showing anybody else’s'],
    h: ['أرسل لكل طالب درجاته وحدها', 'Send each student only their own grades'],
    sub: ['صورة كشف الدرجات في مجموعة الصف تكشف درجات الجميع. هنا يرى كل ولي أمر درجات ابنه فقط.', 'A photo of the grade sheet in the class group shows everybody’s grades. Here each parent sees only their own child’s.'],
    table: [[['الاسم', 'الواجب من 20', 'الاختبار من 60', 'المجموع من 100'], ['سالم', '17', '51', '85'], ['مريم', '19', '55', '93'], ['خالد', '14', '44', '73']], [['Name', 'Homework of 20', 'Exam of 60', 'Total of 100'], ['Salim', '17', '51', '85'], ['Maryam', '19', '55', '93'], ['Khalid', '14', '44', '73']]], hi: 2, big: 3,
    good: [['ألصق جدول الأسبوع الماضي، فيرى كل طالب ما ارتفع عنده وما انخفض.', 'Paste last week’s table too, and each student sees what went up and what went down.'], ['أضف كلامًا لبعضهم: «أحسنت» لمن مجموعه 90 فأكثر، ولا يراه غيرهم.', 'Add words for some of them: “Well done” for a total of 90 or more. Nobody else sees them.'], ['لا هواتف في كشفك؟ ألصق قائمة الأسماء والأرقام مرة واحدة.', 'No phones in your sheet? Paste your list of names and numbers once.']] },
  'send-payslips': { go: '', files: ['payslips'],
    short: ['الرواتب', 'Payslips'], name: ['إرسال الراتب لكل موظف', 'Send each employee their pay'],
    title: ['إرسال تفاصيل الراتب لكل موظف من ملف Excel، كل واحد راتبه وحده', 'Send pay details from Excel to each employee, each only their own'],
    h: ['أرسل لكل موظف راتبه وحده', 'Send each employee only their own pay'],
    sub: ['ملف الرواتب يبقى على جهازك. يصير كل سطر بطاقة فيها الراتب والإضافي والخصم والصافي.', 'The pay file stays on your device. Each row becomes a card with salary, overtime, deductions and net pay.'],
    table: [[['الموظف', 'الراتب', 'الخصم', 'الصافي'], ['سالم', '500', '10', '520'], ['هدى', '620', '0', '635'], ['Rahim', '300', '0', '340']], [['Employee', 'Salary', 'Deduction', 'Net pay'], ['Salim', '500', '10', '520'], ['Huda', '620', '0', '635'], ['Rahim', '300', '0', '340']]], hi: 2, big: 3,
    good: [['راجع أرقام الهواتف أولًا. رقم خطأ واحد يكشف راتب موظف لغيره.', 'Check the phone numbers first. One wrong number shows somebody’s pay to another person.'], ['أضف عمود «اللغة»، فتصل بطاقة العامل بالأردية أو الهندية أو البنغالية. راجع الترجمة مع من يتكلمها.', 'Add a “Language” column, and a worker’s card arrives in Urdu, Hindi or Bengali. Check the wording with somebody who speaks it.'], ['أطفئ رابط البطاقة في الرسالة إن شئت: من يُعاد إليه الرابط يرى البطاقة.', 'Switch off the card link in the message if you like: anyone it is forwarded to can see the card.']],
    note: ['هذه رسالة بتفاصيل الراتب. لا تحل محل كشف رسمي تطلبه جهتك أو القانون في بلدك.', 'This is a message with pay details. It does not replace an official payslip that your organisation or your country’s law asks for.'] },
  'send-shifts': { go: '?try=shifts&do=each', files: ['shifts'],
    short: ['المناوبات', 'Shifts'], name: ['إرسال المناوبات لكل عامل', 'Send each worker their shifts'],
    title: ['إرسال جدول المناوبات لكل عامل بلغته، مع تقويم لهاتفه', 'Send each worker their shifts, in their own language, with a calendar for the phone'],
    h: ['أرسل لكل عامل مناوباته وحدها', 'Send each worker only their own shifts'],
    sub: ['بدل صورة لجدول لا يُقرأ على الهاتف: بطاقة واضحة لكل عامل، بلغته إن شئت.', 'Instead of a photo of a table nobody can read on a phone: one clear card for each worker, in their language if you like.'],
    table: [[['الاسم', 'الأحد', 'الاثنين', 'الثلاثاء'], ['Rahim', 'صباح', 'صباح', 'مساء'], ['Imran', 'صباح', 'راحة', 'صباح'], ['هدى', 'راحة', 'صباح', 'صباح']], [['Name', 'Sunday', 'Monday', 'Tuesday'], ['Rahim', 'Morning', 'Morning', 'Evening'], ['Imran', 'Morning', 'Day off', 'Morning'], ['Huda', 'Day off', 'Morning', 'Morning']]], hi: 2,
    good: [['ينبهك سطري إلى دوامين في وقت واحد، أو راحة قصيرة بينهما، أو يوم لا يعمل فيه أحد.', 'You are warned about two shifts at once, too little rest between shifts, or a day when nobody works.'], ['رابط يضيف المناوبات إلى تقويم الهاتف، ومعها تنبيه قبل الدوام.', 'A link adds the shifts to the phone’s calendar, with an alert before each one.'], ['تغيّر سطر بعد الإرسال؟ أرسل التصحيح إلى صاحبه وحده.', 'Did a row change after you sent it? Send the correction to that person only.']] },
  'send-receipts': { go: '?try=fees&do=pay', files: ['fees-building', 'fees-school'],
    short: ['الإيصالات', 'Receipts'], name: ['إيصال لكل من دفع', 'A receipt for whoever paid'],
    title: ['إيصال دفع على واتساب من ملف Excel، لكل من دفع', 'Payment receipts on WhatsApp from an Excel sheet'],
    h: ['اضغط اسم من دفع، فيخرج إيصاله', 'Press whoever paid, and the receipt is ready'],
    sub: ['لا تبحث في الكشف ولا تحسب الباقي. ضغطة واحدة تسجّل الدفعة، وتخرج صورة إيصال باسم صاحبها.', 'No searching the sheet and no sums. One press records the payment, and a receipt comes out with that person’s name on it.'],
    table: [[['الاسم', 'المطلوب', 'المدفوع', 'المتبقي'], ['سالم', '25', '25', '0'], ['هدى', '25', '10', '15'], ['خالد', '25', '0', '25']], [['Name', 'Due', 'Paid', 'Remaining'], ['Salim', '25', '25', '0'], ['Huda', '25', '10', '15'], ['Khalid', '25', '0', '25']]], hi: 0, big: 2, stamp: true,
    good: [['دفع جزءًا فقط؟ اكتب المبلغ، فيظهر في الإيصال ما بقي عليه.', 'Only part of it was paid? Write the amount, and the receipt shows what is left.'], ['في الشهر القادم تبدأ بالأسماء نفسها، وما بقي على أحد ينتقل معه.', 'Next month starts with the same names, and what somebody still owed moves along with them.'], ['صورة ملخص بلا أسماء: كم جُمع، وأين صُرف، وكم بقي.', 'One summary picture without names: what was collected, where it went, and what is left.']],
    note: ['هذا إيصال استلام بسيط، وليس فاتورة ضريبية.', 'This is a simple receipt, not a tax invoice.'] },
  'send-absence': { go: '?try=grades&do=away', files: ['absence'],
    short: ['الغياب', 'Absence'], name: ['إبلاغ الأهل بغياب اليوم', 'Tell families who is absent'],
    title: ['إرسال رسالة غياب إلى ولي أمر الطالب الغائب وحده', 'Send an absence message only to the parents of absent students'],
    h: ['اضغط على الغائبين، فتصل رسالة إلى أهلهم وحدهم', 'Press whoever is absent, and only their families hear'],
    sub: ['أسماء الصف أمامك على الهاتف. تضغط على من غاب، والرسالة مكتوبة وفيها اسمه وتاريخ اليوم.', 'The class is on your phone. Press whoever is absent, and the message is written, with the name and the date in it.'],
    table: [[['الطالب', 'الصف', 'اليوم'], ['سالم', 'السابع', 'حاضر'], ['مريم', 'السابع', 'حاضر'], ['خالد', 'السابع', 'غائب']], [['Student', 'Class', 'Today'], ['Salim', 'Grade 7', 'Present'], ['Maryam', 'Grade 7', 'Present'], ['Khalid', 'Grade 7', 'Absent']]], hi: 2, big: 2, warm: true,
    good: [['غيّر كلام الرسالة كما تريد مرة واحدة، ويُكتب الاسم والتاريخ وحدهما.', 'Change the words of the message once. The name and the date fill themselves in.'], ['تبقى قائمة الصف على جهازك، فلا تلصقها كل يوم.', 'The class list stays on your device if you ask, so you do not paste it every day.'], ['سجل الإرسال يقول لمن فُتحت محادثة ومتى.', 'The sending record says whose chat was opened, and when.']] }
};

// ---- The parts of a page
const t = (k, a, b) => (Array.isArray(a) ? a : [a, b])[k];
const LOGO = ['<img src="brand/logo-ar-on-dark.svg" alt="سطري Myline" width="147" height="40">', '<img src="../brand/logo-both-on-dark.svg" alt="Myline سطري" width="108" height="40">'];
/** The idea in one picture: a table, and one of its rows coming out as a card for the person it belongs to. Drawn with the page, so that it is sharp and can be read aloud. */
function picture(k, x) {
  const [head, ...rows] = x.table[k], r = rows[x.hi], big = x.big || 0;
  return `<div class="idea"><table aria-label="${t(k, 'جدولك', 'Your table')}"><tr>${head.map(h => `<th>${e(h)}</th>`).join('')}</tr>${rows.map((c, i) => `<tr${i === x.hi ? ' class="hit"' : ''}>${c.map(v => `<td>${e(v)}</td>`).join('')}</tr>`).join('')}</table>
<div class="one"><span class="to">${t(k, 'ما يصل إلى', 'What reaches')} <b dir="auto">${e(r[0])}</b></span><b class="who" dir="auto">${e(r[0])}</b>${big ? `<span class="big${x.warm ? ' warm' : ''}"><i>${e(head[big])}</i><b>${e(r[big])}</b></span>` : ''}${x.stamp ? `<em>${t(k, 'مدفوع', 'PAID')}</em>` : ''}<dl>${head.map((h, j) => j && j !== big ? `<div><dt>${e(h)}</dt><dd>${e(r[j])}</dd></div>` : '').join('')}</dl></div></div>`;
}
const button = (href, text, quiet) => `<a class="cta${quiet ? ' quiet' : ''}" href="${href}">${e(text)}</a>`;
const list = (k, a) => `<ul>${a.map(x => `<li>${e(t(k, x))}</li>`).join('')}</ul>`;
const taskLinks = (k, but) => `<nav class="tasks" aria-label="${t(k, 'المهام', 'Tasks')}">${Object.entries(TASKS).filter(([f]) => f !== but).map(([f, x]) => `<a href="${f}.html">${e(t(k, x.name))}</a>`).join('')}</nav>`;
function shell(k, name, { title, about, hero, body }) {
  const up = k ? '../' : '', dir = k ? 'en/' : '', other = (k ? '../' : 'en/') + name + '.html', url = SITE + dir + name + '.html';
  return `<!DOCTYPE html>
<html lang="${k ? 'en' : 'ar'}" dir="${k ? 'ltr' : 'rtl'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; form-action 'none'; base-uri 'none'">
<title>${e(title)} · ${k ? 'Myline' : 'سطري'}</title>
<meta name="description" content="${e(about)}">
<meta name="viewport" content="width=device-width,initial-scale=1">${SEARCH ? '' : '\n<meta name="robots" content="noindex">'}
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ar" href="${SITE}${name}.html">
<link rel="alternate" hreflang="en" href="${SITE}en/${name}.html">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(about)}">
<meta property="og:image" content="${SITE}brand/share${k ? '-en' : ''}.png">
<meta property="og:url" content="${url}">
<link rel="icon" href="${up}icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}fonts/fonts.css">
<link rel="stylesheet" href="${up}pages.css">
</head>
<body>
<header${body.startsWith('<div class="idea"') ? '' : ' class="low"'}><div class="top"><a href="./" aria-label="${t(k, 'افتح سطري', 'Open Myline')}">${LOGO[k]}</a><a class="lang" href="${other}" lang="${k ? 'ar' : 'en'}">${k ? 'عربي' : 'English'}</a></div>
${hero}</header>
<main>${body}</main>
<footer><nav><a href="./">${t(k, 'افتح سطري', 'Open Myline')}</a><a href="about.html">${t(k, 'ما هو سطري؟', 'What is Myline?')}</a><a href="templates.html">${t(k, 'قوالب Excel', 'Excel templates')}</a><a href="privacy.html">${t(k, 'الخصوصية', 'Privacy')}</a><a href="terms.html">${t(k, 'الشروط', 'Terms')}</a></nav></footer>
</body>
</html>
`;
}
const steps = (k, a) => `<ol>${a.map(x => `<li>${e(t(k, x))}</li>`).join('')}</ol>`;
const PASTE = ['ألصق الجدول، أو افتح ملف Excel.', 'Paste the table, or open the Excel file.'], LOOK = ['راجع البطاقات. كل بطاقة قورنت بسطرها.', 'Look through the cards. Each one has been compared with its row.'], PRESS = ['افتح محادثة كل شخص، والرسالة مكتوبة، واضغط إرسال.', 'Open each person’s chat with the message written, and press send.'];
const FAQ = [
  [['هل يرى أحد سطر غيره؟', 'Can anybody see another person’s row?'], ['لا. في كل بطاقة وكل رسالة سطر شخص واحد. وقبل أن تخرج البطاقة يقارن سطري ما رُسم فيها بالسطر، فإن اختلفا توقف ولم يُخرج شيئًا. ويبقى رقم الهاتف عليك: راجعه قبل أن ترسل.', 'No. Each card and each message holds one person’s row. Before a card comes out, what was drawn on it is compared with the row, and if they differ, everything stops. The phone number is yours to check before you send.']],
  [['هل تخرج الرسائل وحدها؟', 'Are the messages sent by themselves?'], ['على واتساب تُفتح المحادثة والرسالة مكتوبة، وأنت تضغط إرسال. وللإرسال إلى الجميع بضغطة واحدة إعداد يُعمل مرة واحدة، من بريدك في Gmail أو من رقم واتساب للأعمال.', 'On WhatsApp, the chat opens with the message written, and you press send. Sending to everybody in one press needs a setup, once, with your Gmail or a WhatsApp business number.']],
  [['أين يذهب جدولي؟', 'Where does my table go?'], ['يبقى في متصفحك. لا حساب عندنا ولا خادم يستقبله. لا يخرج إلا ما ترسله أنت، أو تشاركه مع فريقك في حساب Google الذي لكم.', 'It stays in your browser. There is no account with us, and no server that receives it. Only what you send goes out, or what you share with your team in your own Google account.']]
];
const faq = k => `<section><h2>${t(k, 'أسئلة', 'Questions')}</h2>${FAQ.map(([q, a]) => `<details><summary>${e(t(k, q))}</summary><p>${e(t(k, a))}</p></details>`).join('')}</section>`;
const fileLinks = (k, names) => names.map(f => button(`files/myline-${f}.xlsx`, `${t(k, 'نزّل قالب', 'Template:')} ${k ? inEnglish(FILES[f][1]) : FILES[f][1]}`, true)).join('');

function task(k, f) {
  const x = TASKS[f];
  return shell(k, f, { title: t(k, x.title), about: t(k, x.sub), hero: `<h1>${e(t(k, x.h))}</h1><p>${e(t(k, x.sub))}</p>${button('./' + x.go, x.go ? t(k, 'جرّبه بمثال جاهز', 'Try it with an example') : t(k, 'افتح سطري', 'Open Myline'))}`,
    body: `${picture(k, x)}<section><h2>${t(k, 'ثلاث خطوات', 'Three steps')}</h2>${steps(k, f === 'send-absence' ? [PASTE, ['اختر «غياب اليوم»، واضغط على من غاب.', 'Choose “Absent today”, and press whoever is absent.'], PRESS] : f === 'send-receipts' ? [PASTE, ['اختر «من دفع؟»، واضغط على اسم من دفع.', 'Choose “Who paid?”, and press whoever paid.'], ['أرسل صورة الإيصال إلى صاحبها.', 'Send the picture of the receipt to its owner.']] : [PASTE, LOOK, PRESS])}</section>
<section><h2>${t(k, 'وفيه أيضًا', 'And also')}</h2>${list(k, x.good)}${x.note ? `<p class="note">${e(t(k, x.note))}</p>` : ''}</section>
<section><h2>${t(k, 'لا كشف عندك؟ ابدأ بقالب', 'No sheet yet? Start with a template')}</h2><div class="files">${fileLinks(k, x.files)}</div></section>${faq(k)}<section><h2>${t(k, 'مهام أخرى', 'Other tasks')}</h2>${taskLinks(k, f)}</section>` });
}
function aboutPage(k) {
  const x = TASKS['send-fees'];
  return shell(k, 'about', { title: t(k, 'ألصق جدولًا، فيصل كل شخص سطره وحده', 'Paste a table, and each person gets only their own row'), about: t(k, 'رسوم، ودرجات، ورواتب، ومناوبات: بطاقة ورسالة لكل شخص، فيها سطره وحده. بلا حساب، والجدول يبقى على جهازك.', 'Fees, grades, pay and shifts: a card and a message for each person, with their own row only. No account, and the table stays on your device.'),
    hero: `<h1>${t(k, 'ألصق جدولًا.<br>يصل كل شخص <mark>سطره وحده</mark>.', 'Paste a table.<br>Each person gets <mark>only their own row</mark>.')}</h1>${button('./?try=fees', t(k, 'جرّبه بمثال جاهز', 'Try it with an example'))}`,
    body: `${picture(k, x)}
<section class="three">${[[['لا أحد يرى غيره', 'Nobody sees anybody else'], ['صورة الكشف في المجموعة تكشف الجميع. هنا بطاقة واحدة لكل شخص.', 'A photo of the sheet in a group shows everybody. Here it is one card for each person.']], [['كل بطاقة تُقارن بسطرها', 'Every card is compared with its row'], ['إن اختلفت خانة واحدة توقف سطري، ولم يُخرج شيئًا.', 'If one cell differs, everything stops and nothing comes out.']], [['الجدول يبقى عندك', 'The table stays with you'], ['بلا حساب ولا تثبيت. يعمل في متصفح هاتفك أو حاسوبك.', 'No account and nothing to install. It works in the browser of your phone or computer.']]].map(([h, p]) => `<div><h2>${e(t(k, h))}</h2><p>${e(t(k, p))}</p></div>`).join('')}</section>
<section><h2>${t(k, 'ماذا تريد أن ترسل؟', 'What do you want to send?')}</h2>${taskLinks(k)}</section>${faq(k)}` });
}
function templatesPage(k) {
  const groups = [...new Set(Object.values(FILES).map(x => x[0]))], W = a => k ? inEnglish(a) : a;
  return shell(k, 'templates', { title: t(k, 'قوالب Excel مجانية: رسوم، ومناوبات، ورواتب، ودرجات', 'Free Excel templates: fees, shifts, pay and grades'), about: t(k, 'نزّل القالب، واملأ سطرًا لكل شخص، ثم افتحه في سطري ليصل كل واحد سطره وحده.', 'Save a template, fill in one row per person, and open it in Myline to send each person only their own row.'),
    hero: `<h1>${t(k, 'قوالب Excel جاهزة، مجانًا', 'Ready Excel templates, free')}</h1><p>${t(k, 'املأ سطرًا لكل شخص، ثم افتح الملف في سطري، فيصل كل واحد سطره وحده.', 'Fill in one row per person, then open the file in Myline, and each person gets only their own row.')}</p>`,
    body: groups.map(g => `<section><h2>${e(W(g))}</h2><div class="sheets">${Object.entries(FILES).filter(([, x]) => x[0] === g).map(([f, x]) => `<a href="files/myline-${f}.xlsx" download><b>${e(W(x[1]))}</b><span>${rowsOf(f, k)[0].map(e).join(k ? ', ' : '، ')}</span><i>${t(k, 'نزّل', 'Save')}</i></a>`).join('')}</div></section>`).join('') + `<section><h2>${t(k, 'كيف تستعمله؟', 'How to use one')}</h2>${steps(k, [['املأ ورقة «جدولي»، ولا تغيّر العناوين. ورقة «مثال» تريك الشكل.', 'Fill in the sheet “My table”, and leave its headings as they are. The sheet “Example” shows you how.'], ['اكتب الهاتف برمز الدولة.', 'Write phones with the country code.'], ['احفظ الملف، وافتحه في سطري من زر «ملف».', 'Save the file, and open it in Myline with the “File” button.']])}<p>${t(k, 'الأسماء والأرقام في ورقة المثال مخترعة.', 'The names and numbers in the example sheet are invented.')}</p>${button('./', t(k, 'افتح سطري', 'Open Myline'))}</section>` });
}
/** Long texts: [heading, [lines]] */
const PRIVACY = [
  [['باختصار', 'In short'], [['جدولك يبقى في متصفحك. لا حساب عندنا، ولا خادم يستقبل جدولك، ولا إعلانات، ولا أداة تتبع، ولا ملفات تعريف ارتباط.', 'Your table stays in your browser. There is no account with us, no server that receives your table, no advertising, no tracking tool and no cookies.']]],
  [['ما الذي يبقى على جهازك؟', 'What stays on your device?'], [
    ['إعداداتك، مثل اسم الجهة وطريقة الدفع. تمسحها من «انسَ إعداداتي المحفوظة». والشعار وكلماتك المضافة تحذفها من مكانها.', 'Your settings, such as the name of your organisation and how to pay. “Forget my saved settings” erases them. The logo and the words you add are removed where you added them.'],
    ['الجدول المفتوح، إلى أن تغلق التبويب.', 'The open table, until you close the tab.'],
    ['أشهرك المحفوظة وسجل الإرسال، إن وافقت. بعد الموافقة الأولى يُحفظ كل شهر جديد وحده، وتستطيع أن توقف ذلك أو تمسح أي شهر.', 'The months you keep and the sending record, if you agree. After you agree once, each new month is kept by itself. You can stop that, or erase any month.'],
    ['دليل الأرقام، إن ألصقته. تمسحه من مكانه نفسه.', 'Your list of numbers, if you paste one. You erase it in the same place.'],
    ['من يستعمل هذا المتصفح بعدك يرى ما حفظته، فلا تحفظ شيئًا على جهاز مشترك. ومسح بيانات المتصفح يمسح كل ذلك.', 'Whoever uses this browser after you can see what you kept, so keep nothing on a shared device. Clearing the browser’s data erases all of it.']]],
  [['ما الذي يخرج، ومتى؟', 'What goes out, and when?'], [
    ['واتساب: حين تضغط على اسم، يُفتح واتساب ومعه رقم الشخص ونص رسالته. بعد ذلك تسري سياسة واتساب.', 'WhatsApp: when you press a name, WhatsApp opens with that person’s number and message. From there, WhatsApp’s own policy applies.'],
    ['رابط البطاقة: بيانات البطاقة مكتوبة داخل الرابط نفسه، بعد علامة #. لا ترسلها المتصفحات إلى الموقع، لكن كل من معه الرابط يرى البطاقة، ولا يمكن إلغاؤه بعد إرساله. تستطيع أن تطفئه.', 'The card link: the card’s data is written inside the link itself, after the # sign. Browsers do not send that part to the site, but anyone who has the link can see the card, and it cannot be taken back once sent. You can switch it off.'],
    ['الإيميل: يُفتح برنامج بريدك ومعه الرسالة.', 'Email: your mail program opens with the message.'],
    ['الإرسال للجميع، إن أعددته: تمر الرسائل والصور بحساب Google الذي لك، ومنه إلى Gmail أو إلى خدمة واتساب للأعمال. المفتاح السري يبقى في حسابك.', 'Sending to everyone, if you set it up: messages and pictures pass through your own Google account, and from there to Gmail or the WhatsApp business service. The secret key stays in your account.'],
    ['السجل المشترك، إن شاركت شهرًا مع فريقك: يُحفظ في حساب Google لجهتك، ويراه كل من دعوته.', 'A shared record, if you share a month with your team: it is kept in your organisation’s Google account, and everyone you invite can see it.']]],
  [['من يستضيف الموقع؟', 'Who hosts the site?'], [['تستضيف GitHub Pages هذه الصفحات. مثل كل مستضيف، تستطيع GitHub أن ترى عنوان الإنترنت لمن يفتح الموقع ووقت فتحه. لا يصل إليها جدولك.', 'GitHub Pages hosts these pages. Like any host, GitHub can see the internet address of whoever opens the site, and when. Your table does not reach it.']]],
  [['بيانات الناس في جدولك', 'The people in your table'], [['أنت من يقرر ماذا ترسل وإلى من. تأكد أن لك الحق في استعمال أسمائهم وأرقامهم، وأنك تتبع قانون حماية البيانات في بلدك.', 'You decide what to send, and to whom. Make sure that you have the right to use their names and numbers, and that you follow the data protection law of your country.']]],
  [['سؤال أو طلب؟', 'A question or a request?'], [['ASK', 'ASK']]]
];
const TERMS = [
  [['ما هو', 'What this is'], [['سطري أداة تحوّل جدولك إلى بطاقة ورسالة لكل شخص. هذه نسخة تجريبية، وقد تتغير أو تتوقف.', 'Myline turns your table into a card and a message for each person. This is a trial version, and it may change or stop.']]],
  [['ما عليك', 'What is yours to do'], [
    ['راجع البطاقات وأرقام الهواتف قبل أن ترسل. سطري يقارن البطاقة بسطرها، لكنه لا يعرف إن كان الرقم في جدولك خطأ.', 'Check the cards and the phone numbers before you send. Each card is compared with its row, but nobody can tell from here that a number in your table is wrong.'],
    ['أرسل فقط إلى من لك الحق في مراسلته. لا ترسل رسائل مزعجة أو دعاية لمن لم يطلبها.', 'Write only to people you have a right to write to. Send no spam, and no advertising to people who did not ask for it.'],
    ['اتبع قواعد واتساب وGoogle، والقانون في بلدك.', 'Follow the rules of WhatsApp and Google, and the law of your country.'],
    ['احتفظ بنسخة من ملفك الأصلي. ما يُحفظ في المتصفح قد يضيع مع الجهاز.', 'Keep a copy of your original file. What is kept in a browser can be lost with the device.']]],
  [['ما ليس فيه', 'What it is not'], [
    ['الإيصال صورة استلام بسيطة، وليس فاتورة ضريبية. وبطاقة الراتب لا تحل محل كشف رسمي.', 'A receipt here is a simple picture, not a tax invoice. A pay card does not replace an official payslip.'],
    ['تنبيهات المناوبات للمساعدة فقط. الالتزام بقانون العمل عليك.', 'Warnings about shifts are only a help. Keeping to labour law is up to you.'],
    ['كلمات الأردية والهندية والبنغالية كتبها برنامج، ولم يراجعها متحدث بها بعد.', 'The Urdu, Hindi and Bengali words were written by a program and have not been checked by a native speaker yet.']]],
  [['المسؤولية', 'Responsibility'], [['تُقدَّم الأداة كما هي، بلا ضمان. ضمن ما يسمح به القانون، لا يتحمل صاحب سطري خسارة تنتج عن رسالة أُرسلت إلى رقم خطأ، أو بيانات ضاعت من المتصفح، أو توقف الخدمة.', 'The tool is offered as it is, without a guarantee. As far as the law allows, the owner of Myline is not responsible for a loss that comes from a message sent to a wrong number, data lost from a browser, or the service stopping.']]],
  [['الحقوق', 'Rights'], [['جدولك وما تصنعه منه لك. الأداة واسمها وشعارها وبرنامجها: جميع الحقوق محفوظة. استعمل القوالب المجانية كما تشاء في عملك، ولا تبعها.', 'Your table and what you make from it are yours. The tool, its name, its logo and its code: all rights reserved. Use the free templates as you like in your work, but do not sell them.']]],
  [['تغيير الشروط', 'Changes'], [['إن تغيرت هذه الشروط، يتغير التاريخ في أعلى الصفحة. الأسعار، إن وُضعت، تُكتب قبل أن تدفع شيئًا.', 'If these terms change, the date at the top changes too. Prices, if there are any, are written before you pay anything.']]],
  [['سؤال؟', 'A question?'], [['ASK', 'ASK']]]
];
const ask = k => `<a href="${ISSUES}" rel="noopener">${t(k, 'اكتب لنا على GitHub', 'Write to us on GitHub')}</a>. ${t(k, 'الصفحة هناك عامة، فلا تكتب فيها اسمًا أو رقمًا أو جدولًا.', 'That page is public, so put no names, numbers or tables in it.')}`;
const long = (k, name, title, about, parts) => shell(k, name, { title, about, hero: `<h1>${e(title)}</h1><p>${t(k, 'آخر تغيير', 'Last changed')}: ${t(k, DATE)}</p>`, body: parts.map(([h, a]) => `<section class="text"><h2>${e(t(k, h))}</h2>${a.length > 1 ? list(k, a) : `<p>${a[0][0] === 'ASK' ? ask(k) : e(t(k, a[0]))}</p>`}</section>`).join('') });

/** Every page by its place: { 'about.html': text, 'en/about.html': text, … } */
function pages() {
  const out = {}; for (const k of [0, 1]) { const d = k ? 'en/' : ''; for (const f of Object.keys(TASKS)) out[d + f + '.html'] = task(k, f); out[d + 'about.html'] = aboutPage(k); out[d + 'templates.html'] = templatesPage(k);
    out[d + 'privacy.html'] = long(k, 'privacy', t(k, 'الخصوصية', 'Privacy'), t(k, 'ما الذي يبقى على جهازك، وما الذي يخرج منه، ومتى.', 'What stays on your device, what leaves it, and when.'), PRIVACY); out[d + 'terms.html'] = long(k, 'terms', t(k, 'شروط الاستعمال', 'Terms of use'), t(k, 'ما لك وما عليك حين تستعمل سطري.', 'What you can expect, and what is expected of you.'), TERMS); }
  if (SEARCH) out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'en/', ...Object.keys(out)].map(f => `<url><loc>${SITE}${f}</loc></url>`).join('')}</urlset>\n`;
  return out;
}
module.exports = { pages, files, TASKS, FILES, SITE, SEARCH };
