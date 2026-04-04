/**
 * Storage module — thin wrappers around localStorage for transactions and categories.
 * Exported for testability.
 */

export const KEYS = {
  transactions: "ebv_transactions",
  categories: "ebv_categories"
};

/**
 * Serializes a transaction array and writes it to localStorage.
 * @param {object[]} transactions
 */
export function saveTransactions(transactions) {
  localStorage.setItem(KEYS.transactions, JSON.stringify(transactions));
}

/**
 * Reads and deserializes the transaction array from localStorage.
 * Returns an empty array if the key is missing or the value is unparseable.
 * @returns {object[]}
 */
export function loadTransactions() {
  try {
    const raw = localStorage.getItem(KEYS.transactions);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn("ebv: failed to parse ebv_transactions, falling back to []", e);
    return [];
  }
}

/**
 * Serializes a categories array and writes it to localStorage.
 * @param {string[]} categories
 */
export function saveCategories(categories) {
  localStorage.setItem(KEYS.categories, JSON.stringify(categories));
}

/**
 * Reads and deserializes the categories array from localStorage.
 * Returns the default set if the key is missing or the value is unparseable.
 * @returns {string[]}
 */
export function loadCategories() {
  try {
    const raw = localStorage.getItem(KEYS.categories);
    return raw ? JSON.parse(raw) : ["Food", "Transport", "Fun"];
  } catch (e) {
    console.warn("ebv: failed to parse ebv_categories, falling back to defaults", e);
    return ["Food", "Transport", "Fun"];
  }
}
