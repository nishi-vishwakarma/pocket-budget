// Small helpers shared by every page.
window.fmt = {
  money(value) {
    return Number(value || 0).toFixed(2);
  },
  // "2026-12" -> "Dec 2026"
  month(value) {
    const [year, month] = value.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(undefined, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  },
  // "2026-12-05" -> "5 Dec"
  day(value) {
    return new Date(`${value}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  },
  thisMonth() {
    return new Date().toISOString().slice(0, 7);
  },
  today() {
    return new Date().toISOString().slice(0, 10);
  },
};
