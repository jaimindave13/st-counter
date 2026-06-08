import type { InvoiceLine, InvoiceWarranty } from './types';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// "Aug 2027" from a YYYY-MM-DD string.
export function fmtMonthYear(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const m = MONTHS[Number(parts[1]) - 1] ?? '';
  return `${m} ${parts[0]}`;
}

// Compute the expiry date for a warranty that starts on `fromISO` (YYYY-MM-DD)
// and runs `months` months — mirrors the DB's expires_on = sold_on + months.
// Used by the after-sale screen, where warranties aren't created server-side
// until the sale syncs.
export function warrantyExpiry(fromISO: string, months: number): string {
  const [y, m, d] = fromISO.split('-').map(Number);
  const dt = new Date(y, (m ?? 1) - 1, d ?? 1);
  dt.setMonth(dt.getMonth() + months);
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// "24 mo · till Aug 2027" / "24 mo · from sync" (offline, no date yet).
export function warrantyLabel(w: InvoiceWarranty): string {
  const head = `${w.months} mo`;
  if (w.pending && !w.expiresOn) return `${head} · starts at sync`;
  if (!w.expiresOn) return head;
  return `${head} · till ${fmtMonthYear(w.expiresOn)}`;
}

// Σ(mrp × qty) when every line has a known mrp; null if any is unknown
// (e.g. migrated sales with no mrp_snapshot) so callers can hide the row.
export function mrpTotalOf(lines: InvoiceLine[]): number | null {
  let sum = 0;
  for (const l of lines) {
    if (l.mrp == null) return null;
    sum += l.mrp * l.qty;
  }
  return sum;
}
