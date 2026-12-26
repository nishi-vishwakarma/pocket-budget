// The Expenses page: add an expense, filter by month and category, remove one.
(function () {
  const form = document.getElementById('expense-form');
  const message = document.getElementById('form-message');
  const rows = document.getElementById('expense-rows');
  const empty = document.getElementById('empty');
  const total = document.getElementById('total');
  const monthFilter = document.getElementById('month-filter');
  const categoryFilter = document.getElementById('category-filter');
  const categorySelect = document.getElementById('category-select');

  function show(text, kind) {
    message.textContent = text;
    message.className = `message ${kind}`;
  }

  async function loadCategories() {
    const categories = await api('categories');
    for (const name of categories) {
      categorySelect.append(new Option(name, name));
      categoryFilter.append(new Option(name, name));
    }
  }

  async function loadExpenses() {
    const query = new URLSearchParams({ month: monthFilter.value, category: categoryFilter.value });
    const expenses = await api(`expenses?${query}`);
    rows.innerHTML = '';
    for (const e of expenses) {
      const row = document.createElement('tr');
      row.innerHTML = `<td>${fmt.day(e.date)}</td><td></td><td><span class="pill">${e.category}</span></td>`
        + `<td class="num">${fmt.money(e.amount)}</td><td class="num"></td>`;
      row.children[1].textContent = e.title; // the name is typed by the user: never insert it as HTML

      const remove = document.createElement('button');
      remove.className = 'remove';
      remove.title = 'Remove';
      remove.textContent = '×';
      remove.addEventListener('click', async () => {
        await api(`expenses/${e.id}`, { method: 'DELETE' });
        loadExpenses();
      });
      row.children[4].append(remove);
      rows.append(row);
    }
    empty.hidden = expenses.length > 0;
    total.textContent = fmt.money(expenses.reduce((sum, e) => sum + e.amount, 0));
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    message.textContent = '';
    message.className = 'message';
    const data = Object.fromEntries(new FormData(form));
    try {
      const added = await api('expenses', { method: 'POST', body: data });
      show(`Added "${added.title}"`, 'ok');
      form.reset();
      form.date.value = fmt.today();
      loadExpenses();
    } catch (err) {
      show(err.message || 'Could not add the expense', 'error');
    }
  });

  monthFilter.addEventListener('change', loadExpenses);
  categoryFilter.addEventListener('change', loadExpenses);

  monthFilter.value = fmt.thisMonth();
  form.date.value = fmt.today();
  loadCategories().then(loadExpenses).catch((err) => show(err.message, 'error'));
})();
