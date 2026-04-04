// ============================================================
// State
// ============================================================

const state = {
  transactions: [],
  categories: ["Food", "Transport", "Fun"],
  sort: { field: null, dir: "asc" }
};

// ============================================================
// Storage
// ============================================================

import {
  saveTransactions as persistTransactions,
  loadTransactions,
  saveCategories as persistCategories,
  loadCategories
} from "./storage.js";

import { validateCategory } from "./validators.js";
import { aggregateByCategory } from "./chart-utils.js";

function loadFromStorage() {
  state.transactions = loadTransactions();
  state.categories = loadCategories();
}

function saveTransactions() {
  persistTransactions(state.transactions);
}

function saveCategories() {
  persistCategories(state.categories);
}



// ============================================================
// Validators
// ============================================================

/**
 * Validates a transaction's fields.
 * @returns {{ name: string|null, amount: string|null, category: string|null }}
 *   Each field is an error string or null if valid.
 */
function validateTransaction(name, amount, category) {
  return {
    name: name && name.trim().length > 0 ? null : "Item name is required.",
    amount: amount !== "" && Number(amount) > 0 ? null : "Amount must be a positive number.",
    category: category && category.trim().length > 0 ? null : "Please select a category."
  };
}



// ============================================================
// Mutations
// ============================================================

/**
 * Removes a transaction by id, persists, and re-renders list and balance.
 * @param {string} id
 */
function deleteTransaction(id) {
  state.transactions = state.transactions.filter(t => t.id !== id);
  saveTransactions();
  renderAll();
}

/**
 * Displays inline validation errors on the transaction form.
 * @param {{ name: string|null, amount: string|null, category: string|null }} errors
 */
function showTransactionErrors(errors) {
  document.getElementById("name-error").textContent = errors.name || "";
  document.getElementById("amount-error").textContent = errors.amount || "";
  document.getElementById("category-error").textContent = errors.category || "";
}
/**
 * Validates and appends a new transaction from FormData.
 * On success: persists, re-renders, resets form.
 * On failure: shows inline errors.
 * @param {FormData} formData
 */
function addTransaction(formData) {
  const name = (formData.get("name") || "").trim();
  const amount = formData.get("amount") || "";
  const category = (formData.get("category") || "").trim();

  const errors = validateTransaction(name, amount, category);
  const hasErrors = Object.values(errors).some(Boolean);

  showTransactionErrors(errors);

  if (hasErrors) return;

  const transaction = {
    id: crypto.randomUUID(),
    name,
    amount: parseFloat(amount),
    category,
    date: new Date().toISOString()
  };

  state.transactions.push(transaction);
  saveTransactions();
  renderAll();

  document.getElementById("transaction-form").reset();
}

/**
 * Updates sort state and re-renders the transaction list only.
 * Never mutates or re-persists state.transactions.
 * @param {"amount"|"category"|null} field
 * @param {"asc"|"desc"} dir
 */
function setSortOrder(field, dir) {
  state.sort = { field, dir };
  renderTransactionList();
}

/**
 * Validates and appends a new category.
 * On failure: shows error in category form.
 * On success: persists, updates category <select> and category list.
 * @param {string} name
 */
function addCategory(name) {
  const trimmed = (name || "").trim();
  const error = validateCategory(trimmed, state.categories);

  document.getElementById("category-form-error").textContent = error || "";

  if (error) return;

  state.categories.push(trimmed);
  saveCategories();
  renderCategorySelect();
  renderCategoryList();

  document.getElementById("new-category").value = "";
}



// ============================================================
// Renderers
// ============================================================

/**
 * Returns a sorted copy of state.transactions based on state.sort.
 * Never mutates the original array.
 * @returns {Transaction[]}
 */
function getSortedTransactions() {
  const { field, dir } = state.sort;
  if (!field) return [...state.transactions];

  return [...state.transactions].sort((a, b) => {
    let cmp = 0;
    if (field === "amount") {
      cmp = a.amount - b.amount;
    } else if (field === "category") {
      cmp = a.category.localeCompare(b.category);
    }
    return dir === "desc" ? -cmp : cmp;
  });
}

/**
 * Renders the transaction list from current state (with sort applied).
 * Shows an empty-state message when no transactions exist.
 */
function renderTransactionList() {
  const list = document.getElementById("transaction-list");
  const emptyState = document.getElementById("list-empty-state");
  const sorted = getSortedTransactions();

  list.innerHTML = "";

  if (sorted.length === 0) {
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  sorted.forEach(t => {
    const li = document.createElement("li");
    li.className = "transaction-item";
    li.dataset.id = t.id;

    li.innerHTML = `
      <div class="transaction-info">
        <span class="transaction-name">${escapeHtml(t.name)}</span>
        <span class="transaction-meta">${escapeHtml(t.category)}</span>
      </div>
      <span class="transaction-amount">$${t.amount.toFixed(2)}</span>
      <button class="btn btn-danger delete-btn" aria-label="Delete ${escapeHtml(t.name)}" data-id="${t.id}">Delete</button>
    `;

    list.appendChild(li);
  });
}

/**
 * Sums all transaction amounts and updates the balance display in <header>.
 */
function renderBalance() {
  const total = state.transactions.reduce((sum, t) => sum + t.amount, 0);
  document.getElementById("balance-amount").textContent = `$${total.toFixed(2)}`;
}

/**
 * Escapes HTML special characters to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Groups state.transactions by calendar month (YYYY-MM), computes total per
 * category per month, and renders months in descending chronological order.
 * Shows an empty-state message when no transactions exist.
 */
function renderMonthlySummary() {
  const container = document.getElementById("summary-container");
  const emptyState = document.getElementById("summary-empty-state");

  if (state.transactions.length === 0) {
    emptyState.hidden = false;
    // Remove any previously rendered month blocks
    container.querySelectorAll(".summary-month").forEach(el => el.remove());
    return;
  }

  emptyState.hidden = true;

  // Group transactions by YYYY-MM month key
  const byMonth = {};
  for (const t of state.transactions) {
    const month = t.date.slice(0, 7); // "YYYY-MM"
    if (!byMonth[month]) byMonth[month] = {};
    byMonth[month][t.category] = (byMonth[month][t.category] || 0) + t.amount;
  }

  // Sort months descending (most recent first)
  const months = Object.keys(byMonth).sort((a, b) => b.localeCompare(a));

  // Remove previously rendered month blocks before re-rendering
  container.querySelectorAll(".summary-month").forEach(el => el.remove());

  for (const month of months) {
    const [year, mon] = month.split("-");
    const label = new Date(Number(year), Number(mon) - 1, 1)
      .toLocaleString("default", { month: "long", year: "numeric" });

    const section = document.createElement("div");
    section.className = "summary-month";

    const heading = document.createElement("h3");
    heading.textContent = label;
    section.appendChild(heading);

    const table = document.createElement("table");
    table.className = "summary-table";
    table.innerHTML = `
      <thead>
        <tr><th>Category</th><th>Total ($)</th></tr>
      </thead>
    `;

    const tbody = document.createElement("tbody");
    const categories = byMonth[month];
    for (const cat of Object.keys(categories).sort()) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${escapeHtml(cat)}</td><td>${categories[cat].toFixed(2)}</td>`;
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    section.appendChild(table);

    container.appendChild(section);
  }
}

/**
 * Calls all renderer functions to fully refresh the UI.
 */
function renderAll() {
  renderBalance();
  renderTransactionList();
  renderChart();
  renderMonthlySummary();
}

/**
 * Populates the category <select> in the transaction form from state.categories.
 */
function renderCategorySelect() {
  const select = document.getElementById("item-category");
  const current = select.value;
  select.innerHTML = '<option value="">-- Select a category --</option>';
  state.categories.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });
  // Restore previously selected value if still valid
  if (current && state.categories.includes(current)) {
    select.value = current;
  }
}

/**
 * Renders the list of current categories as tags in #category-list.
 */
function renderCategoryList() {
  const list = document.getElementById("category-list");
  list.innerHTML = "";
  state.categories.forEach(cat => {
    const li = document.createElement("li");
    li.className = "category-tag";
    li.textContent = cat;
    list.appendChild(li);
  });
}



// ============================================================
// Chart
// ============================================================

let chart = null;

const CHART_COLORS = [
  "#4f46e5", "#10b981", "#f59e0b", "#ef4444",
  "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6",
  "#f97316", "#84cc16"
];

/**
 * Creates a single Chart.js pie instance on the <canvas> element.
 * Called once on DOMContentLoaded.
 */
function initChart() {
  const canvas = document.getElementById("spending-chart");
  chart = new Chart(canvas, {
    type: "pie",
    data: {
      labels: [],
      datasets: [{
        data: [],
        backgroundColor: CHART_COLORS,
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "bottom" },
        tooltip: {
          callbacks: {
            label(context) {
              const total = context.dataset.data.reduce((s, v) => s + v, 0);
              const pct = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : 0;
              return `${context.label}: $${context.parsed.toFixed(2)} (${pct}%)`;
            }
          }
        }
      }
    }
  });
}

/**
 * Aggregates spending per category from state.transactions,
 * updates the chart data, and calls chart.update().
 * Shows empty-state placeholder when no transactions exist.
 */
function renderChart() {
  const canvas = document.getElementById("spending-chart");
  const emptyState = document.getElementById("chart-empty-state");

  if (state.transactions.length === 0) {
    canvas.hidden = true;
    emptyState.hidden = false;
    return;
  }

  canvas.hidden = false;
  emptyState.hidden = true;

  const aggregated = aggregateByCategory(state.transactions);
  const labels = aggregated.map(a => a.category);
  const data = aggregated.map(a => a.total);

  chart.data.labels = labels;
  chart.data.datasets[0].data = data;
  chart.update();
}



// ============================================================
// Event Wiring
// ============================================================

document.getElementById("transaction-form").addEventListener("submit", function (e) {
  e.preventDefault();
  addTransaction(new FormData(this));
});

// Delete transaction via event delegation on the list
document.getElementById("transaction-list").addEventListener("click", function (e) {
  const btn = e.target.closest(".delete-btn");
  if (btn) {
    deleteTransaction(btn.dataset.id);
  }
});

// Add category form submit
document.getElementById("category-form").addEventListener("submit", function (e) {
  e.preventDefault();
  addCategory(document.getElementById("new-category").value);
});

// Sort select change
document.getElementById("sort-select").addEventListener("change", function () {
  const [field, dir] = this.value ? this.value.split("-") : [null, "asc"];
  setSortOrder(field || null, dir || "asc");
});

document.addEventListener("DOMContentLoaded", function () {
  loadFromStorage();
  initChart();
  renderCategorySelect();
  renderCategoryList();
  renderAll();
});
