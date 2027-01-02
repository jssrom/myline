/*
 * What a person sees when they open a link: their own card, or their shifts for the calendar.
 * الصفحة التي يفتحها المستلم. كل ما فيها يأتي من الرابط نفسه، ولا يصل إلى أي خادم.
 */
{
  'use strict';
  const { un64, card, ics, unpackCard, THEMES, fileName } = TD;
  const $ = id => document.getElementById(id), el = (t, set = {}, ...kids) => { const e = Object.assign(document.createElement(t), set); e.append(...kids); return e; };
  const text = {
    ar: { add: 'أضف إلى التقويم', then: 'إن لم يُفتح التقويم وحده، فافتح الملف الذي نزل.', none: 'ليس في هذا الرابط مناوبات.', own: 'هذا الجدول في الرابط نفسه. لم يُرسل إلى أي مكان.', keep: 'احفظ البطاقة', share: 'شارك البطاقة', card: 'البطاقة في الرابط نفسه، ولا نحتفظ بها. من معه الرابط يراها، فلا ترسله لغيرك.', what: 'ما هو سطري؟' },
    en: { add: 'Add to calendar', then: 'If the calendar does not open, open the file that was saved.', none: 'There are no shifts in this link.', own: 'These shifts are in the link itself. Nothing was sent anywhere.', keep: 'Save the card', share: 'Share the card', card: 'The card is in the link itself, and we do not keep it. Whoever has the link can see it, so do not pass it on.', what: 'What is Myline?' },
    ur: { add: 'کیلنڈر میں شامل کریں', then: 'اگر کیلنڈر خود نہ کھلے تو محفوظ ہونے والی فائل کھولیں۔', none: 'اس لنک میں کوئی شفٹ نہیں۔', own: 'یہ شفٹیں اسی لنک میں ہیں۔ کچھ کہیں نہیں بھیجا گیا۔' },
    hi: { add: 'कैलेंडर में जोड़ें', then: 'अगर कैलेंडर अपने आप न खुले, तो सेव हुई फ़ाइल खोलें।', none: 'इस लिंक में कोई शिफ्ट नहीं है।', own: 'ये शिफ्ट इसी लिंक में हैं। कुछ भी कहीं नहीं भेजा गया।' },
    bn: { add: 'ক্যালেন্ডারে যোগ করুন', then: 'ক্যালেন্ডার নিজে না খুললে, সেভ হওয়া ফাইলটি খুলুন।', none: 'এই লিংকে কোনো শিফট নেই।', own: 'এই শিফটগুলো লিংকের ভেতরেই আছে। কিছুই কোথাও পাঠানো হয়নি।' }
  };
  const png = cv => new Promise(r => cv.toBlob(r, 'image/png')), AR = /[\u0600-\u06ff]/;
  function broken() { $('head').textContent = 'هذا الرابط ناقص'; $('sub').textContent = 'اطلب ممن أرسله أن يرسله مرة أخرى كاملًا.'; $('main').replaceChildren(el('a', { href: 'about.html', textContent: 'ما هو سطري؟' })); $('foot').textContent = ''; }

  /** The card, drawn here by the same code that drew it for the sender, and compared with what the link says. */
  async function openCard(token) {
    const c = unpackCard(token); if (!c) return broken(); const all = [c.name, c.title, c.org, ...c.note, ...c.pairs.flat()].join(' '), ar = c.L ? c.L === 'ar' || c.L === 'ur' : AR.test(all), t = text[ar ? 'ar' : 'en'];
    document.documentElement.lang = ar ? 'ar' : 'en'; document.documentElement.dir = ar ? 'rtl' : 'ltr'; document.body.classList.add('cardpage'); $('head').textContent = c.name; $('sub').textContent = [c.title, c.org].filter(Boolean).join(' · '); $('foot').replaceChildren(el('p', { textContent: t.card }), el('a', { href: ar ? 'about.html' : 'en/about.html', textContent: t.what }));
    await Promise.race([Promise.all([THEMES[c.style].f, ...Object.values(TD.FONTS)].flatMap(f => [400, 700].map(w => document.fonts.load(`${w} 40px ${f}`, all + 'مدفوع').catch(() => 0)))), new Promise(r => setTimeout(r, 4000))]);
    const d = card({ ...c, blocks: [c.pairs.map(([a, b]) => [a, b, ''])], credit: ar ? 'أُرسلت بسطري' : 'Sent with Myline' }), flat = a => a.join('\u0001').replace(/ /g, ''); if (flat(d.log) !== flat([c.name, ...c.pairs.map(p => p[1] || '—'), ...c.note])) return broken();
    const blob = await png(d.cv), name = fileName(c.name) + '.png', file = new File([blob], name, { type: 'image/png' }), src = URL.createObjectURL(blob), can = (() => { try { return navigator.canShare({ files: [file] }); } catch (e) { return false; } })();
    $('main').replaceChildren(el('div', { id: 'opened' }, el('img', { src, alt: [c.name, ...c.pairs.map(p => p[0] + ': ' + (p[1] || '—')), ...c.note].join('، ') })),
      el('div', { className: 'row' }, el('button', { id: 'keep', className: 'main', textContent: t.keep, onclick: () => el('a', { href: src, download: name }).click() }), can ? el('button', { id: 'share', textContent: t.share, onclick: () => navigator.share({ files: [file] }).catch(() => 0) }) : ''));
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
    try { if (h.startsWith('k.')) openCard(h.slice(2)).catch(broken); else if (h.startsWith('c.')) openCalendar(JSON.parse(new TextDecoder().decode(un64(h.slice(2))))); else broken(); } catch (e) { broken(); }
  }
  addEventListener('hashchange', start); start();
}
