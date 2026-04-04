/**
 * Validates a transaction's fields.
 * @param {string} name
 * @param {string|number} amount
 * @param {string} category
 * @returns {{ name: string|null, amount: string|null, category: string|null }}
 *   Each field is an error string or null if valid.
 */
export function validateTransaction(name, amount, category) {
  return {
    name: name && name.trim().length > 0 ? null : "Item name is required.",
    amount: amount !== "" && Number(amount) > 0 ? null : "Amount must be a positive number.",
    category: category && category.trim().length > 0 ? null : "Please select a category."
  };
}

/**
 * Validates a new category name.
 * @param {string} name - The proposed category name.
 * @param {string[]} existingCategories - Current list of categories.
 * @returns {string|null} Error message, or null if valid.
 */
export function validateCategory(name, existingCategories) {
  if (!name || name.trim().length === 0) {
    return "Category name is required.";
  }
  const trimmed = name.trim().toLowerCase();
  const duplicate = existingCategories.some(c => c.toLowerCase() === trimmed);
  if (duplicate) {
    return "Category already exists.";
  }
  return null;
}
