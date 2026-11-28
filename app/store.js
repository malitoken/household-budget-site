// State for Hearth & Ledger: loading, saving, and the sums the pages show.
// Data lives in localStorage so the household's edits survive a reload.

import { BUDGETS, BILLS, GOALS, HISTORY, SEED_TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'hearth-ledger-v1';
export const CURRENT_MONTH = '2026-11';

function freshState() {
  return {
    month: CURRENT_MONTH,
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions)) return freshState();
    return { ...freshState(), ...parsed };
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return freshState();
}

export function money(n) {
  const sign = n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
}

export function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthTransactions(state) {
  return state.transactions
    .filter((t) => t.date.startsWith(state.month))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function monthSummary(state) {
  const txs = monthTransactions(state);
  let income = 0;
  let spent = 0;
  for (const t of txs) {
    if (t.amount >= 0) income += t.amount;
    else spent += -t.amount;
  }
  const totalBudget = Object.values(state.budgets).reduce((a, b) => a + b, 0);
  return {
    income,
    spent,
    left: income - spent,
    savingsRate: income > 0 ? Math.round(((income - spent) / income) * 100) : 0,
    totalBudget,
    count: txs.length,
  };
}

export function spendingByCategory(state) {
  const totals = {};
  for (const t of monthTransactions(state)) {
    if (t.amount < 0) totals[t.category] = (totals[t.category] || 0) + -t.amount;
  }
  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function budgetRows(state) {
  const spent = {};
  for (const t of monthTransactions(state)) {
    if (t.amount < 0) spent[t.category] = (spent[t.category] || 0) + -t.amount;
  }
  return Object.entries(state.budgets)
    .map(([category, limit]) => {
      const used = spent[category] || 0;
      return { category, limit, used, left: limit - used, pct: limit > 0 ? Math.round((used / limit) * 100) : 0 };
    })
    .sort((a, b) => b.pct - a.pct);
}

export function trendSeries(state) {
  const summary = monthSummary(state);
  const rows = HISTORY.map((h) => ({ month: h.month, income: h.income, spent: h.spent }));
  rows.push({ month: state.month, income: summary.income, spent: summary.spent });
  return rows;
}

export function addTransaction(state, { date, desc, category, amount, kind }) {
  const signed = kind === 'income' ? Math.abs(amount) : -Math.abs(amount);
  const tx = {
    id: `t${Date.now().toString(36)}`,
    date,
    desc: desc.trim(),
    category,
    amount: Math.round(signed * 100) / 100,
  };
  state.transactions.push(tx);
  saveState(state);
  return tx;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setBudget(state, category, limit) {
  state.budgets[category] = Math.max(0, Math.round(limit));
  saveState(state);
}

export function toggleBill(state, id) {
  const bill = state.bills.find((b) => b.id === id);
  if (bill) bill.paid = !bill.paid;
  saveState(state);
}

export function contributeGoal(state, id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  saveState(state);
}
