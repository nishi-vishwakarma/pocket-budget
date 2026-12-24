// The web app: the JSON API for expenses, budgets and reports, plus the pages in public/.
const path = require('path');
const { createRouter } = require('./router');
const { serveStatic } = require('./static');
const { CATEGORIES, ValidationError, filterExpenses } = require('./expenses');
const { summary } = require('./reports');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_BODY = 10_000;

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > MAX_BODY) reject(new ValidationError('The request is too large'));
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new ValidationError('The request is not valid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function createApp(store) {
  const api = createRouter();

  api.get('/api/categories', () => [200, CATEGORIES]);

  api.get('/api/expenses', (req, params, query) => [200, filterExpenses(store.listExpenses(), {
    month: query.get('month') || '',
    category: query.get('category') || '',
  })]);

  api.post('/api/expenses', async (req) => [201, store.addExpense(await readJson(req))]);

  api.put('/api/expenses/:id', async (req, { id }) => {
    const updated = store.updateExpense(Number(id), await readJson(req));
    return updated ? [200, updated] : [404, { error: 'No such expense' }];
  });

  api.delete('/api/expenses/:id', (req, { id }) => (store.deleteExpense(Number(id))
    ? [200, { ok: true }]
    : [404, { error: 'No such expense' }]));

  api.get('/api/budgets', () => [200, store.getBudgets()]);

  api.put('/api/budgets/:category', async (req, { category }) => {
    const body = await readJson(req);
    return [200, store.setBudget(category, body.amount)];
  });

  api.get('/api/summary', (req, params, query) => {
    const month = query.get('month') || currentMonth();
    return [200, summary(store.listExpenses(), store.getBudgets(), month)];
  });

  return async function handle(req, res) {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/api/')) {
      serveStatic(PUBLIC_DIR, url.pathname, res);
      return;
    }
    const found = api.match(req.method, url.pathname);
    if (!found) return sendJson(res, 404, { error: 'Not found' });
    if (found.allowed) return sendJson(res, 405, { error: 'Not allowed' });
    try {
      const [status, body] = await found.handler(req, found.params, url.searchParams);
      sendJson(res, status, body);
    } catch (err) {
      if (err instanceof ValidationError) sendJson(res, 400, { error: err.message });
      else {
        console.error(err);
        sendJson(res, 500, { error: 'Something went wrong' });
      }
    }
  };
}

module.exports = { createApp };
