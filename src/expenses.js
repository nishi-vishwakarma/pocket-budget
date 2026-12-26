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
  const data = input && typeof input === 'object' ? input : {};
  const rawTitle = data.title;
  const rawAmount = data.amount;
  const rawCategory = data.category;
  const rawDate = data.date;

  const title = String(rawTitle ?? '').trim();
  const amountText = String(rawAmount ?? '').trim();
  const amount = Number(amountText);
  const category = String(rawCategory ?? '');
  const date = String(rawDate ?? '');

  if (!title) throw new ValidationError('Give the expense a name');
  if (title.length > 80) throw new ValidationError('Keep the name under 80 characters');
  if (rawAmount === undefined || rawAmount === null || amountText === '') {
    throw new ValidationError('Enter an amount');
  }
  if (typeof rawAmount !== 'number' && typeof rawAmount !== 'string') {
    throw new ValidationError('The amount must be a number, like 12.50');
  }
  if (!Number.isFinite(amount)) throw new ValidationError('The amount must be a number more than 0, like 12.50');
  if (amount <= 0) throw new ValidationError('The amount must be more than 0');
  if (amount > 1_000_000) throw new ValidationError('The amount is too large');
  if (!CATEGORIES.includes(category)) throw new ValidationError(`Pick a category: ${CATEGORIES.join(', ')}`);
  if (!date) throw new ValidationError('Pick a date');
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
