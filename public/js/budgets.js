// The Budgets page: one amount per category, saved together.
(function () {
  const fields = document.getElementById('budget-fields');
  const form = document.getElementById('budget-form');
  const message = document.getElementById('budget-message');

  function show(text, kind) {
    message.textContent = text;
    message.className = `message ${kind}`;
  }

  async function load() {
    const [categories, budgets] = await Promise.all([api('categories'), api('budgets')]);
    fields.innerHTML = '';
    for (const name of categories) {
      const label = document.createElement('label');
      label.textContent = name;
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.step = '1';
      input.name = name;
      input.value = budgets[name] ?? 0;
      label.append(input);
      fields.append(label);
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      for (const input of fields.querySelectorAll('input')) {
        await api(`budgets/${encodeURIComponent(input.name)}`, { method: 'PUT', body: { amount: input.value || 0 } });
      }
      show('Budgets saved', 'ok');
    } catch (err) {
      show(err.message, 'error');
    }
  });

  load().catch((err) => show(err.message, 'error'));
})();
