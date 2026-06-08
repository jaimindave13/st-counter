import type {
  ReportsSale, MonthlySale, KPI, DayBar, MonthlyPoint, TopSku, PayBreakdown,
  BrandSlice,
} from '../types';

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// --- Periods --------------------------------------------------------------

export type ReportPeriod = 'month' | 'last_month' | '30d' | '7d';
export const REPORT_PERIODS: ReportPeriod[] = ['month', 'last_month', '30d', '7d'];

type Range = { from: string; to: string };

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

// Selected window per period. All four sit inside the 60-day recent fetch.
export function rangeFor(period: ReportPeriod): Range {
  const now = new Date();
  if (period === '7d') return { from: isoDate(daysAgo(6)), to: isoDate(now) };
  if (period === '30d') return { from: isoDate(daysAgo(29)), to: isoDate(now) };
  if (period === 'last_month') {
    const lastOfPrev = new Date(now.getFullYear(), now.getMonth(), 0);
    const firstOfPrev = new Date(lastOfPrev.getFullYear(), lastOfPrev.getMonth(), 1);
    return { from: isoDate(firstOfPrev), to: isoDate(lastOfPrev) };
  }
  return { from: isoDate(new Date(now.getFullYear(), now.getMonth(), 1)), to: isoDate(now) };
}

// The immediately-preceding equal window, for the delta + comparison card.
export function prevRangeFor(period: ReportPeriod): Range {
  const now = new Date();
  if (period === '7d') return { from: isoDate(daysAgo(13)), to: isoDate(daysAgo(7)) };
  if (period === '30d') return { from: isoDate(daysAgo(59)), to: isoDate(daysAgo(30)) };
  if (period === 'last_month') {
    const lastOfPrevPrev = new Date(now.getFullYear(), now.getMonth() - 1, 0);
    const firstOfPrevPrev = new Date(lastOfPrevPrev.getFullYear(), lastOfPrevPrev.getMonth(), 1);
    return { from: isoDate(firstOfPrevPrev), to: isoDate(lastOfPrevPrev) };
  }
  // month → previous full calendar month
  const firstThis = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastOfPrev = new Date(firstThis.getTime() - 86_400_000);
  const firstOfPrev = new Date(lastOfPrev.getFullYear(), lastOfPrev.getMonth(), 1);
  return { from: isoDate(firstOfPrev), to: isoDate(lastOfPrev) };
}

export function filterRange(sales: ReportsSale[], from: string, to: string): ReportsSale[] {
  return sales.filter((s) => s.sale_date >= from && s.sale_date <= to);
}

// Chip text + the section label/eyebrow for the active period.
export function periodChipLabel(period: ReportPeriod): string {
  if (period === 'month') return 'This month';
  if (period === 'last_month') return 'Last month';
  if (period === '30d') return '30 days';
  return '7 days';
}

export function periodLabel(period: ReportPeriod): string {
  if (period === 'month') return 'MONTH TO DATE';
  if (period === 'last_month') return 'LAST MONTH';
  if (period === '30d') return 'LAST 30 DAYS';
  return 'LAST 7 DAYS';
}

// Label for the "vs previous period" comparison.
export function prevPeriodLabel(period: ReportPeriod): string {
  if (period === 'month') return `VS ${lastMonthLabel().toUpperCase()}`;
  if (period === 'last_month') return 'VS MONTH BEFORE';
  if (period === '30d') return 'VS PREV 30 DAYS';
  return 'VS PREV 7 DAYS';
}

// --- KPI helpers ----------------------------------------------------------

export function kpiForRange(sales: ReportsSale[], from: string, to: string): KPI {
  let revenue = 0;
  let cost = 0;
  let orders = 0;
  for (const s of sales) {
    if (s.sale_date < from || s.sale_date > to) continue;
    revenue += s.total;
    for (const it of s.items) cost += it.purchase_cost;
    orders += 1;
  }
  const profit = revenue - cost;
  const avg = orders > 0 ? Math.round(revenue / orders) : 0;
  return { revenue, profit, orders, avgTicket: avg };
}

export function lastMonthLabel(): string {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return MONTH_SHORT[prev.getMonth()];
}

// --- Charts ---------------------------------------------------------------

// 7 day bars ending today (inclusive). Day labels: Mon/Tue/etc. Each bar also
// carries orders + profit for the interactive tap tooltip.
export function last7DayBars(sales: ReportsSale[]): DayBar[] {
  const bars: DayBar[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = isoDate(d);
    let revenue = 0;
    let cost = 0;
    let orders = 0;
    for (const s of sales) {
      if (s.sale_date !== key) continue;
      revenue += s.total;
      for (const it of s.items) cost += it.purchase_cost;
      orders += 1;
    }
    bars.push({ date: key, label: DAY_SHORT[d.getDay()], revenue, orders, profit: revenue - cost });
  }
  return bars;
}

// Full-month [from,to] for a 'YYYY-MM' key, clamped to today for the current
// month. Used by the chart tap-through into the Sales register.
export function monthRange(monthKey: string): { from: string; to: string } {
  const [y, m] = monthKey.split('-').map(Number);
  const first = new Date(y, (m ?? 1) - 1, 1);
  const lastOfMonth = new Date(y, m ?? 1, 0);
  const today = new Date();
  const to = lastOfMonth.getTime() > today.getTime() ? today : lastOfMonth;
  return { from: isoDate(first), to: isoDate(to) };
}

// 6 monthly points ending current month (inclusive). Labels: Jan/Feb/etc.
export function monthlyTrend(monthly: MonthlySale[]): MonthlyPoint[] {
  const revBuckets = new Map<string, number>();
  const orderBuckets = new Map<string, number>();
  for (const m of monthly) {
    const d = new Date(m.sale_date);
    if (Number.isNaN(d.getTime())) continue;
    const key = monthKey(d);
    revBuckets.set(key, (revBuckets.get(key) ?? 0) + m.total);
    orderBuckets.set(key, (orderBuckets.get(key) ?? 0) + 1);
  }
  const out: MonthlyPoint[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = monthKey(d);
    out.push({
      month: key,
      label: MONTH_SHORT[d.getMonth()],
      revenue: revBuckets.get(key) ?? 0,
      orders: orderBuckets.get(key) ?? 0,
    });
  }
  return out;
}

// --- Top SKUs -------------------------------------------------------------

export function topSkus(sales: ReportsSale[], n = 5): TopSku[] {
  type Agg = TopSku;
  const map = new Map<string, Agg>();
  for (const s of sales) {
    for (const it of s.items) {
      const cur = map.get(it.product_id);
      if (cur) {
        cur.revenue += it.line_total;
        cur.qty += it.qty;
      } else {
        map.set(it.product_id, {
          product_id: it.product_id,
          brand: it.brand,
          model: it.model,
          revenue: it.line_total,
          qty: it.qty,
        });
      }
    }
  }
  return [...map.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, n);
}

// --- Brand mix ------------------------------------------------------------

// Revenue split by battery brand, biggest first. Brands past `n` roll into
// "Other" so the bar never sprouts a long tail.
export function brandMix(sales: ReportsSale[], n = 4): BrandSlice[] {
  const map = new Map<string, number>();
  for (const s of sales) {
    for (const it of s.items) {
      const brand = it.brand?.trim() || 'Unknown';
      map.set(brand, (map.get(brand) ?? 0) + it.line_total);
    }
  }
  const sorted = [...map.entries()].sort((a, b) => b[1] - a[1]);
  const head = sorted.slice(0, n);
  const tail = sorted.slice(n);
  const rows: { brand: string; revenue: number }[] = head.map(([brand, revenue]) => ({
    brand,
    revenue,
  }));
  const tailRevenue = tail.reduce((sum, [, rev]) => sum + rev, 0);
  if (tailRevenue > 0) rows.push({ brand: 'Other', revenue: tailRevenue });

  const total = rows.reduce((sum, r) => sum + r.revenue, 0);
  return rows.map((r) => ({
    brand: r.brand,
    revenue: r.revenue,
    percent: total > 0 ? (r.revenue / total) * 100 : 0,
  }));
}

// --- Payment modes --------------------------------------------------------

export function paymentBreakdown(sales: ReportsSale[]): PayBreakdown[] {
  let cash = 0, upi = 0, other = 0, credit = 0;
  for (const s of sales) {
    if (s.mechanic_id) {
      credit += s.total;
      continue;
    }
    if (s.pay_mode === 'cash') cash += s.total;
    else if (s.pay_mode === 'upi') upi += s.total;
    else other += s.total;
  }
  const total = cash + upi + other + credit;
  const pct = (x: number) => (total > 0 ? (x / total) * 100 : 0);
  return [
    { kind: 'cash',   label: 'Cash',   amount: cash,   percent: pct(cash) },
    { kind: 'upi',    label: 'UPI',    amount: upi,    percent: pct(upi) },
    { kind: 'other',  label: 'Other',  amount: other,  percent: pct(other) },
    { kind: 'credit', label: 'Credit', amount: credit, percent: pct(credit) },
  ];
}

// --- Delta helper ---------------------------------------------------------

// Signed percent change (current vs prior). Returns null when prior is 0
// (avoids "∞%" badges on first-month shops).
export function deltaPercent(current: number, prior: number): number | null {
  if (prior === 0) return null;
  return ((current - prior) / prior) * 100;
}
