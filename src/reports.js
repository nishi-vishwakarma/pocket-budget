// Totals for the Reports page: by category (with budgets) and by month.
const { CATEGORIES } = require('./expenses');

const round = (n) => Math.round(n * 100) / 100;

// One row per category that has spending or a budget in the given month.
function categoryReport(expenses, budgets, month) {
  const spent = {};
  for (const e of expenses) {
    if (month && !e.date.startsWith(month)) continue;
    spent[e.category] = (spent[e.category] || 0) + e.amount;
  }
  return CATEGORIES
    .filter((c) => spent[c] || budgets[c])
    .map((category) => {
      const total = round(spent[category] || 0);
      const budget = budgets[category] || null;
      const percent = budget ? Math.round((total / budget) * 100) : null;
      const status = budget === null ? 'no budget' : total > budget ? 'over' : percent >= 80 ? 'close' : 'ok';
      return { category, spent: total, budget, percent, status, left: budget === null ? null : round(budget - total) };
    })
    .sort((a, b) => b.spent - a.spent);
}

// Totals for the last `count` months that have spending, oldest first.
function monthlyTotals(expenses, count = 6) {
  const totals = {};
  for (const e of expenses) {
    const month = e.date.slice(0, 7);
    totals[month] = (totals[month] || 0) + e.amount;
  }
  return Object.keys(totals)
    .sort()
    .slice(-count)
    .map((month) => ({ month, total: round(totals[month]) }));
}

function summary(expenses, budgets, month) {
  const rows = categoryReport(expenses, budgets, month);
  const spent = round(rows.reduce((sum, r) => sum + r.spent, 0));
  const budgeted = round(Object.values(budgets).reduce((sum, b) => sum + b, 0));
  return {
    month,
    spent,
    budgeted,
    left: round(budgeted - spent),
    overBudget: rows.filter((r) => r.status === 'over').map((r) => r.category),
    categories: rows,
    months: monthlyTotals(expenses),
  };
}

module.exports = { categoryReport, monthlyTotals, summary };
