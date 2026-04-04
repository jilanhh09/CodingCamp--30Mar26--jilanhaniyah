# Requirements Document

## Introduction

A mobile-friendly, client-side web app that helps users track daily spending. Users can add and delete transactions, view a running total balance, visualize spending by category via a pie chart, manage custom categories, view a monthly summary, and sort their transaction history. All data is persisted in the browser's Local Storage — no backend or server required. The app is built with HTML, CSS, and Vanilla JavaScript and must work as a standalone web page or browser extension in all modern browsers.

## Glossary

- **App**: The Expense & Budget Visualizer web application.
- **Transaction**: A single spending record consisting of an item name, a monetary amount, and a category.
- **Category**: A label grouping transactions (e.g., Food, Transport, Fun) including any user-defined custom categories.
- **Balance**: The running total of all transaction amounts currently stored.
- **Chart**: The pie chart displaying spending distribution across categories.
- **Transaction_List**: The scrollable UI component that displays all stored transactions.
- **Form**: The input form used to create a new transaction.
- **Storage**: The browser's Local Storage API used to persist all data client-side.
- **Monthly_Summary**: A view aggregating transaction totals grouped by month and category.
- **Validator**: The client-side logic that checks form inputs before a transaction is saved.

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill in a form with an item name, amount, and category and submit it, so that the transaction is recorded and reflected in my spending history.

#### Acceptance Criteria

1. THE Form SHALL include an item name field, a numeric amount field, and a category selector.
2. WHEN the user submits the Form, THE Validator SHALL verify that the item name field is non-empty, the amount field contains a positive numeric value, and a category is selected.
3. IF the Validator detects any missing or invalid field, THEN THE Form SHALL display an inline error message identifying the invalid field and SHALL NOT save the transaction.
4. WHEN all fields pass validation, THE App SHALL append the new Transaction to Storage and update the Transaction_List and Balance without requiring a page reload.
5. WHEN a transaction is successfully saved, THE Form SHALL reset all fields to their default empty state.

---

### Requirement 2: Transaction List

**User Story:** As a user, I want to see a scrollable list of all my transactions, so that I can review my spending history and remove entries I no longer need.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each Transaction's item name, amount, and category.
2. THE Transaction_List SHALL be scrollable when the number of transactions exceeds the visible area.
3. WHEN the user clicks the delete control on a Transaction, THE App SHALL remove that Transaction from Storage and re-render the Transaction_List and Balance.
4. WHEN no transactions exist, THE Transaction_List SHALL display an empty-state message indicating no transactions have been added.

---

### Requirement 3: Total Balance

**User Story:** As a user, I want to see my total spending balance at the top of the page, so that I always know how much I have spent in total.

#### Acceptance Criteria

1. THE App SHALL display the total Balance prominently at the top of the page.
2. WHEN a Transaction is added or deleted, THE App SHALL recalculate and re-render the Balance immediately without a page reload.
3. THE App SHALL calculate the Balance as the sum of all Transaction amounts currently in Storage.

---

### Requirement 4: Spending Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can quickly understand where my money is going.

#### Acceptance Criteria

1. THE Chart SHALL render a pie chart showing each Category's share of total spending.
2. WHEN a Transaction is added or deleted, THE App SHALL update the Chart to reflect the current spending distribution.
3. WHEN no transactions exist, THE Chart SHALL display a placeholder or empty-state indicator instead of an empty chart.
4. THE Chart SHALL label each segment with the Category name and its percentage of total spending.

---

### Requirement 5: Custom Categories

**User Story:** As a user, I want to add my own spending categories beyond the defaults, so that I can tailor the app to my personal spending habits.

#### Acceptance Criteria

1. THE App SHALL provide a default set of categories: Food, Transport, and Fun.
2. WHEN the user submits a new category name via the category management UI, THE Validator SHALL verify the name is non-empty and not a duplicate of an existing Category.
3. IF the Validator detects an empty or duplicate category name, THEN THE App SHALL display an error message and SHALL NOT save the new Category.
4. WHEN a valid new category name is submitted, THE App SHALL persist the new Category to Storage and add it to the category selector in the Form.
5. THE App SHALL load all persisted custom categories from Storage on startup so that user-defined categories are available across sessions.

---

### Requirement 6: Monthly Summary View

**User Story:** As a user, I want to view a summary of my spending grouped by month, so that I can track how my expenses change over time.

#### Acceptance Criteria

1. THE Monthly_Summary SHALL group transactions by calendar month and display the total amount spent per Category within each month.
2. WHEN the user navigates to the Monthly_Summary view, THE App SHALL render totals for all months that have at least one Transaction in Storage.
3. WHEN no transactions exist, THE Monthly_Summary SHALL display an empty-state message.
4. THE Monthly_Summary SHALL display each month in descending chronological order (most recent first).

---

### Requirement 7: Sort Transactions

**User Story:** As a user, I want to sort my transaction list by amount or category, so that I can find and analyze my spending more easily.

#### Acceptance Criteria

1. THE App SHALL provide sort controls allowing the user to sort the Transaction_List by amount (ascending or descending) or by category (alphabetical).
2. WHEN the user selects a sort option, THE App SHALL re-render the Transaction_List in the chosen order immediately.
3. THE App SHALL apply sorting to the displayed Transaction_List only and SHALL NOT alter the order in which transactions are persisted in Storage.

---

### Requirement 8: Data Persistence

**User Story:** As a user, I want my transactions and custom categories to be saved between sessions, so that I do not lose my data when I close or refresh the browser.

#### Acceptance Criteria

1. WHEN the App initializes, THE App SHALL read all Transactions and custom Categories from Storage and render them.
2. WHEN a Transaction or Category is added or deleted, THE App SHALL write the updated state to Storage before updating the UI.
3. IF Storage is unavailable or returns a parse error, THEN THE App SHALL display a non-blocking warning message and SHALL continue operating with an empty in-memory state.

---

### Requirement 9: Responsive Layout

**User Story:** As a user, I want the app to work well on both mobile and desktop screens, so that I can track expenses from any device.

#### Acceptance Criteria

1. THE App SHALL render a usable layout on viewport widths from 320px to 2560px.
2. WHILE the viewport width is less than 768px, THE App SHALL stack layout sections vertically to avoid horizontal scrolling.
3. THE App SHALL use legible font sizes and touch-friendly tap targets (minimum 44×44 CSS pixels) for all interactive controls.
