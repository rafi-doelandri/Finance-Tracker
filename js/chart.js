import { formatPercentage, formatRupiah } from './utils.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const RADIUS = 78;
const STROKE_WIDTH = 28;
const CENTER = 110;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const chartElements = {
  subtitle: document.getElementById('chart-period-subtitle'),
  empty: document.getElementById('chart-empty'),
  content: document.getElementById('chart-content'),
  svg: document.getElementById('expense-donut-svg'),
  totalValue: document.getElementById('donut-total-value'),
  legend: document.getElementById('chart-legend')
};

function createSvgElement(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, String(value));
  }
  return el;
}

export function renderBudgetChart(breakdown, periodLabel) {
  chartElements.subtitle.textContent = `Porsi pengeluaran per kategori (${periodLabel})`;
  chartElements.svg.textContent = '';
  chartElements.legend.textContent = '';

  if (breakdown.total === 0 || breakdown.items.length === 0) {
    chartElements.empty.hidden = false;
    chartElements.content.hidden = true;
    return;
  }

  chartElements.empty.hidden = true;
  chartElements.content.hidden = false;
  chartElements.totalValue.textContent = formatRupiah(breakdown.total);

  // Base track ring
  const track = createSvgElement('circle', {
    cx: CENTER,
    cy: CENTER,
    r: RADIUS,
    fill: 'none',
    stroke: '#F1F5F9',
    'stroke-width': STROKE_WIDTH
  });
  chartElements.svg.appendChild(track);

  let cumulativeLength = 0;
  const legendFragment = document.createDocumentFragment();
  const summaryParts = [];

  for (const item of breakdown.items) {
    const segmentLength = (item.amount / breakdown.total) * CIRCUMFERENCE;
    const segment = createSvgElement('circle', {
      cx: CENTER,
      cy: CENTER,
      r: RADIUS,
      fill: 'none',
      stroke: item.color,
      'stroke-width': STROKE_WIDTH,
      'stroke-dasharray': `${segmentLength} ${CIRCUMFERENCE}`,
      'stroke-dashoffset': -cumulativeLength,
      transform: `rotate(-90 ${CENTER} ${CENTER})`
    });

    const title = createSvgElement('title', {});
    title.textContent = `${item.category}: ${formatRupiah(item.amount)} (${formatPercentage(item.percentage)})`;
    segment.appendChild(title);
    chartElements.svg.appendChild(segment);

    cumulativeLength += segmentLength;

    const li = document.createElement('li');
    li.className = 'legend-item';

    const left = document.createElement('div');
    left.className = 'legend-item__left';

    const dot = document.createElement('span');
    dot.className = 'legend-item__dot';
    dot.style.backgroundColor = item.color;
    dot.setAttribute('aria-hidden', 'true');

    const name = document.createElement('span');
    name.className = 'legend-item__name';
    name.textContent = item.category;

    left.append(dot, name);

    const right = document.createElement('div');
    right.className = 'legend-item__right numeric';

    const amount = document.createElement('span');
    amount.className = 'legend-item__amount';
    amount.textContent = formatRupiah(item.amount);

    const pct = document.createElement('span');
    pct.className = 'legend-item__pct';
    pct.textContent = formatPercentage(item.percentage);

    right.append(amount, pct);
    li.append(left, right);
    legendFragment.appendChild(li);

    summaryParts.push(`${item.category} ${formatPercentage(item.percentage)}`);
  }

  chartElements.svg.setAttribute(
    'aria-label',
    `Distribusi pengeluaran ${periodLabel}: ${summaryParts.join(', ')}`
  );
  chartElements.legend.appendChild(legendFragment);
}
