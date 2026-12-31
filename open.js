/*
 * What a person sees when they open a link: their own row of a locked message, or their shifts for the calendar.
 * الصفحة التي يفتحها المستلم. كل ما فيها يأتي من الرابط نفسه، ولا يصل إلى أي خادم.
 */
{
  'use strict';
  const { about, unlock, plainCode, un64, card, ics } = TD;
  const $ = id => document.getElementById(id), el = (t, set = {}, ...kids) => { const e = Object.assign(document.createElement(t), set); e.append(...kids); return e; };
  const stored = { get(k) { try { return localStorage.getItem('myline-' + k) || ''; } catch (e) { return ''; } }, set(k, v) { try { v ? localStorage.setItem('myline-' + k, v) : localStorage.removeItem('myline-' + k); } catch (e) { /* the browser keeps nothing */ } } };
  const text = {
    ar: { add: 'أضف إلى التقويم', then: 'إن لم يُفتح التقويم وحده، فافتح الملف الذي نزل.', none: 'ليس في هذا الرابط مناوبات.', own: 'هذا الجدول في الرابط نفسه. لم يُرسل إلى أي مكان.' },
    en: { add: 'Add to calendar', then: 'If the calendar does not open, open the file that was saved.', none: 'There are no shifts in this link.', own: 'These shifts are in the link itself. Nothing was sent anywhere.' },
    ur: { add: 'کیلنڈر میں شامل کریں', then: 'اگر کیلنڈر خود نہ کھلے تو محفوظ ہونے والی فائل کھولیں۔', none: 'اس لنک میں کوئی شفٹ نہیں۔', own: 'یہ شفٹیں اسی لنک میں ہیں۔ کچھ کہیں نہیں بھیجا گیا۔' },
    hi: { add: 'कैलेंडर में जोड़ें', then: 'अगर कैलेंडर अपने आप न खुले, तो सेव हुई फ़ाइल खोलें।', none: 'इस लिंक में कोई शिफ्ट नहीं है।', own: 'ये शिफ्ट इसी लिंक में हैं। कुछ भी कहीं नहीं भेजा गया।' },
    bn: { add: 'ক্যালেন্ডারে যোগ করুন', then: 'ক্যালেন্ডার নিজে না খুললে, সেভ হওয়া ফাইলটি খুলুন।', none: 'এই লিংকে কোনো শিফট নেই।', own: 'এই শিফটগুলো লিংকের ভেতরেই আছে। কিছুই কোথাও পাঠানো হয়নি।' }
  };
  const png = cv => new Promise(r => cv.toBlob(r, 'image/png'));
  function broken() { $('head').textContent = 'هذا الرابط ناقص'; $('sub').textContent = 'اطلب ممن أرسله أن يرسله مرة أخرى كاملًا.'; $('main').replaceChildren(el('a', { href: './', textContent: 'ما هو Myline؟' })); $('foot').textContent = ''; }

  function openMessage(token) {
    const a = about(token); if (!a) return broken();
    $('head').textContent = a.title || 'رسالة للمجموعة'; $('sub').textContent = 'اكتب رمزك لترى سطرك وحده.';
    const out = el('div', { id: 'opened' }), keep = el('input', { type: 'checkbox', id: 'keep', checked: !!stored.get('code') }), box = el('input', { id: 'code', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, dir: 'ltr', value: stored.get('code'), placeholder: 'XXXXX-XXXXX' }), go = el('button', { type: 'submit', className: 'main', textContent: 'افتح سطري' });
    const form = el('form', {}, el('label', { className: 'fld' }, 'رمزك', box), el('label', { className: 'ck' }, keep, 'تذكّر رمزي على هذا الهاتف'), go);
    form.onsubmit = async e => {
      e.preventDefault(); const code = plainCode(box.value); if (code.length !== 10) { out.replaceChildren(el('p', { className: 'warn', textContent: 'الرمز عشرة أحرف وأرقام. راجعه في بطاقتك.' })); return; }
      if (!crypto.subtle) { out.replaceChildren(el('p', { className: 'warn', textContent: 'افتح الرابط في متصفح هاتفك، لا داخل تطبيق آخر.' })); return; }
      go.disabled = true; const r = await unlock(token, code).catch(() => null); go.disabled = false; stored.set('code', r && keep.checked ? box.value.trim() : keep.checked ? stored.get('code') : '');
      if (!r) { out.replaceChildren(el('p', { className: 'warn', textContent: 'هذا الرمز لا يفتح أي سطر في هذه الرسالة.' })); return; }
      const cells = r.head.map((h, j) => [h, r.row[j], h]).filter((_, j) => j !== r.col), t = [r.row[r.col], r.title, ...cells.flat()].join(''); await Promise.all([400, 700].map(w => document.fonts.load(`${w} 40px "IBM Plex Sans Arabic"`, t).catch(() => 0)));
      out.replaceChildren(el('img', { alt: [r.row[r.col], ...cells.map(c => c[0] + ': ' + (c[1] || '—'))].join('، '), src: URL.createObjectURL(await png(card({ name: r.row[r.col], title: r.title, L: '', style: 'calm', blocks: [cells] }).cv)) })); out.scrollIntoView({ block: 'nearest' });
    };
    $('main').replaceChildren(form, out); $('foot').textContent = 'سطرك يُفتح على هاتفك. الرمز لا يُرسل إلى أي مكان.'; if (box.value) go.click();
  }

  function openCalendar(data) {
    const [L, title, place, alarm, list, who] = data, t = text[L] || text.ar, rtl = !L || L === 'ar' || L === 'ur', events = list.map(([date, from, to, word]) => ({ date, from, to, word }));
    if (!events.every(e => /^\d{4}-\d\d-\d\d$/.test(e.date) && /^\d\d:\d\d$/.test(e.from) && /^\d\d:\d\d$/.test(e.to))) return broken();
    document.documentElement.lang = L || 'ar'; document.documentElement.dir = rtl ? 'rtl' : 'ltr'; $('head').textContent = who; $('sub').textContent = [title, place].filter(Boolean).join(' · '); $('foot').textContent = t.own;
    const day = new Intl.DateTimeFormat((L || 'ar') + '-u-nu-latn-ca-gregory', { weekday: 'long', day: 'numeric', month: 'long' }), note = el('p', { className: 'small' });
    $('main').replaceChildren(el('ul', { className: 'days' }, ...events.map(e => el('li', {}, el('b', { textContent: day.format(new Date(e.date + 'T12:00')) }), el('span', { textContent: e.word }), el('span', { dir: 'ltr', textContent: `${e.from} – ${e.to}` })))),
      events.length ? el('button', { className: 'main', id: 'add', textContent: t.add, onclick: () => { const a = el('a', { href: URL.createObjectURL(new Blob([ics(events, { who, place, alarm })], { type: 'text/calendar' })), download: 'shifts.ics' }); a.click(); note.textContent = t.then; } }) : el('p', { textContent: t.none }), note);
  }

  function start() {
    const h = location.hash.slice(1); $('main').replaceChildren();
    try { if (h.startsWith('m.')) openMessage(h.slice(2)); else if (h.startsWith('c.')) openCalendar(JSON.parse(new TextDecoder().decode(un64(h.slice(2))))); else broken(); } catch (e) { broken(); }
  }
  addEventListener('hashchange', start); start();
}
