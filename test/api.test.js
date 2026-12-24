// Starts the real app on a free port and uses it like the pages do.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { createApp } = require('../src/app');
const { createStore } = require('../src/store');

async function withServer(store, fn) {
  const server = http.createServer(createApp(store));
  await new Promise((resolve) => server.listen(0, resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base);
  } finally {
    server.close();
  }
}

const call = async (base, url, options = {}) => {
  const res = await fetch(base + url, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  return { status: res.status, body: await res.json().catch(() => null) };
};

test('adds, lists, edits and removes expenses', async () => {
  await withServer(createStore({ seed: false }), async (base) => {
    const added = await call(base, '/api/expenses', { method: 'POST',
      body: { title: 'Pizza', amount: 12, category: 'Food', date: '2026-12-05' } });
    assert.strictEqual(added.status, 201);

    const list = await call(base, '/api/expenses?month=2026-12');
    assert.deepStrictEqual(list.body.map((e) => e.title), ['Pizza']);

    const edited = await call(base, `/api/expenses/${added.body.id}`, { method: 'PUT', body: { amount: 15 } });
    assert.strictEqual(edited.body.amount, 15);
    assert.strictEqual(edited.body.title, 'Pizza');

    assert.strictEqual((await call(base, `/api/expenses/${added.body.id}`, { method: 'DELETE' })).status, 200);
    assert.strictEqual((await call(base, `/api/expenses/${added.body.id}`, { method: 'DELETE' })).status, 404);
  });
});

test('explains what is wrong with a bad expense', async () => {
  await withServer(createStore({ seed: false }), async (base) => {
    const res = await call(base, '/api/expenses', { method: 'POST', body: { title: 'x', amount: -1, category: 'Food', date: '2026-12-05' } });
    assert.strictEqual(res.status, 400);
    assert.match(res.body.error, /more than 0/);
  });
});

test('budgets feed the monthly summary', async () => {
  await withServer(createStore({ seed: false }), async (base) => {
    await call(base, '/api/budgets/Fun', { method: 'PUT', body: { amount: 20 } });
    await call(base, '/api/expenses', { method: 'POST', body: { title: 'Concert', amount: 35, category: 'Fun', date: '2026-12-12' } });
    const s = await call(base, '/api/summary?month=2026-12');
    assert.deepStrictEqual(s.body.overBudget, ['Fun']);
    assert.strictEqual(s.body.left, -15);
  });
});

test('serves the pages and nothing outside public/', async () => {
  await withServer(createStore(), async (base) => {
    for (const page of ['/', '/reports.html', '/budgets.html', '/css/style.css', '/js/api.js']) {
      assert.strictEqual((await fetch(base + page)).status, 200, page);
    }
    assert.notStrictEqual((await fetch(`${base}/%2e%2e/package.json`)).status, 200);
    assert.strictEqual((await fetch(`${base}/%E0`)).status, 403);
  });
});

test('keeps data in a file across restarts', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pb-')), 'data.json');
  const first = createStore({ file, seed: false });
  first.addExpense({ title: 'Saved', amount: 5, category: 'Other', date: '2026-12-01' });
  const second = createStore({ file, seed: false });
  assert.deepStrictEqual(second.listExpenses().map((e) => e.title), ['Saved']);
});
