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
  let categories = [];

  function show(text, kind) {
    message.textContent = text;
    message.className = `message ${kind}`;
  }

  async function loadCategories() {
    categories = await api('categories');
    for (const name of categories) {
      categorySelect.append(new Option(name, name));
      categoryFilter.append(new Option(name, name));
    }
  }

  function startEdit(row, e) {
    row.classList.add('row-edit');
    row.innerHTML = '';

    const dateCell = document.createElement('td');
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = e.date;
    dateCell.append(dateInput);

    const titleCell = document.createElement('td');
    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.value = e.title;
    titleCell.append(titleInput);

    const categoryCell = document.createElement('td');
    const categoryInput = document.createElement('select');
    for (const name of categories) {
      categoryInput.append(new Option(name, name));
    }
    categoryInput.value = e.category;
    categoryCell.append(categoryInput);

    const amountCell = document.createElement('td');
    amountCell.className = 'num';
    const amountInput = document.createElement('input');
    amountInput.type = 'number';
    amountInput.step = '0.01';
    amountInput.min = '0';
    amountInput.value = e.amount;
    amountCell.append(amountInput);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'row-actions';

    const save = document.createElement('button');
    save.className = 'edit';
    save.type = 'button';
    save.textContent = 'Save';
    save.addEventListener('click', async () => {
      try {
        const updated = await api(`expenses/${e.id}`, {
          method: 'PUT',
          body: {
            title: titleInput.value,
            amount: amountInput.value,
            category: categoryInput.value,
            date: dateInput.value,
          },
        });
        show(`Updated "${updated.title}"`, 'ok');
        loadExpenses();
      } catch (err) {
        show(err.message, 'error');
      }
    });

    const cancel = document.createElement('button');
    cancel.className = 'remove';
    cancel.type = 'button';
    cancel.textContent = 'Cancel';
    cancel.addEventListener('click', () => loadExpenses());

    actionsCell.append(save, cancel);
    row.append(dateCell, titleCell, categoryCell, amountCell, actionsCell);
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

      const actions = row.children[4];
      actions.classList.add('row-actions');

      const edit = document.createElement('button');
      edit.className = 'edit';
      edit.title = 'Edit';
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => startEdit(row, e));
      actions.append(edit);

      const remove = document.createElement('button');
      remove.className = 'remove';
      remove.title = 'Remove';
      remove.textContent = '×';
      remove.addEventListener('click', async () => {
        await api(`expenses/${e.id}`, { method: 'DELETE' });
        loadExpenses();
      });
      actions.append(remove);
      rows.append(row);
    }
    empty.hidden = expenses.length > 0;
    total.textContent = fmt.money(expenses.reduce((sum, e) => sum + e.amount, 0));
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    try {
      const added = await api('expenses', { method: 'POST', body: data });
      show(`Added "${added.title}"`, 'ok');
      form.reset();
      form.date.value = fmt.today();
      loadExpenses();
    } catch (err) {
      show(err.message, 'error');
    }
  });

  monthFilter.addEventListener('change', loadExpenses);
  categoryFilter.addEventListener('change', loadExpenses);

  monthFilter.value = fmt.thisMonth();
  form.date.value = fmt.today();
  loadCategories().then(loadExpenses).catch((err) => show(err.message, 'error'));
})();
