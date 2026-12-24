// Rules for an expense: what counts as valid, and how lists are filtered and sorted.

const CATEGORIES = ['Food', 'Transport', 'Home', 'Fun', 'Health', 'Other'];

class ValidationError extends Error {}

function isValidDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

// Checks the fields sent by the page and returns a clean expense (without an id).
function cleanExpense(input) {
  const title = String(input.title ?? '').trim();
  const amount = Number(input.amount);
  const category = String(input.category ?? '');
  const date = String(input.date ?? '');

  if (!title) throw new ValidationError('Give the expense a name');
  if (title.length > 80) throw new ValidationError('Keep the name under 80 characters');
  if (!Number.isFinite(amount) || amount <= 0) throw new ValidationError('The amount must be more than 0');
  if (amount > 1_000_000) throw new ValidationError('The amount is too large');
  if (!CATEGORIES.includes(category)) throw new ValidationError(`Pick a category: ${CATEGORIES.join(', ')}`);
  if (!isValidDate(date)) throw new ValidationError('Pick a valid date');

  return { title, amount: Math.round(amount * 100) / 100, category, date };
}

// month: "2026-12" keeps only that month; category: one category or empty for all. Newest first.
function filterExpenses(expenses, { month = '', category = '' } = {}) {
  return expenses
    .filter((e) => !month || e.date.startsWith(month))
    .filter((e) => !category || e.category === category)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

module.exports = { CATEGORIES, ValidationError, cleanExpense, filterExpenses, isValidDate };
