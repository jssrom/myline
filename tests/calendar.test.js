const test = require('node:test'), assert = require('node:assert/strict');
const { shifts, ics, weekStart, TIMES } = require('../src/calendar.js');
const HEAD = ['الاسم', 'المكان', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الساعات'];

test('a week of shifts gets the right dates and hours', () => {
  const s = shifts(HEAD, ['Rahim', 'المخزن', 'صباح', 'مساء', 'راحة', 'ليل', '', '32'], '2027-01-03');
  assert.deepEqual(s.events.map(e => [e.date, e.from, e.to]), [['2027-01-03', '07:00', '15:00'], ['2027-01-04', '15:00', '23:00'], ['2027-01-06', '23:00', '07:00']]); assert.deepEqual(s.free, [4, 6]); assert.deepEqual(s.unread, []);
});
test('hours written in the cell, in Arabic digits too, and a cell it cannot read', () => {
  const s = shifts(HEAD, ['x', '', '7:30-15:00', '٨ - ١٦', 'صباح', 'ربما', '25-30', ''], '2027-01-03', { ...TIMES, morning: ['06:00', '14:00'] });
  assert.deepEqual(s.events.map(e => [e.from, e.to]), [['07:30', '15:00'], ['08:00', '16:00'], ['06:00', '14:00']]); assert.deepEqual(s.unread, [5, 6]);
});
test('the week starts on the first day of the table, today or later', () => {
  assert.equal(weekStart(HEAD, '2026-12-27'), '2026-12-27'); assert.equal(weekStart(HEAD, '2026-12-28'), '2027-01-03'); assert.equal(weekStart(['Name', 'Saturday', 'Sunday'], '2026-12-27'), '2027-01-02'); assert.equal(weekStart(['x', 'y'], '2026-12-27'), '');
});
test('a week that begins on Saturday, and one that crosses the year', () => {
  assert.deepEqual(shifts(['n', 'السبت', 'الأحد', 'الخميس'], ['x', 'صباح', 'صباح', 'صباح'], '2026-12-26').events.map(e => e.date), ['2026-12-26', '2026-12-27', '2026-12-31']);
  assert.deepEqual(shifts(['n', 'Thursday', 'Friday'], ['x', 'Night', 'Morning'], '2026-12-31').events.map(e => e.date), ['2026-12-31', '2027-01-01']);
});
test('the calendar file', () => {
  const s = shifts(HEAD, ['Rahim', '', 'صباح', '', '', 'ليل', '', ''], '2027-01-03'), t = ics(s.events, { who: 'Rahim', place: 'المخزن، الباب; الثاني', alarm: 60, now: new Date('2026-12-27T00:00:00Z') });
  assert.ok(t.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')); assert.ok(t.endsWith('END:VCALENDAR\r\n')); assert.ok(!/[^\r]\n/.test(t)); for (const l of t.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75, l);
  assert.match(t, /DTSTART:20270103T070000\r\nDTEND:20270103T150000/); assert.match(t, /DTSTART:20270106T230000\r\nDTEND:20270107T070000/, 'a night shift ends the next day'); assert.equal(t.match(/TRIGGER:-PT60M/g).length, 2); assert.match(t.replace(/\r\n /g, ''), /LOCATION:المخزن، الباب\\; الثاني/);
  assert.deepEqual(t.match(/UID:.*/g), ics(s.events, { who: 'Rahim', place: 'المخزن، الباب; الثاني' }).match(/UID:.*/g), 'adding it twice does not double the shifts'); assert.ok(!ics(s.events, { alarm: 0 }).includes('VALARM'));
});
