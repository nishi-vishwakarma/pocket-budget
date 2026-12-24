# Pocket Budget

Track what you spend, set a monthly budget per category, and see where the money goes.

- **Expenses**: add an expense, filter by month and category, remove one.
- **Reports**: spent, budgeted and left for a month; a bar per category (green, amber when close, red when over);
  the last months side by side.
- **Budgets**: one monthly amount per category.

Plain Node.js, **no dependencies** to download.

## Run it

```
npm start
```

Then open http://localhost:3000. Set `PORT` to use another port.

Data is saved to a file in the computer's temporary folder (or the path in `DATA_FILE`), so it survives a
restart of the app. The first start shows some sample expenses.

## Test it

```
npm test
```

## How it's built

| File | What it does |
|---|---|
| `src/server.js` | Starts the web server |
| `src/app.js` | The API (expenses, budgets, summary) and serving the pages |
| `src/router.js` | Matches addresses like `/api/expenses/:id` |
| `src/static.js` | Sends the files in `public/` |
| `src/expenses.js` | What a valid expense is; filtering and sorting |
| `src/reports.js` | Totals per category and per month |
| `src/store.js` | Keeps the data and saves it to a file |
| `public/*.html` | The three pages |
| `public/css/style.css` | The look |
| `public/js/*.js` | What each page does |
| `test/*.test.js` | Tests |
