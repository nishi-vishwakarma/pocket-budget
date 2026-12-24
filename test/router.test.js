const test = require('node:test');
const assert = require('node:assert');
const { createRouter } = require('../src/router');

test('matches paths with parameters', () => {
  const r = createRouter();
  const handler = () => {};
  r.put('/api/budgets/:category', handler);
  const found = r.match('PUT', '/api/budgets/Food');
  assert.strictEqual(found.handler, handler);
  assert.deepStrictEqual(found.params, { category: 'Food' });
});

test('says when the path exists but the method does not', () => {
  const r = createRouter();
  r.get('/api/expenses', () => {});
  assert.deepStrictEqual(r.match('PATCH', '/api/expenses'), { allowed: ['GET'] });
  assert.strictEqual(r.match('GET', '/api/nothing'), null);
});
