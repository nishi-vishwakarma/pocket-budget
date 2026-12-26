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
    message.textContent = '';
    message.className = 'message';
    const inputs = [...fields.querySelectorAll('input')];

    for (const input of inputs) {
      const raw = input.value.trim();
      if (raw === '') {
        show(`Enter a budget amount for ${input.name}`, 'error');
        input.focus();
        return;
      }
      const value = Number(raw);
      if (!Number.isFinite(value)) {
        show(`The budget for ${input.name} must be a number, like 200`, 'error');
        input.focus();
        return;
      }
      if (value < 0) {
        show(`The budget for ${input.name} must be 0 or more`, 'error');
        input.focus();
        return;
      }
      if (value > 1_000_000) {
        show(`The budget for ${input.name} is too large`, 'error');
        input.focus();
        return;
      }
    }

    try {
      for (const input of inputs) {
        await api(`budgets/${encodeURIComponent(input.name)}`, { method: 'PUT', body: { amount: input.value.trim() } });
      }
      show('Budgets saved', 'ok');
    } catch (err) {
      show(err.message || 'Could not save the budgets', 'error');
    }
  });

  load().catch((err) => show(err.message, 'error'));
})();
