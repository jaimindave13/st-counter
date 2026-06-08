import { formatINR } from '../../../theme/tokens';
import type { MechanicBalance, LedgerEntry } from '../types';

function fmtDate(d: string): string {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' });
}

function rowLabel(e: LedgerEntry): string {
  switch (e.kind) {
    case 'credit_sale': return `Credit ${e.ref ?? ''}`.trim();
    case 'payment': return `Payment ${e.ref ?? ''}`.trim();
    default: return e.adjustmentLabel ?? 'Adjustment';
  }
}

// Plain-text statement of account for sharing on WhatsApp / any share target.
// `entries` is the ledger as returned (newest-first); the statement reads
// oldest-first with a running balance, ending in the outstanding total.
export function buildMechanicStatement(mechanic: MechanicBalance, entries: LedgerEntry[]): string {
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const lines: string[] = [];

  lines.push('SHUBHAM TRADELINK');
  lines.push('Statement of Account');
  lines.push('');
  lines.push(`Mechanic: ${mechanic.name}${mechanic.shop_name ? ` (${mechanic.shop_name})` : ''}`);
  lines.push(`Phone: ${mechanic.phone}`);
  lines.push(`As on: ${today}`);
  lines.push('');

  const oldestFirst = [...entries].reverse();
  if (oldestFirst.length === 0) {
    lines.push('No transactions yet.');
  } else {
    for (const e of oldestFirst) {
      const sign = e.kind === 'payment' || (e.kind === 'adjustment' && e.amount < 0) ? '−' : '+';
      lines.push(
        `${fmtDate(e.date)}  ${rowLabel(e)}  ${sign}${formatINR(Math.abs(e.amount))}  (bal ${formatINR(e.runningBalance)})`,
      );
    }
  }

  lines.push('');
  lines.push('────────────────');
  const owes = mechanic.balance > 0;
  lines.push(
    owes
      ? `TOTAL OUTSTANDING: ${formatINR(mechanic.balance)}`
      : mechanic.balance < 0
        ? `ADVANCE / CREDIT: ${formatINR(Math.abs(mechanic.balance))}`
        : 'FULLY SETTLED',
  );
  lines.push('');
  lines.push('Thank you.');

  return lines.join('\n');
}
