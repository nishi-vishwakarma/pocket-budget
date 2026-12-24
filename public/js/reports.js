// The Reports page: totals, spending per category against its budget, and the last months.
(function () {
  const monthInput = document.getElementById('month');

  function categoryBar(row) {
    const wrap = document.createElement('div');
    wrap.className = 'bar-row';
    const label = row.budget === null
      ? `${fmt.money(row.spent)} (no budget)`
      : `${fmt.money(row.spent)} of ${fmt.money(row.budget)} (${row.percent}%)`;
    wrap.innerHTML = `<div class="bar-label"><span>${row.category}</span><span>${label}</span></div>`
      + '<div class="bar-track"><div class="bar-fill"></div></div>';
    const fill = wrap.querySelector('.bar-fill');
    fill.style.width = `${Math.min(row.percent ?? 100, 100)}%`;
    if (row.status !== 'no budget') fill.classList.add(row.status);
    return wrap;
  }

  function monthColumns(months) {
    const box = document.getElementById('month-bars');
    box.innerHTML = '';
    const highest = Math.max(...months.map((m) => m.total), 1);
    for (const m of months) {
      const col = document.createElement('div');
      col.className = 'column';
      col.innerHTML = `<span class="value">${fmt.money(m.total)}</span><div class="fill"></div><span class="name">${fmt.month(m.month)}</span>`;
      col.querySelector('.fill').style.height = `${(m.total / highest) * 70}%`;
      box.append(col);
    }
  }

  async function load() {
    const s = await api(`summary?month=${monthInput.value}`);
    document.getElementById('spent').textContent = fmt.money(s.spent);
    document.getElementById('budgeted').textContent = fmt.money(s.budgeted);
    document.getElementById('left').textContent = fmt.money(s.left);

    const warning = document.getElementById('warning');
    warning.hidden = s.overBudget.length === 0;
    warning.textContent = `Over budget: ${s.overBudget.join(', ')}`;

    const bars = document.getElementById('category-bars');
    bars.innerHTML = '';
    s.categories.forEach((row) => bars.append(categoryBar(row)));
    document.getElementById('no-data').hidden = s.spent > 0;

    monthColumns(s.months);
  }

  monthInput.value = fmt.thisMonth();
  monthInput.addEventListener('change', load);
  load().catch((err) => {
    document.getElementById('warning').hidden = false;
    document.getElementById('warning').textContent = err.message;
  });
})();
