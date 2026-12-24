const test = require('node:test');
const assert = require('node:assert');
const { cleanExpense, filterExpenses, isValidDate } = require('../src/expenses');

test('cleans a valid expense and rounds the amount to cents', () => {
  const e = cleanExpense({ title: '  Pizza ', amount: '12.345', category: 'Food', date: '2026-12-05' });
  assert.deepStrictEqual(e, { title: 'Pizza', amount: 12.35, category: 'Food', date: '2026-12-05' });
});

test('refuses missing names, bad amounts, unknown categories and bad dates', () => {
  const ok = { title: 'Taxi', amount: 10, category: 'Transport', date: '2026-12-05' };
  assert.throws(() => cleanExpense({ ...ok, title: ' ' }), /name/);
  assert.throws(() => cleanExpense({ ...ok, amount: 0 }), /more than 0/);
  assert.throws(() => cleanExpense({ ...ok, amount: 'abc' }), /more than 0/);
  assert.throws(() => cleanExpense({ ...ok, category: 'Cars' }), /category/);
  assert.throws(() => cleanExpense({ ...ok, date: '2026-02-30' }), /date/);
});

test('knows real dates', () => {
  assert.strictEqual(isValidDate('2024-02-29'), true);
  assert.strictEqual(isValidDate('2026-13-01'), false);
  assert.strictEqual(isValidDate('5 Dec'), false);
});

test('filters by month and category, newest first', () => {
  const list = [
    { id: 1, title: 'a', amount: 1, category: 'Food', date: '2026-11-30' },
    { id: 2, title: 'b', amount: 2, category: 'Food', date: '2026-12-01' },
    { id: 3, title: 'c', amount: 3, category: 'Fun', date: '2026-12-09' },
  ];
  assert.deepStrictEqual(filterExpenses(list, { month: '2026-12' }).map((e) => e.id), [3, 2]);
  assert.deepStrictEqual(filterExpenses(list, { category: 'Food' }).map((e) => e.id), [2, 1]);
});
