// Small hand-rolled SVG charts for Hearth & Ledger. No libraries, no network:
// a donut for spending by category and grouped bars for the six-month trend.

import { CATEGORIES } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function donutChart(parts, size = 220) {
  const total = parts.reduce((a, p) => a + p.amount, 0);
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet">
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 14}" fill="none" stroke="#e8e0d2" stroke-width="26"/>
      <text x="50%" y="50%" text-anchor="middle" font-size="15" fill="#6b6257">No spending yet</text>
    </svg>`;
  }
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = parts
    .map((p) => {
      const frac = p.amount / total;
      const len = Math.max(frac * circ - 2, 0);
      const color = (CATEGORIES[p.category] && CATEGORIES[p.category].color) || '#8d99ae';
      const arc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="26"
        stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"/>`;
      offset += frac * circ;
      return arc;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">
    ${arcs}
    <text x="50%" y="47%" text-anchor="middle" font-size="13" fill="#6b6257">Spent this month</text>
    <text x="50%" y="58%" text-anchor="middle" font-size="20" font-weight="700" fill="#1f4d3a">$${total.toLocaleString('en-US', { maximumFractionDigits: 0 })}</text>
  </svg>`;
}

export function trendChart(rows, width = 640, height = 260) {
  const pad = { left: 48, right: 12, top: 16, bottom: 28 };
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent]), 1000);
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const groupW = innerW / rows.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  const bars = rows
    .map((r, i) => {
      const x = pad.left + i * groupW + (groupW - barW * 2 - 6) / 2;
      const ih = (r.income / max) * innerH;
      const sh = (r.spent / max) * innerH;
      const label = new Date(`${r.month}-01T00:00:00`).toLocaleString('en-US', { month: 'short' });
      return `<rect x="${x}" y="${pad.top + innerH - ih}" width="${barW}" height="${ih}" rx="3" fill="#2e7d5b">
        <title>Income ${label}: $${r.income.toLocaleString('en-US')}</title></rect>
      <rect x="${x + barW + 6}" y="${pad.top + innerH - sh}" width="${barW}" height="${sh}" rx="3" fill="#c96f3f">
        <title>Spent ${label}: $${r.spent.toLocaleString('en-US')}</title></rect>
      <text x="${x + barW}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#6b6257">${label}</text>`;
    })
    .join('');
  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = pad.top + innerH - f * innerH;
      return `<line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}" stroke="#e8e0d2" stroke-width="1"/>
      <text x="${pad.left - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8d8578">$${Math.round((max * f) / 1000)}k</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending, last six months">
    ${grid}${bars}
  </svg>
  <p class="legend"><span class="swatch" style="background:#2e7d5b"></span> Income
  <span class="swatch" style="background:#c96f3f"></span> Spent</p>`;
}
