const test = require('node:test');
const assert = require('node:assert');
const { categoryReport, monthlyTotals, summary } = require('../src/reports');

const expenses = [
  { id: 1, title: 'Shop', amount: 90, category: 'Food', date: '2026-12-02' },
  { id: 2, title: 'More shop', amount: 25, category: 'Food', date: '2026-12-10' },
  { id: 3, title: 'Bus', amount: 50, category: 'Transport', date: '2026-12-03' },
  { id: 4, title: 'Gift', amount: 20, category: 'Other', date: '2026-12-04' },
  { id: 5, title: 'Old', amount: 40, category: 'Food', date: '2026-11-15' },
];
const budgets = { Food: 100, Transport: 60, Fun: 30 };

test('compares each category with its budget', () => {
  const rows = categoryReport(expenses, budgets, '2026-12');
  const byName = Object.fromEntries(rows.map((r) => [r.category, r]));
  assert.deepStrictEqual(byName.Food, { category: 'Food', spent: 115, budget: 100, percent: 115, status: 'over', left: -15 });
  assert.strictEqual(byName.Transport.status, 'close'); // 50 of 60 = 83%
  assert.strictEqual(byName.Fun.status, 'ok'); // a budget but nothing spent
  assert.strictEqual(byName.Other.status, 'no budget');
  assert.strictEqual(rows[0].category, 'Food'); // biggest spending first
});

test('adds up the months, oldest first', () => {
  assert.deepStrictEqual(monthlyTotals(expenses), [
    { month: '2026-11', total: 40 },
    { month: '2026-12', total: 185 },
  ]);
});

test('summarises a month', () => {
  const s = summary(expenses, budgets, '2026-12');
  assert.strictEqual(s.spent, 185);
  assert.strictEqual(s.budgeted, 190);
  assert.strictEqual(s.left, 5);
  assert.deepStrictEqual(s.overBudget, ['Food']);
});
