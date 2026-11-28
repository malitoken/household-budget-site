// Hearth & Ledger router and wiring. Hash routes, one page per section:
//   #/                dashboard
//   #/transactions    add, filter, search and delete transactions
//   #/budgets         limits and progress
//   #/bills           recurring bills, mark paid
//   #/goals           savings goals, add money
//   #/reports         six-month trend, category breakdown, insights
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './data.js';
import {
  addTransaction,
  contributeGoal,
  deleteTransaction,
  loadState,
  resetState,
  saveState,
  setBudget,
  shiftMonth,
  toggleBill,
} from './store.js';
import {
  billsPage,
  budgetsPage,
  dashboard,
  goalsPage,
  reportsPage,
  transactionsPage,
} from './views.js';

const app = document.getElementById('app');
let state = loadState();
let filter = { type: '', category: '', q: '' };

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const route = hash.replace(/^#/, '');
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${route.split('?')[0]}` || (route === '/' && a.getAttribute('href') === '#/'));
  });
  if (route === '/' || route === '') {
    document.title = 'Hearth & Ledger — Household budget';
    app.innerHTML = dashboard(state);
  } else if (route.startsWith('/transactions')) {
    document.title = 'Transactions | Hearth & Ledger';
    app.innerHTML = transactionsPage(state, filter);
    wireTransactions();
  } else if (route === '/budgets') {
    document.title = 'Budgets | Hearth & Ledger';
    app.innerHTML = budgetsPage(state);
  } else if (route === '/bills') {
    document.title = 'Bills | Hearth & Ledger';
    app.innerHTML = billsPage(state);
  } else if (route === '/goals') {
    document.title = 'Savings goals | Hearth & Ledger';
    app.innerHTML = goalsPage(state);
    wireGoals();
  } else if (route === '/reports') {
    document.title = 'Reports | Hearth & Ledger';
    app.innerHTML = reportsPage(state);
  } else {
    document.title = 'Not found | Hearth & Ledger';
    app.innerHTML = `<h1>Not found</h1><p>There is no page at that address. <a href="#/">Back to the dashboard</a>.</p>`;
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function fillCategories(kind) {
  const select = document.getElementById('tx-category');
  if (!select) return;
  const list = kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  select.innerHTML = list.map((c) => `<option>${c}</option>`).join('');
}

function wireTransactions() {
  const kindSelect = document.getElementById('tx-kind');
  fillCategories(kindSelect.value);
  kindSelect.addEventListener('change', () => fillCategories(kindSelect.value));
  const form = document.getElementById('tx-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    if (!data.get('desc') || !(amount > 0)) return;
    addTransaction(state, {
      date: data.get('date'),
      desc: data.get('desc'),
      category: data.get('category'),
      amount,
      kind: data.get('kind'),
    });
    state = loadState();
    document.getElementById('tx-note').textContent = 'Added — it is in the list below and counted on the dashboard.';
    render();
  });
  const filterForm = document.getElementById('tx-filter');
  filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(filterForm);
    filter = {
      type: data.get('type') || '',
      category: data.get('category') || '',
      q: (data.get('q') || '').trim(),
    };
    render();
  });
}

function wireGoals() {
  document.querySelectorAll('.goal-form').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (amount > 0) {
        contributeGoal(state, form.dataset.goal, amount);
        state = loadState();
        render();
      }
    });
  });
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'prev-month' || action === 'next-month') {
    state.month = shiftMonth(state.month, action === 'prev-month' ? -1 : 1);
    saveState(state);
    render();
  } else if (action === 'delete-tx') {
    deleteTransaction(state, target.dataset.id);
    state = loadState();
    render();
  } else if (action === 'toggle-bill') {
    toggleBill(state, target.dataset.id);
    state = loadState();
    render();
  } else if (action === 'reset-data') {
    state = resetState();
    render();
  } else if (action === 'export-data') {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hearth-ledger-export.json';
    a.click();
    URL.revokeObjectURL(url);
  }
});

document.addEventListener('change', (event) => {
  const input = event.target.closest('[data-budget]');
  if (!input) return;
  const limit = Number(input.value);
  if (Number.isFinite(limit) && limit >= 0) {
    setBudget(state, input.dataset.budget, limit);
    state = loadState();
    render();
  }
});

window.addEventListener('hashchange', render);
render();
