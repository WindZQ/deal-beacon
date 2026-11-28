// Filtering and sorting for the deal board. Pure functions over the deal
// list, so the list page and the counts in the filter bar always agree.
// A state is { query, category, store, minOff, sort }.

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => +(d.was - d.price).toFixed(2);

export function matches(d, state) {
  if (state.category !== "All" && d.category !== state.category) return false;
  if (state.store !== "All" && d.store !== state.store) return false;
  if (percentOff(d) < state.minOff) return false;
  const q = state.query.trim().toLowerCase();
  if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
  return true;
}

const SORTERS = {
  discount: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
  savings: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
  price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
  newest: (a, b) => (a.verdict === "new-low" ? 0 : 1) - (b.verdict === "new-low" ? 0 : 1) || percentOff(b) - percentOff(a),
};

export function applyFilters(all, state) {
  const shown = all.filter((d) => matches(d, state));
  return shown.sort(SORTERS[state.sort] ?? SORTERS.discount);
}

export function counts(all) {
  const byCategory = {};
  const byStore = {};
  for (const d of all) {
    byCategory[d.category] = (byCategory[d.category] ?? 0) + 1;
    byStore[d.store] = (byStore[d.store] ?? 0) + 1;
  }
  return { byCategory, byStore };
}

export function bestDeals(all, n) {
  return [...all].sort(SORTERS.discount).slice(0, n);
}
