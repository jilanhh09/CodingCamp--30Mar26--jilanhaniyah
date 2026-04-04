# Implementation Plan: Expense & Budget Visualizer

## Overview

Implement a single-page, client-side expense tracker using HTML, CSS, and Vanilla JavaScript. The app is built incrementally: scaffold the file structure first, then layer in state/storage, form/list/balance, chart, categories, monthly summary, sorting, and finally responsive styles.

## Tasks

- [x] 1. Scaffold project structure and base HTML
  - Create `index.html` with all required sections: `<header>` for balance, and `<section>` elements for form, chart, list, summary, and category management
  - Create `css/styles.css` with a minimal reset and layout skeleton
  - Create `js/app.js` with section comment blocks: State, Storage, Validators, Mutations, Renderers, Chart, Event Wiring
  - Load Chart.js from CDN in `index.html`
  - _Requirements: 1.1, 2.1, 3.1, 9.1_

- [x] 2. Implement state, storage, and data persistence
  - [x] 2.1 Define in-memory state object with `transactions`, `categories` (defaulting to `["Food", "Transport", "Fun"]`), and `sort` (`{ field: null, dir: "asc" }`)
    - _Requirements: 5.1, 8.1_
  - [x] 2.2 Implement `loadFromStorage()` — reads `ebv_transactions` and `ebv_categories` from localStorage, parses JSON, falls back to defaults on missing key or parse error, and shows a non-blocking warning on error
    - _Requirements: 8.1, 8.3_
  - [x] 2.3 Implement `saveTransactions()` and `saveCategories()` — serialize and write state to localStorage before any UI update
    - _Requirements: 8.2_
  - [x] 2.4 Write property test for storage round-trip consistency
    - **Property 1: Any transaction array serialized and deserialized from localStorage equals the original array**
    - **Validates: Requirements 8.1, 8.2**

- [x] 3. Implement transaction form and validation
  - [x] 3.1 Build the Add Transaction form in `index.html` with item name input, numeric amount input, and category `<select>`; wire submit handler in Event Wiring section
    - _Requirements: 1.1_
  - [x] 3.2 Implement `validateTransaction(name, amount, category)` — returns an error string for each invalid field or `null` when valid
    - _Requirements: 1.2, 1.3_
  - [x] 3.3 Implement `addTransaction(formData)` — calls validator, shows inline errors on failure, appends new `Transaction` object (with `crypto.randomUUID()` id and ISO date) to state, persists, re-renders, and resets form on success
    - _Requirements: 1.2, 1.3, 1.4, 1.5_
  - [x] 3.4 Write unit tests for `validateTransaction`
    - Test empty name, zero/negative amount, missing category, and all-valid input
    - _Requirements: 1.2, 1.3_

- [x] 4. Implement transaction list and balance renderers
  - [x] 4.1 Implement `renderTransactionList()` — iterates `state.transactions` (applying current sort), renders each row with name, amount, category, and a delete button; shows empty-state message when list is empty
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  - [x] 4.2 Implement `deleteTransaction(id)` — removes transaction from state by id, persists, re-renders list and balance
    - _Requirements: 2.3, 3.2_
  - [x] 4.3 Implement `renderBalance()` — sums all `transaction.amount` values and updates the balance display in `<header>`
    - _Requirements: 3.1, 3.2, 3.3_
  - [x] 4.4 Write property test for balance calculation
    - **Property 2: Balance equals the sum of all transaction amounts for any arbitrary set of transactions**
    - **Validates: Requirements 3.3**

- [x] 5. Implement spending pie chart
  - [x] 5.1 Implement `initChart()` — creates a single Chart.js `pie` instance on the `<canvas>` element; called once on `DOMContentLoaded`
    - _Requirements: 4.1_
  - [x] 5.2 Implement `renderChart()` — aggregates spending per category from `state.transactions`, updates `chart.data.labels`, `chart.data.datasets[0].data`, and calls `chart.update()`; shows empty-state placeholder when no transactions exist
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [x] 5.3 Write unit tests for category aggregation logic
    - Test that amounts are correctly summed per category and percentages are accurate
    - _Requirements: 4.1, 4.4_

- [x] 6. Implement custom category management
  - [x] 6.1 Build the category management UI in `index.html` with a text input and add button; wire submit handler
    - _Requirements: 5.1, 5.2_
  - [x] 6.2 Implement `validateCategory(name)` — returns error string if name is empty or already exists in `state.categories` (case-insensitive), otherwise `null`
    - _Requirements: 5.2, 5.3_
  - [x] 6.3 Implement `addCategory(name)` — calls validator, shows error on failure, appends to `state.categories`, persists, and updates the category `<select>` in the form
    - _Requirements: 5.2, 5.3, 5.4, 5.5_
  - [x] 6.4 Write unit tests for `validateCategory`
    - Test empty name, duplicate name (exact and different case), and valid new name
    - _Requirements: 5.2, 5.3_

- [x] 7. Checkpoint — Ensure all tests pass, ask the user if questions arise.

- [x] 8. Implement monthly summary view
  - [x] 8.1 Implement `renderMonthlySummary()` — groups `state.transactions` by calendar month (YYYY-MM), computes total per category per month, renders months in descending chronological order; shows empty-state message when no transactions exist
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  - [x] 8.2 Write property test for monthly grouping
    - **Property 3: Every transaction appears in exactly one month group matching its ISO date month**
    - **Validates: Requirements 6.1, 6.4**

- [x] 9. Implement sort controls
  - [x] 9.1 Add sort control UI (buttons or `<select>`) to the list section in `index.html` for amount ascending, amount descending, and category alphabetical; wire change handler
    - _Requirements: 7.1_
  - [x] 9.2 Implement `setSortOrder(field, dir)` — updates `state.sort`, calls `renderTransactionList()` only; does not mutate or re-persist `state.transactions`
    - _Requirements: 7.1, 7.2, 7.3_
  - [x] 9.3 Write property test for sort immutability
    - **Property 4: Sorting never changes the order of transactions in `state.transactions` or in localStorage**
    - **Validates: Requirements 7.3**

- [x] 10. Implement `renderAll()` and initialization
  - [x] 10.1 Implement `renderAll()` — calls `renderBalance()`, `renderTransactionList()`, `renderChart()`, `renderMonthlySummary()` in sequence
    - _Requirements: 1.4, 2.3, 3.2, 4.2_
  - [x] 10.2 Wire `DOMContentLoaded` handler — calls `loadFromStorage()`, `initChart()`, populates category `<select>` from `state.categories`, then calls `renderAll()`
    - _Requirements: 5.5, 8.1_

- [x] 11. Implement responsive layout
  - [x] 11.1 Add CSS media query for viewports below 768px — stack all `<section>` elements vertically, ensure no horizontal overflow
    - _Requirements: 9.1, 9.2_
  - [x] 11.2 Set minimum tap target size of 44×44 CSS pixels on all buttons and interactive controls; use legible base font sizes
    - _Requirements: 9.3_

- [x] 12. Final checkpoint — Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Sorting is display-only and must never reorder the persisted array
- The Chart.js instance is created once and updated in place — never recreated
- Property tests validate universal correctness properties; unit tests cover specific examples and edge cases
