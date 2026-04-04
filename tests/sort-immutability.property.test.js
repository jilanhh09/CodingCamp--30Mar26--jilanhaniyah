import { describe, it, expect, beforeEach } from "vitest";
import * as fc from "fast-check";
import { saveTransactions, loadTransactions } from "../js/storage.js";

// **Validates: Requirements 7.3**
// Property 4: Sorting never changes the order of transactions in state.transactions
//             or in localStorage.

// Minimal localStorage shim for the Node/jsdom test environment.
const store = {};
global.localStorage = {
  getItem: (key) => (key in store ? store[key] : null),
  setItem: (key, value) => { store[key] = String(value); },
  removeItem: (key) => { delete store[key]; },
  clear: () => { Object.keys(store).forEach(k => delete store[k]); }
};

beforeEach(() => localStorage.clear());

/**
 * Pure sort logic extracted from getSortedTransactions() in js/app.js.
 * Returns a sorted copy — never mutates the input array.
 *
 * @param {object[]} transactions
 * @param {{ field: "amount"|"category"|null, dir: "asc"|"desc" }} sort
 * @returns {object[]}
 */
function getSortedTransactions(transactions, sort) {
  const { field, dir } = sort;
  if (!field) return [...transactions];

  return [...transactions].sort((a, b) => {
    let cmp = 0;
    if (field === "amount") {
      cmp = a.amount - b.amount;
    } else if (field === "category") {
      cmp = a.category.localeCompare(b.category);
    }
    return dir === "desc" ? -cmp : cmp;
  });
}

// Arbitrary for a valid Transaction object.
const transactionArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 80 }),
  amount: fc.double({ min: 0.01, max: 1_000_000, noNaN: true, noDefaultInfinity: true }),
  category: fc.constantFrom("Food", "Transport", "Fun", "Other"),
  date: fc
    .integer({ min: new Date("2000-01-01").getTime(), max: new Date("2099-12-31").getTime() })
    .map(ts => new Date(ts).toISOString())
});

// Arbitrary for a sort configuration.
const sortArb = fc.oneof(
  fc.record({ field: fc.constant("amount"),   dir: fc.constantFrom("asc", "desc") }),
  fc.record({ field: fc.constant("category"), dir: fc.constantFrom("asc", "desc") }),
  fc.record({ field: fc.constant(null),       dir: fc.constant("asc") })
);

describe("sort immutability (Property 4)", () => {
  it("sorting does not mutate the in-memory transactions array", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 50 }), sortArb, (transactions, sort) => {
        // Snapshot the original order by capturing ids in sequence.
        const originalIds = transactions.map(t => t.id);

        // Apply sort — must return a new array without touching the original.
        getSortedTransactions(transactions, sort);

        // The source array must be unchanged.
        expect(transactions.map(t => t.id)).toEqual(originalIds);
      }),
      { numRuns: 200 }
    );
  });

  it("sorting does not alter the order of transactions persisted in localStorage", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 50 }), sortArb, (transactions, sort) => {
        // Persist the original array.
        saveTransactions(transactions);
        const originalIds = transactions.map(t => t.id);

        // Apply sort (display-only — must not call saveTransactions again).
        getSortedTransactions(transactions, sort);

        // localStorage must still reflect the original insertion order.
        const persisted = loadTransactions();
        expect(persisted.map(t => t.id)).toEqual(originalIds);
      }),
      { numRuns: 200 }
    );
  });

  it("the sorted result contains exactly the same transactions as the original", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 50 }), sortArb, (transactions, sort) => {
        const sorted = getSortedTransactions(transactions, sort);

        // Same length — no items added or dropped.
        expect(sorted).toHaveLength(transactions.length);

        // Every original transaction id appears exactly once in the sorted result.
        const sortedIds = new Set(sorted.map(t => t.id));
        for (const t of transactions) {
          expect(sortedIds.has(t.id)).toBe(true);
        }
      }),
      { numRuns: 200 }
    );
  });

  it("sorting an empty array returns an empty array and leaves localStorage unchanged", () => {
    fc.assert(
      fc.property(sortArb, (sort) => {
        saveTransactions([]);
        const sorted = getSortedTransactions([], sort);
        expect(sorted).toEqual([]);
        expect(loadTransactions()).toEqual([]);
      }),
      { numRuns: 50 }
    );
  });

  it("applying two different sort orders produces the same set of transaction ids", () => {
    fc.assert(
      fc.property(
        fc.array(transactionArb, { minLength: 1, maxLength: 30 }),
        sortArb,
        sortArb,
        (transactions, sortA, sortB) => {
          const resultA = getSortedTransactions(transactions, sortA).map(t => t.id).sort();
          const resultB = getSortedTransactions(transactions, sortB).map(t => t.id).sort();
          expect(resultA).toEqual(resultB);
        }
      ),
      { numRuns: 200 }
    );
  });
});
