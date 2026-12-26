// Keeps expenses and budgets in memory and saves them to a JSON file, so they survive a restart
// of the app (but not a fresh copy of the project). If the file can't be written, it keeps working in memory.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { cleanExpense, ValidationError, CATEGORIES } = require('./expenses');

function sampleData() {
  const month = new Date().toISOString().slice(0, 7);
  return {
    nextId: 6,
    expenses: [
      { id: 1, title: 'Groceries', amount: 54.2, category: 'Food', date: `${month}-02` },
      { id: 2, title: 'Bus pass', amount: 30, category: 'Transport', date: `${month}-03` },
      { id: 3, title: 'Cinema', amount: 18.5, category: 'Fun', date: `${month}-05` },
      { id: 4, title: 'Electricity bill', amount: 72.9, category: 'Home', date: `${month}-07` },
      { id: 5, title: 'Lunch with friends', amount: 26.4, category: 'Food', date: `${month}-08` },
    ],
    budgets: { Food: 200, Transport: 60, Home: 150, Fun: 50 },
  };
}

function createStore({ file = null, seed = true } = {}) {
  let data = seed ? sampleData() : { nextId: 1, expenses: [], budgets: {} };
  let canSave = Boolean(file);

  if (file) {
    try {
      const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Array.isArray(saved.expenses) && saved.budgets && Number.isInteger(saved.nextId)) data = saved;
    } catch {
      // No saved file yet (or it is damaged): start from the sample data.
    }
  }

  function save() {
    if (!canSave) return;
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const temp = `${file}.tmp`;
      fs.writeFileSync(temp, JSON.stringify(data, null, 2));
      fs.renameSync(temp, file);
    } catch (err) {
      canSave = false;
      console.warn(`Could not save to ${file} (${err.code || err.message}); keeping data in memory only.`);
    }
  }

  return {
    listExpenses() {
      return data.expenses.map((e) => ({ ...e }));
    },
    addExpense(input) {
      const expense = { id: data.nextId++, ...cleanExpense(input) };
      data.expenses.push(expense);
      save();
      return { ...expense };
    },
    updateExpense(id, input) {
      const index = data.expenses.findIndex((e) => e.id === id);
      if (index === -1) return null;
      data.expenses[index] = { id, ...cleanExpense({ ...data.expenses[index], ...input }) };
      save();
      return { ...data.expenses[index] };
    },
    deleteExpense(id) {
      const before = data.expenses.length;
      data.expenses = data.expenses.filter((e) => e.id !== id);
      if (data.expenses.length === before) return false;
      save();
      return true;
    },
    getBudgets() {
      return { ...data.budgets };
    },
    setBudget(category, amount) {
      if (!CATEGORIES.includes(category)) throw new ValidationError('Unknown category');
      if (amount === undefined || amount === null || String(amount).trim() === '') {
        throw new ValidationError('Enter a budget amount');
      }
      if (typeof amount !== 'number' && typeof amount !== 'string') {
        throw new ValidationError('The budget must be a number, like 200');
      }
      const value = Number(amount);
      if (!Number.isFinite(value)) throw new ValidationError('The budget must be a number, like 200');
      if (value < 0) throw new ValidationError('The budget must be 0 or more');
      if (value > 1_000_000) throw new ValidationError('The budget is too large');
      if (value === 0) delete data.budgets[category];
      else data.budgets[category] = Math.round(value * 100) / 100;
      save();
      return { ...data.budgets };
    },
  };
}

function defaultFile() {
  return process.env.DATA_FILE || path.join(os.tmpdir(), 'pocket-budget', 'data.json');
}

module.exports = { createStore, defaultFile, sampleData };
