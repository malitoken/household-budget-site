// Seed data for Hearth & Ledger: the Maple household's November 2026 budget.
// All figures are invented demo figures for one household of three.
// Categories carry a colour used by the charts and budget bars.

export const CATEGORIES = {
  Groceries: { kind: 'expense', color: '#2e7d5b', icon: '🛒' },
  'Dining Out': { kind: 'expense', color: '#c96f3f', icon: '🍽️' },
  Housing: { kind: 'expense', color: '#3d5a80', icon: '🏠' },
  Utilities: { kind: 'expense', color: '#e9c46a', icon: '💡' },
  Transport: { kind: 'expense', color: '#6a994e', icon: '🚗' },
  'Kids & School': { kind: 'expense', color: '#f4a261', icon: '🎒' },
  Health: { kind: 'expense', color: '#e07a5f', icon: '🩺' },
  Entertainment: { kind: 'expense', color: '#9b5de5', icon: '🎬' },
  Clothing: { kind: 'expense', color: '#00b4d8', icon: '👕' },
  'Home & Garden': { kind: 'expense', color: '#588157', icon: '🪴' },
  Subscriptions: { kind: 'expense', color: '#8338ec', icon: '📺' },
  Pets: { kind: 'expense', color: '#fb8500', icon: '🐾' },
  Misc: { kind: 'expense', color: '#8d99ae', icon: '🧾' },
  Salary: { kind: 'income', color: '#2e7d5b', icon: '💼' },
  Freelance: { kind: 'income', color: '#3d5a80', icon: '💻' },
  Refunds: { kind: 'income', color: '#6a994e', icon: '↩️' },
  Other: { kind: 'income', color: '#8d99ae', icon: '✨' },
};

export const EXPENSE_CATEGORIES = Object.keys(CATEGORIES).filter(
  (c) => CATEGORIES[c].kind === 'expense',
);
export const INCOME_CATEGORIES = Object.keys(CATEGORIES).filter(
  (c) => CATEGORIES[c].kind === 'income',
);

// Monthly budget limits for November 2026, in dollars.
export const BUDGETS = {
  Groceries: 650,
  'Dining Out': 220,
  Housing: 1850,
  Utilities: 240,
  Transport: 310,
  'Kids & School': 280,
  Health: 150,
  Entertainment: 120,
  Clothing: 100,
  'Home & Garden': 150,
  Subscriptions: 85,
  Pets: 90,
  Misc: 120,
};

// Recurring household bills. `paid` is this month's status in the seed.
export const BILLS = [
  { id: 'bill-rent', name: 'Mortgage payment', category: 'Housing', amount: 1850, day: 1, paid: true },
  { id: 'bill-gym', name: 'Family gym membership', category: 'Health', amount: 45, day: 5, paid: true },
  { id: 'bill-stream', name: 'Streaming bundle', category: 'Subscriptions', amount: 32, day: 8, paid: true },
  { id: 'bill-electric', name: 'Electric bill', category: 'Utilities', amount: 142, day: 12, paid: true },
  { id: 'bill-internet', name: 'Internet & TV', category: 'Utilities', amount: 79, day: 15, paid: false },
  { id: 'bill-water', name: 'Water & sewer', category: 'Utilities', amount: 68, day: 18, paid: false },
  { id: 'bill-phone', name: 'Mobile phones (2 lines)', category: 'Utilities', amount: 112, day: 21, paid: false },
  { id: 'bill-insurance', name: 'Car insurance', category: 'Transport', amount: 186, day: 25, paid: false },
];

// Savings goals.
export const GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 6000, saved: 4350, note: 'Six months of essentials, kept in a high-yield savings account.' },
  { id: 'goal-trip', name: 'Summer road trip', target: 2400, saved: 1150, note: 'Two weeks down the coast in July — gas, stays and ice cream.' },
  { id: 'goal-sofa', name: 'New living-room sofa', target: 1200, saved: 640, note: 'The old one has survived two kids and one very muddy dog.' },
];

// Income and spending for June–October 2026, for the six-month trend chart.
export const HISTORY = [
  { month: '2026-06', income: 7240, spent: 3980 },
  { month: '2026-07', income: 7310, spent: 4310 },
  { month: '2026-08', income: 7180, spent: 4120 },
  { month: '2026-09', income: 7450, spent: 3890 },
  { month: '2026-10', income: 7390, spent: 4050 },
];

// November 2026 transactions. Positive amounts are money in, negative are money out.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Maplewood salary — Ana', category: 'Salary', amount: 4850 },
  { id: 't02', date: '2026-11-01', desc: 'Mortgage payment', category: 'Housing', amount: -1850 },
  { id: 't03', date: '2026-11-02', desc: 'Green Grocer weekly shop', category: 'Groceries', amount: -148.2 },
  { id: 't04', date: '2026-11-03', desc: 'Freelance design — logo refresh', category: 'Freelance', amount: 640 },
  { id: 't05', date: '2026-11-03', desc: 'School lunch money — Milo', category: 'Kids & School', amount: -45 },
  { id: 't06', date: '2026-11-04', desc: 'Bus passes (monthly)', category: 'Transport', amount: -96 },
  { id: 't07', date: '2026-11-05', desc: 'Family gym membership', category: 'Health', amount: -45 },
  { id: 't08', date: '2026-11-06', desc: 'Pizza night', category: 'Dining Out', amount: -38.5 },
  { id: 't09', date: '2026-11-07', desc: 'Green Grocer weekly shop', category: 'Groceries', amount: -132.75 },
  { id: 't10', date: '2026-11-08', desc: 'Streaming bundle', category: 'Subscriptions', amount: -32 },
  { id: 't11', date: '2026-11-09', desc: 'Pet food & vet check — Biscuit', category: 'Pets', amount: -87.4 },
  { id: 't12', date: '2026-11-10', desc: 'Winter coats — Milo', category: 'Clothing', amount: -89.99 },
  { id: 't13', date: '2026-11-11', desc: 'Fuel — family car', category: 'Transport', amount: -52.3 },
  { id: 't14', date: '2026-11-12', desc: 'Electric bill', category: 'Utilities', amount: -142 },
  { id: 't15', date: '2026-11-13', desc: 'Book fair — Milo', category: 'Kids & School', amount: -28.5 },
  { id: 't16', date: '2026-11-14', desc: 'Green Grocer weekly shop', category: 'Groceries', amount: -156.4 },
  { id: 't17', date: '2026-11-15', desc: 'Maplewood salary — Ben', category: 'Salary', amount: 2320 },
  { id: 't18', date: '2026-11-16', desc: 'Dinner with the Patels', category: 'Dining Out', amount: -64.2 },
  { id: 't19', date: '2026-11-17', desc: 'Pharmacy — cold medicine', category: 'Health', amount: -23.85 },
  { id: 't20', date: '2026-11-18', desc: 'Garden soil & bulbs', category: 'Home & Garden', amount: -41.6 },
  { id: 't21', date: '2026-11-19', desc: 'Cinema — family film night', category: 'Entertainment', amount: -42 },
  { id: 't22', date: '2026-11-20', desc: 'Refund — returned headphones', category: 'Refunds', amount: 59.99 },
  { id: 't23', date: '2026-11-21', desc: 'Green Grocer weekly shop', category: 'Groceries', amount: -141.9 },
  { id: 't24', date: '2026-11-22', desc: 'Train tickets — visit to Gran', category: 'Transport', amount: -74 },
  { id: 't25', date: '2026-11-23', desc: 'School trip deposit — Milo', category: 'Kids & School', amount: -120 },
  { id: 't26', date: '2026-11-24', desc: 'Takeaway Thai', category: 'Dining Out', amount: -47.8 },
  { id: 't27', date: '2026-11-25', desc: 'Freelance design — menu layout', category: 'Freelance', amount: 280 },
  { id: 't28', date: '2026-11-26', desc: 'Hardware store — tap washer', category: 'Home & Garden', amount: -18.45 },
];
