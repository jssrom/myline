/*
 * Turns one row of a shift table into calendar events, and into the .ics file that every phone understands.
 * يحوّل سطر المناوبات إلى مواعيد في تقويم الهاتف.
 */
(function (root) {
  'use strict';
  const { WORDS } = root.TD && root.TD.WORDS ? root.TD : require('./words.js');
  const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const TIMES = { morning: ['07:00', '15:00'], evening: ['15:00', '23:00'], night: ['23:00', '07:00'] };   // the person changes them on the page
  const key = t => { const w = WORDS[t] || WORDS[String(t).toLowerCase()]; return w && w.en ? w.en.toLowerCase() : ''; };
  const dayOf = h => DAYS.indexOf(key(h));
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const at = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };

  /** 07:00-15:00 or 7 - 15 written in the cell itself. */
  function written(t) {
    const m = String(t).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632).match(/^(\d{1,2})(?::(\d\d))?\s*(?:-|–|إلى|to)\s*(\d{1,2})(?::(\d\d))?$/);
    return m && +m[1] < 24 && +m[3] <= 24 && +(m[2] || 0) < 60 && +(m[4] || 0) < 60 ? [pad(m[1]) + ':' + (m[2] || '00'), pad(m[3] % 24) + ':' + (m[4] || '00')] : null;
  }
  /** The first date on or after `today` for the first day in the headings. */
  function weekStart(head, today = iso(new Date())) { const first = head.map(dayOf).find(d => d >= 0); return first === undefined ? '' : plus(today, (first - at(today).getDay() + 7) % 7); }

  /** { events: [{ date, from, to, word, col }], free: [columns], unread: [columns] } */
  function shifts(head, row, start, times = TIMES) {
    const out = { events: [], free: [], unread: [] };
    head.forEach((h, j) => {
      const d = dayOf(h); if (d < 0) return;
      const date = plus(start, (d - at(start).getDay() + 7) % 7), k = key(row[j]), t = times[k] || written(row[j]);
      if (t) out.events.push({ date, from: t[0], to: t[1], word: row[j], col: j }); else if (!row[j] || k === 'day off' || k === 'leave') out.free.push(j); else out.unread.push(j);
    });
    out.events.sort((a, b) => a.date + a.from < b.date + b.from ? -1 : 1); return out;
  }

  const clean = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  function fold(line) {   // no line of the file may be longer than 75 bytes
    const enc = new TextEncoder(), out = []; let cur = '', n = 0;
    for (const c of line) { const b = enc.encode(c).length; if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += c; n += b; }
    out.push(cur); return out.join('\r\n');
  }
  /** The times have no zone on purpose: seven in the morning is seven where the phone is. */
  function ics(events, { who = '', place = '', alarm = 60, now = new Date() } = {}) {
    const stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), id = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h.toString(36); }, when = (d, t) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00';
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Myline//Shifts//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    for (const e of events) {
      L.push('BEGIN:VEVENT', `UID:${e.date}-${id(who + '|' + place)}@myline`, 'DTSTAMP:' + stamp, 'DTSTART:' + when(e.date, e.from), 'DTEND:' + when(e.to <= e.from ? plus(e.date, 1) : e.date, e.to), 'SUMMARY:' + clean(e.word + (place ? ' · ' + place : '')));
      if (e.repeat) L.push('RRULE:FREQ=' + e.repeat);
      if (place) L.push('LOCATION:' + clean(place));
      if (alarm > 0) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + clean(e.word), `TRIGGER:-PT${alarm}M`, 'END:VALARM');
      L.push('END:VEVENT');
    }
    return [...L, 'END:VCALENDAR', ''].map(fold).join('\r\n');
  }

  const api = { DAYS, TIMES, dayOf, wordKey: key, weekStart, shifts, ics, plusDays: plus };
  Object.assign(root.TD = root.TD || {}, api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
