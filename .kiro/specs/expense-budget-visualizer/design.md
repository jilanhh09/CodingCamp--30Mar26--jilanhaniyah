# Design Document: Expense & Budget Visualizer

## Overview

A single-page, client-side web application built with HTML, CSS, and Vanilla JavaScript. The app lets users record spending transactions, visualize category breakdowns via a Chart.js pie chart, manage custom categories, view a monthly summary, and sort their transaction history. All state is persisted in `localStorage`. No build step, no backend, no framework.

The deliverable is a single folder containing:

```
index.html
css/
  styles.css
js/
  app.js
```

Chart.js is loaded from a CDN. The app works as a standalone file opened in any modern browser (Chrome, Firefox, Edge, Safari).

---

## Architecture

The app follows a simple **state → render** cycle:

```mermaid
flowchart TD
    A[User Action] --> B[Mutate In-Memory State]
    B --> C[Persist to localStorage]
    C --> D[Re-render UI]
    D --> A
```

All logic lives in `js/app.js`. There is no routing, no virtual DOM, and no module bundler. The file is organized into clearly separated sections:

1. **State** — plain JS objects holding transactions, categories, and UI state (current sort)
2. **Storage** — thin wrappers around `localStorage.getItem` / `setItem`
3. **Validators** — pure functions that return error strings or `null`
4. **Mutations** — functions that update state and call persist + render
5. **Renderers** — functions that write to the DOM from current state
6. **Chart** — Chart.js instance management
7. **Event Wiring** — `addEventListener` calls at the bottom of the file

```mermaid
flowchart LR
    subgraph app.js
        State --> Storage
        State --> Renderers
        Validators --> Mutations
        Mutations --> State
        Renderers --> Chart
    end
    Storage <--> localStorage
    Chart <--> ChartJS["Chart.js (CDN)"]
```

---

## Components and Interfaces

### HTML Structure (`index.html`)

```
<body>
  <header>          <!-- Balance display -->
  <main>
    <section#form-section>    <!-- Add transaction form -->
    <section#chart-section>   <!-- Pie chart canvas -->
    <section#list-section>    <!-- Sort controls + transaction list -->
    <section#summary-section> <!-- Monthly summary table -->
    <section#category-section><!-- Custom category management -->
  </main>
</body>
```

### JavaScript Public Interface (functions exported to event handlers)

| Function | Signature | Description |
|---|---|---|
| `addTransaction(formData)` | `FormData → void` | Validates and appends a transaction |
| `deleteTransaction(id)` | `string → void` | Removes a transaction by ID |
| `addCategory(name)` | `string → void` | Validates and appends a custom category |
| `setSortOrder(field, dir)` | `(string, string) → void` | Updates sort state and re-renders list |
| `renderAll()` | `() → void` | Full re-render of all UI sections |

### Chart.js Integration

A single `Chart` instance is created on `DOMContentLoaded` and updated (not recreated) on every state change via `chart.data.labels`, `chart.data.datasets[0].data`, and `chart.update()`.

---

## Data Models

### Transaction

```js
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  name: string,        // item name, non-empty
  amount: number,      // positive float, stored as number
  category: string,    // must match an entry in categories[]
  date: string         // ISO 8601 date string (new Date().toISOString())
}
```

### Category

```js
string   // plain string label, e.g. "Food", "Transport", "Fun"
```

Default categories: `["Food", "Transport", "Fun"]`

### App State (in-memory)

```js
{
  transactions: Transaction[],
  categories: string[],
  sort: {
    field: "amount" | "category" | null,
    dir: "asc" | "desc"
  }
}
```

### localStorage Keys

| Key | Value |
|---|---|
| `ebv_transactions` | `JSON.stringify(Transaction[])` |
| `ebv_categories` | `JSON.stringify(string[])` |

---

