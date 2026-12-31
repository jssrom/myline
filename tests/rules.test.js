const test = require('node:test'), assert = require('node:assert/strict'), R = require('../src/rules.js');
const today = '2026-12-28', keep = (rows, c, o) => { const h = R.holds(rows, c, { today, ...o }); return rows.slice(1).filter((_, i) => h.keep[i]).map(r => r[0]); };
test('dates: the whole column decides which number is the day', () => {
  assert.deepEqual(R.datesOf(['2027-01-05', '٢٠٢٧/٢/٣', '15 يناير 2027', '3-Mar-2027', '2027-01-05 00:00', '', 'قريبًا', '31/2/2027']).iso, ['2027-01-05', '2027-02-03', '2027-01-15', '2027-03-03', '2027-01-05', '', '', '']);
  assert.deepEqual(R.datesOf(['3/4/2027', '25/4/2027']), { order: 'dmy', sure: true, iso: ['2027-04-03', '2027-04-25'] }); assert.deepEqual(R.datesOf(['3/4/27', '4/25/27']), { order: 'mdy', sure: true, iso: ['2027-03-04', '2027-04-25'] });
  assert.equal(R.datesOf(['3/4/2027', '5/6/2027']).sure, false); assert.deepEqual(R.datesOf(['25/4/2027', '4/25/2027']).iso, ['', ''], 'a column that says both is not guessed');
});
test('who still has to pay, and who cannot be read is told', () => {
  const rows = [['الشقة', 'المتبقي'], ['1', '0'], ['2', '15'], ['3', '٢٥'], ['4', 'لاحقًا'], ['5', ''], ['6', '-5']]; const [q] = R.quick(rows, 0); assert.equal(q.name, 'بقي عليهم مبلغ'); assert.deepEqual(keep(rows, q), ['2', '3']); assert.deepEqual(R.holds(rows, q).unsure, [3, 4]);
});
test('whose membership ends this week', () => {
  const rows = [['العضو', 'تاريخ الانتهاء'], ['a', '2026-12-28'], ['b', '2027-01-04'], ['c', '2027-01-05'], ['d', '2026-12-27'], ['e', 'x']], q = R.quick(rows, 0); assert.deepEqual(q.map(x => x.op), ['soon', 'past']); assert.deepEqual(keep(rows, q[0]), ['a', 'b']); assert.deepEqual(keep(rows, q[1]), ['d']);
});
test('every kind of condition', () => {
  const rows = [['n', 'g', 'm'], ['a', 'x', '50'], ['b', 'y z', '90'], ['c', '', '89.5']]; for (const [c, want] of [[{ h: 'm', op: '>=', v: '90' }, 'b'], [{ h: 'm', op: '<', v: '90' }, 'ac'], [{ h: 'm', op: '=', v: '50.0' }, 'a'], [{ h: 'g', op: '=', v: 'x' }, 'a'], [{ h: 'g', op: 'has', v: 'z' }, 'b'], [{ h: 'g', op: 'empty' }, 'c'], [{ h: 'm', op: '>', v: '' }, ''], [{ h: 'm', op: '>', v: 'abc' }, ''], [{ h: 'g', op: 'has', v: '' }, ''], [{ h: 'gone', op: '>', v: '1' }, '']]) assert.equal(keep(rows, c).join(''), want, JSON.stringify(c));
});
test('the older table: two people with one name never see each other', () => {
  const now = [['الاسم', 'د'], ['سالم', '70'], ['سالم', '80'], ['مريم', '90'], ['نور', '60']], old = [['د', 'الاسم'], ['80', 'سالم'], ['85', 'مريم'], ['40', 'خالد']], p = R.previous(now, old, 0); assert.deepEqual(p.rows, [undefined, undefined, ['85', 'مريم'], null]); assert.deepEqual(p.twice, ['سالم']); assert.deepEqual(p.gone, ['خالد']);
  assert.equal(R.previous([['الاسم', 'د'], ['علي', '1']], [['الاسم', 'د'], ['علي', '2'], ['علي', '3']], 0).rows[0], undefined, 'twice in the older one is enough');
});
test('only who changed: a new column, a hidden one, or 5 and 5.0 is no change', () => {
  const now = [['n', 'a', 'b', 'new'], ['x', '5', 'صباح', '1'], ['y', '5.0', 'مساء', '1'], ['z', '5', 'صباح', '1'], ['w', '5', 'صباح', '1']], old = [['n', 'a', 'b'], ['x', '5', 'صباح'], ['y', '5', 'صباح'], ['z', '5.0', 'صباح']], past = R.previous(now, old, 0); assert.deepEqual(keep(now, { op: 'changed' }, { past }), ['y', 'w']); assert.deepEqual(keep(now, { op: 'changed' }, { past, skip: h => h === 'b' }), ['w']);
});
