// Page templates for Hearth & Ledger. Every value is escaped before it goes
// into the page, and every control on a page does something real.

import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from './data.js';
import {
  budgetRows,
  money,
  monthLabel,
  monthSummary,
  monthTransactions,
  spendingByCategory,
  trendSeries,
} from './store.js';
import { donutChart, trendChart } from './charts.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function catChip(category) {
  const c = CATEGORIES[category] || {};
  return `<span class="chip"><span aria-hidden="true">${c.icon || '•'}</span> ${esc(category)}</span>`;
}

function progressBar(pct, tone) {
  const clamped = Math.max(0, Math.min(100, pct));
  return `<div class="bar" role="progressbar" aria-valuenow="${clamped}" aria-valuemin="0" aria-valuemax="100">
    <span class="bar-fill ${tone || ''}" style="width:${clamped}%"></span></div>`;
}

function monthNav(state) {
  return `<div class="month-nav">
    <button data-action="prev-month" aria-label="Previous month">‹</button>
    <strong>${monthLabel(state.month)}</strong>
    <button data-action="next-month" aria-label="Next month">›</button>
  </div>`;
}

export function dashboard(state) {
  const s = monthSummary(state);
  const byCat = spendingByCategory(state);
  const donutParts = byCat.slice(0, 7);
  const rest = byCat.slice(7);
  if (rest.length) {
    donutParts.push({ category: 'Other', amount: rest.reduce((a, p) => a + p.amount, 0) });
  }
  const rows = budgetRows(state).slice(0, 5);
  const recent = monthTransactions(state).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const dueSoon = unpaid.reduce((a, b) => a + b.amount, 0);
  const topGoal = state.goals[0];
  return `
  <section class="hero">
    <div>
      <p class="eyebrow">Maple household · ${monthLabel(state.month)}</p>
      <h1>Good evening, Maple household.</h1>
      <p class="lede">You have <strong>${money(s.left)}</strong> left after November's spending so far,
      and you are saving <strong>${s.savingsRate}%</strong> of what came in.</p>
      ${monthNav(state)}
    </div>
    <div class="hero-card">
      <p class="card-label">Left to spend</p>
      <p class="big-number">${money(s.left)}</p>
      <p class="muted">of ${money(s.income)} in · ${money(s.spent)} out · ${s.count} transactions</p>
      <a class="btn" href="#/transactions">Add a transaction</a>
    </div>
  </section>

  <section class="cards">
    <div class="stat"><p class="card-label">Money in</p><p class="stat-num income">${money(s.income)}</p><p class="muted">Salary, freelance and refunds</p></div>
    <div class="stat"><p class="card-label">Money out</p><p class="stat-num expense">${money(s.spent)}</p><p class="muted">Budgeted ${money(s.totalBudget)} for the month</p></div>
    <div class="stat"><p class="card-label">Bills still to pay</p><p class="stat-num">${money(dueSoon)}</p><p class="muted">${unpaid.length} bills due before the month ends</p></div>
    <div class="stat"><p class="card-label">Emergency fund</p><p class="stat-num">${money(topGoal.saved)}</p><p class="muted">of ${money(topGoal.target)} saved · ${Math.round((topGoal.saved / topGoal.target) * 100)}%</p></div>
  </section>

  <section class="grid-2">
    <div class="panel">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donutChart(donutParts, 170)}
        <ul class="legend-list">
          ${byCat.slice(0, 5).map((p) => `<li><span class="dot" style="background:${CATEGORIES[p.category].color}"></span>${esc(p.category)}<strong>${money(p.amount)}</strong></li>`).join('')}
        </ul>
      </div>
      <p><a href="#/reports">See the full breakdown →</a></p>
    </div>
    <div class="panel">
      <h2>Budgets to watch</h2>
      ${rows.map((r) => `<div class="budget-row">
        <div class="budget-head"><span>${esc(r.category)}</span><span>${money(r.used)} of ${money(r.limit)}</span></div>
        ${progressBar(r.pct, r.pct > 100 ? 'over' : r.pct > 85 ? 'warm' : '')}
        <p class="muted">${r.pct > 100 ? `${money(-r.left)} over budget` : `${money(r.left)} left · ${r.pct}% used`}</p>
      </div>`).join('')}
      <p><a href="#/budgets">All ${Object.keys(state.budgets).length} budgets →</a></p>
    </div>
  </section>

  <section class="panel">
    <h2>Recent spending</h2>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${recent.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.desc)}</td><td>${catChip(t.category)}</td>
        <td class="num ${t.amount >= 0 ? 'income' : 'expense'}">${money(t.amount)}</td></tr>`).join('')}
      </tbody>
    </table>
    <p><a href="#/transactions">All transactions →</a></p>
  </section>`;
}

export function transactionsPage(state, filter) {
  let txs = monthTransactions(state);
  if (filter.type === 'income') txs = txs.filter((t) => t.amount >= 0);
  if (filter.type === 'expense') txs = txs.filter((t) => t.amount < 0);
  if (filter.category) txs = txs.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    txs = txs.filter((t) => t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  }
  const income = txs.filter((t) => t.amount >= 0).reduce((a, t) => a + t.amount, 0);
  const spent = txs.filter((t) => t.amount < 0).reduce((a, t) => a + -t.amount, 0);
  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out of the household, for ${monthLabel(state.month)}.
  Add a new one below — it saves on this device and counts everywhere at once.</p>
  ${monthNav(state)}

  <section class="panel">
    <h2>Add a transaction</h2>
    <form id="tx-form" class="form-grid">
      <label>Date <input type="date" name="date" value="${state.month}-26" required></label>
      <label>What was it? <input type="text" name="desc" placeholder="e.g. Green Grocer weekly shop" maxlength="80" required></label>
      <label>Type
        <select name="kind" id="tx-kind">
          <option value="expense">Spending</option>
          <option value="income">Money in</option>
        </select>
      </label>
      <label>Category <select name="category" id="tx-category"></select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <button class="btn" type="submit">Add transaction</button>
    </form>
    <p class="muted" id="tx-note">Pick “Spending” or “Money in” first — the category list follows it.</p>
  </section>

  <section class="panel">
    <h2>Filter</h2>
    <form id="tx-filter" class="form-grid">
      <label>Show
        <select name="type">
          <option value="" ${filter.type === '' ? 'selected' : ''}>Everything</option>
          <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Spending only</option>
          <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Money in only</option>
        </select>
      </label>
      <label>Category
        <select name="category">
          <option value="">All categories</option>
          ${Object.keys(CATEGORIES).map((c) => `<option ${filter.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
      </label>
      <label>Search <input type="search" name="q" value="${esc(filter.q || '')}" placeholder="e.g. grocer"></label>
      <button class="btn secondary" type="submit">Apply filters</button>
    </form>
    <p class="muted">${txs.length} shown · ${money(income)} in · ${money(spent)} out</p>
    <table class="tx-table">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>
        ${txs.length ? txs.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.desc)}</td><td>${catChip(t.category)}</td>
        <td class="num ${t.amount >= 0 ? 'income' : 'expense'}">${money(t.amount)}</td>
        <td><button class="link-btn" data-action="delete-tx" data-id="${t.id}">Delete</button></td></tr>`).join('')
        : `<tr><td colspan="5">Nothing matches those filters. <a href="#/transactions">Clear the filters</a>.</td></tr>`}
      </tbody>
    </table>
  </section>`;
}

export function budgetsPage(state) {
  const rows = budgetRows(state);
  const totalUsed = rows.reduce((a, r) => a + r.used, 0);
  const totalLimit = rows.reduce((a, r) => a + r.limit, 0);
  return `
  <h1>Budgets</h1>
  <p class="lede">A monthly limit for every part of household spending. Change a limit and the
  dashboard, reports and progress bars update with it.</p>
  <section class="panel">
    <p class="big-number">${money(totalUsed)} <span class="muted">of ${money(totalLimit)} budgeted</span></p>
    ${progressBar(Math.round((totalUsed / totalLimit) * 100))}
    <p class="muted">${rows.filter((r) => r.pct > 100).length} categories over budget · ${rows.filter((r) => r.pct > 85 && r.pct <= 100).length} nearly there</p>
  </section>
  <section class="panel">
    ${rows.map((r) => `<div class="budget-row">
      <div class="budget-head"><span>${esc(r.category)}</span>
      <span>${money(r.used)} of ${money(r.limit)} · ${r.pct}%</span></div>
      ${progressBar(r.pct, r.pct > 100 ? 'over' : r.pct > 85 ? 'warm' : '')}
      <p class="muted">${r.pct > 100 ? `Over by ${money(-r.left)} — worth a look before the month ends.`
        : `${money(r.left)} left for the rest of the month.`}
      <label class="budget-edit">Monthly limit $ <input type="number" min="0" step="5" value="${r.limit}" data-budget="${esc(r.category)}"></label></p>
    </div>`).join('')}
    <p class="muted">Edit a number above and press Enter — the new limit saves straight away.</p>
  </section>`;
}

export function billsPage(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const due = unpaid.reduce((a, b) => a + b.amount, 0);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((a, b) => a + b.amount, 0);
  return `
  <h1>Bills</h1>
  <p class="lede">The recurring bills that keep the house running. Tick one off when it is paid
  and the total still to pay drops at once.</p>
  <section class="cards">
    <div class="stat"><p class="card-label">Still to pay in ${monthLabel(state.month)}</p><p class="stat-num">${money(due)}</p><p class="muted">${unpaid.length} bills left</p></div>
    <div class="stat"><p class="card-label">Already paid</p><p class="stat-num income">${money(paidTotal)}</p><p class="muted">${state.bills.length - unpaid.length} of ${state.bills.length} bills</p></div>
  </section>
  <section class="panel">
    <table class="tx-table">
      <thead><tr><th>Due</th><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Status</th></tr></thead>
      <tbody>
        ${[...state.bills].sort((a, b) => a.day - b.day).map((b) => `<tr>
          <td>Nov ${b.day}</td><td>${esc(b.name)}</td><td>${catChip(b.category)}</td>
          <td class="num">${money(b.amount)}</td>
          <td><button class="btn ${b.paid ? 'secondary' : ''}" data-action="toggle-bill" data-id="${b.id}">${b.paid ? '✓ Paid' : 'Mark paid'}</button></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </section>`;
}

export function goalsPage(state) {
  return `
  <h1>Savings goals</h1>
  <p class="lede">What the household is saving towards. Add money to a goal and watch the bar move —
  the dashboard's emergency-fund card follows the first goal here.</p>
  <section class="grid-2">
    ${state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<div class="panel">
        <h2>${esc(g.name)}</h2>
        <p class="big-number">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></p>
        ${progressBar(pct)}
        <p class="muted">${pct}% saved · ${money(g.target - g.saved)} to go</p>
        <p>${esc(g.note)}</p>
        <form class="goal-form" data-goal="${g.id}">
          <label>Add to this goal $ <input type="number" name="amount" min="1" step="1" value="50" required></label>
          <button class="btn" type="submit">Add money</button>
        </form>
      </div>`;
    }).join('')}
  </section>`;
}

export function reportsPage(state) {
  const byCat = spendingByCategory(state);
  const s = monthSummary(state);
  const series = trendSeries(state);
  const biggest = monthTransactions(state)
    .filter((t) => t.amount < 0)
    .sort((a, b) => a.amount - b.amount)
    .slice(0, 5);
  const top = byCat[0];
  return `
  <h1>Reports</h1>
  <p class="lede">Six months at a glance, and where November's money actually went.</p>
  <section class="panel">
    <h2>Income vs spending — last six months</h2>
    ${trendChart(series)}
  </section>
  <section class="grid-2">
    <div class="panel">
      <h2>November by category</h2>
      <table class="tx-table">
        <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>
        <tbody>
          ${byCat.map((p) => `<tr><td>${catChip(p.category)}</td><td class="num">${money(p.amount)}</td>
          <td class="num">${Math.round((p.amount / s.spent) * 100)}%</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="panel">
      <h2>What the numbers say</h2>
      <ul class="insights">
        <li><strong>${esc(top ? top.category : '—')}</strong> is the biggest cost this month at ${money(top ? top.amount : 0)} — ${top ? Math.round((top.amount / s.spent) * 100) : 0}% of all spending.</li>
        <li>You saved <strong>${s.savingsRate}%</strong> of November's income (${money(s.left)} of ${money(s.income)}).</li>
        <li>Five of the six months on the chart ended with money left over; August was the tightest, at ${money(7180 - 4120)} kept.</li>
        <li>Biggest single costs this month: ${biggest.slice(0, 3).map((t) => `${esc(t.desc)} (${money(-t.amount)})`).join(', ')}.</li>
      </ul>
      <p><button class="btn secondary" data-action="reset-data">Reset demo data</button></p>
      <p class="muted">Resets every edit back to the November seed figures. Your own additions are removed.</p>
      <p><a href="#/transactions">Export</a> — copy the data: <button class="link-btn" data-action="export-data">Download JSON</button></p>
    </div>
  </section>`;
}
