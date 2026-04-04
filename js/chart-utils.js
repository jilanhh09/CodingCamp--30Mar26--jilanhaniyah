/**
 * Aggregates an array of transactions into per-category totals and percentages.
 * @param {Array<{category: string, amount: number}>} transactions
 * @returns {Array<{category: string, total: number, percentage: number}>}
 */
export function aggregateByCategory(transactions) {
  const totals = {};
  for (const t of transactions) {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  }
  const grandTotal = Object.values(totals).reduce((s, v) => s + v, 0);
  return Object.keys(totals).map(category => ({
    category,
    total: totals[category],
    percentage: grandTotal > 0 ? (totals[category] / grandTotal) * 100 : 0
  }));
}
