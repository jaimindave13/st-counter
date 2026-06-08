import type { Period, CustomRange } from '../types';

// IST-local YYYY-MM-DD for a given Date. Sale dates are stored IST so we
// compute the boundary in IST too, no UTC drift.
function isoDate(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function todayISO(): string {
  return isoDate(new Date());
}

export function isoFromDate(d: Date): string {
  return isoDate(d);
}

function daysAgoISO(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return isoDate(d);
}

function yesterdayISO(): string {
  return daysAgoISO(1);
}

function currentMonthPrefix(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// True if a `sale_date` (YYYY-MM-DD) falls inside the chosen period.
// For 'custom', the caller must pass a range; otherwise the row is excluded.
export function inPeriod(
  saleDate: string,
  period: Period,
  range?: CustomRange | null,
): boolean {
  if (period === 'today')     return saleDate === todayISO();
  if (period === 'yesterday') return saleDate === yesterdayISO();
  if (period === '7d')        return saleDate >= daysAgoISO(6);
  if (period === '30d')       return saleDate >= daysAgoISO(29);
  if (period === 'month')     return saleDate.startsWith(currentMonthPrefix());
  if (period === 'custom') {
    if (!range) return false;
    return saleDate >= range.from && saleDate <= range.to;
  }
  return false;
}

const MONTH_NAMES = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];

function fmtIsoCompact(iso: string): string {
  // "2026-05-12" → "12 MAY"
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const month = MONTH_NAMES[Number(parts[1]) - 1] ?? '';
  return `${Number(parts[2])} ${month}`;
}

// Header label for the summary card.
export function periodLabel(period: Period, range?: CustomRange | null): string {
  const d = new Date();
  if (period === 'today')     return `TODAY · ${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`;
  if (period === 'yesterday') {
    const y = new Date(d.getTime() - 86_400_000);
    return `YESTERDAY · ${y.getDate()} ${MONTH_NAMES[y.getMonth()]}`;
  }
  if (period === '7d')        return 'LAST 7 DAYS';
  if (period === '30d')       return 'LAST 30 DAYS';
  if (period === 'month')     return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
  if (period === 'custom' && range) {
    return `${fmtIsoCompact(range.from)} → ${fmtIsoCompact(range.to)}`;
  }
  return 'CUSTOM RANGE';
}

// Day-group heading for the register list: TODAY / YESTERDAY / "12 MAY"
// (current year) / "12 MAY 2025" (older). Drives the SectionList headers.
export function dayHeading(saleDate: string): string {
  if (saleDate === todayISO()) return 'TODAY';
  if (saleDate === yesterdayISO()) return 'YESTERDAY';
  const compact = fmtIsoCompact(saleDate); // "12 MAY"
  const year = saleDate.split('-')[0];
  return year === String(new Date().getFullYear()) ? compact : `${compact} ${year}`;
}

export function chipLabel(period: Period): string {
  if (period === 'today')     return 'Today';
  if (period === 'yesterday') return 'Yesterday';
  if (period === '7d')        return '7d';
  if (period === '30d')       return '30d';
  if (period === 'month')     return 'This month';
  return 'Custom';
}

export const PERIODS: Period[] = ['today', 'yesterday', '7d', '30d', 'month', 'custom'];
