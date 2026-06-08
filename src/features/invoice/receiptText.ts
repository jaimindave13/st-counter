import type { InvoiceView } from './types';
import { warrantyLabel } from './warranty';

function inr(n: number): string {
  return '₹' + n.toLocaleString('en-IN');
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function fmtDate(iso: string | null): string | null {
  if (!iso) return null;
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${Number(parts[2])} ${MONTHS[Number(parts[1]) - 1] ?? ''} ${parts[0]}`;
}

// Single share-receipt builder for BOTH the after-sale screen and the
// register invoice detail — fed the same normalized InvoiceView the on-screen
// components use, so the text can never drift from what's displayed.
export function buildInvoiceText(inv: InvoiceView, shopName = 'Shubham Tradelink'): string {
  const partyLine = (() => {
    const label = inv.party.kind === 'mechanic' ? 'Mechanic' : 'Customer';
    if (inv.party.kind === 'walkin') return 'Customer: Walk-in';
    const phone = inv.party.phone ? ` · ${inv.party.phone}` : '';
    return `${label}: ${inv.party.name}${phone}`;
  })();

  const lineRows = inv.lines
    .map((l) => {
      const rows: string[] = [];
      rows.push(`${l.brand} ${l.model} (${l.ah}Ah) × ${l.qty}`);
      if (l.mrp != null && l.mrp > l.unitPrice) {
        rows.push(`  MRP ${inr(l.mrp)} → ${inr(l.unitPrice)} = ${inr(l.lineTotal)}`);
      } else {
        rows.push(`  ${inr(l.unitPrice)} × ${l.qty} = ${inr(l.lineTotal)}`);
      }
      const serials = (l.serials ?? []).filter(Boolean);
      if (serials.length) rows.push(`  SN: ${serials.join(', ')}`);
      if (l.warranty) rows.push(`  Warranty: ${warrantyLabel(l.warranty)}`);
      return rows.join('\n');
    })
    .join('\n');

  return [
    shopName,
    inv.invoiceNo ? `Invoice ${inv.invoiceNo}` : 'Invoice: pending sync',
    fmtDate(inv.saleDate),
    inv.status === 'voided' ? '*** VOIDED ***' : null,
    '',
    partyLine,
    '',
    lineRows,
    '',
    inv.mrpTotal != null && inv.discount > 0 ? `MRP: ${inr(inv.mrpTotal)}` : null,
    inv.mrpTotal != null && inv.discount > 0 ? `Discount: −${inr(inv.discount)}` : null,
    `Subtotal: ${inr(inv.subtotal)}`,
    inv.exchangeCredit > 0 ? `Old battery value: −${inr(inv.exchangeCredit)}` : null,
    `Final: ${inr(inv.total)}`,
    `Paid via: ${inv.payMode.toUpperCase()}`,
    inv.status === 'credit' ? '(On mechanic credit)' : null,
  ]
    .filter(Boolean)
    .join('\n');
}
