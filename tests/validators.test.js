import { describe, it, expect } from "vitest";
import { validateTransaction, validateCategory } from "../js/validators.js";

// Requirements: 1.2, 1.3

describe("validateTransaction", () => {
  it("returns name error for empty name", () => {
    const result = validateTransaction("", "10", "Food");
    expect(result.name).toBe("Item name is required.");
    expect(result.amount).toBeNull();
    expect(result.category).toBeNull();
  });

  it("returns name error for whitespace-only name", () => {
    const result = validateTransaction("   ", "10", "Food");
    expect(result.name).toBe("Item name is required.");
    expect(result.amount).toBeNull();
    expect(result.category).toBeNull();
  });

  it("returns amount error for zero amount", () => {
    const result = validateTransaction("Coffee", "0", "Food");
    expect(result.name).toBeNull();
    expect(result.amount).toBe("Amount must be a positive number.");
    expect(result.category).toBeNull();
  });

  it("returns amount error for negative amount", () => {
    const result = validateTransaction("Coffee", "-5", "Food");
    expect(result.name).toBeNull();
    expect(result.amount).toBe("Amount must be a positive number.");
    expect(result.category).toBeNull();
  });

  it("returns amount error for empty string amount", () => {
    const result = validateTransaction("Coffee", "", "Food");
    expect(result.name).toBeNull();
    expect(result.amount).toBe("Amount must be a positive number.");
    expect(result.category).toBeNull();
  });

  it("returns category error for empty category", () => {
    const result = validateTransaction("Coffee", "10", "");
    expect(result.name).toBeNull();
    expect(result.amount).toBeNull();
    expect(result.category).toBe("Please select a category.");
  });

  it("returns all nulls for valid inputs", () => {
    const result = validateTransaction("Coffee", "4.50", "Food");
    expect(result.name).toBeNull();
    expect(result.amount).toBeNull();
    expect(result.category).toBeNull();
  });
});

// Requirements: 5.2, 5.3

describe("validateCategory", () => {
  const defaultCategories = ["Food", "Transport", "Fun"];

  it("returns error for empty name", () => {
    expect(validateCategory("", defaultCategories)).toBe("Category name is required.");
  });

  it("returns error for whitespace-only name", () => {
    expect(validateCategory("   ", defaultCategories)).toBe("Category name is required.");
  });

  it("returns error for exact duplicate name", () => {
    expect(validateCategory("Food", defaultCategories)).toBe("Category already exists.");
  });

  it("returns error for duplicate name in different case (lowercase)", () => {
    expect(validateCategory("food", defaultCategories)).toBe("Category already exists.");
  });

  it("returns error for duplicate name in different case (uppercase)", () => {
    expect(validateCategory("FOOD", defaultCategories)).toBe("Category already exists.");
  });

  it("returns null for a valid new category name", () => {
    expect(validateCategory("Entertainment", defaultCategories)).toBeNull();
  });
});
