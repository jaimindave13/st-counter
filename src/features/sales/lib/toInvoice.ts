import type { SaleDraft } from '../types';
import { uiToPayMode } from '../types';
import type { InvoiceView, InvoiceParty } from '../../invoice/types';
import { mrpTotalOf, warrantyExpiry } from '../../invoice/warranty';

type DraftSlice = Pick<
  SaleDraft,
  'lines' | 'customer' | 'payment' | 'result' | 'offline' | 'saleDate'
>;

// Map the sale draft into the normalized InvoiceView the shared invoice
// components + receipt builder render. Mirrors the server path (toInvoice for
// SaleDetail) so the after-sale screen and the register detail look identical.
// Numbers come from the server response once synced, else from the draft.
export function draftToInvoice(draft: DraftSlice): InvoiceView {
  const { lines, customer, payment, result, offline, saleDate } = draft;

  const invLines = lines.map((l) => ({
    key: l.lineId,
    brand: l.brand,
    model: l.model,
    ah: l.ah,
    qty: l.qty,
    unitPrice: l.unitPrice,
    mrp: l.mrp,
    lineTotal: l.qty * l.unitPrice,
    serials: l.serials.filter(Boolean),
    warranty:
      l.warrantyMonths > 0
        ? {
            months: l.warrantyMonths,
            expiresOn: warrantyExpiry(saleDate, l.warrantyMonths),
            pending: offline, // no server warranty until the queued sale syncs
          }
        : null,
  }));

  const mrpTotal = mrpTotalOf(invLines);
  const subtotal = result
    ? result.subtotal
    : lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
  const discount = mrpTotal != null ? Math.max(0, mrpTotal - subtotal) : 0;
  const exchangeCredit = result ? result.exchange_credit : payment.exchangeCredit;
  const total = result ? result.total : Math.max(0, subtotal - exchangeCredit);

  const party: InvoiceParty = (() => {
    if (customer.mode === 'walkin') return { kind: 'walkin', name: 'Walk-in', phone: null };
    if (customer.mode === 'existing') {
      return { kind: 'customer', name: customer.existingLabel ?? 'Customer', phone: null };
    }
    return { kind: 'customer', name: customer.name ?? '', phone: customer.phone ?? null };
  })();

  return {
    invoiceNo: result ? result.invoice_no : null,
    saleDate,
    createdAt: null,
    status: offline ? 'pending' : 'paid',
    party,
    lines: invLines,
    mrpTotal,
    discount,
    subtotal,
    exchangeCredit,
    total,
    payMode: uiToPayMode(payment.uiPayMode),
    notes: payment.notes ?? null,
  };
}
