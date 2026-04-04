import { describe, it, expect } from "vitest";
import * as fc from "fast-check";

// **Validates: Requirements 6.1, 6.4**
// Property 3: Every transaction appears in exactly one month group, and that
//             group's key matches the YYYY-MM prefix of the transaction's ISO date.

/**
 * Pure monthly grouping logic extracted from renderMonthlySummary() in js/app.js.
 * Groups transactions by YYYY-MM key derived from t.date.slice(0, 7).
 *
 * @param {Array<{id: string, name: string, amount: number, category: string, date: string}>} transactions
 * @returns {Object.<string, Array>} map of "YYYY-MM" -> transactions in that month
 */
function groupByMonth(transactions) {
  const byMonth = {};
  for (const t of transactions) {
    const month = t.date.slice(0, 7); // "YYYY-MM"
    if (!byMonth[month]) byMonth[month] = [];
    byMonth[month].push(t);
  }
  return byMonth;
}

// Arbitrary that generates a valid Transaction object with a realistic ISO date.
const transactionArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 80 }),
  amount: fc.double({ min: 0.01, max: 1_000_000, noNaN: true, noDefaultInfinity: true }),
  category: fc.constantFrom("Food", "Transport", "Fun", "Other"),
  date: fc
    .integer({ min: new Date("2000-01-01").getTime(), max: new Date("2099-12-31").getTime() })
    .map(ts => new Date(ts).toISOString())
});

describe("monthly grouping (Property 3)", () => {
  it("every transaction appears in exactly one month group whose key matches its YYYY-MM prefix", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 100 }), (transactions) => {
        const byMonth = groupByMonth(transactions);

        // Collect all transactions across all groups into a flat list.
        const allGrouped = Object.values(byMonth).flat();

        // 1. Total count is preserved — no transaction is lost or duplicated.
        expect(allGrouped).toHaveLength(transactions.length);

        // 2. Each group key matches the YYYY-MM prefix of every transaction in it.
        for (const [monthKey, group] of Object.entries(byMonth)) {
          for (const t of group) {
            expect(t.date.slice(0, 7)).toBe(monthKey);
          }
        }

        // 3. Each original transaction is present in exactly one group.
        for (const t of transactions) {
          const expectedKey = t.date.slice(0, 7);
          const matchingGroups = Object.entries(byMonth).filter(
            ([key, group]) => key === expectedKey && group.includes(t)
          );
          expect(matchingGroups).toHaveLength(1);
        }
      }),
      { numRuns: 200 }
    );
  });

  it("month keys are valid YYYY-MM strings", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { minLength: 1, maxLength: 50 }), (transactions) => {
        const byMonth = groupByMonth(transactions);
        for (const key of Object.keys(byMonth)) {
          expect(key).toMatch(/^\d{4}-\d{2}$/);
        }
      }),
      { numRuns: 200 }
    );
  });

  it("grouping an empty array produces no month groups", () => {
    expect(groupByMonth([])).toEqual({});
  });

  it("a single transaction produces exactly one month group containing that transaction", () => {
    fc.assert(
      fc.property(transactionArb, (t) => {
        const byMonth = groupByMonth([t]);
        const keys = Object.keys(byMonth);
        expect(keys).toHaveLength(1);
        expect(keys[0]).toBe(t.date.slice(0, 7));
        expect(byMonth[keys[0]]).toEqual([t]);
      }),
      { numRuns: 200 }
    );
  });
});
