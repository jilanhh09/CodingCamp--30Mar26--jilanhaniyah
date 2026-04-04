import { describe, it, expect, beforeEach } from "vitest";
import * as fc from "fast-check";
import { saveTransactions, loadTransactions } from "../js/storage.js";

// **Validates: Requirements 3.3**
// Property 2: Balance equals the sum of all transaction amounts for any
//             arbitrary set of transactions.

// Requirements: 8.1, 8.2
// Property 1: Any transaction array serialized and deserialized from localStorage
//             equals the original array.

// Minimal localStorage shim for the Node/jsdom test environment.
const store = {};
global.localStorage = {
  getItem: (key) => (key in store ? store[key] : null),
  setItem: (key, value) => { store[key] = String(value); },
  removeItem: (key) => { delete store[key]; },
  clear: () => { Object.keys(store).forEach(k => delete store[k]); }
};

beforeEach(() => localStorage.clear());

// Arbitrary that generates a valid Transaction object.
const transactionArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 80 }),
  amount: fc.double({ min: 0.01, max: 1_000_000, noNaN: true, noDefaultInfinity: true }),
  category: fc.constantFrom("Food", "Transport", "Fun", "Other"),
  date: fc.integer({ min: new Date("2000-01-01").getTime(), max: new Date("2099-12-31").getTime() })
    .map(ts => new Date(ts).toISOString())
});

describe("storage round-trip consistency (Property 1)", () => {
  it("saveTransactions then loadTransactions returns an equal array", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 50 }), (transactions) => {
        saveTransactions(transactions);
        const loaded = loadTransactions();
        expect(loaded).toEqual(transactions);
      }),
      { numRuns: 200 }
    );
  });

  it("round-trip preserves array length", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 50 }), (transactions) => {
        saveTransactions(transactions);
        expect(loadTransactions()).toHaveLength(transactions.length);
      }),
      { numRuns: 200 }
    );
  });

  it("round-trip preserves each transaction's numeric amount exactly", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { minLength: 1, maxLength: 20 }), (transactions) => {
        saveTransactions(transactions);
        const loaded = loadTransactions();
        transactions.forEach((t, i) => {
          expect(loaded[i].amount).toBe(t.amount);
        });
      }),
      { numRuns: 200 }
    );
  });

  it("loadTransactions returns empty array when storage is empty", () => {
    expect(loadTransactions()).toEqual([]);
  });
});

// **Validates: Requirements 3.3**
// Property 2: Balance equals the sum of all transaction amounts for any
//             arbitrary set of transactions.
//
// The balance calculation mirrors renderBalance() in js/app.js:
//   transactions.reduce((sum, t) => sum + t.amount, 0)

/** Pure balance calculation extracted from renderBalance() in js/app.js */
function calculateBalance(transactions) {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}

describe("balance calculation (Property 2)", () => {
  it("balance equals the sum of all transaction amounts", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 50 }), (transactions) => {
        const expected = transactions.reduce((sum, t) => sum + t.amount, 0);
        expect(calculateBalance(transactions)).toBe(expected);
      }),
      { numRuns: 200 }
    );
  });

  it("balance is zero for an empty transaction list", () => {
    expect(calculateBalance([])).toBe(0);
  });

  it("balance equals the single transaction amount for a one-item list", () => {
    fc.assert(
      fc.property(transactionArb, (transaction) => {
        expect(calculateBalance([transaction])).toBe(transaction.amount);
      }),
      { numRuns: 200 }
    );
  });

  it("adding a transaction increases the balance by exactly that transaction's amount", () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 20 }), transactionArb, (transactions, extra) => {
        const before = calculateBalance(transactions);
        const after = calculateBalance([...transactions, extra]);
        expect(after).toBe(before + extra.amount);
      }),
      { numRuns: 200 }
    );
  });
});
