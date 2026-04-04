import { describe, it, expect } from "vitest";
import { aggregateByCategory } from "../js/chart-utils.js";

// Requirements: 4.1, 4.4

describe("aggregateByCategory", () => {
  it("sums amounts correctly for a single category", () => {
    const transactions = [
      { category: "Food", amount: 10 },
      { category: "Food", amount: 5.5 }
    ];
    const result = aggregateByCategory(transactions);
    expect(result).toHaveLength(1);
    expect(result[0].category).toBe("Food");
    expect(result[0].total).toBeCloseTo(15.5);
  });

  it("sums amounts correctly across multiple categories", () => {
    const transactions = [
      { category: "Food", amount: 20 },
      { category: "Transport", amount: 30 },
      { category: "Food", amount: 10 }
    ];
    const result = aggregateByCategory(transactions);
    const food = result.find(r => r.category === "Food");
    const transport = result.find(r => r.category === "Transport");
    expect(food.total).toBeCloseTo(30);
    expect(transport.total).toBeCloseTo(30);
  });

  it("calculates percentages accurately for equal categories", () => {
    const transactions = [
      { category: "Food", amount: 50 },
      { category: "Transport", amount: 50 }
    ];
    const result = aggregateByCategory(transactions);
    const food = result.find(r => r.category === "Food");
    const transport = result.find(r => r.category === "Transport");
    expect(food.percentage).toBeCloseTo(50);
    expect(transport.percentage).toBeCloseTo(50);
  });

  it("calculates percentages accurately for unequal categories", () => {
    const transactions = [
      { category: "Food", amount: 75 },
      { category: "Fun", amount: 25 }
    ];
    const result = aggregateByCategory(transactions);
    const food = result.find(r => r.category === "Food");
    const fun = result.find(r => r.category === "Fun");
    expect(food.percentage).toBeCloseTo(75);
    expect(fun.percentage).toBeCloseTo(25);
  });

  it("percentages sum to 100 across all categories", () => {
    const transactions = [
      { category: "Food", amount: 40 },
      { category: "Transport", amount: 35 },
      { category: "Fun", amount: 25 }
    ];
    const result = aggregateByCategory(transactions);
    const total = result.reduce((sum, r) => sum + r.percentage, 0);
    expect(total).toBeCloseTo(100);
  });

  it("returns a single entry with 100% for one category", () => {
    const transactions = [
      { category: "Food", amount: 100 },
      { category: "Food", amount: 50 }
    ];
    const result = aggregateByCategory(transactions);
    expect(result).toHaveLength(1);
    expect(result[0].percentage).toBeCloseTo(100);
  });

  it("returns an empty array for no transactions", () => {
    expect(aggregateByCategory([])).toEqual([]);
  });
});
